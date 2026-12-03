import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoulSpeechPlayer} from './public/soul-speech.mjs';
import {HandsFreeConversation} from './public/hands-free.mjs';
import {SoulVisionObserver} from './public/soul-vision.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('startup cache recovery keeps script URLs local and accepts only a numeric retry value',()=>{
 const boot=readFileSync(new URL('./public/boot.js',import.meta.url),'utf8');
 for(const value of [null,'1793000000000','https://elsewhere.example/a.js','//elsewhere.example/a.js','1&redirect=https://elsewhere.example','Infinity','-1','9007199254740992']){
  let script;const elements=new Map();
  const document={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'<main>fallback</main>',addEventListener(){}});return elements.get(id);},createElement(){return {};},head:{appendChild(el){script=el;}},documentElement:{dataset:{}}};
  const href='https://demo.example/?bike=lumi'+(value===null?'':'&reload='+encodeURIComponent(value));
  runInNewContext(boot,{document,window:{location:{href},addEventListener(){}},URL,setTimeout(){return 1;},clearTimeout(){}});
  const url=new URL(script.src,href);assert.equal(url.origin,'https://demo.example');assert.equal(url.pathname,'/app.bundle.js');
  assert.equal(url.searchParams.get('reload'),value==='1793000000000'?value:null);assert.deepEqual([...url.searchParams.keys()],value==='1793000000000'?['v','reload']:['v']);
 }
});

test('browser timer and fetch defaults retain the Window receiver during startup and replies',async t=>{
 const calls=[];
 function check(receiver,name){if(receiver!==undefined&&receiver!==globalThis)throw new TypeError('Illegal invocation: '+name);calls.push(name);}
 t.mock.method(globalThis,'setTimeout',function(){check(this,'setTimeout');return 1;});
 t.mock.method(globalThis,'clearTimeout',function(){check(this,'clearTimeout');});
 t.mock.method(globalThis,'fetch',async function(){check(this,'fetch');return new Response(JSON.stringify({soul:'lumi',reply:'Hello!',configured:true}));});
 const player=new SoulSpeechPlayer({synth:{cancel(){},getVoices:()=>[],resume(){},addEventListener(){},removeEventListener(){}},Utterance:class{}});
 assert.doesNotThrow(()=>player.stop());
 assert.doesNotThrow(()=>player.speak('Hello'));
 player.stop();
 const states=[];
 const conversation=new HandsFreeConversation({onState:s=>states.push(s)});
 assert.doesNotThrow(()=>conversation.stop());
 conversation.active=true;conversation.soul='lumi';conversation.language='en';
 await conversation.submit('Hello',conversation.epoch);
 assert.equal(states.at(-1),'synthesizing');
 conversation.stop();
 const observer=new SoulVisionObserver();
 assert.doesNotThrow(()=>observer.stop());
 assert.equal((await observer.request('/api/chat/status',{},observer.epoch)).configured,true);
 assert.ok(calls.includes('setTimeout'));assert.ok(calls.includes('clearTimeout'));assert.equal(calls.filter(x=>x==='fetch').length,2);
});

test('a silent stationary scene is analyzed once and a late reply from a departed scene is never spoken',async()=>{
 let time=0,view=20,late=false;
 const uploaded=[],spoken=[];
 const observer=new SoulVisionObserver({
  now:()=>time,setTimer:()=>1,clearTimer:()=>{},
  capture:()=>({image:'jpeg-'+view,signature:new Uint8Array(48).fill(view)}),
  onReply:result=>spoken.push(result.reply),
  fetchImpl:async(url,request)=>{
   if(url.endsWith('/status'))return Response.json({configured:true});
   const {image}=JSON.parse(request.body);uploaded.push(image);
   if(image==='jpeg-20')return Response.json({soul:'lumi',scene:'unclear',shouldSpeak:false,confidence:.2,reply:''});
   if(late){time+=5000;view=190;late=false;}
   return Response.json({soul:'lumi',scene:'building',shouldSpeak:true,confidence:.95,reply:'The frame was '+image});
  }
 });
 await observer.start('lumi','en');
 await observer.tick();assert.deepEqual(uploaded,['jpeg-20']);
 view=80;late=true;await observer.tick();assert.deepEqual(spoken,[]);
 await observer.tick();assert.deepEqual(spoken,['The frame was jpeg-190']);
 await observer.tick();assert.deepEqual(uploaded,['jpeg-20','jpeg-80','jpeg-190']);
 observer.stop();
});

test('a transient frame request recovers on the next scheduled sample and a stop cancels pending work',async()=>{
 let fail=true,timer;
 const spoken=[];
 const observer=new SoulVisionObserver({
  capture:()=>({image:'jpeg',signature:new Uint8Array(48).fill(25)}),
  setTimer:(callback,ms)=>(timer={callback,ms}),clearTimer:id=>{if(id===timer)timer=null;},
  onReply:result=>spoken.push(result.reply),fetchImpl:async url=>{
   if(url.endsWith('/status'))return Response.json({configured:true});
   if(fail){fail=false;return new Response('temporarily unavailable',{status:502});}
   return Response.json({soul:'mori',scene:'trees',confidence:.94,shouldSpeak:true,reply:'I like that fork in the branches.'});
  }
 });
 await observer.start('mori','en');assert.equal(observer.active,true);assert.equal(timer.ms,20000);
 await timer.callback();assert.deepEqual(spoken,['I like that fork in the branches.']);
 observer.stop();assert.equal(timer,null);
});

test('the live camera notices a changed view on the next local tick without encoding or uploading the stationary view',async()=>{
 let clock=0,view=0,next,encoded=0;
 const requests=[],spoken=[];
 const observer=new SoulVisionObserver({
  now:()=>clock,setTimer:(fn,ms)=>(next={fn,ms}),clearTimer:id=>{if(id===next)next=null;},
  probe:()=>view?new Uint8Array(48).fill(view):undefined,
  capture:()=>{encoded++;return 'jpeg-'+view;},onReply:r=>spoken.push(r.scene),
  fetchImpl:async(url,opts)=>{
   if(url.endsWith('/status'))return Response.json({configured:true});
   requests.push({at:clock,image:JSON.parse(opts.body).image});
   const scene=view===40?'trees':'river';
   return Response.json({soul:'mori',scene,confidence:.98,shouldSpeak:true,reply:'Here is the '+scene});
  }
 });
 await observer.start('mori','en');
 async function tick(){assert.equal(next.ms,1000);clock+=next.ms;await next.fn();}
 await tick();assert.equal(encoded,0);
 view=40;await tick();assert.deepEqual(spoken,['trees']);
 for(let i=0;i<5;i++)await tick();
 assert.equal(encoded,1);
 view=190;await tick();assert.deepEqual(requests,[{at:2000,image:'jpeg-40'},{at:8000,image:'jpeg-190'}]);
 for(let i=0;i<6;i++)await tick();
 assert.equal(encoded,2);assert.deepEqual(spoken,['trees','river']);
 observer.stop();assert.equal(next,null);
});
