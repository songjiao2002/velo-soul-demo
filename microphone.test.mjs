import {test} from 'node:test';
import {interimTranscript} from './asr-preview.mjs';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {MicrophoneInput,createMicrophoneRecognition,encodeWav} from './public/microphone-asr.mjs';
import {createSpeechDetectorFactory} from './public/speech-detector.mjs';
import {HandsFreeConversation} from './public/hands-free.mjs';
import {LocalEnglish,sameEnglishQuestion,localEnglishEnabled,setLocalEnglishEnabled} from './public/local-english.mjs';
import {IdlePurr} from './public/idle-purr.mjs';
import {validateAudio,createChatService,createChatHandler} from './chat-service.mjs';
const flush=()=>new Promise(r=>setImmediate(r));
const audio=()=> 'data:audio/wav;base64,'+Buffer.from(encodeWav([new Float32Array(16000).fill(.1)],16000)).toString('base64');
const env={DASHSCOPE_API_KEY:'private-test-key'};
test('cloud dictation is the initial setting and the local English trial can be enabled and disabled',()=>{
 const entries=new Map();
 const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
 assert.equal(localEnglishEnabled(storage),false);
 setLocalEnglishEnabled(true,storage);assert.equal(localEnglishEnabled(storage),true);
 setLocalEnglishEnabled(false,storage);assert.equal(localEnglishEnabled(storage),false);
});
test('English early confirmation needs the same complete and unambiguous cloud question',()=>{
 const local='could you name my red bell';
 assert.ok(sameEnglishQuestion(local,'Could you name my red bell?'));
 for(const cloud of ['Could you name my red bell','Could you name my blue bell?','Could you, name my red bell?','Could you name my red bell instead?']){
   assert.equal(sameEnglishQuestion(local,cloud),false);
 }
 for(const text of ["Why don't we turn left?",'What about 3 bells?','What if not today?']){
   assert.equal(sameEnglishQuestion(text,text),false);
 }
});
test('on-device decoder isolates turns, preserves the cloud audio and drops an overloaded turn',()=>{
 class WorkerStub{
   messages=[];
   postMessage(message){this.messages.push(message);}
   emit(data){this.onmessage({data});}
   terminate(){this.closed=true;}
 }
 const local=new LocalEnglish(WorkerStub),worker=local.worker,results=[];
 const receive=(...args)=>results.push(args);
 assert.equal(local.begin(receive),undefined);
 worker.emit({type:'ready'});
 const first=local.begin(receive),pcm=new Float32Array(4800).fill(.25);
 local.write(first,[pcm],48000);
 const audio=worker.messages.at(-1);assert.notEqual(audio.samples.buffer,pcm.buffer);
 assert.equal(audio.rate,48000);assert.equal(audio.samples[0],.25);
 local.finish(first);assert.equal(worker.messages.at(-1).type,'finish');
 const second=local.begin(receive);
 worker.emit({id:first.id,type:'final',text:'stale'});
 worker.emit({id:second.id,type:'partial',text:'my bell'});
 local.write(second,[new Float32Array(48000*3)],48000);
 assert.equal(worker.messages.at(-1).type,'discard');
 worker.emit({id:second.id,type:'final',text:'too late'});
 const third=local.begin(receive);
 worker.emit({id:third.id,type:'final',text:'blue scarf'});
 assert.deepEqual(results,[['my bell',false],['blue scarf',true]]);
 local.close();assert.ok(worker.closed);
});
test('idle purr waits for silence, stays sparse and stops immediately on activity or leaving',()=>{
 let time=0,allowed=true;const sources=[];
 const context={state:'running',sampleRate:24000,createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)}),createBufferSource:()=>{const source={connect(){},disconnect(){},start(){this.started=true;},stop(){this.stopped=true;}};sources.push(source);return source;}};
 const purr=new IdlePurr({session:{context,getOutput:()=>({})},canPlay:()=>allowed,now:()=>time,random:()=>0});
 time=29999;purr.tick();assert.equal(sources.length,0);time=30000;purr.tick();assert.equal(sources.length,1);
 purr.activity();assert.equal(sources[0].stopped,true);time=60000;purr.tick();assert.equal(sources.length,1);
 time=105000;purr.tick();assert.equal(sources.length,2);allowed=false;purr.tick();assert.equal(sources[1].stopped,true);
 time=300000;purr.tick();assert.equal(sources.length,2);allowed=true;purr.tick();assert.equal(sources.length,2);
});
const success=text=>Response.json({output:{text}});

test('recorder WAV resampling produces bounded PCM and server rejects remote or malformed audio',()=>{
 const wav=encodeWav([new Float32Array(48000).fill(.5)],48000);
 assert.equal(wav.length,32044);const b=Buffer.from(wav);assert.equal(b.readInt16LE(44),16384);
 const valid=audio();assert.equal(validateAudio({audio:valid}),valid);
 for(const invalid of ['https://example.com/audio.wav',valid.slice(0,-8),'data:audio/wav;base64,'+Buffer.alloc(100).toString('base64'),valid+'A'.repeat(700000)])assert.throws(()=>validateAudio({audio:invalid}));
 const stereo=Buffer.from(valid.slice(22),'base64');stereo.writeUInt16LE(2,22);assert.throws(()=>validateAudio({audio:'data:audio/wav;base64,'+stereo.toString('base64')}));
});

test('ASR auto-detects language, keeps authorization on server and shares chat quota',async()=>{
 const transcripts=['你好，你听得到吗？','오늘 날씨가 좋아','Hello there. '.repeat(120).trim(),''];
 let calls=0;const service=createChatService({env:{...env,QWEN_CONVERSATION_MAX_DAILY_REQUESTS:'4'},fetchImpl:async(url,options)=>{
  calls++;const body=JSON.parse(options.body);assert.equal(body.model,'qwen-audio-3.1-asr-flash');
  assert.ok(url.endsWith('/api/v1/services/aigc/multimodal-generation/generation'));
  assert.deepEqual(body.parameters,{format:'wav',sample_rate:'16000'});assert.equal(options.headers['X-DashScope-SSE'],'disable');
  assert.equal(body.input.messages[0].content[0].input_audio.data,audio());
  assert.equal(options.headers.Authorization,'Bearer private-test-key');assert.equal(options.redirect,'error');
  return success(transcripts[calls-1]);
 }});
 for(const expected of transcripts){const result=await service.transcribe({audio:audio()});assert.equal(result.text,expected);assert.ok(!JSON.stringify(result).includes(env.DASHSCOPE_API_KEY));}
 await assert.rejects(service.reply({soul:'lumi',language:'en',messages:[{role:'user',content:'Hi'}]}),{code:'daily_limit'});
 assert.equal(calls,4);
});

test('ASR HTTP endpoint enforces same origin, body bounds and sanitized upstream failures',async t=>{
 let calls=0;const handler=createChatHandler({env,fetchImpl:async()=>{calls++;return new Response(JSON.stringify({error:{code:'AccessDenied.Unpurchased',message:'private-test-key'}}),{status:403});}});
 const app=http.createServer(async(req,res)=>{if(!await handler(req,res)){res.statusCode=404;res.end();}});
 await new Promise(r=>app.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>app.close(r)));const base='http://127.0.0.1:'+app.address().port;
 const post=(body,headers={})=>fetch(base+'/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 assert.equal((await fetch(base+'/api/transcribe')).status,405);
 assert.equal((await post({audio:audio()},{Origin:'https://elsewhere.example'})).status,403);
 assert.equal((await post({audio:'not-a-wave'})).status,400);
 assert.equal((await post({audio:'x'.repeat(700000)})).status,413);assert.equal(calls,0);
 const result=await post({audio:audio()});assert.equal(result.status,503);assert.equal(result.headers.get('cache-control'),'no-store');assert.deepEqual(await result.json(),{error:'provider_not_activated'});
});

