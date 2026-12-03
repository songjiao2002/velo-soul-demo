import test from 'node:test';
import assert from 'node:assert/strict';
import {localEnglishEnabled,setLocalEnglishEnabled} from './public/local-english.mjs';
import {createMicrophoneRecognition} from './public/microphone-asr.mjs';

test('the automatic decoder requires reported memory, a non-cellular connection and an available runtime; a saved choice wins',()=>{
 const data=new Map(),storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
 const runtime={Worker:class {},WebAssembly:{}},eligible={deviceMemory:8,connection:{type:'wifi',saveData:false}};
 const enabled=(device,platform=runtime)=>localEnglishEnabled(storage,device,platform);
 assert.equal(enabled(eligible),true);
 assert.equal(enabled({...eligible,connection:{type:'ethernet',saveData:false}}),true);
 for(const device of [{}, {...eligible,deviceMemory:4}, {...eligible,deviceMemory:Infinity},
  {...eligible,connection:{effectiveType:'4g'}}, {...eligible,connection:{type:'cellular'}}, {...eligible,connection:{type:'wifi',saveData:true}}])assert.equal(enabled(device),false);
 assert.equal(enabled(eligible,{WebAssembly:{}}),false);
 assert.equal(enabled(eligible,{Worker:class {}}),false);
 setLocalEnglishEnabled(false,storage);assert.equal(enabled(eligible),false);
 setLocalEnglishEnabled(true,storage);assert.equal(enabled({deviceMemory:4,connection:{type:'cellular'}}),true);
});

function setup(){
 const sockets=[],sessions=[],drafts=[],finals=[],discarded=[],events=[],timers=new Map();
 let clock=0,timerId=0;
 const localEnglish={
  begin(result){const t={result,samples:0,finishes:0,cancels:0};sessions.push(t);return t;},
  write(t,chunks){t.samples+=chunks.reduce((n,c)=>n+c.length,0);return true;},
  finish(t){t.finishes++;},cancel(t){t.cancels++;}
 };
 const input={localEnglish,onLevel(){},async attach(){},detach(){}};
 class Socket{
  readyState=1;bufferedAmount=0;
  constructor(){sockets.push(this);}
  send(frame){if(typeof frame==='string'&&JSON.parse(frame).type==='finish')this.finished=true;}
  close(){this.readyState=3;}
  event(type,text){this.onmessage?.({data:JSON.stringify({type,text})});}
 }
 const setTimer=(fn,ms)=>{timers.set(++timerId,{fn,at:clock+ms});return timerId;};
 const tick=ms=>{
  const end=clock+ms;
  for(;;){const first=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!first||first[1].at>end)break;
   timers.delete(first[0]);clock=first[1].at;first[1].fn();}
  clock=end;
 };
 const Recognition=createMicrophoneRecognition({input,Socket,location:new URL('https://ride.test'),now:()=>clock,setTimer,clearTimer:id=>timers.delete(id),
  fetchImpl:()=>{throw Error('Unexpected file transcription');}});
 const r=new Recognition();r.inputLanguage='en';r.onturncandidate=()=>true;
 let held='';
 r.onlocalcandidate=text=>{held=text;drafts.push(text);events.push('draft');return true;};
 r.onturncontinued=()=>{discarded.push(held);held='';events.push('discard');};
 r.onresult=e=>{if(e.results[0].isFinal){finals.push(e.results[0][0].transcript);events.push('final');}};
 const sound=Float32Array.from({length:320},(_,i)=>.08*Math.sin(2*Math.PI*185*i/16000)),silence=new Float32Array(320);
 const feed=(ms,voiced)=>{for(let i=0;i<ms;i+=20){tick(20);r.samples(voiced?sound:silence,16000);}};
 r.start();
 const cut=()=>{feed(640,true);sockets[0].event('ready');sockets[0].event('partial','What should we call');feed(260,true);feed(220,false);assert.ok(sockets[0].finished);};
 return {r,sessions,sockets,drafts,finals,discarded,events,feed,tick,cut};
}
const question='What should we call my bell?',local=question.toLowerCase().replace('?','');
test('a provisional commit retains the worker through silence; even identical live caption and local final never submit without a cloud final',()=>{
 for(const final of [question,'What should we call my bell, please?','What should we call my bag?']){
  const a=setup();a.cut();const t=a.sessions[0],atCut=t.samples;
  assert.equal(t.finishes,0);assert.equal(t.cancels,0);
  t.result(local,false);assert.deepEqual(a.drafts,[local]);
  a.sockets[0].event('partial',question);
  a.feed(640,false);assert.equal(a.r.finalizing,true);assert.equal(t.finishes,1);assert.ok(t.samples>atCut);
  t.result(local,true);a.tick(1000);assert.deepEqual(a.finals,[]);assert.equal(a.sockets[0].readyState,1);
  a.sockets[0].event('final',final);assert.deepEqual(a.finals,[final]);assert.equal(t.cancels,1);
  if(final!==question)assert.deepEqual(a.events.slice(-2),['discard','final']);
  else assert.deepEqual(a.events,['draft','final']);
 }
});
test('a cloud segment can finish before the rider resumes; the same local stream hears the continuation and only the merged final is delivered',()=>{
 const a=setup();a.cut();const t=a.sessions[0];t.result(local,false);
 a.sockets[0].event('final','What should we call');assert.equal(t.cancels,0);assert.deepEqual(a.finals,[]);
 const oldSize=t.samples;a.feed(460,true);assert.equal(a.sessions.length,1);assert.equal(t.samples-oldSize,460*16);
 assert.ok(a.discarded.includes(local));t.result(local,false);
 const revised='what should we call the sound of the latch';
 a.sockets[1].event('ready');a.sockets[1].event('partial','the sound of the latch');
 t.result(revised,false);a.feed(600,false);assert.equal(t.finishes,1);
 assert.deepEqual(a.drafts,[local,revised]);
 t.result(revised,true);a.tick(1000);assert.deepEqual(a.finals,[]);
 a.sockets[1].event('final','the sound of the latch?');
 assert.deepEqual(a.finals,['What should we call the sound of the latch?']);assert.equal(t.cancels,1);
});
test('cancellation, interrupted capture and language changes discard delayed local results after a provisional cut',()=>{
 for(const mode of ['cancel','recover','language']){
  const a=setup();a.cut();const t=a.sessions[0];t.result(local,false);
  if(mode==='cancel')a.r.abort();
  if(mode==='recover')a.r.resetCapture();
  if(mode==='language'){a.r.inputLanguage='ko';a.feed(20,false);}
  t.result('what was the old name',true);
  assert.deepEqual(a.drafts,[local]);assert.deepEqual(a.finals,[]);assert.equal(t.cancels,1);
  a.r.abort();
 }
});
