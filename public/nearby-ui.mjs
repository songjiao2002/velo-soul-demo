import {appFetch} from './app-network.mjs';
import {approachingStop,freshPoint,suggestionPoint,rideInvitation,CATEGORY_NAMES,invitationCount,invitationSentenceKeys,MAX_INVITATION_QUOTE_LENGTH,routeLink,samePlace} from './nearby-core.mjs';
import {metersBetween} from './seoul-places.mjs';
import {destinationIntent,detourPreference,asksForPlaceChoice,declinesStop,rideDestinationKey,matchesRideDestination} from './destination-intent.mjs';
import {rideIntent} from './ride-quick-replies.mjs';
const COPY={
 en:{entry:'Nearby ideas',title:'A little detour together?',start:'Find nearby places',refresh:'Refresh places',stop:'Pause suggestions',close:'Close',gps:'Enable location to find real places nearby.',waiting:'Waiting for a recent GPS fix. Allow location access and try outdoors.',loading:'Looking for places that suit my personality…',empty:'No matching places were found within 2 km. Try again after moving.',failed:'Places could not load. Try again in a moment.',busy:'The place service is busy. Please try again later.',routeFailed:'A cycling route could not be found. Try another place or open BRouter.',routing:'Planning a cycling route…',route:'Plan cycling route',view:'Show route on map',clear:'Clear route',listen:'Hear suggestion',source:'Place information',privacy:'Finding places shares your location with our server, which queries an approximate area through Overpass or OpenFreeMap. Planning a route shares the start and destination with BRouter. Your full ride trail is not sent.',scope:'Within 2 km · distances below are straight-line estimates · opening now is not verified.',routeNote:'Cycling route estimate. Some sections may require walking your bike; follow signs on site. The dashed line is a proposed route, not your recorded trail.',auto:'Nearby suggestions are on for this ride. I will wait until our conversation is quiet.',more:'Open in BRouter',minutes:'min',estimated:'Estimated',preferences:{lumi:'Mori · sights, art & discoveries',mori:'Lulu · parks, gardens & a gentle pause',bori:'Popo · cafés, bakeries & food'},why:{lumi:'Something new to discover together.',mori:'I’d choose a stop like this for a breather.',bori:'A possible stop for something tasty.'}},
 ko:{entry:'근처 제안',title:'잠깐 함께 들러볼까?',start:'근처 장소 찾기',refresh:'장소 새로 찾기',stop:'제안 잠시 끄기',close:'닫기',gps:'위치를 켜면 실제 주변 장소를 찾을 수 있어요.',waiting:'최근 GPS 신호를 기다려요. 위치를 허용하고 실외에서 다시 시도해주세요.',loading:'내 성격에 맞는 주변 장소를 찾고 있어요…',empty:'2km 안에서 맞는 장소를 찾지 못했어요. 이동한 뒤 다시 찾아보세요.',failed:'장소를 불러오지 못했어요. 잠시 후 다시 시도해주세요.',busy:'장소 서비스가 혼잡해요. 잠시 후 다시 시도해주세요.',routeFailed:'자전거 경로를 찾지 못했어요. 다른 장소를 고르거나 BRouter에서 확인해주세요.',routing:'자전거 경로를 찾고 있어요…',route:'자전거 경로 찾기',view:'지도에서 경로 보기',clear:'경로 지우기',listen:'제안 듣기',source:'장소 정보',privacy:'장소를 찾으면 서버에 위치를 보내고, 서버는 Overpass 또는 OpenFreeMap에서 대략적인 주변 지역을 조회해요. 경로를 찾으면 출발점과 목적지를 BRouter에 보내요. 전체 이동 기록은 전송하지 않아요.',scope:'2km 이내 · 아래 거리는 직선거리 · 현재 영업 여부는 확인되지 않았어요.',routeNote:'예상 자전거 경로예요. 일부 구간은 자전거를 끌어야 할 수 있으니 현장 표지를 따라주세요. 점선은 제안 경로이며 실제 이동 기록이 아니에요.',auto:'이번 여정의 근처 제안이 켜졌어요. 대화가 조용할 때 말을 걸게요.',more:'BRouter에서 열기',minutes:'분',estimated:'예상',preferences:{lumi:'모리 · 명소와 작은 발견',mori:'루루 · 공원과 정원, 느긋한 쉼',bori:'포포 · 카페와 빵집, 맛있는 곳'},why:{lumi:'함께 새로운 것을 발견할 수 있는 곳.',mori:'난 이런 곳에서 잠깐 쉬어 가고 싶어.',bori:'맛있는 쉬는 시간을 보낼 수 있는 곳.'}},
 zh:{entry:'附近建议',title:'要一起绕过去看看吗？',start:'寻找附近地点',refresh:'刷新附近地点',stop:'暂停沿途建议',close:'关闭',gps:'开启定位后，可以寻找真实的附近地点。',waiting:'正在等待新的 GPS 定位。请允许定位，并在室外重试。',loading:'正在寻找适合我性格的附近地点…',empty:'2 公里内暂未找到匹配的地点。移动后可以再试一次。',failed:'暂时无法加载地点，请稍后重试。',busy:'地点服务暂时繁忙，请稍后再试。',routeFailed:'暂时无法规划自行车路线。可以换一个地点，或在 BRouter 中查看。',routing:'正在规划自行车路线…',route:'规划骑行路线',view:'在地图上查看路线',clear:'清除路线',listen:'听听建议',source:'地点资料',privacy:'寻找地点会将位置发送到本站，由本站通过 Overpass 或 OpenFreeMap 查询大致周边区域。规划路线会向 BRouter 提供起点和终点，不发送完整骑行轨迹。',scope:'范围 2 公里 · 下列距离为直线距离 · 尚未确认当前是否营业。',routeNote:'自行车路线为估计结果，部分路段可能需要推行，请遵循现场标识。虚线是建议路线，与实际骑行记录分开显示。',auto:'本次骑行的沿途建议已开启，我会等对话安静时再开口。',more:'在 BRouter 中打开',minutes:'分钟',estimated:'预计',preferences:{lumi:'Mori · 景点、艺术与新发现',mori:'Lulu · 公园、绿地与悠闲休息',bori:'Popo · 咖啡馆、面包店与餐厅'},why:{lumi:'想和你一起发现新的风景与故事。',mori:'我想挑这样的地方，和你歇一会儿。',bori:'可能适合来一场美味的小停留。'}}
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Object.assign(COPY.en,{denied:'Location access is blocked. Allow location in your browser settings, then try again.',unsupported:'Location is unavailable in this browser. Open this page in a phone browser using HTTPS.',paused:'Companion paused. Nearby suggestions will resume with your companion.',expired:'These places have expired. Refresh the list before planning a route.',unknownDistance:'Location unavailable',voiceMuted:'Resume your companion to hear suggestions.',voiceBusy:'Your companion is listening or speaking. Try again when the conversation is quiet.',voiceLoading:'Preparing the suggestion…',voicePlaying:'Speaking the suggestion…',voiceFailed:'Audio could not play. Tap Hear suggestion to try again.',voiceBlocked:'Tap Hear suggestion again to allow audio playback.'});
Object.assign(COPY.ko,{denied:'위치 권한이 차단되어 있어요. 브라우저 설정에서 허용한 뒤 다시 시도해주세요.',unsupported:'이 브라우저에서는 위치를 사용할 수 없어요. 휴대폰 브라우저에서 HTTPS 주소를 열어주세요.',paused:'동행을 잠시 멈췄어요. 다시 시작하면 근처 제안도 이어져요.',expired:'장소 목록이 만료됐어요. 새로 찾은 뒤 경로를 선택해주세요.',unknownDistance:'위치 확인 불가',voiceMuted:'동행을 다시 시작하면 제안을 들을 수 있어요.',voiceBusy:'지금 듣거나 말하고 있어요. 대화가 조용해지면 다시 눌러주세요.',voiceLoading:'제안을 읽을 준비를 하고 있어요…',voicePlaying:'제안을 말하고 있어요…',voiceFailed:'소리를 재생하지 못했어요. 제안 듣기를 다시 눌러주세요.',voiceBlocked:'제안 듣기를 다시 눌러 소리 재생을 허용해주세요.'});
Object.assign(COPY.zh,{denied:'定位权限已被阻止。请在浏览器设置中允许定位，再重试。',unsupported:'当前浏览器无法定位，请在手机浏览器中打开 HTTPS 网址。',paused:'陪伴已暂停，恢复陪伴后会继续附近建议。',expired:'地点列表已过期，请刷新列表后重新规划路线。',unknownDistance:'暂无定位',voiceMuted:'请先恢复陪伴，再收听建议。',voiceBusy:'角色正在聆听或说话，请等对话安静后再试。',voiceLoading:'正在准备语音建议…',voicePlaying:'正在播放语音建议…',voiceFailed:'语音未能播放，请再次点击听听建议。',voiceBlocked:'请再次点击听听建议，允许播放声音。'});
const distance=m=>m<1000?`${m} m`:`${(m/1000).toFixed(1)} km`;
const fieldSourceLabel={en:'Seoul Forest guide · source',ko:'서울숲 장소 목록 · 출처',zh:'首尔林地点资料来源'};
const nearbyLineKeys={lumi:'velo.mori.nextNearbyLine',mori:'velo.lulu.nextNearbyLine',bori:'velo.popo.nextNearbyLine'};
const offerInterval={lumi:70000,mori:95000,bori:80000};
const asksForQuiet=/^(?:(?:please\s+)?(?:be quiet|stay quiet|stop talking|do not disturb|don't disturb me|no more (?:suggestions|recommendations)|let['’]s (?:ride in silence|ride quietly))|(?:请|先|我们)?(?:别说话|安静一下|安静一会儿?|勿打扰|不要再推荐了?)|(?:우리\s*)?(?:조용히\s*(?:가자|갈래|타자)|말\s*걸지\s*마|추천\s*그만))(?:[,.!?，。！？\s]|$)/iu;
export class NearbyCompanion{
 constructor({getPoint,getRoutePoint=getPoint,getSoul,getLanguage,getVoiceLanguage=getLanguage,getSession,ensureGPS,getGPSState=()=>'',isPaused=()=>false,isActive=()=>!!doc.querySelector('.camera-fullscreen'),autoStart=false,showEntry=true,canSpeak,canSpeakManual=canSpeak,prepareSpeech=()=>{},speak,stopUnheard=()=>{},onRoute=()=>{},onClearRoute=()=>{},fetchImpl=appFetch,document:doc=globalThis.document,now=Date.now}){
  Object.assign(this,{getPoint,getRoutePoint,getSoul,getLanguage,getVoiceLanguage,getSession,ensureGPS,getGPSState,isPaused,isActive,autoStart,showEntry,canSpeak,canSpeakManual,prepareSpeech,speak,stopUnheard,onRoute,onClearRoute,fetchImpl,doc,now});this.serial=0;this.session=null;this.enabled=false;this.seen=[];this.lastSpoken=-Infinity;this.state='gps';this.speechSerial=0;
  this.onClick=e=>{const b=e.target.closest?.('[data-nearby]');if(!b)return;const a=b.dataset.nearby;if(a==='open')this.open();else if(a==='close')this.dialog.close();else if(a==='start')this.enable();else if(a==='stop'){this.autoPaused=true;this.enabled=false;this.pendingSpeech=null;this.cancelUnheardOffer();this.cancel();this.render();}else if(a==='route')void this.plan(b.dataset.place);else if(a==='listen')this.listen(b.dataset.place);else if(a==='view'&&this.route){this.dialog.close();this.onRoute(this.route);}else if(a==='clear'){this.route=null;this.selectedPlace=null;this.onClearRoute();this.render();}};
  doc.addEventListener('click',this.onClick);this.onVisibility=()=>{if(doc.hidden){this.retryInterrupted=this.state==='loading';this.cancel();}};doc.addEventListener('visibilitychange',this.onVisibility);
  this.onGesture=()=>{if(this.autoStart&&this.isActive()&&!this.isPaused()){this.prepare();this.audioBlocked=false;}};
  doc.addEventListener('click',this.onGesture,true);doc.addEventListener('keydown',this.onGesture);
  this.timer=setInterval(()=>this.tick(),2000);this.tick();
 }
 get c(){return COPY[this.getLanguage()]||COPY.en;}
 cancel(){this.serial++;this.controller?.abort();this.controller=null;if(['loading','routing'].includes(this.state))this.state=this.result?'ready':'gps';}
reset(){this.cancel();this.autoPaused=false;this.awaitingPlayback=null;this.retrySpeechAfter=0;this.speechSerial++;this.speechStatus='';this.enabled=false;this.result=null;this.route=null;this.selectedPlace=null;this.pendingSpeech=null;this.lastPoint=null;this.lastSearch=0;this.lastSpoken=-Infinity;this.retryInterrupted=false;this.seen=[];this.exhaustedOffers=[];this.offerStart=null;this.state='gps';this.gpsRequested=false;this.nextGPSRetry=0;this.audioBlocked=false;this.blockedPlace=null;this.failureAt=null;this.riderDestination=null;this.directRide=false;this.lastInvited=null;this.lastPlayedInvitation=null;this.declinedPlaces=[];this.spokenTurns=[];this.recentForms=[];this.offerAnchor=null;this.progressFix=null;this.previousOffer=null;this.requestedIdea=false;this.declineUntil=0;this.onClearRoute();this.dialog?.close();}
 cancelUnheardOffer(){
  if(!this.awaitingPlayback)return;
  this.speechSerial++;this.awaitingPlayback=null;this.setSpeechStatus('');
 }
 riderTurn(text=''){
  const quiet=rideIntent(text)==='quiet';
  const intent=quiet?null:destinationIntent(text);
  if(intent==='focus'){
   this.riderDestination=String(text).trim().slice(0,400);
   const destination=rideDestinationKey(this.riderDestination);
   if(matchesRideDestination(this.blockedPlace,destination))this.blockedPlace=null;
   if(matchesRideDestination(this.awaitingPlayback?.place,destination)){
    const line=this.awaitingPlayback.line;this.cancelUnheardOffer();this.stopUnheard(line);
   }
  }
  if(intent==='clear')this.riderDestination=null;
  const preference=quiet||asksForQuiet.test(text.trim())?'direct':detourPreference(text);
  if(asksForPlaceChoice(text))this.requestedIdea=true;
  if(declinesStop(text)){
   this.requestedIdea=false;
   const unheard=this.awaitingPlayback?.place||this.blockedPlace;
   if(unheard&&!this.declinedPlaces.some(q=>samePlace(q,unheard)))this.declinedPlaces.push(unheard);
   this.blockedPlace=null;this.cancelUnheardOffer();
   if(this.lastInvited&&this.now()-this.lastSpoken<300000&&!this.declinedPlaces.some(place=>samePlace(place,this.lastInvited)))this.declinedPlaces.push(this.lastInvited);
   this.declineUntil=this.now()+150000;
  }
  if(preference){this.directRide=preference==='direct';if(this.directRide){this.requestedIdea=false;this.cancelUnheardOffer();}}
 }
 recordConversation(turn){
  if(this.session!==this.getSession()||(turn.soul&&turn.soul!==this.getSoul()))return;
  this.riderTurn(turn.user);
  // A completed chat answer is now the most recent thing the companion said.
  if(turn.reply?.trim())this.lastPlayedInvitation=null;
  if(!turn.reply||!this.result||declinesStop(turn.user)||this.directRide)return;
  // Only associate the reply with a map entry when one named candidate is unambiguous.
  const normalize=text=>text.normalize('NFKC').toLowerCase();
  const reply=normalize(turn.reply);
  const destination=rideDestinationKey(this.riderDestination);
  const matches=this.result.places.filter(place=>!matchesRideDestination(place,destination)&&[place.name,...Object.values(place.names||{})]
   .some(name=>name&&reply.includes(normalize(name))));
  if(matches.length!==1)return;
  const choice=asksForPlaceChoice(turn.user);
  const invitation=/\?|？|shall we|would you like|how about|들러볼|갈까|要不要|想不想/iu.test(reply);
  if(!choice&&!invitation)return;
  const place=matches[0];
  if(this.blockedPlace&&samePlace(this.blockedPlace,place))this.blockedPlace=null;
  this.lastInvited=place;
  this.lastSpoken=this.now();
  this.spokenTurns.push({place,language:turn.language||this.getVoiceLanguage(),line:turn.reply});
  this.markOffer(place);
  if(!this.seen.some(other=>samePlace(other,place)))this.seen.push(place);
  if(this.pendingSpeech&&samePlace(this.pendingSpeech,place))this.pendingSpeech=null;
 }
 markOffer(place){
  const point=this.getPoint();this.offerAnchor=point?{...point}:null;this.progressFix=null;this.previousOffer=place;this.requestedIdea=false;
 }
 hasMoved(point){
  const anchor=this.offerAnchor;
  if(!anchor)return false;
  const areaOnly=point.accuracy>60||anchor.accuracy>60;
  const threshold=Math.max(areaOnly?300:65,anchor.accuracy+point.accuracy+(areaOnly?120:20));
  if(metersBetween(anchor,point)<threshold){this.progressFix=null;return false;}
  if(!this.progressFix||point.time-this.progressFix.time>30000){this.progressFix={...point};return false;}
  return point.time-this.progressFix.time>=3000;
 }
 gpsState(){return ['denied','unsupported'].includes(this.getGPSState())?this.getGPSState():'waiting';}
 changeState(state){if(this.state!==state){this.state=state;this.render();}}
 currentPlace(p){
  const point=this.getPoint();
  if(!p||!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180||!suggestionPoint(point,this.now()))return null;
  const distance=metersBetween(point,p);
  if(point.accuracy>60&&distance+point.accuracy>2000)return null;
  return {...p,distance:point.accuracy>60?null:Math.round(distance)};
 }
 setSpeechStatus(state){this.speechStatus=state;const el=this.dialog?.querySelector('[data-nearby-speech]');if(el)el.textContent=this.c[state]||'';}
 prepare(){try{Promise.resolve(this.prepareSpeech()).catch(()=>{});}catch{}}
 say(place,manual=false,approaching=false){
  const p=this.currentPlace(place);if(!p){if(manual)this.changeState(suggestionPoint(this.getPoint(),this.now())?'expired':this.gpsState());return false;}
  if(this.isPaused()){if(manual)this.setSpeechStatus('voiceMuted');return false;}
  if(!(manual?this.canSpeakManual():this.canSpeak())){if(manual)this.setSpeechStatus('voiceBusy');return false;}
  if(p.distance>2000){if(manual)this.changeState('expired');return false;}
  if(manual)this.prepare();
  const soul=this.getSoul(),language=this.getVoiceLanguage();
  const placeIndex=this.seen.findIndex(other=>samePlace(p,other));
  if(!manual&&(matchesRideDestination(p,rideDestinationKey(this.riderDestination))||this.declinedPlaces.some(other=>samePlace(other,p))||soul==='mori'&&placeIndex>=0))return null;
  const count=invitationCount(soul),storageKey=nearbyLineKeys[soul];
  if(this.offerStart==null){
   this.offerStart=0;
   try{
    const saved=Number(this.doc.defaultView?.localStorage.getItem(storageKey));
    if(Number.isInteger(saved)&&saved>=0&&saved<count)this.offerStart=saved;
    const forms=JSON.parse(this.doc.defaultView?.localStorage.getItem(storageKey+'.forms')||'[]');
    if(Array.isArray(forms))this.recentForms=forms.filter(key=>typeof key==='string').slice(-12);
   }catch{}
  }
  const variation=(this.offerStart||0)+(placeIndex<0?this.seen.length:placeIndex);
  const savedTurn=manual&&this.spokenTurns.findLast(turn=>turn.language===language&&samePlace(turn.place,p)&&
   (Number.isFinite(p.distance)||!Number.isFinite(turn.place.distance)));
  let heard;
  const heardKey=storageKey+'.heard.'+language;
  if(soul==='mori'){
   heard=new Set();
   try{
    const stored=JSON.parse(this.doc.defaultView?.localStorage.getItem(heardKey)||'[]');
    if(Array.isArray(stored))for(const key of stored.slice(-96))if(typeof key==='string')heard.add(key);
   }catch{}
   for(const previous of this.spokenTurns)if(previous.language===language){
    for(const key of invitationSentenceKeys(previous.line))heard.add(key);
   }
  }
  const turn=savedTurn||rideInvitation(p,soul,language,Boolean(this.riderDestination),variation,{previous:this.previousOffer,approaching,recent:this.recentForms,heard:manual?undefined:heard});
  if(!turn){
   this.exhaustedOffers.push({place:p,language});return null;
  }
  const serial=++this.speechSerial,session=this.session;
  this.setSpeechStatus('voiceLoading');
  const pending=this.awaitingPlayback={place:p,line:turn.line,at:this.now()};
  const onState=state=>{
   if(serial!==this.speechSerial||session!==this.session||session!==this.getSession()||soul!==this.getSoul())return;
   this.setSpeechStatus(({loading:'voiceLoading',playing:'voicePlaying',ended:'',blocked:'voiceBlocked'})[state]??'voiceFailed');
   if(state==='blocked'&&this.autoStart&&!manual){this.audioBlocked=true;this.blockedPlace=p;}
   if(state==='playing'){
    if(this.awaitingPlayback!==pending)return;
    this.awaitingPlayback=null;this.retrySpeechAfter=0;
    this.lastInvited=p;this.blockedPlace=null;
    this.lastPlayedInvitation=turn.key&&turn.line.length<=MAX_INVITATION_QUOTE_LENGTH
     ?{soul,placeId:p.id,at:this.now(),quote:{form:turn.key,language,line:turn.line}}:null;
    if(!savedTurn){
     this.spokenTurns.push({...turn,place:p,language});
     this.recentForms=[...this.recentForms,turn.key].slice(-12);
     try{
      this.doc.defaultView?.localStorage.setItem(storageKey,String((variation+1)%count));
      this.doc.defaultView?.localStorage.setItem(storageKey+'.forms',JSON.stringify(this.recentForms));
      if(heard){
       for(const key of invitationSentenceKeys(turn.line)){heard.delete(key);heard.add(key);}
       this.doc.defaultView?.localStorage.setItem(heardKey,JSON.stringify([...heard].slice(-96)));
      }
     }catch{}
    }
    if(placeIndex<0)this.seen.push(p);
    this.markOffer(p);this.lastSpoken=this.now();
    if(this.pendingSpeech&&samePlace(this.pendingSpeech,p))this.pendingSpeech=null;
   }else if(state!=='loading'&&this.awaitingPlayback===pending){
    this.awaitingPlayback=null;
    if(state==='blocked'&&manual&&this.pendingSpeech&&samePlace(this.pendingSpeech,p))this.pendingSpeech=null;
    if(state!=='blocked'||manual||!this.autoStart)this.retrySpeechAfter=this.now()+60000;
   }
  };
  try{const result=this.speak(turn.line,language,onState);if(result===false){this.awaitingPlayback=null;this.setSpeechStatus('voiceBusy');return false;}Promise.resolve(result).catch(()=>onState('failed'));}
  catch{onState('failed');return false;}
  return true;
 }
 listen(id){const p=this.result?.places.find(p=>p.id===id);if(p)this.say(p,true);}
 tick(){
  const session=this.getSession();if(session!==this.session){this.reset();this.session=session;}
  const host=this.doc.querySelector('.camera-fullscreen');if(this.showEntry&&host&&!host.querySelector('[data-nearby="open"]')){const b=this.doc.createElement('button');b.type='button';b.className='nearby-entry';b.dataset.nearby='open';b.dataset.noTranslate='';host.append(b);}
  for(const b of this.doc.querySelectorAll('[data-nearby="open"]'))b.textContent=this.c.entry;
  if(this.language!==this.getLanguage()){this.language=this.getLanguage();this.render();}
  if(this.doc.hidden||!this.isActive()||this.autoPaused)return;
  if(this.autoStart&&this.getGPSState()==='error'&&this.now()>=this.nextGPSRetry&&!this.isPaused()){
   this.nextGPSRetry=this.now()+60000;
   this.ensureGPS();
  }
  if(this.autoStart&&!this.enabled){
   if(suggestionPoint(this.getPoint(),this.now())){this.enabled=true;this.prepare();}
   else if(!this.gpsRequested&&!['denied','unsupported','paused','waiting','weak','error'].includes(this.getGPSState())){this.gpsRequested=true;this.ensureGPS();}
  }
  if(!this.enabled)return;
  if(this.isPaused()){if(this.controller){this.retryInterrupted=this.state==='loading';this.cancel();}this.changeState('paused');return;}
  const point=this.getPoint();if(!suggestionPoint(point,this.now())){if(this.controller){this.retryInterrupted=this.state==='loading';this.cancel();}this.changeState(this.gpsState());this.updateDistances();return;}
  if(['waiting','denied','unsupported','paused'].includes(this.state))this.changeState(this.result?(this.result.places.length?'ready':'empty'):'gps');
  this.updateDistances();
  const liveRetry=this.result?.refreshLive&&this.now()-this.lastSearch>=60000;
  const age=this.now()-this.lastSearch;
  const refreshArea=this.lastPoint&&age>=90000&&metersBetween(point,this.lastPoint)>=240;
  if(!this.controller&&(!this.lastPoint||this.lastPoint.accuracy<=60&&point.accuracy>60||this.retryInterrupted||liveRetry||refreshArea||age>1500000||(this.autoStart&&this.failureAt!==null&&age>=60000)))void this.search();
  if(this.awaitingPlayback){
   if(this.now()-this.awaitingPlayback.at<35000)return;
   this.cancelUnheardOffer();this.retrySpeechAfter=this.now()+60000;
  }
  if(this.directRide||this.audioBlocked||this.now()<this.retrySpeechAfter)return;
  if(this.blockedPlace&&this.canSpeak()){const retry=this.blockedPlace;this.blockedPlace=null;if(this.say(retry)===false)this.blockedPlace=retry;return;}
  const moving=this.hasMoved(point);
  if(!this.result||!this.canSpeak()||(!this.requestedIdea&&this.now()<this.declineUntil))return;
  const destination=rideDestinationKey(this.riderDestination);
  const excluded=[...this.seen,...this.declinedPlaces,...this.result.places.filter(p=>matchesRideDestination(p,destination)),...this.exhaustedOffers.filter(x=>x.language===this.getVoiceLanguage()).map(x=>x.place)];
  if(!this.offerAnchor||this.requestedIdea){
   const first=this.result.places.find(p=>this.currentPlace(p)&&!excluded.some(q=>samePlace(p,q)));
   if(first)this.say(first);
  }else if(moving&&this.now()-this.lastSpoken>=offerInterval[this.getSoul()]){
   const precise=point.accuracy<=60&&this.offerAnchor.accuracy<=60&&this.progressFix?.accuracy<=60;
   const next=precise?approachingStop(this.result.places,point,this.offerAnchor,this.previousOffer,excluded,this.progressFix):
    this.result.places.find(p=>this.currentPlace(p)&&!excluded.some(q=>samePlace(p,q)));
   if(next)this.say(next,false,precise);
  }
 }
 context(){
  if(this.session!==this.getSession())return {};
  const p=this.getPoint(),intent=this.riderDestination?{riderDestination:this.riderDestination}:{};
  if(this.directRide)intent.directRide=true;
  if(this.result&&this.declinedPlaces.length){
   intent.declinedPlaceIds=this.result.places.filter(place=>this.declinedPlaces.some(other=>samePlace(place,other))).map(place=>place.id);
  }
  const now=this.now();
  if(this.requestedIdea&&!this.directRide&&!this.isPaused()&&!this.autoPaused&&!this.doc.hidden&&!this.result&&this.autoStart&&
     !['denied','unsupported','paused'].includes(this.getGPSState())&&!['failed','busy','empty'].includes(this.state))intent.nearbyPending=true;
  if(!this.enabled||this.isPaused()||!suggestionPoint(p,now)||this.lastPoint?.accuracy<=60&&p.accuracy>60||this.result?.soul!==this.getSoul()||!this.result||now-this.lastSearch>=1800000||metersBetween(p,this.lastPoint)>=400)return intent;
  intent.nearbyId=this.result.id;
  const invited=this.result.places.find(place=>place.id===this.lastInvited?.id);
  if(!invited)return intent;
  intent.invitedPlaceId=invited.id;
  const played=this.lastPlayedInvitation;
  if(played?.soul===this.getSoul()&&played.placeId===invited.id&&now>=played.at&&now-played.at<300000&&!intent.declinedPlaceIds?.includes(invited.id)){
   intent.playedInvitation=played.quote;
  }
  return intent;
 }
 open(){
  if(!this.dialog){this.dialog=this.doc.createElement('dialog');this.dialog.className='nearby-dialog';this.dialog.dataset.noTranslate='';this.dialog.setAttribute('aria-label',this.c.entry);this.doc.body.append(this.dialog);this.dialog.addEventListener('click',e=>{if(e.target===this.dialog){const r=this.dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.dialog.close();}});}
  this.render();if(!this.dialog.open)this.dialog.showModal();
 }
 enable(){this.autoPaused=false;this.enabled=true;this.pendingSpeech=null;if(this.isPaused()){this.changeState('paused');return;}this.prepare();if(!suggestionPoint(this.getPoint(),this.now())){this.state=this.gpsState();this.ensureGPS();this.render();}else void this.search();}
 async search(){
  const point=this.getPoint();if(!suggestionPoint(point,this.now())||this.isPaused())return;this.cancel();const serial=this.serial,soul=this.getSoul(),controller=new AbortController();this.controller=controller;this.result=null;this.pendingSpeech=null;this.retryInterrupted=false;this.state='loading';this.lastSearch=this.now();this.lastPoint={...point};this.render();
  const timer=setTimeout(()=>controller.abort(),30000);
  try{const r=await this.fetchImpl('/api/places/nearby',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({point,soul,language:this.getLanguage(),filtersDestination:true}),signal:this.controller.signal});const d=await r.json();if(!r.ok)throw Error(d.error);if(serial!==this.serial||soul!==this.getSoul())return;
   if(!Array.isArray(d.places)||d.soul!==soul)throw Error('places_unavailable');this.result=d;this.failureAt=null;this.state=d.places.length?'ready':'empty';this.pendingSpeech=d.places.find(p=>!this.seen.some(q=>samePlace(p,q)))||null;
  }catch(e){if(serial!==this.serial)return;this.failureAt=this.now();this.state=e.message==='places_busy'?'busy':'failed';}finally{clearTimeout(timer);if(serial===this.serial){this.controller=null;this.render();}}
 }
 async plan(id){
  const point=this.getRoutePoint(),p=this.result?.places.find(p=>p.id===id);if(!p)return;if(!freshPoint(point,this.now())){this.state=this.gpsState();this.ensureGPS();this.render();return;}
  if(this.now()-this.lastSearch>=1800000){this.changeState('expired');return;}
  this.cancel();const serial=this.serial,controller=new AbortController();this.controller=controller;this.state='routing';this.route=null;this.onClearRoute();this.selectedPlace=p;this.render();const timer=setTimeout(()=>controller.abort(),30000);
  try{const r=await this.fetchImpl('/api/places/route',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({point,searchId:this.result.id,placeId:id}),signal:this.controller.signal});const d=await r.json();if(!r.ok)throw Error(d.error);if(serial!==this.serial)return;this.route=d;this.state='ready';}
  catch(e){if(serial===this.serial)this.state=e.message==='search_again'?'expired':e.message==='places_busy'?'busy':'routeFailed';}finally{clearTimeout(timer);if(serial===this.serial){this.controller=null;this.render();}}
 }
 updateDistances(){
  for(const el of this.dialog?.querySelectorAll('[data-nearby-distance]')||[]){const p=this.currentPlace(this.result?.places.find(p=>p.id===el.dataset.nearbyDistance));el.textContent=Number.isFinite(p?.distance)?distance(p.distance):this.c.unknownDistance;}
 }
 render(){
  if(!this.dialog)return;const c=this.c,soul=this.getSoul(),disabled=!!this.controller,lang=this.getLanguage(),kinds=CATEGORY_NAMES[lang]||CATEGORY_NAMES.en;
  const focused=this.dialog.contains(this.doc.activeElement)?this.doc.activeElement?.dataset:null,scroll=this.dialog.querySelector('.nearby-scroll')?.scrollTop||0;
  const cards=(this.result?.places||[]).map(p=>`<article class="nearby-card"><div><span>${esc(kinds[p.kind]||p.kind)} · <span data-nearby-distance="${esc(p.id)}">${Number.isFinite(this.currentPlace(p)?.distance)?distance(this.currentPlace(p).distance):c.unknownDistance}</span></span><h3>${esc(p.names?.[lang]||p.name)}</h3><p>${esc(c.why[soul])}</p></div><div class="nearby-card-actions"><button type="button" data-nearby="route" data-place="${esc(p.id)}" ${disabled?'disabled':''}>${c.route}</button><button type="button" data-nearby="listen" data-place="${esc(p.id)}">${c.listen}</button><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">${p.fieldCatalog?fieldSourceLabel[lang]||fieldSourceLabel.en:c.source}</a></div></article>`).join('');
  const route=this.route,external=this.selectedPlace&&freshPoint(this.getRoutePoint(),this.now())?routeLink(this.getRoutePoint(),this.selectedPlace):null;
  this.dialog.innerHTML=`<header><div><small>${esc(c.preferences[soul])}</small><h2>${c.title}</h2></div><button type="button" data-nearby="close" aria-label="${c.close}">×</button></header><div class="nearby-scroll"><p class="nearby-privacy">${c.privacy}</p><div class="nearby-controls"><button type="button" data-nearby="start" ${disabled?'disabled':''}>${this.result?c.refresh:c.start}</button>${this.enabled?`<button type="button" data-nearby="stop">${c.stop}</button>`:''}</div><p class="nearby-status" role="status">${c[this.state]||''}</p>${this.enabled?`<p class="nearby-auto">${c.auto}</p>`:''}${route?`<section class="nearby-route"><h3>${esc(this.selectedPlace.names?.[lang]||this.selectedPlace.name)}</h3><b>${distance(route.distance)} · ${c.estimated} ${Math.ceil(route.seconds/60)} ${c.minutes}</b><p>${c.routeNote}</p><button type="button" data-nearby="view">${c.view}</button><button type="button" data-nearby="clear">${c.clear}</button></section>`:''}${external?`<a href="${esc(external)}" target="_blank" rel="noopener noreferrer">${c.more}</a>`:''}<p class="nearby-scope">${c.scope}</p>${cards}<footer><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors · ODbL</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · BRouter</footer></div>`;
  const notice=this.doc.createElement('p');notice.className='nearby-status';notice.dataset.nearbySpeech='';notice.setAttribute('role','status');notice.textContent=c[this.speechStatus]||'';this.dialog.querySelector('.nearby-controls').after(notice);
  this.dialog.setAttribute('aria-label',c.entry);this.dialog.querySelector('.nearby-scroll').scrollTop=scroll;
  if(focused?.nearby){const target=[...this.dialog.querySelectorAll('[data-nearby]')].find(b=>b.dataset.nearby===focused.nearby&&b.dataset.place===focused.place&&!b.disabled);(target||this.dialog.querySelector('[data-nearby="close"]')).focus({preventScroll:true});}
 }
 destroy(){this.speechSerial++;this.cancel();clearInterval(this.timer);this.doc.removeEventListener('click',this.onClick);this.doc.removeEventListener('visibilitychange',this.onVisibility);this.doc.removeEventListener('click',this.onGesture,true);this.doc.removeEventListener('keydown',this.onGesture);this.dialog?.remove();}
}
const routePaintVersion=new WeakMap();
export function paintSuggestedRoute(map,route,{fit=false}={}){
 const version=(map&&routePaintVersion.get(map)||0)+1;if(map)routePaintVersion.set(map,version);
 if(!map)return;const paint=()=>{if(routePaintVersion.get(map)!==version||!map.getStyle?.())return;const data={type:'FeatureCollection',features:route?[{type:'Feature',geometry:route.geometry,properties:{}},...['start','end'].map((role,i)=>({type:'Feature',geometry:{type:'Point',coordinates:i?route.geometry.coordinates.at(-1):route.geometry.coordinates[0]},properties:{role,name:i?route.destination?.name||'':''}}))]:[]};
  if(map.getSource('soul-suggested-route'))map.getSource('soul-suggested-route').setData(data);else{map.addSource('soul-suggested-route',{type:'geojson',data});map.addLayer({id:'soul-suggested-route',type:'line',source:'soul-suggested-route',filter:['==',['geometry-type'],'LineString'],paint:{'line-color':'#7042a5','line-width':5,'line-dasharray':[2,1.2]}});map.addLayer({id:'soul-route-endpoints',type:'circle',source:'soul-suggested-route',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':7,'circle-color':['case',['==',['get','role'],'end'],'#7042a5','#fff'],'circle-stroke-color':'#7042a5','circle-stroke-width':3}});}
  if(fit&&route){const xy=route.geometry.coordinates;map.fitBounds([[Math.min(...xy.map(p=>p[0])),Math.min(...xy.map(p=>p[1]))],[Math.max(...xy.map(p=>p[0])),Math.max(...xy.map(p=>p[1]))]],{padding:{top:145,bottom:105,left:45,right:45},maxZoom:16,duration:500});}
 };if(map.isStyleLoaded?.())paint();else map.once('load',paint);
}