test('binary and legacy microphone uploads deliver the same samples and language to ASR',async t=>{
 const requests=[];
 const handler=createChatHandler({env,fetchImpl:async(_,options)=>{requests.push(JSON.parse(options.body));return success('안녕하세요.');}});
 const app=http.createServer(handler);
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>app.close(resolve)));
 const url='http://127.0.0.1:'+app.address().port+'/api/transcribe';
 const legacy=audio(),wav=Buffer.from(legacy.slice(22),'base64');
 const sendWave=(body,language='ko')=>fetch(url+'?language='+language,{method:'POST',headers:{'Content-Type':'audio/wav'},body});
 assert.equal((await sendWave(wav)).status,200);
 assert.equal((await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audio:legacy,language:'ko'})})).status,200);
 assert.deepEqual(requests[0],requests[1]);
 assert.deepEqual(requests[0].parameters.language_hints,['ko']);
 assert.equal(requests[0].parameters.vocabulary.서울숲,5);
 assert.equal(requests[0].input.messages[0].content[0].input_audio.data,legacy);
 assert.equal((await sendWave(wav,'invalid')).status,400);
 assert.equal((await sendWave(wav.subarray(0,100))).status,400);
 assert.equal((await sendWave(Buffer.alloc(490001))).status,413);
 assert.equal(requests.length,2);
});

test('ASR cancellation and timeout abort requests without forwarding provider details',async()=>{
 const pending=(_,options)=>new Promise((_,reject)=>{if(options.signal.aborted)reject(Error());else options.signal.addEventListener('abort',()=>reject(Error()));});
 await assert.rejects(createChatService({env,timeoutMs:5,fetchImpl:pending}).transcribe({audio:audio()}),{code:'timeout'});
 const controller=new AbortController();controller.abort();await assert.rejects(createChatService({env,fetchImpl:pending}).transcribe({audio:audio()},{signal:controller.signal}),{code:'cancelled'});
});

function recorder(fetchImpl=async()=>new Response(JSON.stringify({text:'你好'}))){
 const levels=[],calls=[];
 const input={onLevel:v=>levels.push(v),attach:async r=>{input.receiver=r;},detach:r=>{if(input.receiver===r)input.receiver=null;},release(){this.receiver=null;}};
 const Recognition=createMicrophoneRecognition({input,fetchImpl:(url,options)=>{calls.push({url,...options});return fetchImpl(url,options);}});
 const feed=(value,ms)=>{
  for(let n=0;n<ms/100;n++)input.receiver?.samples(Float32Array.from({length:1600},(_,i)=>value*Math.sin(2*Math.PI*230*i/16000)),16000);
 };
 return {input,Recognition,feed,levels,calls};
}
test('phone capture starts within one short batch and commits a settled question while the microphone still covers a breath',async()=>{
 const source=await readFile(new URL('./public/mic-worklet.js',import.meta.url),'utf8');
 for(const [rate,question] of [[16000,'Are you ready?'],[44100,'같이 갈까?'],[48000,'准备好了吗？']]){
  let clock=0,samples=0,first,onset,commit,ending,socket,worklet;
  class Socket{readyState=1;bufferedAmount=0;constructor(){socket=this;}close(){}
   send(data){if(typeof data==='string'&&JSON.parse(data).type==='finish')commit=clock;}}
  const input={attach:async()=>{},detach(){},onLevel(){}};
  const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){},now:()=>clock});
  const r=new R();r.onspeechstart=()=>onset=clock;r.onspeechend=()=>ending=clock;r.onturncandidate=()=>true;r.start();
  runInNewContext(source,{sampleRate:rate,AudioWorkletProcessor:class{port={postMessage:pcm=>{first??=clock;r.samples(pcm,rate);}};},
   registerProcessor:(_,Processor)=>{worklet=new Processor();}});
  const quantum=amp=>{
   const waveform=Float32Array.from({length:128},(_,i)=>amp*Math.sin(2*Math.PI*185*(samples+i)/rate));
   samples+=waveform.length;clock=samples/rate*1000;worklet.process([[waveform]]);
  };
  while(clock<640)quantum(.09);
  const release=clock;
  const partial=text=>socket.onmessage({data:JSON.stringify({type:'partial',text})});
  partial(question.slice(0,-1));partial(question);
  while(clock<release+680&&!ending)quantum(0);
  assert.ok(first<=16);assert.ok(onset>=110&&onset<150);
  // Short CJK questions may be too short for a stable wording signal. They
  // keep their previous, cautious commit interval.
  assert.ok(commit-release<=(question.length>=10?160:240),rate+' Hz');
  assert.ok(ending>commit&&ending-release>=230);
  r.abort();
 }
});
test('immediate post-playback words retain their onset; echo, silence and a click cannot start a chat',async()=>{
 for(const [language,reply,heard,voicedMs,expected] of [
  ['en','Ready to go?','No.',160,true],['ko','같이 갈까?','응.',160,true],['zh','慢慢走吧。','好。',160,true],
  ['en','Ready to go?','Ready to go?',220,false],['ko','같이 갈까?','같이 갈까?',220,false],
  ['zh','慢慢走吧。','慢慢走吧。',220,false],['en','Ready?','Ready?',60,false]
 ]){
  let playback,confirmed=0,uploads=0,samples;
  const a=recorder(async(_url,options)=>{uploads++;samples=new DataView(options.body.buffer,options.body.byteOffset,options.body.byteLength);return Response.json({text:heard});});
  const session=new HandsFreeConversation({Recognition:a.Recognition,onTranscript:(_text,final)=>{if(final)confirmed++;},
   fetchImpl:async()=>Response.json({soul:'mori',reply:'Okay.'}),speak:(_text,_lang,_soul,cb)=>{playback=cb;}});
  session.start('mori',language);await flush();a.feed(0,100);session.announce(reply,language);
  playback('playing');playback('ended');await flush();assert.ok(a.input.receiver,'the next listener is attached');
  const feed=(ms,amp)=>{for(let n=0;n<ms;n+=20)a.input.receiver?.samples(Float32Array.from({length:320},(_,i)=>amp*Math.sin(2*Math.PI*200*i/16000)),16000);};
  feed(Math.min(voicedMs,100),.08);assert.equal(a.input.receiver.speech,undefined,'the playback guard alone cannot activate ASR');
  feed(Math.max(0,voicedMs-100),.08);feed(720,0);await flush();
  assert.equal(confirmed,Number(expected));assert.equal(session.histories.mori.filter(m=>m.role==='user').length,Number(expected));
  assert.equal(uploads,voicedMs<100?0:1);
  if(expected)assert.ok(Math.abs(samples.getInt16(44+12*2,true))>100,'the start of the immediate answer was retained');
  session.stop();
 }
});
test('actual PCM triggers listening, level meter, one transcription after silence; quiet input sends nothing',async()=>{
 const a=recorder(),r=new a.Recognition(),states=[],transcripts=[];r.onstart=()=>states.push('started');r.onquiet=()=>states.push('quiet');r.onspeechstart=()=>states.push('speech');r.ontranscribing=()=>states.push('transcribing');r.onresult=e=>transcripts.push(e.results[0][0].transcript);
 r.start();await flush();assert.deepEqual(states,[]);a.feed(0,9000);assert.deepEqual(states,['started','quiet']);assert.equal(a.calls.length,0);
 a.feed(.08,600);assert.ok(a.levels.at(-1)>.5);a.feed(0,1100);await flush();assert.equal(a.calls.length,1);assert.deepEqual(transcripts,['你好']);assert.ok(states.includes('transcribing'));
 assert.equal(a.calls[0].url,'/api/transcribe?language=auto');assert.equal(a.calls[0].headers['Content-Type'],'audio/wav');validateAudio({audio:Buffer.from(a.calls[0].body)});assert.equal(r.active,false);
});
test('a short click is not uploaded; continuous audio is capped; stopping ignores late recognition',async()=>{
 let resolve;const a=recorder(()=>new Promise(r=>resolve=r)),r=new a.Recognition();let results=0;r.onresult=()=>results++;r.start();await flush();a.feed(.1,100);a.feed(0,1200);assert.equal(a.calls.length,0);
 a.feed(.1,16000);assert.equal(a.calls.length,1);assert.ok(a.calls[0].body.length<=490000);
 r.abort();assert.equal(a.calls[0].signal.aborted,true);resolve(new Response(JSON.stringify({text:'late'})));await flush();assert.equal(results,0);
});
test('long file-backed speech is recorded across bounded parts and delivered once in recording order',async()=>{
 for(const [first,second,full] of [
  ['We should stop by the river','the river and get water.','We should stop by the river and get water.'],
  ['We should stop by the riv','the river and get water.','We should stop by the river and get water.'],
  ['우리 바람을 느껴','바람을 느껴 보고 싶어.','우리 바람을 느껴 보고 싶어.'],
  ['자전거를 타','타고 갈게.','자전거를 타고 갈게.'],
  ['我们一起去河边','去河边看看吧。','我们一起去河边看看吧。']
 ]){
  const resolvers=[],a=recorder(()=>new Promise(resolve=>resolvers.push(resolve))),r=new a.Recognition(),final=[];
  let endings=0;r.onspeechend=()=>endings++;r.onresult=e=>{if(e.results[0].isFinal)final.push(e.results[0][0].transcript);};
  r.start();await flush();a.feed(.08,15300);
  assert.equal(endings,0);assert.equal(a.calls.length,1);assert.equal(r.active,true);
  a.feed(0,800);assert.equal(endings,1);assert.equal(a.calls.length,2);
  for(const call of a.calls)assert.doesNotThrow(()=>validateAudio({audio:Buffer.from(call.body)}));
  resolvers[1](Response.json({text:second}));await flush();assert.deepEqual(final,[]);
  resolvers[0](Response.json({text:first}));await flush();assert.deepEqual(final,[full]);assert.equal(r.active,false);
 }
});
test('live ASR moves to the next segment without ending the turn or talking over a short breath',async()=>{
 const sockets=[],interims=[],finals=[];
 class Socket{
  constructor(){sockets.push(this);this.readyState=1;this.bufferedAmount=0;}
  send(frame){if(typeof frame==='string'&&JSON.parse(frame).type==='finish')this.finishes=(this.finishes||0)+1;}
  close(){this.readyState=3;}
  event(type,text){this.onmessage({data:JSON.stringify({type,text})});}
 }
 const input={onLevel(){},attach:async()=>{},detach(){}};
 const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){},fetchImpl:()=>assert.fail('live ASR should cover the entire turn')});
 const r=new R();r.onresult=e=>{const result=e.results[0];(result.isFinal?finals:interims).push(result[0].transcript);};r.start();
 const frame=new Float32Array(320).map((_,i)=>.08*Math.sin(2*Math.PI*185*i/16000));
 const quiet=new Float32Array(320),feed=(ms,pcm)=>{for(let n=0;n<ms;n+=20)r.samples(pcm,16000);};
 feed(12100,frame);feed(200,quiet);
 assert.equal(sockets.length,1);assert.equal(sockets[0].finishes,1);
 sockets[0].event('final','Slow');assert.deepEqual(finals,[]);
 feed(500,frame);assert.equal(sockets.length,2);sockets[1].event('partial','slow please');
 assert.equal(interims.at(-1),'Slow slow please');
 feed(600,quiet);sockets[1].event('final','slow please.');
 assert.deepEqual(finals,['Slow slow please.']);
});
test('routine speech can finalize in the cloud during a breath without answering over a correction',()=>{
 for(const continues of [true,false]){
  const sockets=[],finals=[];
  class Socket{
   constructor(){this.readyState=1;this.bufferedAmount=0;sockets.push(this);}
   send(data){if(typeof data==='string'&&JSON.parse(data).type==='finish')this.committed=true;}
   close(){this.readyState=3;}
   event(type,text){this.onmessage({data:JSON.stringify({type,text})});}
  }
  const input={onLevel(){},attach:async()=>{},detach(){}};
  const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){},fetchImpl:()=>assert.fail('no batch retry')});
  const r=new R();r.start();r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000)),quiet=new Float32Array(320);
  const feed=(ms,frame)=>{for(let n=0;n<ms;n+=20)r.samples(frame,16000);};
  feed(640,voice);sockets[0].event('partial','Can we take a break?');feed(220,quiet);
  assert.ok(sockets[0].committed);assert.equal(r.finalizing,undefined);
  sockets[0].event('final','Can we take a break?');assert.deepEqual(finals,[]);
  if(continues){feed(480,voice);assert.equal(sockets.length,2);}
  feed(600,quiet);
  if(continues)sockets[1].event('final','Actually, keep going.');
  assert.deepEqual(finals,[continues?'Can we take a break? Actually, keep going.':'Can we take a break?']);
  assert.equal(sockets.length,continues?2:1);
 }
});

