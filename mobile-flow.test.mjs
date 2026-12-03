import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {createShutterGesture,rememberScan,readScanHistory,mobileScanner,mobileDiaryEntry} from './public/mobile-flow.mjs';
import {rideTalkPanel,paintRideTalk,rideVoiceStatus,rideTextChatLabel,showCameraReply,showCameraTranscript} from './public/ride-voice-controls.mjs';
import {HANDS_FREE_COPY} from './public/hands-free.mjs';
import {COMMUNICATION_LIMIT_COPY} from './public/conversation-limits.mjs';
import {HandsFreeConversation} from './public/hands-free.mjs';
import {VISION_COPY} from './public/soul-vision.mjs';
import {rideIntent} from './public/ride-quick-replies.mjs';

test('a heard QR greeting survives ride entry and camera wake; an unheard greeting and an explicit voice preview remain playable',async()=>{
 const source=await readFile(new URL('./ui-reference/live-adapter.js',import.meta.url),'utf8');
 const code=source.slice(source.indexOf('function playLiveIntroduction('),source.indexOf('function syncSpeechLanguage('));
 const calls=[],introduced=new Set(),ctx={P:'mori',mi:introduced,yi:()=>'en',Ln:()=>({text:'Hello again.',language:'en'}),G:null,
  In:(text,language,soul,state)=>calls.push({text,language,soul,state})};
 runInNewContext(code,ctx);
 ctx.playLiveIntroduction(true);calls[0].state('blocked');
 ctx.playLiveIntroduction();assert.equal(calls.length,2);
 calls[1].state('playing');ctx.playLiveIntroduction();
 ctx.G={key:'weather'};ctx.playLiveIntroduction();
 assert.equal(calls.length,2);assert.equal(ctx.G.key,'weather');
 ctx.playLiveIntroduction(true);assert.equal(calls.length,3);
 introduced.delete('mori');ctx.playLiveIntroduction();assert.equal(calls.length,4);
});

test('the QR ride entry starts real hands-free input for every companion even when camera permission is denied',async()=>{
 const source=await readFile(new URL('./public/reference-entry.generated.mjs',import.meta.url),'utf8');
 const fn=(start,end)=>source.slice(source.indexOf('  function '+start+'('),source.indexOf('  function '+end+'(',source.indexOf('  function '+start+'(')));
 for(const soul of ['lumi','mori','bori'])for(const camera of ['live','denied']){
  const requests=[],noOp=()=>{};
  class Recognition{start(){this.onstart();}abort(){}}
  const session=new HandsFreeConversation({Recognition,getContext:()=>({context:{riderDestination:'想去首尔森林'}}),
   fetchImpl:async(_,options)=>{requests.push(JSON.parse(options.body));return Response.json({soul,reply:'好。'});},speak:noOp});
  const ctx={P:soul,crypto,Date,cameraPaused:false,resumeCameraListening:false,Z:true,Qe:null,ht:[],y:null,ct:false,
   document:{body:{classList:{add:noOp}}},pt:noOp,vl:noOp,mt:noOp,wireCameraShutter:noOp,p:noOp,Aa:noOp,Se:noOp,
   ve:{start:()=>{ctx.ee=camera;}},M:session,We:noOp,Ce:noOp,La:noOp,ue:{prepare:noOp},yi:()=>'zh',_n:noOp};
  runInNewContext(fn('qo','wireCameraShutter')+fn('qt','Sl')+';qo();',ctx);
  assert.equal(ctx.ee,camera);assert.equal(session.state,'listening');
  session.recognizer.onresult({results:[{0:{transcript:'想去首尔森林'},isFinal:true}]});
  await new Promise(resolve=>setImmediate(resolve));assert.equal(requests.length,1);
  assert.equal(requests[0].messages.at(-1).content,'想去首尔森林');assert.equal(requests[0].soul,soul);
  session.stop();
 }
});

