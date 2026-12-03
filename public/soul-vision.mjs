import {appFetch} from './app-network.mjs';
import {SceneGate,frameSignature,sameView,clearlyDifferentView} from './vision-core.mjs';
import {outputLanguage} from './seoul-places.mjs';

export const VISION_COPY={
 ko:{start:'AI 관찰 켜기',stop:'AI 관찰 끄기',notice:'주행 중 카메라를 켜면 휴대폰에서 풍경의 변화를 확인하고, 선택한 장면을 작은 사진으로 Qwen에 보내요. 주행 설정에서 언제든 끌 수 있어요.',off:'AI 관찰 꺼짐 · 영상은 전송되지 않아요.',checking:'AI 연결을 확인하고 있어요…',watching:'장면을 살펴보고 있어요…',quiet:'아직 이야기할 만한 장면을 찾지 못했어요.',waiting:'다음 새로운 장면을 기다려요.',paused:'대화나 재생이 끝나면 다시 살펴볼게요.',not_configured:'AI 관찰에는 서버의 Qwen API Key가 필요해요.',provider_auth:'Qwen 키와 영상 모델 접근 권한을 확인해주세요.',provider_quota:'Qwen 사용 한도를 확인해주세요. 관찰을 멈췄어요.',rate_limited:'체험의 사용 한도에 도달해 관찰을 멈췄어요.',failed:'장면을 분석하지 못해 관찰을 멈췄어요. 다시 켤 수 있어요.',camera:'먼저 카메라를 켜주세요.',reply:'AI가 본 장면 · 인식은 틀릴 수 있어요.',listen:'다시 듣기 ♪'},
 en:{start:'Enable AI observation',stop:'Stop AI observation',notice:'With the ride camera on, your phone checks for new scenery and sends selected small images to Qwen. Turn this off anytime in ride settings.',off:'AI observation off · No images sent.',checking:'Checking the AI connection…',watching:'Looking at this scene…',quiet:'Nothing clear to comment on yet.',waiting:'Waiting for a new scene to share.',paused:'I’ll look again after the conversation or playback.',not_configured:'AI observation needs a Qwen API key on the server.',provider_auth:'Check the Qwen key and access to the vision model.',provider_quota:'Qwen quota unavailable. Observation stopped.',rate_limited:'The demo limit was reached. Observation stopped.',failed:'Could not analyze the scene. Observation stopped; you can enable it again.',camera:'Turn on the camera first.',reply:'AI scene observation · Recognition may be wrong.',listen:'Read again ♪'},
 zh:{start:'开启 AI 观察',stop:'停止 AI 观察',notice:'开启骑行相机后，手机会检查景色变化，选取缩小的画面发给千问。可随时在骑行设置中关闭。',off:'AI 观察已关闭，不会发送画面。',checking:'正在检查 AI 连接…',watching:'正在观察眼前的场景…',quiet:'暂时没有发现足够清晰、适合说起的内容。',waiting:'正在等待值得分享的新场景。',paused:'等聊天或语音播放结束后再观察。',not_configured:'AI 观察需要先在服务器配置千问 API Key。',provider_auth:'请检查千问密钥及视觉模型的使用权限。',provider_quota:'千问额度暂不可用，已停止观察。',rate_limited:'已达到演示使用限额，观察已停止。',failed:'这次未能分析画面，已停止观察，可以再次开启。',camera:'请先开启摄像头。',reply:'AI 对画面的观察，识别可能出错。',listen:'再听一次 ♪'}
};

VISION_COPY.ko.provider_not_activated='Model Studio 서비스가 아직 활성화되지 않았어요. 관리자 계정에서 해당 지역 서비스를 활성화해주세요.';
VISION_COPY.en.provider_not_activated='Model Studio is not activated for this account and region. Ask the site owner to activate it.';
VISION_COPY.zh.provider_not_activated='该账号对应地域的 Model Studio 服务尚未开通，请管理员到阿里云控制台完成开通。';

const temporaryVisionError=error=>error.transient||error.name==='AbortError'||error instanceof TypeError;