function mandarinEndpoint(t,{early=false}={}){
  const sockets=[],finals=[],uploads=[];
  const input={onLevel(){},attach:async r=>{input.receiver=r;},detach:r=>{if(input.receiver===r)input.receiver=null;}};
  let ended=0,continued=0,motor=false;
  class Socket{
    constructor(){this.readyState=1;this.bufferedAmount=0;sockets.push(this);}
    send(data){if(typeof data==='string')this.finish=JSON.parse(data).type==='finish';}
    close(){this.readyState=3;}
    event(type,text){this.onmessage?.({data:JSON.stringify({type,text})});}
  }
  const detector=()=>({observe(data){const audible=Math.abs(data[3])>.001;return {onset:audible&&!motor,continuing:audible};},destroy(){}});
  const R=createMicrophoneRecognition({input,Socket,createDetector:detector,location:new URL('https://ride.test'),
    fetchImpl:async(_,opts)=>{uploads.push(opts.body);return Response.json({text:'我刚才握着车把。'});}});
  const r=new R();r.inputLanguage='zh';r.onturncandidate=()=>early;r.onturncontinued=()=>continued++;
  r.onspeechend=()=>{ended++;r.stop();};
  r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*210*i/16000));
  const quiet=new Float32Array(320);
  function feed(ms,sound=false){for(let i=0;i<ms;i+=20)input.receiver?.samples(sound?voice:quiet,16000);}
  r.start();t.after(()=>r.abort());feed(650,true);
  sockets[0].event('partial','刚才过弯时，我双手一直握着车把。');
  return {r,sockets,finals,uploads,input,feed,get ended(){return ended;},get continued(){return continued;},motor(){motor=true;}};
}

test('a cut-off Mandarin commit keeps the rest of the same utterance and corrects only the cut-off syllable',t=>{
  for(const [first,second,expected] of [
    ['我双手一直握着车把，喜——','心里没那么紧张了。','我双手一直握着车把，心里没那么紧张了。'],
    ['我双手一直握着车把，吸——','心里没那么紧张了。','我双手一直握着车把，心里没那么紧张了。'],
    ['我双手一直握着车把，不——','想松手。','我双手一直握着车把，不想松手。'],
    ['我想买，三——','个就够了。','我想买，三个就够了。'],
    ['我一直握着车把，兔——','车把，突然放松了。','我一直握着车把，突然放松了。'],
    ['我说的是开心，开心——','得很。','我说的是开心，开心得很。']
  ]){
    const a=mandarinEndpoint(t);a.feed(620);
    assert.ok(a.sockets[0].finish);assert.equal(a.ended,0);
    a.sockets[0].event('final',first);assert.deepEqual(a.finals,[]);
    a.feed(400,true);assert.equal(a.sockets.length,2);assert.equal(a.continued,1);
    a.feed(600);a.sockets[1].event('final',second);
    assert.deepEqual(a.finals,[expected]);assert.equal(a.ended,1);assert.equal(a.input.receiver,null);
  }
});