test('ride camera grant starts one observer on the existing video; QR-only, manual off and quiet stay private',async()=>{
 const source=await readFile(new URL('./ui-reference/app.pretty.js',import.meta.url),'utf8');
 const adapter=await readFile(new URL('./ui-reference/live-adapter.js',import.meta.url),'utf8');
 const fn=(text,start,end)=>text.slice(text.indexOf(start),text.indexOf(end,text.indexOf(start)));
 const states=[],spoken=[],caption=[],video={readyState:4},node={dataset:{},classList:{toggle(){},contains(){return false;}}};
 let observer,total=0,videoRequests=0;
 const ctx={D:'scan',ee:'off',P:'mori',W:'en',Z:true,y:{id:'ride-1'},observationOffRide:null,quietSceneRide:null,
  cameraPaused:false,document:{hidden:false,body:node},S:()=>'en',nt:VISION_COPY,V:{isOpen:()=>false},M:null,Pe:null,me:{openingPending:()=>false},
  ue:{},ve:null,ae:null,ye:false,liveNearby:null,liveRideIntent:rideIntent,
  p:id=>id==='cameraVideo'?video:['cameraView','cameraLabel','cameraStatus','cameraCaption'].includes(id)?node:null,
  Jt:class {constructor({video:input,onState}){assert.equal(input,video);videoRequests++;this.onState=onState;}},
  ya:class {constructor(args){total++;observer=this;Object.assign(this,args);}start(){this.active=true;}stop(){this.active=false;}},
  ys(){},Ue:{cameraStatus(){}},No:()=>states.push('scan'),rl(){},Tn(){},qn:()=>({context:{}}),gn:value=>value,
  showCameraReply:(_,s)=>caption.push(s),ze:(s,lang)=>spoken.push([s,lang]),he(){}
 };
 runInNewContext(fn(adapter,'function recordRideInput(', 'const rideHistories=')+
   fn(source,'  function Aa(i = false)', '  function rl()')+
   fn(source,'  function On(automatic', '  function qn('),ctx);
 ctx.Aa(true);ctx.ve.onState('live','ready');assert.deepEqual(states,['scan']);assert.equal(total,0);
 for(const soul of ['lumi','mori','bori']){
  ctx.P=soul;ctx.y={id:soul};ctx.ae=null;ctx.D='camera';ctx.Aa();ctx.ve.onState('live','ready');
  assert.equal(observer.capture(),video);assert.equal(observer.canObserve(),true);const before=total;ctx.On(true);assert.equal(total,before);
  ctx.recordRideInput('Let’s ride in silence');assert.equal(observer.canObserve(),false);ctx.recordRideInput('You can speak again');assert.equal(observer.canObserve(),true);
  ctx.document.hidden=true;assert.equal(observer.canObserve(),false);ctx.document.hidden=false;
  observer.onReply({scene:'trees',reply:soul},'en');assert.deepEqual(spoken.at(-1),[soul,'en']);assert.equal(caption.at(-1),soul);assert.equal(ctx.y.visionEvents[0].reply,soul);
  ctx.On();ctx.On(true);assert.equal(observer.active,false);
  ctx.On();assert.equal(observer.active,true);
 }
 assert.equal(videoRequests,4);assert.equal(total,3);
 for(const [lang,provider] of Object.entries({en:/Qwen/,ko:/Qwen/,zh:/千问/})){
  assert.match(VISION_COPY[lang].notice,provider);
  assert.match(VISION_COPY[lang].notice,/settings|설정|设置/);
 }
});
test('switching between the ride mic and text chat keeps one history per character and the original replay metadata',async()=>{
 const published=await readFile(new URL('./public/reference-entry.generated.mjs',import.meta.url),'utf8');
 const start=published.indexOf('wt=class extends LiveConversation'),end=published.indexOf('Ds=liveIntroduction;',start);
 assert.ok(start>=0&&end>start);
 const histories={lumi:[],mori:[],bori:[]},playbackByMessage=new WeakMap(),display=[];
 const RideMic=runInNewContext(published.slice(start,end)+'\nwt;',{
  LiveConversation:HandsFreeConversation,rideHistories:histories,ridePlaybackByMessage:playbackByMessage,
  V:{showRideTurn:(...values)=>display.push(values)},liveReplyLanguage:()=>'en'
 });
 const mic=new RideMic();mic.soul='bori';mic.language='en';
 const playback={voiceTurnId:'test-turn'};mic.rememberTurn('Name my basket.','Bread Basket.',playback);
 assert.equal(display.length,1);assert.equal(display[0][2],playback);assert.equal(histories.bori.length,2);
 histories.bori.push({role:'user',content:'Another name?'},{role:'assistant',content:'Pocket Picnic.'});
 assert.deepEqual(mic.requestFor('Why that name?','en').body.messages.map(m=>m.content),
  ['Name my basket.','Bread Basket.','Another name?','Pocket Picnic.','Why that name?']);
 mic.soul='mori';assert.equal(mic.requestFor('Hello','en').body.messages.length,1);
 histories.bori=[];mic.soul='bori';assert.equal(mic.requestFor('Start again','en').body.messages.length,1);
});
test('camera captions retain the full turn across audio segments, silence and interruptions',()=>{
 const scene={dataset:{}};
 const reply={dataset:{},parentElement:scene},rider={dataset:{},parentElement:scene};
 for (const voiceTurnId of ['cloud-turn',17]) {
   const playback={voiceTurnId};
   showCameraReply(reply,'Want to stop for bread?',playback);
   showCameraReply(reply,'bread?',playback,true);
   showCameraTranscript(rider,' ',false);
   assert.equal(scene.dataset.speaker,'companion');
   assert.equal(reply.textContent,'Want to stop for bread?');
   showCameraTranscript(rider,'Seoul Forest, please.',true);
   showCameraReply(reply,'bread?',playback,true);
   assert.equal(scene.dataset.speaker,'rider');
   assert.equal(rider.textContent,'Seoul Forest, please.');
   showCameraReply(reply,'There’s a café near the park.',undefined,true);
   assert.equal(scene.dataset.speaker,'companion');
   assert.equal(reply.textContent,'There’s a café near the park.');
 }
});
test('shutter short press captures once, hold finishes once, cancellation does neither',()=>{
 let task,photo=0,finish=0;const gesture=createShutterGesture({capture:()=>photo++,finish:()=>finish++,setTimer:fn=>(task=fn,1),clearTimer:()=>task=null});
 gesture.begin();gesture.end();gesture.end();assert.equal(photo,1);assert.equal(finish,0);
 gesture.begin();task();gesture.end();assert.equal(finish,1);assert.equal(photo,1);
 gesture.begin();gesture.cancel();gesture.end();assert.equal(finish,1);assert.equal(photo,1);
 gesture.begin(false);assert.equal(task,null);gesture.end();assert.equal(photo,2);
});
test('scan history persists verified companion IDs, deduplicates and tolerates corrupt storage',()=>{
 const values=new Map();const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 rememberScan('mori',storage,1000);rememberScan('lumi',storage,2000);rememberScan('mori',storage,3000);rememberScan('__proto__',storage,4000);
 assert.deepEqual(readScanHistory(storage),[{soul:'mori',at:3000},{soul:'lumi',at:2000}]);
 assert.match(mobileScanner('zh',readScanHistory(storage)),/扫码历史/);
 storage.setItem('velo-soul-scan-history','broken');assert.deepEqual(readScanHistory(storage),[]);
});
test('diary renders escaped paragraphs and original notes without duplicating its character cover',()=>{
 const html=mobileDiaryEntry({id:'ride-1',soul:'mori',photos:[],note:'<script>bad()</script>'},{diary:{title:'<title>',body:'First\n\nSecond',date:'14 Nov',language:'en'}});
 assert.match(html,/&lt;title&gt;/);assert.match(html,/<p>First<\/p><p>Second<\/p>/);assert.doesNotMatch(html,/<script>/);assert.equal((html.match(/class="diary-entry-cover"/g)||[]).length,1);
});

