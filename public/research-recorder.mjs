const dbName='velo-soul-research-recordings';
const activeIds=new Map();

function publicRecord(row){
 if(!row||!row.bytes)return null;
 const {writer,...meta}=row;
 const extension=row.mimeType.startsWith('video/mp4')?'mp4':'webm';
 const safe=value=>String(value).replace(/[^\w-]/gu,'_').slice(0,80);
 const companion={lumi:'Mori',mori:'Lulu',bori:'Popo'}[row.soul]||'Ride';
 const started=new Date(row.createdAt);
 const stamp=Number.isFinite(started.getTime())?started.toISOString().split('.')[0].replace(/:/g,'-')+'Z':'undated';
 return {...meta,status:row.status==='recording'&&activeIds.get(row.id)!==writer?'interrupted':row.status,
  fileName:'VELO-SOUL-'+companion+'-'+stamp+'-'+safe(row.id)+'.'+extension};
}

// Parts and their byte count commit together. Listing recordings never reads
// a video blob. A closed tab can leave a valid prefix in this database.
export class ResearchRecordingStore {
 constructor(indexedDB=globalThis.indexedDB){this.indexedDB=indexedDB;}
 async run(stores,mode,action){
  const db=await new Promise((resolve,reject)=>{
   const request=this.indexedDB.open(dbName,1);let blocked=false;
   request.onupgradeneeded=()=>{
    request.result.createObjectStore('rides',{keyPath:'id'});
    request.result.createObjectStore('parts',{keyPath:['id','number']}).createIndex('ride','id');
   };
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>{blocked=true;reject(new Error('Storage blocked'));};
   request.onsuccess=()=>{if(blocked)request.result.close();else resolve(request.result);};
  });
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction(stores,mode);
    let value;
    tx.oncomplete=()=>resolve(value?.());
    tx.onabort=()=>reject(tx.error||new Error('Storage transaction cancelled'));
    try{value=action(tx);}catch(error){tx.abort();reject(error);}
   });
  }finally{db.close();}
 }
 begin(row){return this.run('rides','readwrite',tx=>{tx.objectStore('rides').add(row);});}
 append(id,writer,number,blob){
  return this.run(['rides','parts'],'readwrite',tx=>{
   const rides=tx.objectStore('rides'),request=rides.get(id);
   request.onsuccess=()=>{
    const row=request.result;
    if(!row||row.writer!==writer||row.status!=='recording'){tx.abort();return;}
    tx.objectStore('parts').add({id,number,blob});
    const firstType=!row.parts&&/^video\/(?:mp4|webm)\b/iu.test(blob.type)?blob.type:row.mimeType;
    rides.put({...row,mimeType:firstType,bytes:row.bytes+blob.size,parts:row.parts+1});
   };
  });
 }
 finish(id,writer,status,endedAt){
  return this.run('rides','readwrite',tx=>{
   const rides=tx.objectStore('rides'),request=rides.get(id);
   request.onsuccess=()=>{
    const row=request.result;
    if(row?.writer!==writer)return;
    if(row.bytes)rides.put({...row,status,endedAt});
    else rides.delete(id);
   };
  });
 }
 read(id,writer){
  return this.run(['rides','parts'],'readonly',tx=>{
   const row=tx.objectStore('rides').get(id),parts=[];
   const items=tx.objectStore('parts').index('ride').openCursor(id);
   items.onsuccess=()=>{
    const cursor=items.result;
    if(cursor){parts.push(cursor.value.blob);cursor.continue();}
   };
   return ()=>{
    const record=(!writer||row.result?.writer===writer)&&publicRecord(row.result);
    return record?{...record,blob:new Blob(parts,{type:record.mimeType})}:null;
   };
  });
 }
 list(){
  return this.run('rides','readonly',tx=>{
   const request=tx.objectStore('rides').getAll();
   return ()=>request.result.map(publicRecord).filter(Boolean).sort((a,b)=>b.createdAt-a.createdAt);
  });
 }
 remove(id){
  return this.run(['rides','parts'],'readwrite',tx=>{
   tx.objectStore('rides').delete(id);
   const parts=tx.objectStore('parts'),request=parts.index('ride').openKeyCursor(id);
   request.onsuccess=()=>{const cursor=request.result;if(cursor){parts.delete(cursor.primaryKey);cursor.continue();}};
  });
 }
}
export const readResearchRecording=id=>new ResearchRecordingStore().read(id);
export const listResearchRecordings=()=>new ResearchRecordingStore().list();
export const deleteResearchRecording=id=>new ResearchRecordingStore().remove(id);

function stopTracks(stream){for(const track of stream?.getTracks?.()||[])track.stop();}
function createEncoder(Recorder,stream){
 for(const mimeType of ['video/webm;codecs=vp8,opus','video/mp4','video/webm']){
  if(!Recorder.isTypeSupported?.(mimeType))continue;
  try{return new Recorder(stream,{mimeType,videoBitsPerSecond:1500000,audioBitsPerSecond:96000});}catch{/* Try the next installed encoder. */}
 }
 return new Recorder(stream);
}
function release(session,releaseMic){
 for(const unlisten of session.listeners.splice(0))unlisten();
 if(session.mic){try{releaseMic(session.mic);}catch{stopTracks(session.mic);}session.mic=null;}
 if(session.video){try{session.video.stop();}catch{stopTracks(session.video.stream);}session.video=null;}
}