test('a clean Mandarin final ends immediately, motor carryover opens no second stream, and stop and failed streams release capture',async t=>{
  const full='我双手一直握着车把。';
  const clean=mandarinEndpoint(t);clean.feed(600);clean.sockets[0].event('final',full);
  assert.deepEqual(clean.finals,[full]);assert.equal(clean.ended,1);assert.equal(clean.input.receiver,null);
  const noise=mandarinEndpoint(t,{early:true});noise.feed(240);
  assert.ok(noise.sockets[0].finish);noise.sockets[0].event('final',full);noise.motor();noise.feed(1200,true);
  assert.deepEqual(noise.finals,[full]);assert.equal(noise.sockets.length,1);assert.equal(noise.continued,0);
  const stopped=mandarinEndpoint(t);stopped.feed(600);stopped.r.stop();assert.equal(stopped.input.receiver,null);
  stopped.sockets[0].event('final',full);assert.deepEqual(stopped.finals,[full]);
  const aborted=mandarinEndpoint(t);aborted.feed(600);aborted.r.abort();aborted.sockets[0].event('final',full);
  assert.equal(aborted.input.receiver,null);assert.deepEqual(aborted.finals,[]);
  const failed=mandarinEndpoint(t);failed.feed(600);failed.sockets[0].event('error');
  assert.equal(failed.input.receiver,null);await flush();assert.equal(failed.uploads.length,1);assert.deepEqual(failed.finals,['我刚才握着车把。']);
});
test('a real ending at a segment boundary uses only one upload, and a route change discards a pending segment',async()=>{
 const resolvers=[],a=recorder(()=>new Promise(resolve=>resolvers.push(resolve))),r=new a.Recognition(),finals=[];
 r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
 r.start();await flush();a.feed(.08,12400);a.feed(0,300);
 assert.equal(a.calls.length,1);assert.equal(r.finalizing,undefined);
 r.resetCapture();assert.equal(a.calls[0].signal.aborted,true);
 resolvers[0](Response.json({text:'old route'}));await flush();assert.deepEqual(finals,[]);
 a.feed(.08,12400);a.feed(0,1000);assert.equal(a.calls.length,2);
 resolvers[1](Response.json({text:'새 기기로 말했어.'}));await flush();assert.deepEqual(finals,['새 기기로 말했어.']);
});
test('open chat can prepare before the real endpoint, correct a late ASR word, and keep both sides of a breath',()=>{
 for(const continued of [true,false]){
  const sockets=[],finals=[],candidates=[];let resumed=0;
  class Socket{
   readyState=1;bufferedAmount=0;
   constructor(){sockets.push(this);}
   send(data){if(typeof data==='string'&&JSON.parse(data).type==='finish')this.committed=true;}
   close(){this.readyState=3;}
   event(type,text){this.onmessage({data:JSON.stringify({type,text})});}
  }
  const input={onLevel(){},attach:async()=>{},detach(){}};
  const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){},fetchImpl:()=>assert.fail('unnecessary upload')});
  const r=new R();r.start();
  r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  r.onturncandidate=text=>{candidates.push(text);return true;};r.onturncontinued=()=>resumed++;
  const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000)),quiet=new Float32Array(320);
  const feed=(ms,frame)=>{for(let n=0;n<ms;n+=20)r.samples(frame,16000);};
  feed(640,voice);sockets[0].event('partial','I like the sound');sockets[0].event('partial','I like the sound.');
  assert.deepEqual(candidates,['I like the sound.'],'stable wording can prepare while the mic is still open');
  feed(220,quiet);assert.equal(sockets[0].committed,true);
  sockets[0].event('partial','I like that sound.');assert.equal(candidates.at(-1),'I like that sound.');
  sockets[0].event('final','I like that sound.');
  feed(260,quiet);assert.equal(r.finalizing,undefined);assert.deepEqual(finals,[]);
  if(continued){
   feed(500,voice);assert.equal(sockets.length,2);assert.ok(resumed);
   sockets[1].event('partial','Actually it was the bell.');
   feed(600,quiet);sockets[1].event('final','Actually it was the bell.');
  }else feed(160,quiet);
  assert.deepEqual(finals,[continued?'I like that sound. Actually it was the bell.':'I like that sound.']);
 }
});
test('a lagging English question can finish upstream during a breath without losing the next clause',()=>{
 const sockets=[],finals=[],input={onLevel(){},attach:async()=>{},detach(){}};
 class Socket{
  readyState=1;bufferedAmount=0;
  constructor(){sockets.push(this);}
  send(frame){if(typeof frame==='string'&&JSON.parse(frame).type==='finish')this.finished=true;}
  close(){this.readyState=3;}
  event(type,text){this.onmessage({data:JSON.stringify({type,text})});}
 }
 const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){}});
 const r=new R();r.inputLanguage='en';r.onturncandidate=()=>true;
 r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
 r.start();
 const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000)),quiet=new Float32Array(320);
 const feed=(ms,frame)=>{for(let n=0;n<ms;n+=20)r.samples(frame,16000);};
 feed(640,voice);sockets[0].event('partial','What should we call');
 feed(260,voice);feed(220,quiet);
 assert.equal(sockets[0].finished,true);
 sockets[0].event('final','What should we call my bell?');
 assert.deepEqual(finals,[]);
 feed(400,voice);feed(640,quiet);sockets[1].event('final','Actually my basket.');
 assert.deepEqual(finals,['What should we call my bell? Actually my basket.']);
});
test('a short turn after a reply commits clean audio early but waits for the full utterance',()=>{
 function capture(language,context){
  const sockets=[],finals=[],candidates=[];
  let continued=0;
  class Socket{
   readyState=1;bufferedAmount=0;
   constructor(){sockets.push(this);}
   send(frame){if(typeof frame==='string'&&JSON.parse(frame).type==='finish')this.committed=true;}
   close(){this.readyState=3;}
   event(type,fields){this.onmessage?.({data:JSON.stringify({type,...fields})});}
  }
  const input={onLevel(){},attach:async()=>{},detach(){}};
  const createDetector=()=>({observe(frame){const voice=frame.some(v=>Math.abs(v)>.01);return {onset:voice,continuing:voice};},destroy(){}});
  const R=createMicrophoneRecognition({input,Socket,createDetector,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){}});
  const r=new R();r.inputLanguage=language;r.getReplyContext=()=>context;
  r.onturncandidate=text=>{candidates.push(text);return true;};
  r.onturncontinued=()=>continued++;
  r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  r.start();
  const feed=(ms,volume=0)=>{
   const block=Float32Array.from({length:320},(_,i)=>volume*Math.sin(2*Math.PI*185*i/16000));
   for(let n=0;n<ms;n+=20)r.samples(block,16000);
  };
  feed(180,.08);sockets[0].event('ready',{prepareReply:true});feed(240,.08);
  return {r,feed,sockets,finals,candidates,get continued(){return continued;}};
 }
 const history={history:[{role:'user',content:'How about a break?'},{role:'assistant',content:'I could use a minute.'}]};
 const offer={history:[],context:{playedInvitation:{line:'Should we try the café?'}}};
 for(const [setup,corrected] of [[history,false],[offer,true]]){
  const run=capture('en',setup);
  const {r,feed,sockets,finals,candidates}=run;
  feed(220);assert.equal(sockets[0].committed,true);
  sockets[0].event('final',{text:'Why?'});
  assert.deepEqual(candidates,['Why?']);feed(240);
  assert.equal(r.finalizing,undefined);assert.deepEqual(finals,[]);assert.equal(sockets.length,1);
  if(corrected){
   feed(400,.08);assert.equal(sockets.length,2);assert.ok(run.continued);
   feed(600);assert.deepEqual(finals,[],'the final for the new audio is still required');
   sockets[1].event('final',{text:'Actually, let’s ride on.'});
  }else feed(140);
  assert.deepEqual(finals,[corrected?'Why? Actually, let’s ride on.':'Why?']);r.abort();
 }
 for(const [lang,context,ambient,preview] of [
  ['en',{history:[]},0,''],['en',{context:{invitedPlaceId:'unheard'}},0,''],
  ['en',history,.0035,''],['en',history,0,'because'],['ko',offer,0,''],['zh',offer,0,'']
 ]){
  const {r,feed,sockets}=capture(lang,context);
  if(preview)sockets[0].event('partial',{text:preview});
  feed(240,ambient);assert.ok(!sockets[0].committed,lang+' '+preview+' '+ambient);r.abort();
 }
});
test('a real short reply protects a quiet second word and rejects engine and wind as continuations at phone sample rates',async()=>{
 async function recording(path){
  const wav=await readFile(new URL(path,import.meta.url)),offset=wav.indexOf('data',36)+8;
  const pcm=Float32Array.from({length:wav.readUInt32LE(offset-4)/2},(_,i)=>wav.readInt16LE(offset+i*2)/32768);
  return {pcm,rate:wav.readUInt32LE(24)};
 }
 const [voice,engine,wind,model]=await Promise.all([recording('./public/audio/fast-openings/bori-en-thanks.wav'),
  recording('./qa/ride-voice/fixtures/engine.wav'),recording('./qa/ride-voice/fixtures/wind.wav'),
  readFile(new URL('./public/vendor/rnnoise/rnnoise.wasm',import.meta.url)).then(createSpeechDetectorFactory)]);
 const spokenEnd=(voice.pcm.findLastIndex(v=>Math.abs(v)>.006)+1)/voice.rate,voiceGain=.025/Math.max(...voice.pcm);
 for(const rate of [16000,44100,48000])for(const detector of [model,undefined])for(const next of [engine,wind,voice]){
  let time=0;const sockets=[],finals=[],block=Math.ceil(rate*.01/128)*128;
  class Socket{
   readyState=1;bufferedAmount=0;
   constructor(){sockets.push(this);}
   send(frame){if(typeof frame==='string'&&JSON.parse(frame).type==='finish')this.commitAt=time;}
   close(){this.readyState=3;}
   event(type,fields){this.onmessage?.({data:JSON.stringify({type,...fields})});}
  }
  const R=createMicrophoneRecognition({input:{onLevel(){},async attach(){},detach(){}},Socket,createDetector:detector,
   location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){},fetchImpl:()=>assert.fail('unexpected batch retry')});
  const r=new R();r.inputLanguage='en';r.getReplyContext=()=>({history:[{role:'assistant',content:'Ready?'}]});
  r.onturncandidate=()=>true;r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};r.start();
  const correction=next===voice;
  for(let pos=0;pos<rate*2.7;pos+=block){
   const frame=Float32Array.from({length:block},(_,i)=>{
    const t=(pos+i)/rate-.3,second=t-spokenEnd-.26;
    const sample=second>=0&&second<.65?next.pcm[Math.floor((second+(correction?0:.25))*next.rate)]||0:0;
    return (voice.pcm[Math.floor(t*voice.rate)]||0)+sample*(correction?voiceGain:1);
   });
   time=(pos+block)/rate-.3-spokenEnd;r.samples(frame,rate);
   for(const [i,socket] of sockets.entries()){
    if(!socket.ready){socket.ready=true;socket.event('ready',{prepareReply:true});}
    if(socket.commitAt!==undefined&&!socket.done&&time-socket.commitAt>.07){
     socket.done=true;
     socket.event('final',{text:i?'Again.':(!detector&&correction?'Thanks. Again.':'Thanks.')});
    }
   }
  }
  const tag=[rate,detector?'RNNoise':'fallback',correction?'speech':next===wind?'wind':'engine'].join(' ');
  assert.equal(sockets.length,detector&&correction?2:1,tag);
  assert.deepEqual(finals,[correction?'Thanks. Again.':'Thanks.'],tag);
  if(detector)assert.ok(sockets[0].commitAt<.25,tag+' first audio is submitted early');
  else if(correction)assert.ok(sockets[0].commitAt>1,tag+' both words reached the sole cloud turn');
  r.abort();
 }
});
test('cloud recognition completes the hands-free loop without browser SpeechRecognition',async()=>{
 const a=recorder(),states=[],spoken=[],timers=new Map();let id=0;
 const session=new HandsFreeConversation({Recognition:a.Recognition,releaseInput:()=>a.input.release(),getContext:()=>({}),fetchImpl:async(_,options)=>{
  assert.equal(JSON.parse(options.body).language,'en');return new Response(JSON.stringify({soul:'lumi',reply:'I can hear you.'}));
 },onState:s=>states.push(s),speak:(text,lang,soul,callback)=>{assert.equal(a.input.receiver,null);spoken.push({text,callback});},setTimer:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimer:i=>timers.delete(i)});
 session.start('lumi','en');assert.equal(session.state,'starting');await flush();a.feed(.08,700);a.feed(0,1100);await flush();await flush();
 assert.deepEqual(states.slice(-4),['hearing','transcribing','thinking','synthesizing']);assert.equal(spoken[0].text,'I can hear you.');
 spoken[0].callback('ended');await flush();a.feed(0,100);assert.equal(session.state,'listening');
 session.stop();assert.equal(a.input.receiver,null);
});