test('the camera has the reference microphone and pause buttons, including on a direct camera launch',async()=>{
 const entry=await readFile(new URL('./public/reference-entry.generated.mjs',import.meta.url),'utf8');
 const view=entry.slice(entry.indexOf('  function Jo(riding)'),entry.indexOf('  function ze('));
 for(const control of ['pause','mic'])assert.ok(view.includes('cameraControlMarkup("'+control+'")'));
 assert.doesNotMatch(view,/rideTalkPanel|ride-text-chat/);
 assert.match(entry,/case "companion-mic":\s*toggleCameraMicrophone\(\)/);
 assert.match(entry,/case "companion-pause":\s*toggleCameraPause\(\)/);
 assert.match(entry,/case "ride-text-chat":\s*openRideTextChat\(\)/);
 const languages=entry.indexOf('const rideLanguages ='), startup=entry.indexOf('\n  Vo();');
 assert.ok(languages>=0&&startup>languages,'all ride settings must exist before a direct camera launch');
});

test('holding the ride mic opens typing once, handles a retargeted tap, and preserves normal and cancelled presses',async()=>{
 const entry=await readFile(new URL('./public/reference-entry.generated.mjs',import.meta.url),'utf8');
 const start=entry.indexOf('function bindRideMicTextChat('),end=entry.indexOf('bindRideMicTextChat(document,window,',start);
 assert.ok(start>=0&&end>start);
 const bind=runInNewContext('('+entry.slice(start,end).trim()+')');
 const handlers=new Map(),doc={addEventListener:(type,fn)=>handlers.set(type,fn)};
 let timer=null,opened=0;
 const win={addEventListener(){},setTimeout(fn){timer=fn;return 1;},clearTimeout(){timer=null;}};
 bind(doc,win,()=>opened++);
 const button={isConnected:true},mic={closest:()=>button},dialog={closest:()=>null};
 const emit=(type,options={})=>{
  let blocked=false;
  handlers.get(type)({target:mic,pointerId:1,button:0,isPrimary:true,clientX:10,clientY:10,detail:1,
   preventDefault(){},stopImmediatePropagation(){blocked=true;},...options});
  return blocked;
 };
 emit('pointerdown');emit('pointerup');assert.equal(timer,null);assert.equal(emit('click'),false);
 for(const [type,options] of [['pointercancel',{}],['pointermove',{clientX:40}]]){
  emit('pointerdown');emit(type,options);assert.equal(timer,null);assert.equal(opened,0);
 }
 emit('pointerdown');timer();emit('contextmenu');emit('pointerup',{target:dialog});
 assert.equal(opened,1);
 assert.equal(emit('mousedown',{target:dialog}),true);
 assert.equal(emit('click',{target:dialog}),true);
 emit('pointerdown');emit('pointerup');assert.equal(emit('click'),false);
 emit('keydown',{key:'F10',shiftKey:true});emit('keydown',{key:'F10',shiftKey:true,repeat:true});
 assert.equal(opened,2);assert.equal(emit('click',{detail:0}),false);
});