function previewFrameStatus(video){
 if(!video||video.readyState<2||!video.videoWidth||!video.videoHeight)return 'starting';
 if(video.paused||video.ended)return 'unavailable';
 if('srcObject' in video){
  const track=video.srcObject?.getVideoTracks?.()[0];
  if(!track||track.readyState==='ended'||track.enabled===false||track.muted)return 'unavailable';
 }
 return null;
}

// Inspect a tiny local preview between cloud requests. Save the JPEG encoder
// and full-resolution pixel read for views that may actually need a response.
export function createVisionProbe(getVideo){
 let canvas,context;
 return ()=>{
  const video=getVideo();
  if(previewFrameStatus(video))return;
  if(!canvas){
   canvas=document.createElement('canvas');canvas.width=48;canvas.height=36;
   context=canvas.getContext('2d',{willReadFrequently:true});
  }
  context.drawImage(video,0,0,canvas.width,canvas.height);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
  if(hasVisualContrast(pixels))return frameSignature(pixels,canvas.width,canvas.height);
 };
}

export function captureVisionFrame(video,{withSignature=false}={}){
 if(previewFrameStatus(video))throw new Error('camera');
 const canvas=document.createElement('canvas'),scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
 canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
 const context=canvas.getContext('2d',{willReadFrequently:true});
 context.drawImage(video,0,0,canvas.width,canvas.height);
 const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
 if(!hasVisualContrast(pixels))return;
 const image=canvas.toDataURL('image/jpeg',.65);
 if(image.length>650000)throw new Error('invalid_image');
 return withSignature?{image,signature:frameSignature(pixels,canvas.width,canvas.height)}:image;
}

export function questionCameraContext({state,code,paused,video,withImage,capture=captureVisionFrame}){
 const cameraConnected=state==='live'&&!paused;
 if(!withImage)return {cameraConnected};
 let status;
 if(paused)status='paused';
 else if(state==='error')status=['NotAllowedError','PermissionDeniedError','SecurityError'].includes(code)?'blocked':'unavailable';
 else if(state==='requesting')status='starting';
 else if(!cameraConnected)status='off';
 else{
  status=previewFrameStatus(video);
  if(!status)try{
   const image=capture(video);
   if(image)return {cameraConnected:true,image};
   status='unclear';
  }catch{status='unavailable';}
 }
 return {cameraConnected,context:{cameraFrameStatus:status}};
}

function hasVisualContrast(pixels){
 // Sample per-channel contrast so even an isoluminant coloured sign survives.
 // Near-uniform frames cannot support a scene description.
 const low=[255,255,255],high=[0,0,0];
 const step=4*Math.max(1,Math.floor(pixels.length/(4*2000)));
 for(let i=0;i<pixels.length;i+=step){
  for(let channel=0;channel<3;channel++){
   low[channel]=Math.min(low[channel],pixels[i+channel]);
   high[channel]=Math.max(high[channel],pixels[i+channel]);
  }
 }
 return Math.max(...high)>=26&&high.some((v,i)=>v-low[i]>=10);
}

// A live preview can acquire its first decoded frame just after the question.
// Recheck only while the device is starting, using the current consent state.
export async function awaitQuestionFrame(snapshot,read,signal,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 for(let attempt=0;attempt<3&&snapshot.context?.cameraFrameStatus==='starting';attempt++){
  signal?.throwIfAborted();
  await wait(120);
  signal?.throwIfAborted();
  snapshot=read();
 }
 return snapshot;
}