test('background hum and broadband hiss never upload hallucinated thanks; spoken thanks remains valid',async()=>{
 const a=recorder(async()=>new Response(JSON.stringify({text:'Thank you.'}))),r=new a.Recognition(),results=[];
 r.onresult=e=>results.push(e.results[0][0].transcript);r.start();await flush();
 a.feed(.004,16000);
 let seed=42;
 for(let n=0;n<160;n++){
  const data=Float32Array.from({length:1600},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed/4294967296*2-1)*.07;});
  a.input.receiver?.samples(data,16000);
 }
 a.feed(0,1000);assert.equal(a.calls.length,0);assert.deepEqual(results,[]);
 // A voiced utterance with a varying envelope must still reach the recognizer.
 for(let n=0;n<6;n++)a.input.receiver?.samples(Float32Array.from({length:1600},(_,i)=>Math.sin(2*Math.PI*180*i/16000)*(.06+n*.008)),16000);
 a.feed(0,800);await flush();assert.equal(a.calls.length,1);assert.deepEqual(results,['Thank you.']);r.abort();
});

test('a steady soft motor tone stays local while a quieter syllable with a varying envelope triggers speech',async()=>{
 const a=recorder(),r=new a.Recognition();let starts=0;
 r.onspeechstart=()=>starts++;
 r.start();await flush();
 let offset=0;
 function feedFrames(frames,amplitude){
  for(let n=0;n<frames;n++){
   const frame=Float32Array.from({length:320},(_,i)=>amplitude(n)*Math.sin(2*Math.PI*250*(offset+i)/16000));
   offset+=frame.length;r.samples(frame,16000);
  }
 }
 feedFrames(60,()=>.007);
 feedFrames(20,()=>0);
 assert.equal(starts,0);assert.equal(a.calls.length,0);
 feedFrames(12,n=>[.0062,.0075,.0092,.0079][n%4]);
 assert.equal(starts,1);
 feedFrames(40,()=>0);
 assert.equal(a.calls.length,1);r.abort();
});

test('cycling rumble and a click stay local at common sample rates, while a quiet short word reaches ASR',async()=>{
 for(const rate of [16000,44100,48000]){
  const a=recorder(),r=new a.Recognition(),results=[];
  r.onresult=e=>results.push(e.results[0][0].transcript);r.start();await flush();
  const frame=Math.round(rate*.02);let offset=0,seed=19;
  const feed=(samples,kind)=>{
   for(let n=0;n<samples;n++){
    const pcm=Float32Array.from({length:frame},(_,i)=>{
      const t=(offset+i)/rate;
      if(kind==='wind')return .09*Math.sin(2*Math.PI*42*t)+.035*Math.sin(2*Math.PI*61*t)+.02;
      if(kind==='hiss'){
       seed=(Math.imul(seed,1664525)+1013904223)>>>0;
       return (seed/4294967296*2-1)*.06;
      }
      if(kind==='click')return i<5?.8:0;
      if(kind==='short')return .025*Math.sin(2*Math.PI*195*t)+.013*Math.sin(2*Math.PI*390*t);
      return 0;
    });
    offset+=frame;r.samples(pcm,rate);
   }
  };
  feed(100,'wind');feed(100,'hiss');feed(1,'click');feed(40,'silence');
  assert.equal(a.calls.length,0,rate+' Hz noise gate');
  feed(7,'short');feed(17,'silence');assert.equal(a.calls.length,0);
  feed(1,'silence');await flush();
  assert.equal(a.calls.length,1,rate+' Hz 140 ms utterance');
  assert.deepEqual(results,['你好']);
 }
});

test('a provider result without confirmed speech cannot become a user message',async()=>{
 const a=recorder(),r=new a.Recognition(),results=[],errors=[];r.onresult=e=>results.push(e);r.onerror=e=>errors.push(e.error);
 r.start();await flush();a.feed(0,500);r.deliver('Thank you.');assert.deepEqual(results,[]);assert.deepEqual(errors,['no-speech']);
});

test('file transcription exposes the server retry interval even when it is only in a header',async()=>{
 const a=recorder(async()=>Response.json({error:'minute_limit'},{status:429,headers:{'Retry-After':'12'}}));
 const r=new a.Recognition(),errors=[];
 r.onerror=event=>errors.push(event);
 r.start();await flush();a.feed(.08,700);a.feed(0,1100);await flush();
 assert.deepEqual(errors,[{error:'minute_limit',retryAfter:12}]);
});

test('wind and steady low motor noise stay local while faint syllables above the rumble form one complete turn',async()=>{
 const a=recorder(),r=new a.Recognition(),rate=48000,size=1024;
 let offset=0,starts=0;
 r.onspeechstart=()=>starts++;r.start();await flush();
 function feed(count,voice=()=>0){
  for(let n=0;n<count;n++){
   const frame=Float32Array.from({length:size},(_,i)=>{
    const t=(offset+i)/rate;
    return .035*Math.sin(2*Math.PI*44*t)+.014*Math.sin(2*Math.PI*67*t)
      +.0015*Math.sin(2*Math.PI*610*t)+voice(t,n);
   });
   offset+=size;r.samples(frame,rate);
  }
 }
 const syllables=(t,n)=>(.005+.00275*Math.sin(n*.73))*Math.sin(2*Math.PI*850*t);
 feed(60);assert.equal(starts,0);
 feed(20,syllables);assert.equal(starts,1);
 feed(14);assert.equal(a.calls.length,0);
 feed(14,syllables);assert.equal(a.calls.length,0);
 feed(42);await flush();
 assert.equal(starts,1);assert.equal(a.calls.length,1);
});

