import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareQuietVoice} from './public/quiet-voice-buffer.mjs';
const soul='lumi';
const headers={'content-type':'application/x-ndjson'};
const delay=()=>new Promise(done=>setTimeout(done,10));
const encoder=new TextEncoder();
const lines=frames=>frames.map(f=>JSON.stringify(f)+'\n').join('');
const delta=text=>({type:'delta',text});
const complete=reply=>({type:'complete',reply,soul});
const first={type:'first_voice',text:'Ring: twice!'};
const pcm=audio=>({type:'voice',audio,rate:24000});
const done={type:'voice',done:true};

test('claim publishes one latest caption, all original sentences, and byte-exact prepared audio once',async()=>{
 const reply='Ring: twice! Another bell?';
 const frames=[first,delta('Ring: twice!'),pcm('AABB'),delta(' Another'),delta(' bell?'),complete(reply),pcm('CCDD'),done];
 const candidate=prepareQuietVoice(Promise.resolve(new Response(lines(frames),{headers})),{soul});
 await delay();
 const callbacks=[];let audio;
 const result=await candidate.claim({onFirstSpeech:v=>{callbacks.push(v.text);audio=v.audio;},onText:v=>callbacks.push(v),onSentence:v=>callbacks.push(v)});
 assert.deepEqual(result,complete(reply));assert.deepEqual(callbacks,[first.text,reply,'Ring: twice!','Another bell?']);
 const recorded=(await(await audio).text()).trim().split('\n').map(JSON.parse);
 assert.deepEqual(recorded,[{audio:'AABB',rate:24000},{audio:'CCDD',rate:24000},{done:true}]);
 await assert.rejects(candidate.claim({}),/already_claimed/);
});

function longAudio(){
 const samples=Array.from({length:19},()=>pcm('A'.repeat(16384)));
 return {samples,body:encoder.encode(lines([first,delta(first.text),complete(first.text),...samples,done]))};
}
function byteSource(bytes){
 let offset=0,cancels=0;
 const stream=new ReadableStream({type:'bytes',pull(controller){
   const r=controller.byobRequest;
   const n=Math.min(r.view.byteLength,bytes.length-offset);
   r.view.set(bytes.subarray(offset,offset+n));offset+=n;r.respond(n);
   if(offset===bytes.length)controller.close();
 },cancel(){cancels++;}});
 return {stream,read:()=>offset,cancels:()=>cancels};
}
test('an unclaimed byte-stream candidate caps the network reader at 96 KiB and resumes without dropping packets',async()=>{
 const {samples,body}=longAudio(),source=byteSource(body);
 const candidate=prepareQuietVoice(new Response(source.stream,{headers}),{soul});
 await delay();assert.equal(source.read(),96*1024);
 await delay();assert.equal(source.read(),96*1024);
 let buffered;
 const result=await candidate.claim({onFirstSpeech:entry=>{buffered=entry.audio;}});
 const output=(await(await buffered).text()).trim().split('\n').map(JSON.parse);
 assert.equal(output.length,samples.length+1);assert.ok(output.slice(0,-1).every((p,i)=>p.audio===samples[i].audio));assert.deepEqual(output.at(-1),{done:true});
 assert.equal(result.reply,first.text);assert.equal(source.read(),body.length);assert.equal(source.stream.locked,false);
});

test('aborting while backpressured cancels the reader, unlocks it and prevents later publication',async()=>{
 const source=byteSource(longAudio().body),controller=new AbortController(),candidate=prepareQuietVoice(new Response(source.stream,{headers}),{soul,signal:controller.signal});
 await delay();assert.equal(source.read(),96*1024);controller.abort();await delay();
 assert.equal(source.cancels(),1);assert.equal(source.stream.locked,false);
 let emitted=false;await assert.rejects(candidate.claim({onText:()=>{emitted=true;}}),{name:'AbortError'});assert.equal(emitted,false);
});

test('early claim and ordinary stream chunks that cross the quiet limit retain the complete response',async()=>{
 const {samples,body}=longAudio();let cancelled=false,feed;
 const stream=new ReadableStream({start(c){feed=c;},cancel(){cancelled=true;}});
 const candidate=prepareQuietVoice(new Response(stream,{headers}),{soul});await delay();
 feed.enqueue(body);feed.close();await delay();
 let buffered;const result=await candidate.claim({onFirstSpeech:v=>{buffered=v.audio;}});
 assert.equal(result.reply,first.text);assert.equal((await(await buffered).text()).trim().split('\n').length,samples.length+1);
 assert.equal(stream.locked,false);assert.equal(cancelled,false);

 let resolve;const pending=new Promise(r=>{resolve=r;});
 const early=prepareQuietVoice(pending,{soul}).claim({onSentence:t=>assert.equal(t,'Hi!')});
 resolve(new Response(lines([delta('Hi!'),complete('Hi!')]),{headers}));assert.equal((await early).reply,'Hi!');
});

test('non-streaming responses and HTTP failures keep the original unread and unlocked body',async()=>{
 for(const response of [Response.json({reply:'No stream here.'}),new Response('retry',{status:429,headers})]){
   const candidate=prepareQuietVoice(Promise.resolve(response),{soul});await delay();
   assert.equal(response.bodyUsed,false);assert.equal(response.body.locked,false);assert.equal(await candidate.claim({onText:assert.fail}),response);
   assert.ok((await response.text()).length>0);
 }
});

test('a large multi-sentence delta stays private until claim, then delivers each original phrase once',async()=>{
 const sentences=Array.from({length:70},(_,i)=>'Bell number '+i+'!');
 const text=sentences.join(' '),captions=[],spoken=[];
 let pulls=0;
 const raw=[lines([delta(text)]),lines([complete(text)])];
 const stream=new ReadableStream({pull(c){c.enqueue(encoder.encode(raw[pulls++]));if(pulls===raw.length)c.close();}},{highWaterMark:0});
 const candidate=prepareQuietVoice(new Response(stream,{headers}),{soul});
 await delay();assert.equal(pulls,1);
 const result=await candidate.claim({onText:t=>captions.push(t),onSentence:t=>spoken.push(t)});
 assert.equal(result.reply,text);assert.deepEqual(captions,[text]);assert.deepEqual(spoken,sentences);
});

test('cancel before headers settles a pending claim promptly and cancels late data; a parser failure is preserved',async()=>{
 let grant,cancelled=false;const controller=new AbortController(),response=new Promise(r=>{grant=r;});
 const candidate=prepareQuietVoice(response,{soul,signal:controller.signal});const result=candidate.claim({onText:assert.fail});
 controller.abort();await assert.rejects(result,{name:'AbortError'});
 grant(new Response(new ReadableStream({cancel(){cancelled=true;}}),{headers}));await delay();assert.equal(cancelled,true);
 const malformed=prepareQuietVoice(new Response('{"invalid":true}\n',{headers}),{soul});await delay();await assert.rejects(malformed.claim({onText:assert.fail}),/invalid_response/);
});
