// These bindings reconnect the published UI to the maintained production services.
let liveNearby;
let initialNearbyFix=null;
const toggleRideGPS=It;
It=function(){
 initialNearbyFix=null;
 toggleRideGPS();
 if(de===null||pe!=='waiting')return;
 const watch=li;
 const current=()=>de!==null&&li===watch&&!document.hidden&&['waiting','weak'].includes(pe);
 // A previously granted network fix may arrive before the high-accuracy watch.
 // It supplies nearby ideas only. The watch still owns the route, speed and map.
 const grant=H()?Cs.checkPermissions().then(p=>p.location==='granted'||p.coarseLocation==='granted'):
  navigator.permissions?.query({name:'geolocation'}).then(p=>p.state==='granted');
 Promise.resolve(grant).then(allowed=>{
  if(!allowed||!current())return;
  Je()?.getCurrentPosition(position=>{
   if(!current())return;
   const point=Gs(position);
   if(point){initialNearbyFix={watch,point};liveNearby?.tick();}
  },()=>{},{enableHighAccuracy:false,maximumAge:15000,timeout:6000});
 }).catch(()=>{});
};
let backgroundGPSRide=null;
const pauseRideInBackground=Wo,resumeRideInForeground=Bo;
Wo=function(){
 if(de!==null&&['welcome','camera','ride'].includes(D))backgroundGPSRide=y?.id||P;
 pauseRideInBackground();
};
Bo=function(){
 if(document.hidden)return;
 const resumeGPS=backgroundGPSRide!==null&&backgroundGPSRide===(y?.id||P)&&['welcome','camera','ride'].includes(D);
 backgroundGPSRide=null;
 resumeRideInForeground();
 if(resumeGPS&&de===null&&pe==='paused'&&!cameraPaused)It();
 liveNearby?.tick();
};
nt=liveVisionCopy;
let observationOffRide=null,quietSceneRide=null,backgroundCameraRide=null;
let currentCameraError;
let researchRecording;
function recordRideInput(text){
 liveNearby?.riderTurn(text);
 if(!y)return;
 if(liveRideIntent(text)==='quiet')quietSceneRide=y.id;
 else if(/^(?:(?:you can|let['’]s) (?:speak|talk|chat) again|可以(?:再)?(?:说话|聊天)了|다시\s*(?:말해도 돼|얘기하자))[.!?。！？\s]*$/iu.test(text.trim()))quietSceneRide=null;
}
function canDescribeRideScene(){
 return !!y&&['camera','ride'].includes(D)&&ee==='live'&&Z&&!cameraPaused&&quietSceneRide!==y.id&&
  !document.hidden&&!V.isOpen()&&!p('rideSettings')?.open&&!Pe&&!document.body.classList.contains('voice-playing')&&
  (!M?.active||!me.openingPending()&&!M.isBusy()&&['listening','quiet'].includes(M.state)&&Date.now()-M.stateSince>2000);
}
const rideHistories={lumi:[],mori:[],bori:[]};
const ridePlaybackByMessage=new WeakMap();
const referenceRideContext=qn;
qn=function(...args){const value=referenceRideContext(...args);Object.assign(value.context,liveNearby?.context());return value;};
const referenceRiderTurn=Po;
Po=function(turn){liveNearby?.recordConversation(turn);return referenceRiderTurn(turn);};
const referenceCatalogInvitation=yl;
yl=function(place){if(!liveNearby?.enabled&&p('placeStatus'))return referenceCatalogInvitation(place);};
window.addEventListener('velo:ready',()=>{
 liveNearby=new LiveNearby({
  getPoint:()=>de!==null&&['waiting','connected','weak'].includes(pe)?
   (usableAreaFix(oe)?oe:initialNearbyFix?.watch===li?initialNearbyFix.point:null):null,
  getRoutePoint:()=>de!==null&&pe==='connected'?oe:null,getSoul:()=>P,getLanguage:S,getVoiceLanguage:()=>liveOutputLanguage(W,P),
  getSession:()=>['welcome','camera','ride'].includes(D)?P:null,ensureGPS:()=>{if(de===null)It();},getGPSState:()=>pe,isPaused:()=>cameraPaused||!Z,
  autoStart:true,showEntry:false,isActive:()=>['welcome','camera','ride'].includes(D),
  canSpeak:()=>Z&&!cameraPaused&&!document.hidden&&!V.isOpen()&&(!M?.active||!me.openingPending())&&!Pe&&!document.body.classList.contains('voice-playing')&&(!M?.active||['listening','quiet'].includes(M.state)&&Date.now()-M.stateSince>2000),
  canSpeakManual:()=>Z&&!cameraPaused&&!document.hidden&&!V.isOpen()&&!Pe&&!document.body.classList.contains('voice-playing')&&(!M?.active||!M.isBusy()),
  prepareSpeech:()=>ue.prepare(),speak:(line,language,onState)=>ze(line,language,P,onState),
  stopUnheard:line=>{if(G?.line===line)Ce();}
 });
 document.addEventListener('velo:screen',()=>{
  // The screen renderer releases its previous GPS watch. Keep the encounter's
  // spoken places and destination. A canceled loading clip can be retried.
  liveNearby.cancelUnheardOffer();
  if(liveNearby.isActive()&&pe==='off'){
   liveNearby.gpsRequested=false;
   liveNearby.enabled=false;
  }
  liveNearby.tick();
 });
 window.addEventListener('pagehide',()=>liveNearby.destroy(),{once:true});
},{once:true});
// The imported source retains its layout, rendering, navigation and interactions.
// Camera and microphone must use the same pending Android permission queue.
Ft=liveDeviceMedia;
Qt=liveOutputLanguage;ds=livePlaceFallback;on=liveBikeMemoryLine;
la=liveWeatherLine;mn=liveWeatherGreeting;
const referenceRideDiary=kt;
const referenceDiaryUpdate=bn;
bn=function(record){referenceDiaryUpdate(record);if(D==='diary')void researchRecording?.refreshDiary();};
kt=(record,language)=>record.sample?referenceRideDiary(record,language):liveRideDiary(record,language);
Q=liveFetch;hs=liveDiary;cs=liveDiaryCopy;Re=liveDiaryLabels;So=options=>liveSoulChat({...options,histories:rideHistories,playbackByMessage:ridePlaybackByMessage,onRiderInput:recordRideInput,getUILanguage:S,prefetchSpeech:(text,language,soul,playback)=>ue.preloadContinuation(text,{language,soul,...playback}),primeReplies:(id,lang)=>ue.primeRideReplies(id,lang),canPrepareFirstSpeech:()=>!M?.active&&Z&&ue.canPrepareFirstSpeech()});
Tt=LiveSpeech;at=LiveMicrophone;ua=options=>liveRecognition({...options,standby:true});Et=LiveAudioSession;xi=LiveMemory;
Ga=rideVoiceControlsMarkup;
fs=paintRideVoiceControls;
const referenceVoiceState=kl;
function openRideTextChat(){
 p('rideSettings')?.close();
 V.open(P);
 const input=document.querySelector('.soul-chat[open] #chatInput');
 const composer=input?.closest('details');
 if(composer)composer.open=true;
 input?.focus();
}
const referenceCameraControlMarkup=cameraControlMarkup;
cameraControlMarkup=function(kind){
 const markup=referenceCameraControlMarkup(kind);
 if(kind!=='mic')return markup;
 const description={en:'Hold to type a message, or press Shift+F10.',ko:'길게 누르거나 Shift+F10을 눌러 메시지를 입력하세요.',zh:'长按或按 Shift+F10 输入文字消息。'}[S()];
 return markup.replace(' data-action=',` aria-description="${description}" aria-keyshortcuts="Shift+F10" data-action=`);
};
function bindRideMicTextChat(doc,win,open){
 const mic=event=>event.target.closest?.('[data-action="companion-mic"]');
 let press=null,suppressClick=null;
 const cancel=()=>{
   if(press)win.clearTimeout(press.timer);
   press=null;
 };
 const show=button=>{
   if(suppressClick===button)return;
   suppressClick=button;
   cancel();
   open();
 };
 doc.addEventListener('pointerdown',event=>{
   cancel();
   suppressClick=null;
   const button=mic(event);
   if(!button||event.button!==0||!event.isPrimary)return;
   press={id:event.pointerId,x:event.clientX,y:event.clientY,timer:win.setTimeout(()=>{
     if(button.isConnected)show(button);
     else cancel();
   },550)};
 },true);
 doc.addEventListener('pointermove',event=>{
   if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)cancel();
 },true);
 for(const type of ['pointerup','pointercancel']){
   doc.addEventListener(type,event=>{if(press?.id===event.pointerId)cancel();},true);
 }
 win.addEventListener('blur',cancel);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cancel();});
 doc.addEventListener('velo:screen',cancel);
 doc.addEventListener('contextmenu',event=>{
   const button=mic(event);
   if(!button)return;
   event.preventDefault();
   if(press||event.button===2)show(button);
 },true);
 doc.addEventListener('keydown',event=>{
   const button=mic(event);
   if(!button||!(event.key==='ContextMenu'||event.key==='F10'&&event.shiftKey))return;
   event.preventDefault();
   if(!event.repeat){cancel();open();}
 },true);
 // Touch browsers can retarget the release to the newly opened dialog. Consume
 // its compatibility events so it cannot blur the composer or press a dialog button.
 for(const type of ['mousedown','click']){
   doc.addEventListener(type,event=>{
     if(!suppressClick||event.detail===0)return;
     event.preventDefault();
     event.stopImmediatePropagation();
     if(type==='click')suppressClick=null;
   },true);
 }
}
bindRideMicTextChat(document,window,openRideTextChat);
kl=function(state){
 referenceVoiceState(state);
 if(D==='camera'&&y&&!document.hidden&&!cameraPaused&&!M?.active&&['denied','unsupported'].includes(state))playLiveIntroduction();
 const status=p('cameraControlStatus');
 if(status&&!cameraPaused&&rideTextFallbackStates.has(state)){
   status.textContent=rideVoiceStatus(S(),state)+' ';
   const button=document.createElement('button');
   button.type='button';button.dataset.action='ride-text-chat';
   button.textContent=rideTextChatLabel[S()];status.append(button);
 }
};
const rideTextFallbackStates=new Set(['denied','unsupported','failed','network','audio_retry','start_timeout','audio_capture','not_configured','provider_auth','daily_limit','provider_quota','rate_limited','service_busy','provider_unavailable']);
wt=class extends LiveConversation {
 constructor(options={}){
  super({...options,
   onTurn:turn=>{
    const answer=rideHistories[turn.soul].at(-1);
    V.showRideTurn(turn,liveReplyLanguage(turn.user,this.language,turn.soul),ridePlaybackByMessage.get(answer));
    options.onTurn?.(turn);
   },
   onTranscript:(text,final)=>{if(final)recordRideInput(text);options.onTranscript?.(text,final);},
   primeReplies:(id,lang)=>ue.primeRideReplies(id,lang),canPrepareFirstSpeech:()=>Z&&ue.canPrepareFirstSpeech(),
   prefetchSpeech:(text,language,soul,playback)=>ue.preloadContinuation(text,{language,soul,...playback}),
   stopSpeech:()=>{ue.cancelPrefetches();options.stopSpeech?.();}
  });
  this.histories=rideHistories;
  this.playbackByMessage=ridePlaybackByMessage;
 }
};
Ds=liveIntroduction;Kt=liveIntroClip;
Mi=(text,language='auto')=>liveReplyLanguage(text,language,P);
en=liveParseQR;$i=liveBrowserLinks;
mt=query=>{
 const suffix=query?'?'+companionQuery(query):'';
 const framed=window.frameElement?.id==='veloRideFrame';
 history.replaceState(null,'',(framed?'/index.html':'/')+suffix);
 if(framed)window.parent.history.replaceState(null,'','/'+suffix);
};
Vo=function(){
 const query=new URLSearchParams(location.search),soul=currentSoulQR(query);
 if(query.has('bike')&&!soul){showCompanions();he(({en:'This QR code has expired. Please scan a new code.',ko:'만료된 QR 코드예요. 새 코드를 스캔해 주세요.',zh:'这个二维码已作废，请扫描新码。'})[S()]);return;}
 if(query.get('diary'))openDiary(query.get('diary'),true);
 else if(query.get('view')==='journeys')gi();
 else if(query.get('view')==='scan')_o();
 else if(soul){Eo(soul);query.get('view')==='camera'?qo():di(soul);}
 else showCompanions();
};
Uo=async function(record,language){
 if(lt.has(record.id))return;
 const controller=new AbortController();lt.set(record.id,controller);record.diaryGeneration='writing';bn(record);
 const timeout=setTimeout(()=>controller.abort('timeout'),65000);
 try{
  if(!await Sn.save(record)){record.diaryGeneration='failed';bn(record);return;}
  const generated=await liveDiary(record,language,{signal:controller.signal});
  if(controller.signal.aborted)return;
  record.generatedDiary=generated;record.diaryTranslations={};record.diaryGeneration='ready';
 }catch{if(controller.signal.aborted&&controller.signal.reason!=='timeout')return;record.diaryGeneration='failed';}
 finally{clearTimeout(timeout);if(lt.get(record.id)===controller)lt.delete(record.id);}
 record.diary=kt(record,language);await Sn.save(record);bn(record);ji();
};
originalDiaryLanguage=record=>record.generatedDiary?.language||record.diary?.language||S();
let liveTranslationController=null;
translateDiary=async function(language){
 if(!openedDiary||!Object.hasOwn(journalCopy,language)||lt.has(openedDiary.id))return;
 liveTranslationController?.abort();const record=openedDiary;
 const controller=new AbortController();liveTranslationController=controller;
 const timeout=setTimeout(()=>controller.abort('timeout'),65000);
 const menu=document.querySelector('.diary-translation');
 const buttons=[...menu.querySelectorAll('[data-diary-language]')];
 buttons.forEach(button=>button.disabled=true);
 try{
  let diary;
  if(record.sample||usesBriefDiary(record)||language===originalDiaryLanguage(record))diary=kt(record,language);
  else if(record.diaryTranslations?.[language]&&!fragmentAfterword(record.diaryTranslations[language]))diary=record.diaryTranslations[language];
  else{
   const original=record.generatedDiary?.baseDiary||record.generatedDiary||kt(record,originalDiaryLanguage(record));
   diary=original.language===language?original:await liveDiary(record,language,{sourceDiary:{title:original.title.slice(0,80),body:original.body},signal:controller.signal});
   if(controller.signal.aborted||openedDiary!==record||D!=='diary')return;
   (record.diaryTranslations??={})[language]=diary;await Sn.save(record);
  }
  if(controller.signal.aborted||openedDiary!==record||D!=='diary')return;
  const text=p('diaryText');text.lang=language;text.innerHTML=diaryParagraphs(diary.body);
  const title=document.querySelector('.diary-entry h1');title.textContent=diary.title.startsWith(B[record.soul].en+' · ')?diary.title:B[record.soul].en+' · '+diary.title;
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.diaryLanguage===language)));
 }catch{if(!controller.signal.aborted||controller.signal.reason==='timeout')he(({en:'Could not translate. Please try again.',ko:'번역하지 못했어요. 다시 시도해 주세요.',zh:'翻译未完成，请重试。'})[S()]);}
 finally{clearTimeout(timeout);buttons.forEach(button=>button.disabled=false);if(liveTranslationController===controller)liveTranslationController=null;}
};
const referenceSurface=pt;
pt=function(...args){liveTranslationController?.abort();return referenceSurface(...args);};
const referenceTheme=Eo;
const speechLanguages=createSpeechLanguagePreferences();
yi=()=>speechLanguages.input(S());
function playLiveIntroduction(sampleSelectedVoice=false){
 const soul=P;
 if(!sampleSelectedVoice&&mi.has(soul))return;
 const intro=Ln(soul,yi());
 In(intro.text,intro.language,soul,state=>{
  if(state==='playing')mi.add(soul);
 });
 if(G)G.key='hello';
}
function syncSpeechLanguage(){
 const language=yi(),voice=speechLanguages.voice(S(),P);
 const changed=W!==voice||M?.active&&M.language!==language;
 W=voice;
 const select=p('voiceSelect');
 select.value=language;
 const choices=[...(p('rideSettings')?.querySelectorAll('[name=ride-language]')||[])];
 const index=choices.findIndex(option=>option.value===select.value);
 if(index>=0){
  choices[index].checked=true;
  choices[index].closest('.language-options').style.setProperty('--choice-index',index);
 }
 if(changed){
  We();
  ue.cancelPrefetches();
  if(!M?.active)Ce();
  if(ae?.active)ae.start(P,W);
 }
 if(M?.active)M.setLanguage(language);
 if(V?.isOpen())V.setInputLanguage(language);
}
jn=function(language){
 speechLanguages.select(language);
 syncSpeechLanguage();
 La();
};
Eo=function(soul){W=speechLanguages.voice(S(),soul);referenceTheme(soul);};
const referenceStop=Ce;
Ce=function(){liveIdlePurr?.activity();referenceStop();};
let liveIdlePurr;
window.addEventListener('velo:ready',()=>{
 researchRecording=installResearchRecording({getRide:()=>y,getLanguage:S,getAudioSession:()=>He,notify:he});
 const settings=p('appSettingsDialog');
 const forestGuide=document.createElement('a');
 forestGuide.href='/landmark-sources.html#seoul-forest';
 forestGuide.target='_blank';
 forestGuide.rel='noopener';
 forestGuide.dataset.noTranslate='';
 const guideLabels={en:'Seoul Forest riding spots',ko:'서울숲 라이딩 장소',zh:'首尔林骑行地点'};
 const labelGuide=()=>{forestGuide.textContent=guideLabels[S()]||guideLabels.en;};
 labelGuide();
 p('languageSelect').addEventListener('change',labelGuide);
 settings.querySelector('.settings-actions').before(forestGuide);
 const voiceLabel=p('voiceSelectLabel');
 const localChoice=p('localEnglishChoice');
 const localLabels={
  en:'Transcribe English on this device. Automatic on Wi-Fi or Ethernet with 8 GB or more reported memory. The first download is up to 58 MB.',
  ko:'이 기기에서도 영어 음성을 받아써요. 기기 메모리가 8GB 이상으로 확인되고 Wi-Fi 또는 유선망에 연결되면 자동으로 켜져요. 첫 다운로드는 최대 58MB예요.',
  zh:'在本机预识别英语。检测到设备内存至少 8 GB 且连接 Wi-Fi 或有线网络时自动开启，首次下载最多约 58 MB。'
 };
 const toggleLanguages=()=>{
   const expanded=settings.toggleAttribute('data-all-voice-languages');
   voiceLabel.setAttribute('aria-expanded',String(expanded));
   p('localEnglishLabel').textContent=localLabels[S()]||localLabels.en;
 };
 voiceLabel.addEventListener('click',toggleLanguages);
 voiceLabel.addEventListener('keydown',event=>{
   if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleLanguages();}
 });
 let inputTapped=false,localChanged=false;
 localChoice.addEventListener('change',()=>{localChanged=true;});
 localChoice.checked=localEnglishEnabled();
 // The published form dispatches change only if its hidden select changes value.
 // A rider who taps the current default and saves has chosen it explicitly too.
 settings.addEventListener('click',event=>{
   if(localChanged&&event.target.closest('[data-save-settings]'))setLocalEnglishEnabled(localChoice.checked);
   if(event.target.matches('[name="voiceSelectChoice"]'))inputTapped=true;
   if(inputTapped&&event.target.closest('[data-save-settings]')){
     const selected=settings.querySelector('[name="voiceSelectChoice"]:checked')?.value;
     if(selected===p('voiceSelect').value)speechLanguages.select(selected);
     inputTapped=false;
   }
 },true);
 settings.addEventListener('close',()=>{
   localChoice.checked=localEnglishEnabled();
   inputTapped=false;localChanged=false;settings.removeAttribute('data-all-voice-languages');
   voiceLabel.setAttribute('aria-expanded','false');
 });
 liveIdlePurr=new LivePurr({session:He,canPlay:()=>P==='mori'&&Z&&!document.hidden&&!!M?.active&&['listening','quiet'].includes(M.state)&&!V.isOpen()&&!document.body.classList.contains('voice-playing')});
 const timer=setInterval(()=>liveIdlePurr.tick(),250);
 window.addEventListener('pagehide',()=>{clearInterval(timer);liveIdlePurr.stop();},{once:true});
},{once:true});