test('a faint initial fragment is buffered through hesitation and included in the uploaded waveform',async()=>{
 const a=recorder(),r=new a.Recognition(),rate=16000,size=320;
 r.start();await flush();
 function feed(count,amplitude,frequency){
  for(let n=0;n<count;n++)r.samples(Float32Array.from({length:size},(_,i)=>amplitude*Math.sin(2*Math.PI*frequency*(n*size+i)/rate)),rate);
 }
 feed(5,0,0);feed(2,.002,800);feed(26,0,0);
 assert.equal(a.calls.length,0);
 feed(18,.06,250);feed(40,0,0);await flush();
 assert.equal(a.calls.length,1);
 const wav=Buffer.from(a.calls[0].body);
 const fragment=Array.from({length:size},(_,i)=>Math.abs(wav.readInt16LE(44+2*(rate*.1+i))));
 assert.ok(Math.max(...fragment)>45,'quiet prefix is present before the main voice');
});

function fakeAudio(){
 const contexts=[],tracks=[],processors=[];
 class Context{constructor(){this.state='running';this.sampleRate=48000;this.destination={};contexts.push(this);}resume(){return Promise.resolve();}close(){this.closed=true;return Promise.resolve();}createMediaStreamSource(){return {connect(){},disconnect(){}};}createGain(){return {gain:{},connect(){},disconnect(){}};}createScriptProcessor(){const p={connect(){},disconnect(){this.disconnected=true;}};processors.push(p);return p;}}
 const stream=()=>{const track={stop(){this.stopped=true;},addEventListener(){}};tracks.push(track);return {getTracks:()=>[track]};};
 return {Context,contexts,tracks,processors,stream};
}
test('microphone keeps one stream between turns and releases tracks/context on exit',async()=>{
 const a=fakeAudio();let grants=0;const input=new MicrophoneInput({Context:a.Context,WorkletNode:null,mediaDevices:{getUserMedia:async options=>{assert.equal(options.audio.echoCancellation,true);assert.equal(options.audio.noiseSuppression,true);assert.equal(options.audio.autoGainControl,false);grants++;return a.stream();}}});
 let samples=0;const receiver={active:true,samples:()=>samples++,fail:()=>{}};await input.attach(receiver);a.processors[0].onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(2048)}});assert.equal(samples,1);
 input.detach(receiver);await input.attach(receiver);assert.equal(grants,1);input.release();assert.ok(a.tracks[0].stopped);assert.ok(a.contexts[0].closed);assert.equal(a.processors[0].onaudioprocess,null);
});
test('leaving before microphone permission resolves releases a late stream',async()=>{
 const a=fakeAudio();let grant;const input=new MicrophoneInput({Context:a.Context,mediaDevices:{getUserMedia:()=>new Promise(r=>grant=r)}});
 const receiver={active:true},pending=input.attach(receiver);receiver.active=false;input.release();grant(a.stream());await pending;assert.ok(a.tracks[0].stopped);assert.ok(a.contexts[0].closed);assert.equal(input.receiver,null);
});

test('AudioWorklet path delivers PCM and resumes a briefly suspended audio device',async()=>{
 const a=fakeAudio();let processor,loaded,failed;
 class Context extends a.Context{constructor(){super();this.audioWorklet={addModule:async url=>{loaded=url;}};}}
 class Node{constructor(){this.port={};processor=this;}connect(){}disconnect(){this.disconnected=true;}}
 const input=new MicrophoneInput({Context,WorkletNode:Node,mediaDevices:{getUserMedia:async()=>a.stream()}});
 let received;const receiver={active:true,samples:(data,rate)=>{received={data,rate};},fail:code=>failed=code};await input.attach(receiver);
 const pcm=new Float32Array(2048);processor.port.onmessage({data:pcm});assert.equal(received.data,pcm);assert.equal(received.rate,48000);assert.match(loaded,/^\/mic-worklet.js/);
 a.contexts[0].resume=async()=>{a.contexts[0].state='running';};a.contexts[0].state='suspended';a.contexts[0].onstatechange();await flush();assert.equal(failed,undefined);assert.equal(a.contexts[0].state,'running');input.release();assert.equal(processor.port.onmessage,null);
});

test('cloud interruption uses recognized stop commands and aborts late monitor results',async()=>{
 const a=recorder(async()=>new Response(JSON.stringify({text:'等一下'}))),timers=new Map();let id=0,stopped=0,callback;
 const session=new HandsFreeConversation({Recognition:a.Recognition,releaseInput:()=>a.input.release(),stopSpeech:()=>stopped++,speak:(text,lang,soul,cb)=>callback=cb,setTimer:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimer:i=>timers.delete(i)});
 session.start('lumi','zh');await flush();a.feed(0,100);assert.equal(session.announce('Hello, I can see a cafe.','en'),true);
 callback('playing');[...timers.values()].find(t=>t.ms===150).fn();await flush();const before=stopped;a.feed(.08,500);a.feed(0,1100);await flush();
 assert.ok(stopped>before);assert.equal(session.state,'listening');assert.equal(a.calls.length,1);session.stop();
});

test('finishing playback hands only an untouched standby to the next listener with matching language and capabilities',async()=>{
 for(const after of ['speak','stop','change language','expire','used']){
  const sockets=[],timers=new Map();let timerId=0,playback;
  const setTimer=(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId;},clearTimer=id=>timers.delete(id);
  const run=ms=>{const found=[...timers].find(([,item])=>item.ms===ms);assert.ok(found,'expected timer '+ms);timers.delete(found[0]);found[1].fn();};
  class Socket{
   readyState=1;bufferedAmount=0;sent=[];
   constructor(url){this.url=url;sockets.push(this);}
   close(){this.readyState=3;}
   send(data){this.sent.push(data);}
  }
  const input=new MicrophoneInput({audioSession:{release(){}},setTimer,clearTimer});
  input.attach=async r=>{input.receiver=r;};
  const Recognition=createMicrophoneRecognition({input,Socket,standby:true,location:new URL('https://ride.test'),setTimer,clearTimer});
  const session=new HandsFreeConversation({Recognition,releaseInput:()=>input.release(),canPrepareFirstSpeech:()=>true,
    speak:(_text,_language,_soul,cb)=>{playback=cb;},setTimer,clearTimer});
  const quiet=new Float32Array(320),voice=Float32Array.from(quiet,(_,i)=>.09*Math.sin(2*Math.PI*185*i/16000));
  const talk=()=>{for(let i=0;i<12;i++)input.receiver.samples(voice,16000);};
  session.start('bori','en');await flush();input.receiver.samples(quiet,16000);
  assert.equal(session.announce('That ride sounds lovely.','en'),true);
  playback('playing');run(150);await flush();const standby=sockets.at(-1);
  const capabilities=new URL(standby.url).searchParams;
  assert.equal(capabilities.get('prepareReply'),'1');
  assert.equal(capabilities.get('earlyContext'),'1');
  assert.deepEqual(standby.sent,[]);
  if(after==='used'){
   talk();playback('ended');assert.ok(session.interruptRecognizer);assert.ok(!input.heldStandby);
   session.stop();assert.equal(standby.readyState,3);continue;
  }
  playback('ended');
  assert.equal(standby.readyState,1);assert.deepEqual(standby.sent,[]);
  if(after==='stop'){session.stop();assert.equal(standby.readyState,3);continue;}
  if(after==='change language'){session.setLanguage('ko');await flush();assert.equal(standby.readyState,3);assert.match(sockets.at(-1).url,/language=ko/);}
  else if(after==='expire'){run(500);assert.equal(standby.readyState,3);await flush();assert.notEqual(sockets.at(-1),standby);}
  else{
   const count=sockets.length;await flush();assert.equal(sockets.length,count);
   talk();assert.equal(standby.sent[0],'{"type":"start"}');assert.ok(standby.sent[1] instanceof Uint8Array);
  }
  session.stop();
 }
});

test('end of speech submits in about half a second while shorter pauses remain in the same turn',async()=>{
 const a=recorder(),r=new a.Recognition();r.start();await flush();a.feed(.08,700);a.feed(0,300);assert.equal(a.calls.length,0);a.feed(.08,300);a.feed(0,300);assert.equal(a.calls.length,0);a.feed(0,300);assert.equal(a.calls.length,1);r.abort();
});

