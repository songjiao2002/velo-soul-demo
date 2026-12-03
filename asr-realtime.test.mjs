import {test} from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';import {EventEmitter,once} from 'node:events';
import WebSocket from 'ws';
import {attachRealtimeAsr} from './asr-realtime.mjs';
import {createChatService,createChatHandler} from './chat-service.mjs';
import {createRecognitionDrafts} from './recognition-drafts.mjs';
import {createMicrophoneRecognition} from './public/microphone-asr.mjs';
import {createPcm16Encoder,StreamingTranscriber} from './public/asr-stream.mjs';
import {HandsFreeConversation} from './public/hands-free.mjs';
const tick=()=>new Promise(r=>setImmediate(r));
const wait=async predicate=>{for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setTimeout(r,5));}throw Error('Timed out');};

test('a capable relay can receive turn context during provider startup without sending it again on ready',()=>{
 const sent=[];
 class Socket{readyState=1;bufferedAmount=0;send(raw){sent.push(JSON.parse(raw));}close(){}}
 const tx=new StreamingTranscriber({Socket,url:'ws://example.test',getReplyContext:()=>({soul:'lumi',history:[]})});
 try{
  tx.socket.onmessage({data:JSON.stringify({type:'reply_context_request'})});
  assert.deepEqual(sent,[{type:'reply_context',soul:'lumi',history:[]}]);
  tx.socket.onmessage({data:JSON.stringify({type:'ready',prepareReply:true})});
  assert.equal(sent.length,1);
 }finally{tx.close();}
});

test('ending speech during an outage keeps the original startup deadline and a ready provider gets its full commit window',()=>{
 for(const ready of [false,true]){
  const timers=new Map(),errors=[];
  class Socket{readyState=1;bufferedAmount=0;send(){}close(){}}
  const tx=new StreamingTranscriber({Socket,url:'ws://example.test',onUnavailable:e=>errors.push(e),
   setTimer:(f,ms)=>{timers.set(f,ms);return f;},clearTimer:f=>timers.delete(f)});
  tx.finish();
  assert.deepEqual([...timers.values()],[6000]);
  if(ready)tx.socket.onmessage({data:'{"type":"ready"}'});
  assert.deepEqual([...timers.values()],[ready?10000:6000]);
  [...timers.keys()][0]();
  assert.equal(errors.length,1);assert.equal(tx.closed,true);
 }
});

class Upstream extends EventEmitter{
 constructor(){super();this.readyState=1;this.bufferedAmount=0;this.sent=[];queueMicrotask(()=>this.emit('open'));}
 send(data){
  if(Buffer.isBuffer(data)){this.sent.push(data);return;}
  const event=JSON.parse(data);this.sent.push(event);
  if(event.type==='session.update')queueMicrotask(()=>this.event({type:'session.updated'}));
  if(event.header?.action==='run-task')queueMicrotask(()=>this.task('task-started'));
 }
 task(event,payload){
  const task_id=this.sent[0].header.task_id;
  this.event({header:{event,task_id},payload});
 }
 event(event){this.emit('message',Buffer.from(JSON.stringify(event)));}
 terminate(){this.readyState=3;this.emit('close');}
}
async function relay(t,model='fixture-compatible-realtime',env={}){
 let upstream,options,endpoint,active=0;
 const app=http.createServer((req,res)=>res.end());
 attachRealtimeAsr(app,{env:{DASHSCOPE_API_KEY:'secret-test-value',QWEN_ASR_REALTIME_MODEL:model,...env},reserve:()=>{active++;let done=false;return ()=>{if(!done){done=true;active--;}};},connect:(url,opts)=>{endpoint=url;options=opts;return upstream=new Upstream();}});
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>app.close(r)));
 const origin='http://127.0.0.1:'+app.address().port;
 return {app,origin,url:origin.replace('http:','ws:')+'/api/transcribe/live',get upstream(){return upstream;},get options(){return options;},get endpoint(){return endpoint;},get active(){return active;}};
}

