import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {CloudSpeechPlayer,speechChunks} from './public/cloud-speech.mjs';
import {createChatService,createChatHandler,validateSpeech,speechAudioURL} from './chat-service.mjs';
import {trimSpeechWave} from './speech-stream.mjs';
const wav=readFileSync(new URL('./public/audio/en/lumi-hello.wav',import.meta.url));
const expectedSpeech=trimSpeechWave(wav);
const env={DASHSCOPE_API_KEY:'test-private-key'},input={soul:'lumi',language:'en',text:'I can hear you. Keep talking.'};
const flush=()=>new Promise(r=>setImmediate(r));
test('HTTP speech model settings migrate retired aliases and preserve custom model names',()=>{
 const status=overrides=>createChatService({env:overrides}).status();
 for(const suffix of ['','-latest','-2025-11-27']){
  const s=status({QWEN_ASR_MODEL:'qwen3-asr-flash'+suffix,QWEN_TTS_MODEL:'qwen3-tts-flash'+suffix});
  assert.equal(s.asrModel,'qwen-audio-3.1-asr-flash');assert.equal(s.ttsModel,'qwen-audio-3.1-tts-flash');
 }
 const custom=status({QWEN_ASR_MODEL:'alternate-asr',QWEN_TTS_MODEL:'alternate-tts'});
 assert.equal(custom.asrModel,'alternate-asr');assert.equal(custom.ttsModel,'alternate-tts');
});
test('speech validates bounded text and restricts provider audio URLs',()=>{
 for(const body of [{...input,text:''},{...input,text:'a'.repeat(601)},{...input,soul:'unknown'},{...input,language:'fr'}])assert.throws(()=>validateSpeech(body));
 assert.equal(validateSpeech({...input,language:'zh'}).language,'Chinese');
 for(const url of ['http://127.0.0.1/test.wav','https://example.com/audio.wav','https://dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com.evil.test/x','https://x@dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com/x'])assert.throws(()=>speechAudioURL(url));
 assert.match(speechAudioURL('http://dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com/x.wav'),/^https:/);
});
test('cloud speech preserves persona voices across three languages and keeps credentials out of storage requests',async()=>{
 let request,downloads=0;const service=createChatService({env,fetchImpl:async(url,options)=>{
  if(url.endsWith('/api/v1/services/audio/tts/SpeechSynthesizer')){assert.equal(options.headers.Authorization,'Bearer test-private-key');request=JSON.parse(options.body);assert.equal(request.model,'qwen-audio-3.1-tts-flash');return new Response(JSON.stringify({output:{audio:{url:'https://dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com/file.wav'}}}));}
  downloads++;assert.equal(options.headers,undefined);assert.equal(options.redirect,'error');return new Response(wav);
 }});
 for(const [language,spoken] of [['zh','Chinese'],['en','English'],['ko','Korean']])for(const soul of ['lumi','mori','bori']){
  assert.deepEqual(await service.speech({...input,soul,language}),expectedSpeech);
  if(soul==='mori'){
   assert.equal(request.input.voice,language==='en'?'qwen-audio-3.1-tts-flash-soulpanda-78d14264357345dbb7c5a417bfc4d8df':'qwen-audio-3.1-tts-flash-pandako-9a5d436c173c4bd8ac8b7f7b5a00462d');
   assert.ok(request.input.instruction.startsWith('Speak in '+spoken+'.'));
   assert.equal(request.input.instruction.includes('light Taiwan Mandarin accent'),language==='zh');
  }else{
   assert.equal(request.input.voice,soul==='lumi'?'longanhuan_v3.1':'longanfengyue_v3.1');
   assert.deepEqual(request.input.language_hints,language==='ko'?['ko']:undefined);
   assert.equal(request.input.format,'wav');assert.equal(request.input.sample_rate,24000);
  }
 }
 assert.equal(downloads,9);
 const literal='蜗牛也会休息。';
 await service.speech({...input,soul:'mori',language:'zh',text:literal});
 assert.equal(request.input.text,literal);
 assert.deepEqual(request.input.hot_fix,{pronunciation:[{'休息':'xiu1 xi2'},{'蜗牛':'gua1 niu2'}]});
 await service.speech({...input,soul:'bori',language:'zh',text:literal});
 assert.equal(request.input.hot_fix,undefined);
});
test('speech HTTP route serves non-cacheable WAV and enforces origins and shared budget',async t=>{
 const handler=createChatHandler({env:{...env,QWEN_CONVERSATION_MAX_DAILY_REQUESTS:'1'},fetchImpl:async url=>url.endsWith('/SpeechSynthesizer')?new Response(JSON.stringify({output:{audio:{url:'https://dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com/a.wav'}}})):new Response(wav)});
 const server=http.createServer(async(req,res)=>{if(!await handler(req,res)){res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));const base='http://127.0.0.1:'+server.address().port;
 const send=(origin=base)=>fetch(base+'/api/speech',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(input)});
 assert.equal((await send('https://elsewhere.example')).status,403);assert.equal((await fetch(base+'/api/speech')).status,405);
 const response=await send();assert.equal(response.headers.get('content-type'),'audio/wav');assert.equal(response.headers.get('cache-control'),'no-store');assert.deepEqual(Buffer.from(await response.arrayBuffer()),expectedSpeech);assert.equal((await send()).status,429);
});
test('invalid audio is rejected and provider failures are sanitized',async()=>{
 const service=createChatService({env,fetchImpl:async url=>url.endsWith('/SpeechSynthesizer')?new Response(JSON.stringify({output:{audio:{url:'https://dashscope-result-sgp.oss-ap-southeast-1.aliyuncs.com/a.wav'}}})):new Response('not audio')});
 await assert.rejects(service.speech(input),{code:'invalid_response'});
 const denied=createChatService({env,fetchImpl:async()=>new Response('test-private-key',{status:401})});await assert.rejects(denied.speech(input),{code:'provider_auth'});
});
function playerSetup(fetchImpl=async()=>new Response(wav)){
 const sources=[],contexts=[],requests=[],timers=new Map();let i=0;
 class Context{constructor(){this.state='suspended';this.sampleRate=24000;this.destination={};contexts.push(this);}resume(){this.state='running';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}createBuffer(){return {duration:0};}decodeAudioData(){return Promise.resolve({duration:2});}createBufferSource(){const source={playbackRate:{value:1},connect(){},disconnect(){this.disconnected=true;},start(){this.started=true;},stop(){this.stopped=true;}};sources.push(source);return source;}}
 const player=new CloudSpeechPlayer({Context,fetchImpl:(url,options)=>{requests.push({url,options});return fetchImpl(url,options);},setTimer:(fn,ms)=>{timers.set(++i,{fn,ms});return i;},clearTimer:id=>timers.delete(id)});
 return {player,sources,contexts,requests,timers};
}
test('unlock once, play multiple cloud replies and finish without speechSynthesis',async()=>{
 const a=playerSetup(),states=[];assert.equal(await a.player.prepare(),true);
 for(const text of ['Hello there.','What do you see?','I am still listening.']){
  const promise=a.player.speak(text,{onState:s=>states.push(s)});await flush();assert.equal(states.at(-1),'playing');const source=a.sources.at(-1);assert.equal(source.started,true);source.onended();await promise;assert.equal(states.at(-1),'ended');
 }
 assert.equal(a.contexts.length,1);assert.equal(a.requests.length,3);assert.ok(a.requests.every(r=>r.url==='/api/speech/stream'));assert.equal(a.timers.size,0);a.player.dispose();assert.equal(a.contexts[0].state,'closed');
});
test('stop cancels pending generation and ignores its late response; old cleanup cannot clear new timeout',async()=>{
 let resolve;const a=playerSetup(()=>new Promise(r=>resolve=r));await a.player.prepare();const first=a.player.speak('First');await flush();const firstResolve=resolve;
 const second=a.player.speak('Second');await flush();assert.ok(a.requests[0].options.signal.aborted);firstResolve(new Response(wav));await first;assert.equal(a.timers.size,1);a.player.stop();resolve(new Response(wav));await second;assert.equal(a.sources.filter(s=>s.buffer?.duration===2).length,0);a.player.dispose();
});
test('preparation requires usable playback and only the first PCM request includes the turn ID',async()=>{
 const a=playerSetup();assert.equal(a.player.canPrepareFirstSpeech(),false);
 assert.equal(await a.player.prepare(),true);assert.equal(a.player.canPrepareFirstSpeech(),true);
 a.player.audioSession={playbackMode:'media'};assert.equal(a.player.canPrepareFirstSpeech(),false);
 a.player.native.audio={muted:false};a.player.native.prepared=true;assert.equal(a.player.canPrepareFirstSpeech(),true);
 a.player.native.audio.muted=true;assert.equal(a.player.canPrepareFirstSpeech(),false);a.player.native.audio=null;
 a.player.audioSession=undefined;
 const text=('A little further. ').repeat(38).trim(),parts=speechChunks(text);
 const id=crypto.randomUUID(),play=a.player.speak(text,{firstReplySegment:true,firstSpeechId:id,soul:'bori',language:'en'});
 for(let i=0;i<parts.length;i++){
  await flush();assert.equal(a.requests[i].url,'/api/speech/stream');
  assert.deepEqual(JSON.parse(a.requests[i].options.body),{text:parts[i],soul:'bori',language:'en',...(i===0?{firstSpeechId:id}:{})});
  a.sources.at(-1).onended();
 }
 await play;a.player.dispose();
});
test('an exact opening uses the original packaged voice and a missing file uses the normal PCM request',async()=>{
 for(const missing of [false,true]){
  const a=playerSetup(async url=>missing&&url.startsWith('/audio/')?new Response('',{status:404}):new Response(wav));
  await a.player.prepare();
  const id=crypto.randomUUID(),play=a.player.speak('Mm,',{soul:'mori',language:'en',firstReplySegment:true,firstSpeechId:id});
  await flush();assert.match(a.requests[0].url,/^\/audio\/fast-openings\/mori-en-mm-comma\.wav/);
  assert.equal(a.requests.length,missing?2:1);
  if(missing)assert.deepEqual(JSON.parse(a.requests[1].options.body),{text:'Mm,',soul:'mori',language:'en',firstSpeechId:id});
  a.sources.at(-1).onended();await play;a.player.dispose();
 }
});
test('blocked output reports an actionable state and long replies are split without dropping words',async()=>{
 const a=playerSetup(),states=[];await a.player.speak('Hi',{onState:s=>states.push(s)});assert.equal(states.at(-1),'blocked');assert.equal(a.requests.length,0);
 const text=('A lovely tree. ').repeat(100).trim(),parts=speechChunks(text);assert.ok(parts.length>1);assert.ok(parts.every(p=>p.length<=540));assert.equal(parts.join(' '),text);
});
test('playback cancellation silences its node and does not emit a late ended event',async()=>{
 const a=playerSetup(),states=[];await a.player.prepare();const promise=a.player.speak('Hello',{onState:s=>states.push(s)});await flush();const source=a.sources.at(-1),late=source.onended;a.player.stop();await promise;late();assert.equal(source.stopped,true);assert.deepEqual(states,['loading','playing']);a.player.dispose();
});