test('a first-turn cloud partial after the microphone closes preserves evidence independently of the final spelling',async()=>{
 let socket,closed=false;const cloud=[],interims=[],finals=[];
 class Socket{
  readyState=1;bufferedAmount=0;
  constructor(){socket=this;}
  close(){}send(data){if(typeof data==='string'&&JSON.parse(data).type==='finish')closed=true;}
 }
 const input={onLevel(){},attach:async()=>{},detach(){}};
 const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){}});
 const r=new R();r.inputLanguage='en';r.oncloudpartial=text=>cloud.push(text);
 r.onresult=e=>{const result=e.results[0];(result.isFinal?finals:interims).push(result[0].transcript);};
 r.start();await flush();
 const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000));
 for(let n=0;n<20;n++)r.samples(voice,16000);
 const event=(type,text)=>socket.onmessage({data:JSON.stringify({type,text})});
 event('ready');r.stop();assert.equal(closed,true);
 event('partial','Why?');assert.deepEqual(cloud,['Why?']);assert.deepEqual(interims,[]);
 event('final','Y.');assert.deepEqual(finals,['Y.']);assert.deepEqual(cloud,['Why?']);
});

test('a slow sealed stream shares one complete WAV fallback and retains priority for conflicting words',async()=>{
 for(const mode of ['timely','no caption','prior segment','agree','revised caption','main wins','main while file pending','main after file failure','main times out','short socket','file slow','file fails','quota','stop']){
  const timers=new Map(),uploads=[],finals=[],errors=[];let clock=0,id=0,socket,settle;
  const setTimer=(fn,ms)=>{timers.set(++id,{fn,due:clock+ms});return id;},clearTimer=id=>timers.delete(id);
  function advance(ms){const end=clock+ms;for(;;){const next=[...timers].sort((a,b)=>a[1].due-b[1].due)[0];if(!next||next[1].due>end)break;clock=next[1].due;timers.delete(next[0]);next[1].fn();}clock=end;}
  class Socket{
   readyState=1;bufferedAmount=0;
   constructor(){socket=this;}
   send(){} close(){this.readyState=3;}
   event(type,text){this.onmessage({data:JSON.stringify({type,text,...(type==='error'?{error:'provider_quota',retryAfter:12}:{})})});}
  }
  const input={onLevel(){},attach:async r=>{input.receiver=r;},detach(){input.receiver=null;}};
  const Recognition=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),now:()=>clock,setTimer,clearTimer,
    fetchImpl:(url,options)=>{uploads.push({url,...options});return new Promise(resolve=>{settle=resolve;});}});
  const r=new Recognition();r.inputLanguage='ko';r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  r.onerror=e=>errors.push(e);r.start();await flush();
  const voice=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000));
  const quiet=new Float32Array(320),feed=(ms,frame)=>{for(let i=0;i<ms;i+=20){advance(20);input.receiver?.samples(frame,16000);}};
  feed(640,voice);const live='오늘 괜히 뿌듯했어.',other='아직 뿌듯하지 않아.';
  socket.event('ready');if(mode!=='no caption')socket.event('partial',live);
  if(mode==='prior segment'){
   feed(12000,voice);feed(220,quiet);
   socket.event('final','');assert.equal(uploads.length,1);
   settle(Response.json({text:''}));await flush();feed(600,voice);
   socket.event('ready');socket.event('partial',live);feed(600,quiet);advance(3000);
   assert.equal(uploads.length,1,'the remaining fragment is not a full-utterance backup');
   socket.event('final',live);assert.deepEqual(finals,[live]);continue;
  }
  feed(140,quiet);assert.equal(uploads.length,0);feed(280,voice);if(mode!=='no caption')socket.event('partial',live);
  advance(3000);assert.equal(uploads.length,0,'no backup while the turn remains open');
  feed(600,quiet);assert.equal(input.receiver,null);
  if(mode==='timely'){socket.event('final',live);advance(12000);assert.deepEqual(finals,[live]);assert.equal(uploads.length,0);continue;}
  if(mode==='no caption'){advance(3000);assert.equal(uploads.length,0);socket.event('final',live);assert.deepEqual(finals,[live]);continue;}
  advance(2000);assert.equal(uploads.length,0);advance(800);assert.equal(uploads.length,1);
  assert.equal(uploads[0].url,'/api/transcribe?language=ko');assert.doesNotThrow(()=>validateAudio({audio:Buffer.from(uploads[0].body)}));
  if(mode==='short socket'){
   socket.onclose();settle(Response.json({text:other}));await flush();assert.deepEqual(finals,[other]);
  }else if(mode==='main while file pending'){
   socket.event('final',live);assert.ok(uploads[0].signal.aborted);settle(Response.json({text:other}));await flush();assert.deepEqual(finals,[live]);
  }else if(mode==='main after file failure'){
   settle(Response.json({error:'daily_limit'},{status:429}));await flush();assert.equal(errors.length,0);
   socket.event('final',live);assert.deepEqual(finals,[live]);assert.equal(errors.length,0);
  }else if(mode==='stop'){
   r.abort();assert.ok(uploads[0].signal.aborted);settle(Response.json({text:live}));await flush();advance(12000);assert.deepEqual(finals,[]);
  }else if(mode==='quota'){
   socket.event('error');assert.ok(uploads[0].signal.aborted);settle(Response.json({text:live}));await flush();assert.deepEqual(finals,[]);assert.equal(errors[0].error,'provider_quota');
  }else if(mode==='file slow'){
   advance(10000);assert.deepEqual(finals,[]);settle(Response.json({text:other}));await flush();assert.deepEqual(finals,[other]);
  }else if(mode==='file fails'){
   settle(Response.json({error:'daily_limit'},{status:429,headers:{'Retry-After':'7'}}));await flush();assert.equal(errors.length,0);
   advance(10000);assert.equal(errors[0].error,'daily_limit');assert.equal(errors[0].retryAfter,7);assert.deepEqual(finals,[]);
  }else if(mode==='revised caption'){
   socket.event('partial',other);settle(Response.json({text:other}));await flush();advance(400);assert.deepEqual(finals,[]);
   socket.event('partial',live);advance(200);assert.deepEqual(finals,[]);socket.event('partial',other);advance(500);assert.deepEqual(finals,[other]);
  }else{
   settle(Response.json({text:mode==='agree'?live:other}));await flush();
   if(mode==='agree'){assert.deepEqual(finals,[live]);assert.equal(socket.readyState,3);}
   else{
    assert.deepEqual(finals,[]);
    if(mode==='main wins')socket.event('final',live);else advance(10000);
    assert.deepEqual(finals,[mode==='main wins'?live:other]);
   }
  }
  assert.equal(uploads.length,1);r.abort();
 }
});