test('an opt-in ASR socket starts a new reply before the browser asks and an exact HTTP claim uses that original stream',async t=>{
 const env={DASHSCOPE_API_KEY:'test-only',QWEN_ASR_REALTIME_MODEL:'fixture-compatible-realtime'};
 const calls=[];let upstream;
 const handle=createChatHandler({env,fetchImpl:async(url,options)=>{
   calls.push(url);const body=JSON.parse(options.body);
   if(url.endsWith('/chat/completions')){
     const content='I like that bell.';
     return new Response('data: '+JSON.stringify({choices:[{delta:{content},finish_reason:'stop'}]})+'\n\n',{headers:{'content-type':'text/event-stream'}});
   }
   const audio=Buffer.alloc(6000,20).toString('base64');
   return new Response('data: '+JSON.stringify({output:{audio:{data:audio}}})+'\n'+'data: {"output":{"finish_reason":"stop"}}\n',{headers:{'content-type':'text/event-stream'}});
 }});
 const app=http.createServer(handle);
 attachRealtimeAsr(app,{env,createDraft:handle.createRecognitionDraft,reserve:()=>()=>{},connect:()=>upstream=new Upstream()});
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+app.address().port;
 const ws=new WebSocket(origin.replace('http:','ws:')+'/api/transcribe/live?language=en&prepareReply=1',{origin});
 t.after(async()=>{ws.terminate();await new Promise(r=>app.close(r));});
 const events=[];ws.on('message',raw=>events.push(JSON.parse(raw)));
 await wait(()=>events.some(e=>e.type==='ready'&&e.prepareReply));
 ws.send(JSON.stringify({type:'reply_context',soul:'bori',history:[]}));
 ws.send(Buffer.alloc(6400,22));
 await wait(()=>upstream.sent.some(e=>e.type==='input_audio_buffer.append'));
 const text='I named my bicycle bell Toast.';
 upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'a',text});
 await wait(()=>events.some(e=>e.draftId)&&calls.length===2);
 const id=events.find(e=>e.draftId).draftId;
 assert.deepEqual(events.map(e=>e.type),['ready','partial']);
 ws.send(JSON.stringify({type:'finish'}));await wait(()=>upstream.sent.some(e=>e.type==='session.finish'));
 upstream.event({type:'conversation.item.input_audio_transcription.completed',item_id:'a',transcript:text});
 upstream.event({type:'session.finished'});await wait(()=>events.some(e=>e.type==='final'));
 assert.equal(events.at(-1).draftId,id);
 const response=await fetch(origin+'/api/chat',{method:'POST',headers:{'content-type':'application/json',accept:'application/x-ndjson'},body:JSON.stringify({
   soul:'bori',language:'en',voice:true,inlineFirstSpeech:true,firstSpeechId:id,voiceTurnId:id,recognitionDraft:id,messages:[{role:'user',content:text}]
 })});
 assert.equal(response.status,200);assert.equal(response.headers.get('X-Velo-ASR-Draft'),'hit');
 const frames=(await response.text()).trim().split('\n').map(JSON.parse);
 assert.equal(frames.find(f=>f.type==='complete').reply,'I like that bell.');
 assert.ok(frames.some(f=>f.type==='voice'&&f.audio));
 assert.equal(calls.length,2);
});

test('speculative replies are scoped to one transcript, role, language, context and single consumer',async()=>{
 const calls=[];
 const shelf=createRecognitionDrafts(async(p,signal,emit)=>{calls.push({p,signal});await emit({type:'delta',text:'A new thought.'});});
 const s=shelf.session('en'),context={weatherId:'one'};
 s.configure({soul:'mori',history:[],context});
 assert.equal(s.transcript('Thanks.',false),undefined);
 assert.equal(s.transcript('I was thinking-',false),undefined);
 const id=s.transcript('I think I prefer blue.',false),p=calls[0].p;
 assert.ok(id);assert.equal(s.transcript('I think I prefer blue.',false),id);
 const claim={...p,recognitionDraft:id};
 for(const wrong of [{language:'ko'},{soul:'bori'},{context:{}},{voiceTurnId:'wrong'},{messages:[{role:'user',content:'I think I prefer red.'}]}]){
   assert.equal(shelf.take({...claim,...wrong}),undefined);
 }
 const next=s.transcript('I think I prefer red.',true);assert.notEqual(next,id);
 assert.ok(calls[0].signal.aborted);assert.equal(shelf.take(claim),undefined);
 s.close();
 const active={...calls[1].p,recognitionDraft:next};
 const picked=shelf.take(active);assert.ok(picked);assert.equal(shelf.take(active),undefined);
 const result=[];await picked.deliver(f=>result.push(f),new AbortController().signal);
 assert.deepEqual(result,[{type:'delta',text:'A new thought.'}]);
 const abandoned=shelf.session('en');abandoned.configure({soul:'lumi',history:[]});abandoned.transcript('I think I prefer green.',false);
 abandoned.close();assert.ok(calls.at(-1).signal.aborted);
});

test('a private prepared name explanation suppresses only the matching ASR draft',async()=>{
 const requests=[];
 const shelf=createRecognitionDrafts(async p=>{requests.push(p.messages.at(-1).content);});
 const history=[{role:'user',content:'Name my bell.'},{role:'assistant',content:'Cup Chime.'}];
 for(const [question,expected] of [['Why did you choose that name?',false],['Why did you choose that name for a dog?',true],['Why?',true]]){
  const session=shelf.session('en');session.configure({soul:'bori',history,skipNameReason:true});
  assert.equal(Boolean(session.transcript(question,false)),expected);session.close();
 }
 assert.deepEqual(requests,['Why did you choose that name for a dog?','Why?']);
});
test('a full sound cue can prepare after two partial guesses and cannot be claimed after a correction',()=>{
 const shelf=createRecognitionDrafts(async()=>{}),s=shelf.session('en');
 s.configure({soul:'lumi',history:[]});
 assert.ok(s.transcript('What would you name?',false));
 assert.ok(s.transcript('What would you name my bell?',false));
 const full='What name would you give a bell that sounds like a spoon tapping a mug?';
 const id=s.transcript(full,false);assert.ok(id);assert.equal(s.transcript(full,false),id);
 assert.equal(s.transcript('Actually I meant my door.',false),undefined);
 assert.equal(shelf.take({recognitionDraft:id,voiceTurnId:id,firstSpeechId:id,inlineFirstSpeech:true,soul:'lumi',language:'en',messages:[{role:'user',content:full}]}),undefined);
 s.close();
});

