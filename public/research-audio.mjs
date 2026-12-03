import {getDeviceMedia} from './app-network.mjs';

const recordings=new WeakMap();
const recordingMics=new WeakMap();
const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop());

function cloneMic(track,deviceId,Stream){
 if(!Stream||!track?.clone||track.readyState!=='live'||track.muted||
   (deviceId&&track.getSettings?.().deviceId!==deviceId))return null;
 return new Stream([track.clone()]);
}

// Keep ASR and research capture on one hardware input on phones which mute
// the previous microphone when a second getUserMedia request is made.
export function cloneResearchMicrophone(session,deviceId,Stream=globalThis.MediaStream){
 return cloneMic(recordingMics.get(session),deviceId,Stream);
}

// Native Android speech and the short, packaged introductions play directly
// on HTMLAudioElement to preserve the OS/headphone route. Tap the element
// without connecting it to a Web Audio speaker or changing its volume.
function tapMedia(media,context,mix){
 const level=context.createGain();
 level.connect(mix);
 let stopped=false,captured,input,decoded,loading,mirror,controller;
 const src=()=>media.currentSrc||media.src;
 const volume=()=>{level.gain.value=media.muted?0:media.volume;};
 const stopMirror=()=>{
  if(mirror){try{mirror.stop();}catch{}mirror.disconnect();mirror=null;}
 };
 const connectTrack=()=>{
  input?.disconnect();input=null;
  const track=captured?.getAudioTracks().find(t=>t.readyState==='live');
  if(track)input=context.createMediaStreamSource(new MediaStream([track]));
  input?.connect(level);
 };
 const capture=()=>{
  if(captured)return true;
  try{captured=(media.captureStream||media.mozCaptureStream)?.call(media);}catch{}
  if(!captured)return false;
  captured.addEventListener('addtrack',connectTrack);
  captured.addEventListener('removetrack',connectTrack);
  connectTrack();return true;
 };
 const playDecoded=()=>{
  stopMirror();
  if(stopped||!decoded||decoded.url!==src()||media.paused||media.ended||media.seeking||
     media.readyState<3||media.currentTime>=decoded.buffer.duration)return;
  mirror=context.createBufferSource();mirror.buffer=decoded.buffer;
  mirror.playbackRate.value=media.playbackRate;mirror.connect(level);
  mirror.start(0,Math.max(0,media.currentTime));
 };
 async function sync(){
  if(stopped)return;
  volume();
  if(capture())return;
  // WebKit lacks element capture. Decode only the exact app audio already
  // playing, then follow its playback position into the recorder alone.
  const url=src();
  if(!url||url===loading)return;
  if(decoded?.url===url){playDecoded();return;}
  stopMirror();controller?.abort();controller=new AbortController();loading=url;
  const task=controller;
  try{
   const source=new URL(url,media.ownerDocument.baseURI);
   if(source.protocol!=='blob:'&&(source.origin!==new URL(media.ownerDocument.baseURI).origin||!source.pathname.startsWith('/audio/')))return;
   const response=await fetch(source,{signal:task.signal});
   if(!response.ok||Number(response.headers.get('content-length'))>4000000)return;
   const bytes=await response.arrayBuffer();
   if(!bytes.byteLength||bytes.byteLength>4000000||task.signal.aborted)return;
   const buffer=await context.decodeAudioData(bytes);
   if(stopped||task.signal.aborted||src()!==url)return;
   decoded={url,buffer};playDecoded();
  }catch{/* A failed optional tap leaves the original audio playing. */}
  finally{if(controller===task)loading=null;}
 }
 const reset=()=>{
  stopMirror();controller?.abort();loading=null;decoded=null;
 };
 const events={playing:sync,loadedmetadata:sync,ratechange:sync,seeked:sync,
  pause:stopMirror,seeking:stopMirror,waiting:stopMirror,ended:stopMirror,emptied:reset,volumechange:volume};
 for(const [type,listener] of Object.entries(events))media.addEventListener(type,listener);
 if(src())void sync();
 return ()=>{
  stopped=true;
  for(const [type,listener] of Object.entries(events))media.removeEventListener(type,listener);
  reset();
  captured?.removeEventListener('addtrack',connectTrack);
  captured?.removeEventListener('removetrack',connectTrack);
  input?.disconnect();stopTracks(captured);level.disconnect();
 };
}

export async function createResearchAudio({session,mediaElement=session?.document?.getElementById?.('soulAudio'),
 getMic=getDeviceMedia,Stream=globalThis.MediaStream}={}){
 if(!session)throw Error('The live conversation audio session is required.');
 const owner={},existing=[...session.inputs.values()].map(input=>input.getInput?.()).find(t=>t?.readyState==='live'&&!t.muted);
 let mic,source,output,mix,destination,closed=false;
 const taps=[],micTrack=()=>mic?.getAudioTracks()[0];
 function interrupt(){
  const track=destination?.stream.getAudioTracks()[0];
  if(track?.readyState==='live'){track.stop();track.dispatchEvent(new Event('ended'));}
 }
 function close(){
  if(closed)return;closed=true;
  for(const untap of taps)untap();
  if(output&&mix){try{output.disconnect(mix);}catch{}}
  micTrack()?.removeEventListener('ended',interrupt);
  if(micTrack()&&recordingMics.get(session)===micTrack())recordingMics.delete(session);
  source?.disconnect();mix?.disconnect();stopTracks(mic);stopTracks(destination?.stream);
  session.release(owner);
 }
 try{
  const context=session.acquire(owner,{getInput:micTrack,onFailure:interrupt});
  const resume=context.state==='running'?Promise.resolve():session.resumeAttempt(context);
  const deviceId=session.inputDeviceId;
  mic=cloneMic(existing,deviceId,Stream)||await getMic({audio:{echoCancellation:true,noiseSuppression:true,
   autoGainControl:false,...(deviceId?{deviceId:{exact:deviceId}}:{})},video:false});
  await resume;
  if(context.state!=='running')await session.recover();
  if(context.state!=='running'||micTrack()?.readyState!=='live')throw Error('Microphone capture unavailable.');
  output=session.getOutput();
  if(!output||output===context.destination)throw Error('Companion audio bus unavailable.');
  mix=context.createDynamicsCompressor();mix.threshold.value=-6;mix.ratio.value=4;
  destination=context.createMediaStreamDestination();mix.connect(destination);
  source=context.createMediaStreamSource(mic);source.connect(mix);
  output.connect(mix);
  const players=new Set([mediaElement,...[...session.mediaPlayers].map(player=>player.audio)]);
  for(const media of players)if(media?.addEventListener)taps.push(tapMedia(media,context,mix));
  recordingMics.set(session,micTrack());micTrack().addEventListener('ended',interrupt);
  session.captureReady(owner);
  recordings.set(destination.stream,close);
  return destination.stream;
 }catch(error){close();throw error;}
}

export function releaseResearchAudio(stream){
 const close=recordings.get(stream);
 if(close){recordings.delete(stream);close();}
 else stopTracks(stream);
}