test('a short English turn with a silent relay can use the complete file final, before or after ready',async()=>{
 for(const mode of ['not ready','ready','fast final','fast partial','revised','file quota','stream quota','abort','long','mid-speech stop','split']){
  let clock=0,id=0,resolveFile;const timers=new Map(),sockets=[],uploads=[],finals=[],errors=[];
  const setTimer=(fn,ms)=>{timers.set(++id,{fn,at:clock+ms});return id;};
  const advance=ms=>{const end=clock+ms;for(;;){const t=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
   if(!t||t[1].at>end)break;timers.delete(t[0]);clock=t[1].at;t[1].fn();}clock=end;};
  class Socket{
   readyState=1;bufferedAmount=0;constructor(){sockets.push(this);}send(){}close(){this.readyState=3;}
   event(type,text){this.onmessage?.({data:JSON.stringify({type,text,error:'provider_quota'})});}
  }
  const input={onLevel(){},async attach(){},detach(){}};
  const R=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),now:()=>clock,setTimer,clearTimer:id=>timers.delete(id),
   fetchImpl:(url,options)=>{uploads.push({url,...options});return new Promise(resolve=>resolveFile=resolve);}});
  const r=new R();r.inputLanguage='en';r.onresult=e=>{if(e.results[0].isFinal)finals.push(e.results[0][0].transcript);};
  r.onerror=e=>errors.push(e.error);r.start();await flush();
  const wave=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000)),quiet=new Float32Array(320);
  const feed=(ms,frame)=>{for(let i=0;i<ms;i+=20)r.samples(frame,16000);};
  const full='What should we call my bell?',changed='What should we call my bag?';
  feed(mode==='long'?3600:480,wave);const first=sockets[0];if(mode!=='not ready')first.event('ready');
  if(mode==='split'){r.rotatePart();feed(480,wave);sockets[1].event('ready');}
  advance(1000);assert.equal(uploads.length,0,'the microphone is still open');
  if(mode==='mid-speech stop')r.stop();else feed(620,quiet);
  assert.ok(r.finalizing,mode);advance(550);assert.equal(uploads.length,0);
  if(mode==='fast final')first.event('final',full);
  if(mode==='fast partial'){first.event('partial',full);first.event('partial','...');}
  if(mode==='ready')first.event('partial','...');
  advance(50);
  if(['fast final','fast partial','long','mid-speech stop','split'].includes(mode)){
   assert.equal(uploads.length,0,mode);r.abort();continue;
  }
  assert.equal(uploads.length,1,mode);assert.match(uploads[0].url,/language=en$/);
  assert.ok(uploads[0].body.byteLength>=16000*.9*2,'PCM includes speech and its full trailing pause');
  if(mode==='revised')first.event('partial',changed);
  if(mode==='abort')r.abort();
  if(mode==='stream quota')first.event('error');
  resolveFile(mode==='file quota'?Response.json({error:'daily_limit'},{status:429}):Response.json({text:full}));await flush();
  if(mode==='file quota'||mode==='revised'){assert.deepEqual(finals,[]);assert.deepEqual(errors,[]);first.event('final',changed);assert.deepEqual(finals,[changed]);}
  else if(mode==='abort'||mode==='stream quota'){assert.ok(uploads[0].signal.aborted);assert.deepEqual(finals,[]);assert.deepEqual(errors,mode==='stream quota'?['provider_quota']:[]);}
  else{assert.equal(first.readyState,3);first.event('final',changed);assert.deepEqual(finals,[full]);}
  advance(12000);assert.equal(uploads.length,1,mode);r.abort();
 }
});
test('batch ASR can finish clean, strong speech sooner while keeping a 400 ms pause and weak Korean tail',()=>{
 const rate=16000;
 function capture(){
  let ended=0;
  const input={attach:async()=>{},detach(){},onLevel(){}};
  const R=createMicrophoneRecognition({input,Socket:null,setTimer:()=>1,clearTimer(){},fetchImpl:async()=>Response.json({text:'네'})});
  const r=new R();r.onspeechend=()=>ended++;r.start();
  return {feed(ms,amp=0){for(let n=0;n<ms;n+=20)r.samples(Float32Array.from({length:320},(_,i)=>amp*Math.sin(2*Math.PI*200*i/rate)),rate);},ended:()=>ended,stop:()=>r.abort()};
 }
 const clean=capture();clean.feed(640,.06);clean.feed(400);assert.equal(clean.ended(),0);
 clean.feed(240,.06);clean.feed(440);assert.equal(clean.ended(),0);clean.feed(40);assert.equal(clean.ended(),1);clean.stop();
 const faint=capture();faint.feed(640,.06);faint.feed(200,.006);faint.feed(480);
 assert.equal(faint.ended(),0);faint.feed(80);assert.equal(faint.ended(),1);faint.stop();
 const low=capture();low.feed(680,.012);low.feed(480);
 assert.equal(low.ended(),0);low.feed(80);assert.equal(low.ended(),1);low.stop();
 const noisy=capture();noisy.feed(640,.06);noisy.feed(480,.002);
 assert.equal(noisy.ended(),0);noisy.feed(80);assert.equal(noisy.ended(),1);noisy.stop();
});

test('streaming previews shorten a clear endpoint only after acoustic silence, across input languages',()=>{
 const rate=16000,frame=320;
 function capture(){
  let socket,finished=0;
  class Socket{
   constructor(){socket=this;this.readyState=1;this.bufferedAmount=0;}
   close(){this.readyState=3;}
   send(message){if(typeof message==='string'&&JSON.parse(message).type==='finish')finished++;}
  }
  const R=createMicrophoneRecognition({input:{attach:async()=>{},detach(){},onLevel(){}},Socket,location:new URL('https://ride.test'),setTimer:()=>1,clearTimer(){}});
  const r=new R();r.start();
  return {
   feed(ms,amplitude=0){
    for(let elapsed=0;elapsed<ms;elapsed+=20)r.samples(Float32Array.from({length:frame},(_,i)=>amplitude*Math.sin(2*Math.PI*200*i/rate)),rate);
   },
   preview:text=>socket.onmessage({data:JSON.stringify({type:'partial',text})}),
   finished:()=>finished,stop:()=>r.abort()
  };
 }
 for(const [text,target] of [['Should we stop?',320],['We can stop here',460],['이제 같이 갈게',360],['我们停一下吧',360],['yes',280]]){
  const a=capture();a.feed(400,.04);a.preview(text);
  a.feed(target-20);assert.equal(a.finished(),0,text);
  a.feed(40);assert.equal(a.finished(),1,text);a.stop();
 }
 const unfinished=capture();unfinished.feed(420,.04);unfinished.preview('I am looking for');
 unfinished.feed(660);assert.equal(unfinished.finished(),0);
 unfinished.feed(160,.035);unfinished.preview('I am looking for shade.');
 unfinished.feed(340);assert.equal(unfinished.finished(),1);unfinished.stop();
 // Use the provisional captions from a ride recording with a 410 ms breath.
 // The shipped client should keep recording, then use its ordinary quick
 // endpoint once the rider completes the second clause.
 const breathing=capture();breathing.feed(520,.05);
 breathing.preview(interimTranscript('我过弯以前。','zh'));breathing.feed(200);
 breathing.preview(interimTranscript('我过弯以前总。','zh'));breathing.feed(220);
 assert.equal(breathing.finished(),0);
 breathing.feed(380,.05);breathing.preview(interimTranscript('我过弯以前总怕，今天竟然敢放松一点了。','zh'));
 breathing.feed(340);assert.equal(breathing.finished(),1);breathing.stop();
 const resumed=capture();resumed.feed(400,.04);resumed.preview('갈게');
 resumed.feed(220);resumed.feed(160,.008);resumed.feed(480);assert.equal(resumed.finished(),0,'a quiet Korean continuation invalidates the old ending');
 resumed.feed(80);assert.equal(resumed.finished(),1);resumed.stop();
 const noise=capture();noise.feed(400,.04);noise.preview('All done.');
 noise.feed(400,.0027);assert.equal(noise.finished(),0,'audio above the local floor prevents the accelerated close');
 noise.stop();
 for(const [text,target] of [['Shall we stop?',240],['We can stop here',380],['이제 같이 갈게',280],['我们停一下吧',280]]){
  const a=capture();a.feed(560,.06);a.feed(140);a.preview(text);
  a.feed(target-160);assert.equal(a.finished(),0,text);a.feed(40);assert.equal(a.finished(),1,text);a.stop();
 }
 const late=capture();late.feed(560,.06);late.feed(300);late.preview('All done.');assert.equal(late.finished(),1);late.stop();
 const growing=capture();growing.feed(460,.06);growing.preview('Shall we');growing.feed(100,.06);growing.preview('Shall we stop?');
 growing.feed(220);assert.equal(growing.finished(),0);growing.feed(40);assert.equal(growing.finished(),1);growing.stop();
 for(const text of ['I am looking for.','좋은데, 그리고.','我想说的是，因为。']){
  const a=capture();a.feed(560,.06);a.feed(180);a.preview(text);
  a.feed(480);assert.equal(a.finished(),0,text);
  a.feed(240);assert.equal(a.finished(),1,'a trailing connector eventually times out: '+text);a.stop();
 }
});

test('silent PCM stays listening, but a stalled capture graph fails and releases its watchdog',async()=>{
 let now=0,id=0;const timers=new Map(),errors=[];
 const input={attach:async()=>{},detach(){},onLevel(){}};
 const Recognition=createMicrophoneRecognition({input,now:()=>now,setTimer:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimer:id=>timers.delete(id)});
 const r=new Recognition();r.onerror=e=>errors.push(e.error);r.start();await flush();assert.equal(r.startTimeoutMs,50000);
 const feed=()=>r.samples(new Float32Array(1600),16000),run=()=>{const [id,t]=[...timers.entries()].find(([,t])=>t.ms===6000);timers.delete(id);t.fn();};
 feed();now=5000;feed();now=6000;run();assert.deepEqual(errors,[]);assert.equal(r.active,true);
 now=12000;run();assert.deepEqual(errors,['audio-capture']);assert.equal(r.active,false);assert.equal(timers.size,0);
 r.abort();assert.equal(timers.size,0);
});