test('a final already sent without a ticket generates only when its own ticket is claimed',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const calls=[];
 const shelf=createRecognitionDrafts(async(payload,signal,emit)=>{
   calls.push(payload.messages.at(-1).content);
   await emit({type:'complete',reply:'That sounds delicious.'});
 });
 const text='I called my bicycle bell Toast.';
 function afterTwoGuesses(){
   const session=shelf.session('en');
   session.configure({soul:'mori',history:[]});
   session.transcript('I called my dog.',false);
   session.transcript('I called my bicycle.',false);
   assert.equal(session.transcript(text,false),undefined);
   const id=session.transcript(text,true);
   session.close();
   assert.ok(id);
   return {soul:'mori',language:'en',voice:true,inlineFirstSpeech:true,firstSpeechId:id,voiceTurnId:id,recognitionDraft:id,
     messages:[{role:'user',content:text}]};
 }
 const unused=afterTwoGuesses();
 t.mock.timers.tick(5100);
 assert.equal(shelf.take(unused),undefined);
 assert.ok(!calls.includes(text));
 const requested=afterTwoGuesses();
 assert.equal(shelf.take({...requested,soul:'bori'}),undefined);
 assert.ok(!calls.includes(text));
 const claim=shelf.take(requested);
 assert.ok(claim);assert.equal(shelf.take(requested),undefined);
 const frames=[];
 await claim.deliver(frame=>frames.push(frame),new AbortController().signal);
 assert.deepEqual(frames,[{type:'complete',reply:'That sounds delicious.'}]);
 assert.equal(calls.filter(wording=>wording===text).length,1);
});

test('realtime relay streams partials, revises them, combines VAD segments and submits only confirmed text after finish',async t=>{
 const a=await relay(t),ws=new WebSocket(a.url+'?language=ko',{origin:a.origin});t.after(()=>ws.terminate());const events=[];ws.on('message',raw=>events.push(JSON.parse(raw)));await wait(()=>events.some(e=>e.type==='ready'));
 assert.equal(a.options.headers.Authorization,'Bearer secret-test-value');assert.equal(new URL(a.endpoint).hostname,'dashscope-intl.aliyuncs.com');assert.equal(a.upstream.sent[0].session.input_audio_transcription.language,'ko');
 ws.send(Buffer.alloc(3200));await wait(()=>a.upstream.sent.some(e=>e.type==='input_audio_buffer.append'));
 a.upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'a',text:'O'});
 a.upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'a',text:'我那'});
 a.upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'a',text:'擦干八'});
 a.upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'a',text:'안',stash:'녕'});await wait(()=>events.some(e=>e.text==='안녕'));
 assert.deepEqual(events.filter(e=>e.type==='partial').map(e=>e.text),['안녕']);
 assert.equal(events.some(e=>e.text==='O'),false);
 a.upstream.event({type:'conversation.item.input_audio_transcription.completed',item_id:'a',transcript:'안녕하세요.'});
 a.upstream.event({type:'conversation.item.input_audio_transcription.text',item_id:'b',text:'날씨',stash:'가'});await wait(()=>events.some(e=>e.text==='안녕하세요. 날씨가'));assert.ok(!events.some(e=>e.type==='final'));
 ws.send(JSON.stringify({type:'finish'}));await wait(()=>a.upstream.sent.some(e=>e.type==='session.finish'));
 a.upstream.event({type:'conversation.item.input_audio_transcription.completed',item_id:'b',transcript:'날씨가 좋아요.'});a.upstream.event({type:'session.finished'});
 await wait(()=>events.some(e=>e.type==='final'));assert.deepEqual(events.at(-1),{type:'final',text:'안녕하세요. 날씨가 좋아요.'});assert.ok(!JSON.stringify(events).includes('secret-test-value'));await wait(()=>a.active===0);
});