export class ResearchRecorder {
 constructor({createVideo,getMic=()=>navigator.mediaDevices.getUserMedia({audio:true}),
  releaseMic=stopTracks,onState=()=>{},store=new ResearchRecordingStore(),Recorder=globalThis.MediaRecorder,
  Stream=globalThis.MediaStream,page=globalThis.window,timeslice=2000}={}){
  Object.assign(this,{createVideo,getMic,releaseMic,onState,store,Recorder,Stream,page,timeslice,state:'idle',session:null,pendingCleanup:new Map()});
 }
 notify(s,state,error=null){
  this.state=state;
  this.onState({state,id:s.id,soul:s.soul,error});
 }
 start({id,soul}={}){
  if(this.session)return this.session.id===id&&!this.session.stopping?this.session.started:Promise.resolve(false);
  if(typeof id!=='string'||!id||!soul)return Promise.resolve(false);
  const writer=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const s={id,soul,writer,createdAt:Date.now(),writes:Promise.resolve(),number:0,listeners:[]};
  s.done=new Promise(resolve=>{s.resolve=resolve;});
  this.session=s;
  const cleanup=this.pendingCleanup.get(id);
  s.started=Promise.resolve(cleanup).then(()=>this.session===s?this.begin(s):false);
  this.notify(s,'starting');
  return s.started;
 }
 async begin(s){
  let stage='unsupported';
  try{
   if(!this.Recorder||!this.Stream||!this.createVideo)throw Error();
   stage='video';
   const video=await this.createVideo({id:s.id,soul:s.soul});
   s.video=video;
   if(this.session!==s){release(s,this.releaseMic);return false;}
   const picture=video.stream.getVideoTracks()[0];
   if(!picture||picture.readyState==='ended')throw Error();
   stage='microphone';
   s.mic=await this.getMic();
   if(this.session!==s){release(s,this.releaseMic);return false;}
   const audio=s.mic.getAudioTracks()[0];
   if(!audio||audio.readyState==='ended')throw Error();
   stage='recording';
   const recorder=createEncoder(this.Recorder,new this.Stream([picture,audio]));
   s.recorder=recorder;
   stage='storage';
   s.reserving=true;
   await this.store.begin({id:s.id,soul:s.soul,writer:s.writer,createdAt:s.createdAt,endedAt:null,status:'recording',bytes:0,parts:0,
    mimeType:recorder.mimeType||'video/webm'});
   s.reserved=true;
   if(this.session!==s){await this.store.finish(s.id,s.writer,'interrupted',Date.now());return false;}
   stage='recording';
   recorder.ondataavailable=({data})=>{
    if(!data?.size||s.finishing)return;
    const number=s.number++;
    s.writes=s.writes.then(()=>{if(s.error!=='storage')return this.store.append(s.id,s.writer,number,data);})
     .catch(()=>{s.error='storage';this.end(s);});
   };
   recorder.onerror=()=>{s.error||='recording';this.end(s);};
   recorder.onstop=()=>{if(!s.stopping)s.error||='interrupted';this.finish(s);};
   const watch=(target,event,fn)=>{
    if(!target?.addEventListener)return;
    target.addEventListener(event,fn);
    s.listeners.push(()=>target.removeEventListener(event,fn));
   };
   const interrupt=()=>{s.error||='interrupted';this.end(s);};
   watch(audio,'ended',interrupt);watch(picture,'ended',interrupt);
   watch(this.page,'pagehide',interrupt);
   watch(this.page?.document,'visibilitychange',()=>{
    if(this.page.document.visibilityState==='hidden'&&recorder.state==='recording'){
     try{recorder.requestData();}catch{/* Some devices already paused the encoder. */}
    }
   });
   if(audio.readyState==='ended'||picture.readyState==='ended')throw Error();
   recorder.start(this.timeslice);
   activeIds.set(s.id,s.writer);
   this.notify(s,'recording');
   return true;
  }catch(error){
   release(s,this.releaseMic);
   if(s.reserved){try{await this.store.finish(s.id,s.writer,'interrupted',Date.now());}catch{}}
   if(this.session!==s)return false;
   this.session=null;
   const code=stage==='microphone'&&['NotAllowedError','SecurityError'].includes(error?.name)?'permission':
    stage==='storage'&&error?.name==='ConstraintError'?'exists':stage;
   this.notify(s,'error',code);s.resolve(null);return false;
  }
 }
 end(s){
  if(s.stopping)return;
  s.stopping=true;this.notify(s,'stopping');
  if(s.recorder.state!=='inactive'){
   try{s.recorder.stop();}catch{s.error||='recording';this.finish(s);}
  }
 }
 async finish(s){
  if(s.finishing)return;
  s.finishing=true;release(s,this.releaseMic);
  let record=null;
  try{
   await s.writes;
   await this.store.finish(s.id,s.writer,s.error?'interrupted':'saved',Date.now());
  }catch{s.error='storage';}
  if(activeIds.get(s.id)===s.writer)activeIds.delete(s.id);
  try{record=await this.store.read(s.id,s.writer);}catch{s.error='storage';}
  if(!record)s.error||='empty';
  if(this.session===s){this.session=null;this.notify(s,s.error?'error':'saved',s.error);}
  s.resolve(record);
 }
 stop(){
  const s=this.session;
  if(!s)return Promise.resolve(null);
  if(this.state==='starting'){
   if(s.reserving){
    const cleanup=s.started.finally(()=>{if(this.pendingCleanup.get(s.id)===cleanup)this.pendingCleanup.delete(s.id);});
    this.pendingCleanup.set(s.id,cleanup);
   }
   this.session=null;release(s,this.releaseMic);
   this.notify(s,'idle');s.resolve(null);
  }else if(!s.finishing)this.end(s);
  return s.done;
 }
}