export class SoulVisionObserver {
 constructor({capture,probe,getContext=()=>({}),canObserve=()=>true,onState=()=>{},onReply=()=>{},fetchImpl=appFetch,intervalMs=10000,timeoutMs=30000,setTimer=(...args)=>globalThis.setTimeout(...args),clearTimer=(...args)=>globalThis.clearTimeout(...args),now=Date.now}={}){
  Object.assign(this,{capture,probe,getContext,canObserve,onState,onReply,fetchImpl,intervalMs,timeoutMs,setTimer,clearTimer,now});this.active=false;this.epoch=0;this.controller=null;this.timer=null;this.gate=new SceneGate();
 }
 stop(){this.active=false;this.epoch++;this.clearTimer(this.timer);this.controller?.abort();this.controller=null;this.onState('off');}
 async request(url,options,serial){
  const controller=new AbortController();this.controller=controller;const timer=this.setTimer(()=>controller.abort(),this.timeoutMs);
  try{
   const response=await this.fetchImpl(url,{...options,signal:controller.signal});
   if(serial!==this.epoch)throw new Error('cancelled');
   if(!response.ok){
    const body=await response.json().catch(()=>({}));
    const error=new Error(body?.error||'failed');
    error.transient=['minute_limit','service_busy','provider_rate_limited'].includes(error.message)||
     (response.status>=500&&!['not_configured','provider_auth','provider_quota','provider_not_activated'].includes(error.message));
    throw error;
   }
   return await response.json();
  }
  finally{this.clearTimer(timer);if(this.controller===controller)this.controller=null;}
 }
 async start(soul,language){
  if(soul!==this.soul)this.gate=new SceneGate();
  this.stop();this.lastObservation=null;this.lastRequestAt=-Infinity;this.failures=0;this.active=true;this.soul=soul;this.language=outputLanguage(language,soul);const serial=this.epoch;this.onState('checking');
  try{const status=await this.request('/api/chat/status',{cache:'no-store'},serial);if(!status.configured)throw new Error('not_configured');if(serial===this.epoch)await this.tick(serial);}
  catch(e){
   if(serial!==this.epoch)return;
   if(temporaryVisionError(e)){
    this.onState('waiting');
    this.timer=this.setTimer(()=>{if(serial===this.epoch&&this.active)return this.start(soul,language);},2*this.intervalMs);
   }else{this.stop();this.onState(e.message);}
  }
 }
 async tick(serial=this.epoch){
  if(!this.active||serial!==this.epoch)return;
  let delay=this.probe?1000:this.intervalMs;
  try{
   if(!this.canObserve()){this.onState('paused');return;}
   const preview=this.probe?.();
   if(this.probe&&!preview){this.onState('quiet');return;}
   const captured=this.probe?null:this.capture();
   const signature=preview||captured?.signature;
   if(this.gate.unchanged(signature)){this.onState('waiting');return;}
   if(this.lastObservation&&sameView(this.lastObservation.signature,signature)){
    this.deliver(this.lastObservation.result,signature);
    return;
   }
   const taken=this.now();
   if(this.probe&&taken-this.lastRequestAt<6000)return;
   const frame=this.probe?this.capture():captured;
   const image=typeof frame==='string'?frame:frame?.image;
   if(!image){this.onState('quiet');return;}
   this.lastRequestAt=taken;this.onState('watching');
   const result=await this.request('/api/vision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({soul:this.soul,language:this.language,image,context:this.getContext()})},serial);
   if(serial!==this.epoch||!this.active)return;
   this.failures=0;
   if(result.soul!==this.soul)throw new Error('failed');
   // A conversation or navigation can start while the model is replying.
   if(!this.canObserve()){this.onState('paused');return;}
   // The lightweight preview can change even during a very quick answer.
   // Without it, avoid a second full capture unless the analysis took a while.
   if(result.shouldSpeak&&signature&&(this.probe||this.now()-taken>=4000)){
    const latest=this.probe?this.probe():this.capture()?.signature;
    if(!latest||(this.probe?!sameView(signature,latest):clearlyDifferentView(signature,latest))){this.onState('waiting');return;}
   }
   this.lastObservation={signature,result};
   this.deliver(result,signature);
  }catch(e){
   if(serial!==this.epoch)return;
   if(temporaryVisionError(e)){
    this.failures++;delay=Math.min(60000,this.intervalMs*2**Math.min(this.failures,3));this.onState('waiting');
   }else{this.stop();this.onState(e.message);}
  }finally{if(this.active&&serial===this.epoch)this.timer=this.setTimer(()=>this.tick(serial),delay);}
 }
 deliver(result,signature){
  if(this.gate.accept(result,this.now(),signature)){this.onState('reply');this.onReply(result,this.language);}
  else this.onState(result.shouldSpeak?'waiting':'quiet');
 }
}
