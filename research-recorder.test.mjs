import {test} from 'node:test';
import assert from 'node:assert/strict';
import {IDBFactory} from 'fake-indexeddb';
import {ResearchRecorder,ResearchRecordingStore} from './public/research-recorder.mjs';

class Track extends EventTarget {
 constructor(kind){super();this.kind=kind;this.readyState='live';this.stops=0;}
 stop(){this.readyState='ended';this.stops++;}
}
class Stream {
 constructor(tracks){this.tracks=tracks;}
 getTracks(){return this.tracks;}
 getAudioTracks(){return this.tracks.filter(t=>t.kind==='audio');}
 getVideoTracks(){return this.tracks.filter(t=>t.kind==='video');}
}
const defer=()=>{let resolve;const promise=new Promise(fn=>{resolve=fn;});return {promise,resolve};};
const until=async check=>{for(let n=0;n<80&&!check();n++)await new Promise(resolve=>setTimeout(resolve,2));assert.ok(check());};
function rig(options={}){
 const instances=[],updates=[],video=new Track('video'),mic=new Track('audio');
 const page=new EventTarget();page.document=new EventTarget();
 const store=options.store||new ResearchRecordingStore(new IDBFactory());
 class Encoder {
  static isTypeSupported(type){return type==='video/mp4';}
  constructor(stream,{mimeType}={}){this.stream=stream;this.mimeType=mimeType;this.state='inactive';instances.push(this);}
  start(slice){this.slice=slice;this.state='recording';}
  data(text){this.ondataavailable({data:new Blob([text],{type:'video/mp4'})});}
  requestData(){this.data('hidden');}
  stop(){
   assert.notEqual(this.state,'inactive');this.state='inactive';
   queueMicrotask(()=>{if(this.tail)this.data(this.tail);this.onstop();});
  }
 }
 const capture=new ResearchRecorder({createVideo:()=>({stream:new Stream([video]),stop:()=>video.stop()}),
  getMic:()=>new Stream([mic]),onState:update=>updates.push(update),Recorder:Encoder,Stream,store,page,...options});
 return {capture,store,instances,updates,video,mic,page};
}
const ride={id:'abc',soul:'bori'};