test('3.1 streaming relay uses native PCM and language hints, revises subtitles and ignores heartbeat',async t=>{
 const a=await relay(t,'qwen3-asr-flash-realtime'),ws=new WebSocket(a.url+'?language=zh',{origin:a.origin}),events=[];
 t.after(()=>ws.terminate());
 ws.on('message',raw=>events.push(JSON.parse(raw)));
 await wait(()=>events.some(e=>e.type==='ready'));
 const request=a.upstream.sent[0].payload;
 assert.equal(request.model,'qwen-audio-3.1-asr-flash-streaming');
 assert.equal(request.parameters.vad_model,'near_meeting_16k');
 assert.deepEqual(request.parameters.language_hints,['zh']);
 assert.ok(request.parameters.vocabulary['露露']>0);
 assert.equal(new URL(a.endpoint).pathname,'/api-ws/v1/inference');
 ws.send(Buffer.alloc(3200,1));await wait(()=>Buffer.isBuffer(a.upstream.sent[1]));
 const sentence=(id,text,final=false)=>a.upstream.task('result-generated',{output:{sentence:{sentence_id:id,text,sentence_end:final}}});
 sentence(1,'我过弯以前总。');await wait(()=>events.some(e=>e.type==='partial'&&e.text==='我过弯以前总'));
 sentence(1,'你');await wait(()=>events.some(e=>e.text==='你'));
 a.upstream.task('result-generated',{output:{sentence:{heartbeat:true}}});
 sentence(1,'你好',true);sentence(1,'过期的草稿');sentence(2,'露露');
 await wait(()=>events.some(e=>e.text==='你好 露露'));
 assert.ok(!events.some(e=>e.type==='final'||e.text?.includes('过期')));
 ws.send(JSON.stringify({type:'finish'}));
 await wait(()=>a.upstream.sent.some(x=>x.header?.action==='finish-task'));
 sentence(2,'露露。',true);a.upstream.task('task-finished',{});
 await wait(()=>events.some(e=>e.type==='final'));
 assert.deepEqual(events.at(-1),{type:'final',text:'你好 露露。'});
});

test('English Flash Message emits revised text while the microphone is open and confirms one final',async t=>{
 const a=await relay(t,'',{QWEN_ASR_REALTIME_MODEL_EN:'qwen3-asr-flash-realtime'}),events=[];
 const ws=new WebSocket(a.url+'?language=en',{origin:a.origin});
 t.after(()=>ws.terminate());
 ws.on('message',raw=>events.push(JSON.parse(raw)));
 await wait(()=>events.some(e=>e.type==='ready'));
 const request=a.upstream.sent[0].payload;
 assert.equal(request.model,'qwen-audio-3.1-asr-flash-message');
 assert.equal(new URL(a.endpoint).pathname,'/api-ws/v1/inference');
 assert.equal(request.parameters.sample_rate,16000);
 assert.deepEqual(request.parameters.language_hints,['en']);
 assert.ok(request.parameters.vocabulary.Mori>0);
 assert.equal(request.parameters.vocabulary['Seoul Forest'],5);
 assert.equal(request.parameters.vad_model,'near_meeting_16k');
 assert.equal(request.parameters.intermediate_result_enabled,true);
 assert.equal(request.parameters.disfluency_removal_enabled,false);
 ws.send(Buffer.alloc(3200,1));
 await wait(()=>Buffer.isBuffer(a.upstream.sent[1]));
 const sentence=(text,sentence_end)=>a.upstream.task('result-generated',{output:{sentence:{sentence_id:1,text,sentence_end}}});
 sentence('无',false);
 sentence('We can',false);
 await wait(()=>events.some(e=>e.type==='partial'&&e.text==='We can'));
 assert.equal(events.some(e=>e.text==='无'),false);
 sentence('We cannot',false);
 await wait(()=>events.some(e=>e.type==='partial'&&e.text==='We cannot'));
 assert.ok(!a.upstream.sent.some(e=>e.header?.action==='finish-task'));
 assert.ok(!events.some(e=>e.type==='final'));
 ws.send(JSON.stringify({type:'finish'}));
 await wait(()=>a.upstream.sent.some(e=>e.header?.action==='finish-task'));
 sentence('We cannot.',true);
 a.upstream.task('task-finished',{});
 await wait(()=>events.some(e=>e.type==='final'));
 assert.deepEqual(events.filter(e=>e.type==='final'),[{type:'final',text:'We cannot.'}]);
});