test('all companions open the stock encounter settings and share the four ride language choices',async()=>{
 const [entry,index]=await Promise.all(['reference-entry.generated.mjs','index.html'].map(file=>readFile(new URL('./public/'+file,import.meta.url),'utf8')));
 const encounter=entry.slice(entry.indexOf('  var dr ='),entry.indexOf('  var Xn ='));
 const settings=entry.slice(entry.indexOf('  function bl()'),entry.indexOf('  function Jo(riding)'));
 const table=entry.match(/const rideLanguages = .*?;/)[0];
 const picker=index.match(/<select id="voiceSelect"[^>]*>(.*?)<\/select>/s)[1];
 const values=['auto','en','ko','zh'];
 assert.deepEqual([...picker.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),values);
 assert.match(index,/<span id="voiceSelectLabel" role="button" tabindex="0"/);
 assert.match(entry,/case "settings":\s*p\("appSettingsDialog"\)\.showModal\(\)/);
 assert.match(entry,/if\(M\?\.active\)M\.setLanguage\(language\)/);
 for(const id of ['lumi','mori','bori']){
  const companion={en:id,name:id,greeting:{en:'Hello'},story:{en:'A ride'}};
  const html=runInNewContext(encounter+'\nZn({id,puppet:""});',{id,ne:{[id]:companion},liveVisionCopy:VISION_COPY});
  assert.match(html,/<div class="encounter-toolbar">[\s\S]*?data-action="settings"/);
 }
 for(const language of values){
  const html=runInNewContext(table+settings+'\nbl();',{S:()=>'en',Ao:{en:{}},yi:()=>language,liveVisionCopy:VISION_COPY});
  const options=[...html.matchAll(/name="ride-language" value="([^"]+)"\s*(checked)?/g)];
  assert.deepEqual(options.map(match=>match[1]),values);
  assert.deepEqual(options.filter(match=>match[2]).map(match=>match[1]),[language]);
 }
});