test('preloaded introduction plays without a TTS API request and preserves cancellation',async()=>{
 const a=playerSetup(),states=[];await a.player.preload('Hello',{soul:'lumi',language:'ko',source:'/audio/intro/lumi-ko.wav'});assert.equal(a.sources.length,0);await a.player.prepare();
 const playing=a.player.speak('Hello',{soul:'lumi',language:'ko',onState:s=>states.push(s)});await flush();assert.equal(a.requests.length,1);assert.equal(a.requests[0].url,'/audio/intro/lumi-ko.wav');assert.equal(states.at(-1),'playing');a.player.stop();await playing;assert.equal(states.includes('ended'),false);a.player.dispose();
});

test('Web Audio passes through quota reasons and consumes a failed preload without immediately regenerating it',async()=>{
 for(const prefetch of [false,true]){
  for(const streamed of [false,true]){
   const reason=streamed?'provider_rate_limited':'daily_limit',a=playerSetup(async()=>streamed?new Response(JSON.stringify({error:reason,retryAfter:4})+'\n',{headers:{'Content-Type':'application/x-ndjson'}}):new Response(JSON.stringify({error:reason}),{status:429})),events=[];
   await a.player.prepare();if(prefetch)await a.player.preload('Clip');
   await a.player.speak('Clip',{onState:(s,e)=>events.push([s,e?.retryAfter])});
   assert.deepEqual(events,[['loading',undefined],[reason,streamed?4:undefined]]);
   assert.equal(a.requests.length,1);assert.equal(a.timers.size,0);a.player.dispose();
  }
 }
});
test('failed packaged audio falls back to streamed TTS and weather prefetch is cancelled on exit',async()=>{
 let calls=0;const a=playerSetup(async()=>++calls===1?new Response('',{status:404}):new Response(wav));await a.player.prepare();
 await a.player.preload('Hello',{source:'/missing.wav'});const play=a.player.speak('Hello');await flush();assert.equal(a.requests.at(-1).url,'/api/speech/stream');a.sources.at(-1).onended();await play;
 await a.player.preload('Rain is possible.');a.player.cancelPrefetches();assert.ok(a.requests.at(-1).options.signal.aborted);a.player.dispose();
});