test('composite video plus a dedicated mic are saved incrementally in order, including the final event, then can be reopened and deleted',async()=>{
 const factory=new IDBFactory(),store=new ResearchRecordingStore(factory);
 const {capture,instances,video,mic,updates}=rig({store});
 const started=capture.start(ride);
 assert.equal(capture.start(ride),started);
 assert.equal(await capture.start({...ride,id:'other'}),false);
 assert.equal(await started,true);
 const encoder=instances[0];
 assert.deepEqual(encoder.stream.getTracks(),[video,mic]);assert.equal(encoder.slice,2000);
 encoder.data('');encoder.data('A');encoder.data('B');encoder.tail='C';
 await capture.session.writes;
 const liveList=await store.list();
 assert.equal(liveList[0].bytes,2);assert.ok(!('blob' in liveList[0]));assert.equal(liveList[0].status,'recording');
 const first=capture.stop();assert.equal(capture.stop(),first);assert.equal(await capture.start(ride),false);
 const record=await first;
 assert.equal(await record.blob.text(),'ABC');assert.equal(record.status,'saved');
 assert.equal(record.bytes,3);assert.equal(record.blob.type,'video/mp4');assert.match(record.fileName,/\.mp4$/);
 assert.deepEqual(updates.map(item=>item.state),['starting','recording','stopping','saved']);
 assert.equal(video.stops,1);assert.equal(mic.stops,1);
 const reopened=new ResearchRecordingStore(factory);assert.equal(await (await reopened.read(ride.id)).blob.text(),'ABC');
 await reopened.remove(ride.id);assert.equal(await reopened.read(ride.id),null);assert.deepEqual(await reopened.list(),[]);
});
test('unsupported capture, refused mic and empty recordings do not block a ride or leave live resources',async()=>{
 const unsupported=rig({Recorder:null});assert.equal(await unsupported.capture.start(ride),false);
 assert.equal(unsupported.updates.at(-1).error,'unsupported');
 const refusal=rig({getMic:()=>Promise.reject(new DOMException('denied','NotAllowedError'))});
 assert.equal(await refusal.capture.start(ride),false);assert.equal(refusal.updates.at(-1).error,'permission');
 assert.equal(refusal.video.stops,1);assert.deepEqual(await refusal.store.list(),[]);
 const empty=rig();assert.equal(await empty.capture.start(ride),true);assert.equal(await empty.capture.stop(),null);
 assert.equal(empty.updates.at(-1).error,'empty');assert.deepEqual(await empty.store.list(),[]);
});
test('a cancelled permission prompt can resolve after the next ride without taking over or retaining its resources',async()=>{
 const delayed=defer(),entered=defer(),lateMic=new Track('audio'),nextMic=new Track('audio'),pictures=[];
 let prompts=0;
 const released=[];
 const {capture,instances,updates}=rig({createVideo:()=>{
  const track=new Track('video');pictures.push(track);return {stream:new Stream([track]),stop:()=>track.stop()};
 },getMic:()=>{if(prompts++)return new Stream([nextMic]);entered.resolve();return delayed.promise;},
 releaseMic:stream=>{released.push(stream);stream.getTracks().forEach(track=>track.stop());}});
 const first=capture.start(ride);await entered.promise;assert.equal(await capture.stop(),null);
 assert.equal(pictures[0].stops,1);assert.equal(await capture.start({...ride,id:'next'}),true);
 const returned=new Stream([lateMic]);delayed.resolve(returned);assert.equal(await first,false);
 assert.equal(released[0],returned);assert.equal(lateMic.stops,1);assert.equal(nextMic.stops,0);assert.equal(capture.state,'recording');
 instances[0].tail='next';await capture.stop();assert.equal(nextMic.stops,1);
 assert.deepEqual(updates.map(x=>x.state),['starting','idle','starting','recording','stopping','saved']);
});
test('immediate retry waits for a cancelled database reservation; already saved data cannot be overwritten',async()=>{
 const store=new ResearchRecordingStore(new IDBFactory()),begin=store.begin.bind(store),entered=defer(),hold=defer();
 let pending=true;
 store.begin=async row=>{await begin(row);if(pending){pending=false;entered.resolve();await hold.promise;}};
 const rig1=rig({store,createVideo:()=>{const track=new Track('video');return {stream:new Stream([track]),stop:()=>track.stop()};},
  getMic:()=>new Stream([new Track('audio')])});
 const first=rig1.capture.start(ride);await entered.promise;await rig1.capture.stop();
 const retry=rig1.capture.start(ride);hold.resolve();assert.equal(await first,false);assert.equal(await retry,true);
 rig1.instances.at(-1).tail='original';await rig1.capture.stop();
 const next=rig({store});assert.equal(await next.capture.start(ride),false);assert.equal(next.updates.at(-1).error,'exists');
 assert.equal(await (await store.read(ride.id)).blob.text(),'original');
});
test('hide requests a checkpoint, ending a real track seals a recoverable prefix and releases the other track',async()=>{
 const {capture,mic,video,page,instances,updates}=rig();await capture.start(ride);
 page.document.visibilityState='hidden';page.document.dispatchEvent(new Event('visibilitychange'));
 await capture.session.writes;
 const done=capture.session.done;mic.dispatchEvent(new Event('ended'));const partial=await done;
 assert.equal(await partial.blob.text(),'hidden');assert.equal(partial.status,'interrupted');
 assert.equal(updates.at(-1).error,'interrupted');assert.equal(mic.stops,1);assert.equal(video.stops,1);assert.equal(instances.length,1);
});
test('a quota failure stops capture and preserves committed chunks; an unfinalized recording is recoverable on reopening',async()=>{
 const factory=new IDBFactory(),store=new ResearchRecordingStore(factory),append=store.append.bind(store);
 store.append=(id,writer,number,blob)=>{if(number===1)throw new DOMException('full','QuotaExceededError');return append(id,writer,number,blob);};
 const {capture,instances,updates}=rig({store});await capture.start(ride);
 const done=capture.session.done;instances[0].data('first');instances[0].data('second');
 const partial=await done;assert.equal(updates.at(-1).error,'storage');assert.equal(partial.status,'interrupted');
 assert.equal(await partial.blob.text(),'first');
 await store.begin({id:'orphan',writer:'gone-tab',soul:'mori',status:'recording',createdAt:1,endedAt:null,mimeType:'video/webm',bytes:0,parts:0});
 await store.append('orphan','gone-tab',0,new Blob(['prefix'],{type:'video/webm'}));
 const reopened=new ResearchRecordingStore(factory);
 assert.equal((await reopened.list()).find(row=>row.id==='orphan').status,'interrupted');
 const recovered=await reopened.read('orphan');assert.equal(await recovered.blob.text(),'prefix');assert.match(recovered.fileName,/\.webm$/u);
 await reopened.remove('orphan');
});
test('a recorder error and page exit stop once, even if both arrive together',async()=>{
 const {capture,page,instances,updates}=rig();await capture.start(ride);
 instances[0].tail='tail';instances[0].onerror();page.dispatchEvent(new Event('pagehide'));
 await until(()=>!capture.session);assert.equal(updates.at(-1).error,'recording');
 assert.equal(updates.filter(u=>u.state==='stopping').length,1);
});