test('ride microphone status, retry and text fallback follow the live session in each language',()=>{
 for(const language of ['en','ko','zh']){
  const labels=HANDS_FREE_COPY[language];
  const initial=rideTalkPanel(language,false,'off',false,'Replay');
  assert.ok(initial.includes(labels.start)&&initial.includes(rideTextChatLabel[language]));
  const caption={}, fallback={}, replay={}, buttonLabel={};
  const toggle={setAttribute(key,value){this[key]=value;},querySelector:()=>buttonLabel};
  const elements={'.ride-talk-toggle':toggle,'[role="status"]':caption,'[data-action="ride-text-chat"]':fallback,'[data-action="audio-unlock"]':replay};
  const panel={querySelector:selector=>elements[selector]};
  paintRideTalk(panel,language,false,'denied',false);
  assert.equal(buttonLabel.textContent,labels.start);assert.equal(caption.textContent,labels.denied);assert.equal(fallback.hidden,false);
  paintRideTalk(panel,language,true,'listening',false);
  assert.equal(toggle['aria-pressed'],'true');assert.equal(buttonLabel.textContent,labels.stop);assert.equal(fallback.hidden,true);assert.ok(caption.textContent);
  paintRideTalk(panel,language,true,'audio_retry',true);assert.equal(replay.hidden,false);
  const limits=COMMUNICATION_LIMIT_COPY[language];
  assert.equal(new Set(Object.values(limits)).size,Object.keys(limits).length);
  for(const [code,message] of Object.entries(limits)){
   paintRideTalk(panel,language,!['daily_limit','provider_quota'].includes(code),code,false);
   assert.equal(caption.textContent,message);assert.equal(rideVoiceStatus(language,code),message);
  }
  paintRideTalk(panel,language,false,'off',true);
  assert.equal(toggle['aria-pressed'],'false');assert.equal(replay.hidden,true);assert.equal(caption.textContent,'');
 }
});
import {questionCameraContext,awaitQuestionFrame,createVisionProbe,captureVisionFrame} from './public/soul-vision.mjs';
test('a rider asking to look can use a live preview independently of background commentary',()=>{
 const video={readyState:4,videoWidth:640,videoHeight:480};
 let count=0;
 const request=extra=>questionCameraContext({state:'live',video,withImage:true,capture:()=>{count++;return 'current-jpeg';},...extra});
 assert.deepEqual(request({}),{cameraConnected:true,image:'current-jpeg'});
 const cases=[
  [{state:'off'},'off'],[{state:'requesting'},'starting'],[{state:'error',code:'NotAllowedError'},'blocked'],
  [{paused:true},'paused'],[{state:'error',code:'NotReadableError'},'unavailable'],
  [{video:{...video,readyState:0}},'starting'],[{capture:()=>undefined},'unclear'],
  [{video:{...video,srcObject:{getVideoTracks:()=>[{readyState:'ended'}]}}},'unavailable']
 ];
 for(const [extra,reason] of cases)assert.equal(request(extra).context.cameraFrameStatus,reason);
 assert.deepEqual(request({withImage:false}),{cameraConnected:true});
 assert.equal(count,1);
});
test('a visual question waits briefly for first pixels, and never captures a held or disconnected preview',async()=>{
 const starting={context:{cameraFrameStatus:'starting'}},ready={image:'fresh-jpeg'};
 let reads=0;
 const read=()=>++reads===2?ready:starting;
 assert.deepEqual(await awaitQuestionFrame(starting,read,undefined,async()=>{}),ready);
 assert.equal(reads,2);
 for(const video of [{paused:true},{ended:true},{srcObject:null},{srcObject:{getVideoTracks:()=>[]}},
   {srcObject:{getVideoTracks:()=>[{enabled:false}]}},{srcObject:{getVideoTracks:()=>[{muted:true}]}}]){
  const preview={videoWidth:640,videoHeight:480,readyState:4,...video};
  const current=questionCameraContext({state:'live',video:preview,withImage:true,capture:()=>assert.fail('Frozen pixels')});
  assert.equal(current.context.cameraFrameStatus,'unavailable');
  assert.equal(createVisionProbe(()=>preview)(),undefined);
  assert.throws(()=>captureVisionFrame(preview),/camera/);
 }
 const paused={context:{cameraFrameStatus:'paused'}};
 assert.equal(await awaitQuestionFrame(starting,()=>paused,undefined,async()=>{}),paused);
 assert.equal(await awaitQuestionFrame(paused,()=>assert.fail('Sharing off')),paused);
 const controller=new AbortController();
 await assert.rejects(awaitQuestionFrame(starting,()=>assert.fail('Ride closed'),controller.signal,async()=>controller.abort()),{name:'AbortError'});
});