test('live ASR status respects language defaults, explicit model settings, provider credentials and disable switch',()=>{
 const models=env=>{
  const status=createChatService({env}).status();
  assert.ok(!JSON.stringify(status).includes('secret-provider-key'));
  return [status.realtimeAsrModel,status.realtimeAsrModelEn,status.realtimeAsrModelKo,status.realtimeAsrModelZh];
 };
 const streaming='qwen-audio-3.1-asr-flash-streaming',message='qwen-audio-3.1-asr-flash-message',legacy='qwen3-asr-flash-realtime';
 assert.deepEqual(models({}),[streaming,message,streaming,streaming]);
 assert.deepEqual(models({QWEN_ASR_REALTIME_MODEL:legacy}),[streaming,message,streaming,streaming]);
 assert.deepEqual(models({QWEN_ASR_REALTIME_MODEL_EN:legacy}),[streaming,message,streaming,streaming]);
 assert.deepEqual(models({QWEN_ASR_REALTIME_MODEL:legacy+'-2025-09-08',QWEN_ASR_REALTIME_MODEL_EN:message}),[streaming,message,streaming,streaming]);
 assert.deepEqual(models({QWEN_ASR_REALTIME_MODEL:'alternate'}),['alternate','alternate','alternate','alternate']);
 assert.deepEqual(models({VELO_ASR_PROVIDER:'elevenlabs',ELEVENLABS_API_KEY:' '}),[streaming,message,streaming,streaming]);
 assert.deepEqual(models({ELEVENLABS_API_KEY:'secret-provider-key'}),[streaming,message,streaming,streaming]);
 const scribe={VELO_ASR_PROVIDER:'elevenlabs',ELEVENLABS_API_KEY:'secret-provider-key'};
 assert.deepEqual(models(scribe),[streaming,'scribe_v3_live','scribe_v3_live','scribe_v3_live']);
 assert.deepEqual(models({...scribe,QWEN_REALTIME_ASR:'off'}),[null,null,null,null]);
});

test('selected Mandarin uses Scribe on live and activated standby; legacy Mandarin and Auto keep Qwen',async t=>{
 const configured={VELO_ASR_PROVIDER:'elevenlabs',ELEVENLABS_API_KEY:'test-only'};
 for(const [query,standby,env,scribe] of [
  ['language=zh&provider=scribe',false,configured,true],
  ['language=zh&provider=scribe',true,configured,true],
  ['language=zh',false,configured,false],
  ['language=auto&provider=scribe',false,configured,false],
  ['language=zh&provider=scribe',false,{},false],
 ]){
  const a=await relay(t,undefined,env),url=standby?a.url.replace('/live','/standby'):a.url;
  const ws=new WebSocket(url+'?'+query,{origin:a.origin});t.after(()=>ws.terminate());
  await once(ws,'open');
  if(standby){assert.equal(a.upstream,undefined);ws.send(JSON.stringify({type:'start'}));}
  await wait(()=>a.upstream);
  assert.equal(new URL(a.endpoint).hostname,scribe?'api.elevenlabs.io':'dashscope-intl.aliyuncs.com');
  if(scribe)assert.equal(new URL(a.endpoint).searchParams.get('language_code'),'zh');
  ws.close();await wait(()=>a.active===0);
 }
});

test('realtime rejects cross-origin requests before spending quota and enforces PCM bounds',async t=>{
 const a=await relay(t);const denied=new WebSocket(a.url,{origin:'https://elsewhere.example'});let status;denied.on('unexpected-response',(_,res)=>{status=res.statusCode;res.resume();denied.terminate();});denied.on('error',()=>{});await wait(()=>status);assert.equal(status,403);assert.equal(a.active,0);assert.equal(a.upstream,undefined);
 const ws=new WebSocket(a.url,{origin:a.origin});t.after(()=>ws.terminate());const messages=[];ws.on('message',raw=>messages.push(JSON.parse(raw)));await wait(()=>messages.some(e=>e.type==='ready'));ws.send(Buffer.alloc(3));await wait(()=>messages.some(e=>e.type==='error'));assert.equal(messages.at(-1).error,'invalid_request');await wait(()=>a.active===0);
});

test('realtime cancellation releases upstream and shares the existing daily budget',async t=>{
 const a=await relay(t),ws=new WebSocket(a.url,{origin:a.origin});t.after(()=>ws.terminate());await once(ws,'open');await wait(()=>a.upstream);ws.close();await wait(()=>a.active===0);assert.equal(a.upstream.readyState,3);
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test',QWEN_CONVERSATION_MAX_DAILY_REQUESTS:'1'}});const release=service.reserveRealtime();release();release();assert.throws(()=>service.reserveRealtime(),{code:'daily_limit'});
});

test('malformed JSON frames close only the affected connection and release quota',async t=>{
 const a=await relay(t);
 for(const value of [null,[],42,'finish',{}]){
  const ws=new WebSocket(a.url,{origin:a.origin}),events=[];ws.on('message',raw=>events.push(JSON.parse(raw)));t.after(()=>ws.terminate());
  await wait(()=>events.some(e=>e.type==='ready'));ws.send(JSON.stringify(value));await wait(()=>events.some(e=>e.error==='invalid_request'));await wait(()=>a.active===0);
 }
 const ws=new WebSocket(a.url,{origin:a.origin}),events=[];ws.on('message',raw=>events.push(JSON.parse(raw)));t.after(()=>ws.terminate());
 await wait(()=>events.some(e=>e.type==='ready'));a.upstream.event(null);await wait(()=>events.some(e=>e.error==='invalid_response'));await wait(()=>a.active===0);
});

test('completed transcription segments are bounded even without interim events',async t=>{
 const a=await relay(t),ws=new WebSocket(a.url,{origin:a.origin}),events=[];ws.on('message',raw=>events.push(JSON.parse(raw)));t.after(()=>ws.terminate());
 await wait(()=>events.some(e=>e.type==='ready'));
 for(let i=0;i<41;i++)a.upstream.event({type:'conversation.item.input_audio_transcription.completed',item_id:String(i),transcript:'hello'});
 await wait(()=>events.some(e=>e.error==='invalid_response'));await wait(()=>a.active===0);
});

test('malformed upgrade URL and handshake are rejected before quota or provider access',async t=>{
 const a=await relay(t);
 for(const path of ['http://[','/api/transcribe/live']){
  const status=await new Promise((resolve,reject)=>{const req=http.request(a.origin,{path,headers:{Origin:a.origin,Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':'13','Sec-WebSocket-Key':'invalid'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(status,400);assert.equal(a.active,0);assert.equal(a.upstream,undefined);
 }
});

test('streaming resampler preserves 16kHz duration across uneven 44.1/48kHz chunks',()=>{
 for(const rate of [44100,48000,16000]){const encode=createPcm16Encoder();let bytes=0;for(let i=0;i<rate;i+=2048){const frame=encode(new Float32Array(Math.min(2048,rate-i)).fill(.5),rate);bytes+=frame.length;for(let j=0;j<frame.length;j+=2)assert.ok(Math.abs(new DataView(frame.buffer).getInt16(j,true)-16384)<=1);}assert.equal(bytes,32000);}
});

test('a legacy session-creating endpoint waits for activation before reserving or connecting',async t=>{
 const a=await relay(t),url=a.url.replace('/live','/standby')+'?language=en';
 const quiet=new WebSocket(url,{origin:a.origin});await once(quiet,'open');
 assert.equal(a.active,0);assert.equal(a.upstream,undefined);quiet.close();await once(quiet,'close');
 const invalid=new WebSocket(url,{origin:a.origin});await once(invalid,'open');
 invalid.send(Buffer.alloc(16));await once(invalid,'close');assert.equal(a.upstream,undefined);assert.equal(a.active,0);
 const rider=new WebSocket(url,{origin:a.origin}),events=[];t.after(()=>rider.terminate());
 rider.on('message',raw=>events.push(JSON.parse(raw)));await once(rider,'open');
 rider.send(JSON.stringify({type:'start'}));rider.send(Buffer.alloc(320));
 await wait(()=>events.some(e=>e.type==='ready'));
 assert.equal(a.active,1);
 assert.equal(a.upstream.sent.filter(e=>e.type==='input_audio_buffer.append').length,1);
 rider.close();await wait(()=>a.active===0);
});

const voiceFrame=(level,length)=>Float32Array.from({length},(_,i)=>level*Math.sin(2*Math.PI*225*i/16000));

function client(now=Date.now,standby=false){
 const sockets=[],uploads=[];
 class Socket{constructor(url){this.url=url;this.readyState=0;this.bufferedAmount=0;this.sent=[];sockets.push(this);}send(data){this.sent.push(data);}close(){this.readyState=3;}open(){this.readyState=1;this.onopen?.();this.event({type:'ready'});}event(event){this.onmessage?.({data:JSON.stringify(event)});}}
 const input={onLevel(){},attach:async r=>input.receiver=r,detach:r=>{if(input.receiver===r)input.receiver=null;},release(){input.receiver=null;}};
 const Recognition=createMicrophoneRecognition({now,Socket,standby,location:new URL('https://demo.example/?bike=lumi'),input,fetchImpl:async(url,options)=>{uploads.push({url,options});return new Response(JSON.stringify({text:'Fallback complete sentence'}));}});
 const feed=(level,ms)=>{for(let i=0;i<ms/100;i++)input.receiver?.samples(voiceFrame(level,1600),16000);};
 return {Recognition,sockets,uploads,feed,input};
}

test('prepared client stays silent, activates once with its first audio, and falls back if its standby expired',async()=>{
 for(const expired of [false,true]){
  const a=client(Date.now,true),r=new a.Recognition();r.inputLanguage='ko';r.start();await tick();
  const idle=a.sockets[0];assert.equal(new URL(idle.url).pathname,'/api/transcribe/standby');idle.open();
  a.feed(0,1000);assert.deepEqual(idle.sent,[]);
  if(expired){idle.close();idle.onclose?.();}
  a.feed(.1,300);
  if(expired){
   assert.equal(a.sockets.length,2);assert.match(a.sockets[1].url,/\/live\?language=ko$/);
   a.sockets[1].open();assert.ok(a.sockets[1].sent[0] instanceof Uint8Array);
  }else{
   assert.equal(a.sockets.length,1);assert.equal(idle.sent[0],'{"type":"start"}');
   assert.ok(idle.sent[1] instanceof Uint8Array);assert.equal(idle.sent.filter(v=>typeof v==='string').length,1);
  }
  r.abort();
 }
});

test('only an explicit Mandarin selection negotiates Scribe on standby and live reconnect',async()=>{
 for(const selected of ['zh','auto',undefined]){
  const a=client(Date.now,true),r=new a.Recognition();r.inputLanguage=selected;r.lang='zh-CN';r.start();await tick();
  const standby=a.sockets[0];assert.equal(new URL(standby.url).searchParams.get('provider'),selected==='zh'?'scribe':null);
  standby.open();standby.close();standby.onclose?.();a.feed(.1,300);
  const live=new URL(a.sockets[1].url);assert.equal(live.pathname,'/api/transcribe/live');
  assert.equal(live.searchParams.get('provider'),selected==='zh'?'scribe':null);
  assert.equal(live.searchParams.get('language'),selected??'zh');
  r.abort();
 }
});

test('speech arriving during the standby handshake is retained through success or an unsupported standby route',async()=>{
 for(const unsupported of [false,true]){
  const a=client(Date.now,true),r=new a.Recognition();r.start();await tick();a.feed(.1,300);
  const standby=a.sockets[0];assert.equal(a.sockets.length,1);assert.deepEqual(standby.sent,[]);
  if(unsupported)standby.onerror();
  const active=a.sockets.at(-1);active.open();
  assert.equal(active.sent.filter(v=>typeof v==='string').length,unsupported?0:1);
  assert.equal(active.sent.filter(v=>v instanceof Uint8Array).reduce((n,v)=>n+v.length,0),9600);
  r.abort();
 }
});

test('browser sends PCM before silence, displays interim revisions, then sends one confirmed chat turn',async()=>{
 const a=client(),transcripts=[],chats=[],timers=new Map();let id=0;
 const session=new HandsFreeConversation({Recognition:a.Recognition,onTranscript:(text,final)=>transcripts.push({text,final}),fetchImpl:async(url,options)=>{chats.push(JSON.parse(options.body));return new Response(JSON.stringify({soul:'lumi',reply:'반가워요.'}));},speak(){},releaseInput:()=>a.input.release(),setTimer:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimer:key=>timers.delete(key)});
 session.start('lumi','ko');await tick();a.feed(0,100);assert.equal(a.sockets.length,0,'Idle listening makes no cloud connection');a.feed(.1,300);const ws=a.sockets[0];assert.match(ws.url,/language=ko/);ws.open();assert.ok(ws.sent.some(x=>x instanceof Uint8Array));ws.event({type:'partial',text:'안녕'});assert.deepEqual(transcripts.at(-1),{text:'안녕',final:false});assert.equal(chats.length,0);
 ws.event({type:'partial',text:'안녕하세요'});a.feed(.1,300);a.feed(0,700);assert.equal(JSON.parse(ws.sent.at(-1)).type,'finish');assert.equal(chats.length,0);ws.event({type:'final',text:'안녕하세요.'});await tick();assert.equal(chats.length,1);assert.equal(chats[0].language,'ko');assert.equal(chats[0].messages.at(-1).content,'안녕하세요.');assert.equal(a.uploads.length,0);session.stop();
});

test('disconnect retains the whole utterance for one fallback and ignores stale partial/final events',async()=>{
 const a=client(),r=new a.Recognition(),events=[];r.inputLanguage='zh';r.onresult=e=>events.push(e.results[0]);r.start();await tick();a.feed(.1,300);const ws=a.sockets[0];ws.open();const late=ws.onmessage;ws.event({type:'partial',text:'你好'});ws.onerror();a.feed(.1,300);a.feed(0,700);await tick();assert.equal(a.uploads.length,1);assert.equal(a.uploads[0].url,'/api/transcribe?language=zh');assert.equal(events.at(-1).isFinal,true);assert.equal(events.at(-1)[0].transcript,'Fallback complete sentence');const length=events.length;late({data:JSON.stringify({type:'final',text:'stale'})});assert.equal(events.length,length);
});

test('an empty streaming result retries the retained short utterance once',async()=>{
 const a=client(),r=new a.Recognition(),events=[];
 r.onresult=e=>events.push(e.results[0]);r.start();await tick();
 a.input.receiver.samples(voiceFrame(.025,2240),16000);
 const ws=a.sockets[0];ws.open();
 a.feed(0,400);ws.event({type:'final',text:''});await tick();
 assert.equal(a.uploads.length,1);assert.equal(events.length,1);
 assert.equal(events[0][0].transcript,'Fallback complete sentence');assert.equal(events[0].isFinal,true);
});

test('leaving during transcription closes streaming and never uploads fallback audio',async()=>{
 const a=client(),r=new a.Recognition();let results=0;r.onresult=()=>results++;r.start();await tick();a.feed(.1,400);const ws=a.sockets[0];ws.open();const late=ws.onmessage;a.feed(0,700);r.abort();late({data:JSON.stringify({type:'final',text:'late'})});assert.equal(ws.readyState,3);assert.equal(a.uploads.length,0);assert.equal(results,0);
});

test('malformed browser streaming responses fall back once without losing the utterance',async()=>{
 for(const invalid of [null,[],42,{}, {type:'partial',text:null}, {type:'final'}, {type:'unknown'}]){
  const a=client(),r=new a.Recognition(),events=[];r.onresult=e=>events.push(e.results[0]);r.start();await tick();a.feed(.1,300);
  const ws=a.sockets[0];ws.open();const late=ws.onmessage;
  assert.doesNotThrow(()=>ws.event(invalid));assert.equal(ws.readyState,3);
  a.feed(.1,300);a.feed(0,700);await tick();
  assert.equal(a.uploads.length,1);assert.equal(events.length,1);assert.equal(events[0].isFinal,true);assert.equal(events[0][0].transcript,'Fallback complete sentence');
  late({data:JSON.stringify({type:'final',text:'stale'})});assert.equal(events.length,1);r.abort();
 }
});


test('a brief sound cannot start a live provider task; confirmed speech streams through a 300ms pause',async()=>{
 const a=client(),r=new a.Recognition();r.start();await tick();
 a.input.receiver.samples(voiceFrame(.1,1280),16000);
 assert.equal(a.sockets.length,0);
 a.feed(.1,300);assert.equal(a.sockets.length,1);const ws=a.sockets[0];ws.open();a.feed(0,300);
 assert.ok(!ws.sent.some(x=>typeof x==='string'&&JSON.parse(x).type==='finish'));
 a.feed(.1,200);a.input.receiver.samples(new Float32Array(8640),16000);
 assert.equal(JSON.parse(ws.sent.at(-1)).type,'finish');r.abort();
});

test('after a long quiet ride a fresh standby can connect without activating for a brief sound',async()=>{
 let now=0;
 const a=client(()=>now,true),r=new a.Recognition();r.start();await tick();
 const idle=a.sockets[0];idle.close();idle.onclose();
 now=46000;
 a.input.receiver.samples(voiceFrame(.1,1280),16000);
 assert.equal(a.sockets.length,2);
 const fresh=a.sockets[1];assert.match(fresh.url,/\/standby\?/);fresh.open();
 assert.deepEqual(fresh.sent,[]);
 a.feed(0,300);assert.deepEqual(fresh.sent,[]);
 a.feed(.1,300);assert.equal(fresh.sent[0],'{"type":"start"}');
 assert.equal(fresh.sent.filter(x=>typeof x==='string').length,1);
 assert.equal(a.sockets.length,2);r.abort();
});

test('buffered onset is sent in order in fewer frames while subsequent mic callbacks are sent immediately',()=>{
 const sent=[];
 class Socket{constructor(){this.readyState=1;this.bufferedAmount=0;}send(data){sent.push(data);}close(){}}
 const stream=new StreamingTranscriber({Socket,setTimer:()=>1,clearTimer(){}});
 const rate=44100;
 const material=Float32Array.from({length:43171},(_,i)=>.24*Math.sin(.04*i));
 const chunks=[];
 for(let i=0;i<material.length;i+=1024)chunks.push(material.subarray(i,i+1024));
 const encode=createPcm16Encoder();
 stream.writeBuffered(chunks,rate);
 assert.equal(sent.length,Math.ceil(material.length/(rate*.1)));
 assert.deepEqual(Buffer.concat(sent),Buffer.from(encode(material,rate)));
 const frames=sent.length;
 stream.write(material.subarray(0,512),rate);
 assert.equal(sent.length,frames+1);
 assert.deepEqual(Buffer.from(sent.at(-1)),Buffer.from(encode(material.subarray(0,512),rate)));
 stream.close();
});

test('temporary streaming failure retries after five seconds instead of blocking the next minute',async()=>{
 let time=0;const a=client(()=>time),r=new a.Recognition();r.start();await tick();a.feed(.1,300);a.sockets[0].open();a.sockets[0].onerror();r.abort();
 time=4000;const waiting=new a.Recognition();waiting.start();await tick();a.feed(.1,300);assert.equal(a.sockets.length,1);waiting.abort();
 time=5001;const retry=new a.Recognition();retry.start();await tick();a.feed(.1,300);assert.equal(a.sockets.length,2);retry.abort();
});

test('streaming ASR carries quota and backoff details without uploading the same audio again',async()=>{
 for(const error of ['service_busy','minute_limit','provider_rate_limited','daily_limit','provider_quota','rate_limited']){
  const a=client(),recognition=new a.Recognition(),errors=[];
  recognition.onerror=event=>errors.push(event);
  recognition.start();await tick();a.feed(.1,300);
  const socket=a.sockets[0];socket.open();socket.event({type:'error',error,retryAfter:7});
  a.feed(0,700);await tick();
  assert.deepEqual(errors,[{error,retryAfter:7}]);assert.equal(a.uploads.length,0);
 }
});
