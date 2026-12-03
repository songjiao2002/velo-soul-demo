import {VOICE_PRIVACY} from './voice-privacy.mjs';
import {allowsLiteralHesitation,isOnlyHesitation} from './spoken-hesitation.mjs';
import {appFetch} from './app-network.mjs';
import {COMMUNICATION_LIMIT_COPY,conversationServiceError,isConversationLimit,retryAfterLabel,conversationMessages} from './conversation-limits.mjs';
import {audioDeviceButton} from './audio-devices.mjs';
import {soulPuppet,paintSoulExpression} from './soul-puppet.mjs';
import {weatherMarkup} from './weather-ui.mjs';
import {MicrophoneInput,createMicrophoneRecognition} from './microphone-asr.mjs';
import {CloudSpeechPlayer} from './cloud-speech.mjs';
import {newVoiceTurnId,serverVoiceTurnId} from './speech-cache.mjs';
import {HandsFreeConversation,HANDS_FREE_COPY} from './hands-free.mjs';
import {replyLanguage as chooseReplyLanguage,needsCamera} from './input-language.mjs';
import {awaitQuestionFrame} from './soul-vision.mjs';
export {detectInputLanguage} from './input-language.mjs';
import {SOULS} from './soul-core.mjs';
import {getLanguage} from './i18n.mjs';
import {conversationLanguageLabel} from './encounter-screen.mjs';

const COPY={
 ko:{title:'소울과 이야기하기',subtitle:'오늘의 작은 이야기를 들려줘요.',placeholder:'소울에게 하고 싶은 말…',send:'보내기 ↑',stop:'멈추기',clear:'새 대화',close:'닫기',listen:'답변 듣기 ♪',ready:'이야기할 준비가 됐어요',checking:'연결을 확인하고 있어요…',pending:'소울이 답을 생각하고 있어요…',privacy:'보내면 대화 내용이 서버를 거쳐 Alibaba Cloud Qwen으로 전달돼요. 사진·카메라·GPS는 보내지 않아요. 대화는 이 탭을 닫으면 사라져요.',pause:'잠깐 멈췄을 때 이야기해요.',not_configured:'아직 AI 연결을 준비하고 있어요. 관리자에게 API 설정을 요청해주세요.',provider_auth:'AI 연결 설정을 확인해야 해요. 관리자에게 알려주세요.',timeout:'답변이 늦어지고 있어요. 메시지를 다시 보낼 수 있어요.',cancelled:'답변 요청을 멈췄어요.',failed:'연결하지 못했어요. 메시지는 남겨두었으니 다시 보내주세요.',truncated:'답변이 길어 일부만 표시됐어요. 이어서 이야기해 달라고 해보세요.',unavailable:'이 기기에 맞는 읽기 음성이 없어 글로만 볼 수 있어요.',speaking:'기기의 목소리로 읽는 중',welcome:'난 여기 있어. 오늘은 어떤 이야기를 나눌까?',starter:['안녕! 넌 어떤 친구야?','오늘은 조금 지쳤어.','지금 나랑 어떤 이야기를 하고 싶어?']},
 en:{title:'Talk with your Soul',subtitle:'A little conversation, just us.',placeholder:'Tell your Soul something…',send:'Send ↑',stop:'Stop',clear:'New chat',close:'Close',listen:'Read reply ♪',ready:'Ready to talk',checking:'Checking connection…',pending:'Your Soul is thinking…',privacy:'Sending shares this conversation with Alibaba Cloud Qwen through our server. Photos, camera and GPS stay out of the chat. This conversation disappears when you close the tab.',pause:'Chat when you have stopped somewhere safe.',not_configured:'AI chat is being set up. Ask the owner to configure the API.',provider_auth:'The AI connection needs attention from the site owner.',timeout:'The reply took too long. You can send your message again.',cancelled:'Reply request stopped.',failed:'Could not connect. Your message is still here to resend.',truncated:'This reply reached its length limit. Ask your Soul to continue.',unavailable:'A matching device voice is unavailable. You can read the reply here.',speaking:'Reading with your device voice',welcome:"I'm right here. What shall we talk about?",starter:['Hi! What kind of friend are you?','I feel a little tired today.','What would you like to talk about?']},
 zh:{title:'和灵魂聊一聊',subtitle:'今天的小故事，想听你说。',placeholder:'想对你的灵魂说些什么…',send:'发送 ↑',stop:'停止',clear:'新对话',close:'关闭',listen:'朗读回复 ♪',ready:'已经准备好聊天',checking:'正在检查连接…',pending:'灵魂正在想怎么回答你…',privacy:'发送后，对话文字会通过本站服务器传给阿里云千问。不会发送照片、相机画面或 GPS。关闭此标签页后，对话会消失。',pause:'停在安全的地方后再打字聊天。',not_configured:'AI 对话还未完成配置，请联系项目管理员设置 API。',provider_auth:'AI 连接配置需要检查，请联系项目管理员。',timeout:'回复等待超时，你可以重新发送这条消息。',cancelled:'已停止请求回复。',failed:'暂时无法连接。输入内容已保留，可以重新发送。',truncated:'回复已达到长度限制，可以让灵魂接着说。',unavailable:'这台设备没有对应语言的朗读声音，可以先看文字回复。',speaking:'正在使用设备声音朗读',welcome:'我就在这里。今天想和我聊些什么？',starter:['你好！你是个什么样的朋友？','今天有点累了。','现在你想和我聊些什么？']}
};
COPY.ko.provider_not_activated='Alibaba Cloud Model Studio 서비스가 아직 활성화되지 않았어요. 관리자 계정에서 해당 지역 서비스를 활성화해주세요.';
COPY.en.provider_not_activated='Model Studio is not activated for this account and region. The site owner needs to activate it in Alibaba Cloud.';
COPY.zh.provider_not_activated='该账号对应地域的 Model Studio 服务尚未开通，请管理员到阿里云控制台完成开通。';
const labels={ko:{lumi:'모리',mori:'루루',bori:'포포'},en:{lumi:'Mori',mori:'Lulu',bori:'Popo'},zh:{lumi:'莫里',mori:'露露',bori:'波波'}};

const LIVE_COPY={ko:{auto:'답변 자동으로 듣기',share:'연결된 GPS·카메라 함께 사용',privacy:'대화는 Qwen으로 전송돼요. 함께 사용을 켜면 최근 위치의 등록 장소·거리·속도와 AI 관찰 중인 현재 화면 1장도 전달돼요. 날씨 요약도 함께 사용해요. 날씨 조회에는 약 2km 격자 위치를 서버와 Open-Meteo에 보내고, 정확한 GPS 좌표는 기기에 남아요. 라이딩 중 나눈 대화 일부는 기기의 일기에 저장되며, 일기를 삭제하면 함께 삭제돼요.'},en:{auto:'Read replies automatically',share:'Use connected GPS and camera',privacy:'Messages go to Qwen. With context enabled, a recent catalog place, distance and speed plus one current frame from AI observation may be included. Weather summaries are included. Weather lookup shares an approximate 2 km grid with our server and Open-Meteo; exact GPS coordinates stay on this device. Selected exchanges during a ride are saved locally in its diary; deleting the diary removes those excerpts.'},zh:{auto:'自动朗读回复',share:'结合已开启的 GPS 和相机',privacy:'对话会发送给千问。勾选结合传感器后，会附带最近定位匹配的目录地点、距离、速度，以及 AI 观察开启时的一张当前画面。也会附带天气摘要。天气查询会将约 2 公里网格位置发给本站与 Open-Meteo，精确 GPS 坐标留在本机。骑行中的部分对话会保存在本机日记中，删除日记时一并删除。'}};
for(const lang of ['ko','en','zh'])Object.assign(COPY[lang],COMMUNICATION_LIMIT_COPY[lang],{privacy:LIVE_COPY[lang].privacy});
export function renderVoiceTranscript(log,makeMessage,text,confirmed=true){
  if(!text)return;
  let row=log.querySelector('[data-transcript-state="interim"]');
  if(!row){
    row=makeMessage('user',text);
    log.append(row);
  }else{
    row.querySelector('p').textContent=text;
  }
  row.dataset.transcriptState=confirmed?'confirmed':'interim';
  log.scrollTop=log.scrollHeight;
}

function isAtLatest(log) { return log.scrollHeight - log.scrollTop - log.clientHeight < 24; }

export function renderVoiceReply(log, makeMessage, text, row) {
  if (!text?.trim()) return row;
  const follow = isAtLatest(log);
  if (row?.parentElement === log) {
    const paragraph = row.querySelector('p');
    if (paragraph.textContent === text) return row;
    paragraph.textContent = text;
  } else {
    row = makeMessage('assistant', text);
    log.append(row);
  }
  if (follow) log.scrollTop = log.scrollHeight;
  return row;
}

export function createSoulChat({audioSession,onOpen=()=>{},onTurn=()=>{},onRiderInput=()=>{},histories={lumi:[],mori:[],bori:[]},playbackByMessage=new WeakMap(),getUILanguage=getLanguage,getInputLanguage=getLanguage,onInputLanguage=()=>{},getContext=()=>({}),speakReply,stopSpeaking,canSpeak=()=>true,canPrepareFirstSpeech,primeReplies,prefetchSpeech,prepareSpeech=()=>{},introduced=new Set(),getOpening=()=>null,onVoiceStart=()=>{},onVoiceIdle=()=>{},onClose=()=>{}}={}){
  const speech=new CloudSpeechPlayer({audioSession});let autoRead=true,shareContext=true;
  const permittedContext=withImage=>shareContext?getContext(withImage):withImage?{context:{cameraFrameStatus:'paused'}}:{};
  const lastReplies=new Map();
  const dialog=document.createElement('dialog');dialog.className='soul-chat';dialog.dataset.noTranslate='';
  dialog.setAttribute('aria-labelledby','chatTitle');document.body.append(dialog);
  let inputLanguage='ko',replyLanguage='ko',recognizer=null;
  let soul='lumi',language='ko',copy=COPY.ko,configured=false,controller=null,epoch=0,utterance=null,latestReply='',latestPlayback;
  const find=selector=>dialog.querySelector(selector);
  const microphone=new MicrophoneInput({audioSession,onLevel:level=>{const m=find('#chatMicLevel');if(m)m.value=level;}});
  const Recognition=createMicrophoneRecognition({input:microphone,Socket:globalThis.WebSocket,standby:true});let micTimer,chatWakeLock=null;
  function stopSpeech(){stopSpeaking?.();speech.cancelPrefetches();speech.stop();}
  function stopRecognition(){voiceSession.stop();clearTimeout(micTimer);if(recognizer){const r=recognizer;recognizer=null;r.abort();}microphone.release();}
  function cancel(){stopRecognition();epoch++;controller?.abort();controller=null;stopSpeech();}
  const speakerLabel = (role,id=soul) => role==='user'?({ko:'나',en:'You',zh:'我'}[language]):labels[language][id];
  function message(role,text,id=soul){const row=document.createElement('div');row.className='chat-message '+role;const label=document.createElement('span');label.className='chat-speaker';label.textContent=speakerLabel(role,id);const body=document.createElement('p');body.textContent=text;row.append(label,body);return row;}
  // Keep the displayed conversation for this tab. Model context contains only
  // successful complete turns and is intentionally bounded independently.
  const chatLogs = new Map();
  const streamingRows = new WeakMap();
  function scrollLog(log) { log.scrollTop = log.scrollHeight; }
  function appendLine(role, text) {
    const log = find('#chatLog');
    const follow = role === 'user' || isAtLatest(log);
    const row = message(role, text);
    log.append(row);
    if (follow) scrollLog(log);
    return row;
  }
  function setLastReply(text, lang, playback) {
    latestReply = text;
    replyLanguage = lang;
    latestPlayback = playback;
    lastReplies.set(soul, {text, language:lang, playback});
  }
  function mountLog() {
    const container = find('#chatLog');
    let log = chatLogs.get(soul);
    if (log) {
      container.replaceWith(log);
      for (const row of log.children) {
        row.querySelector('.chat-speaker').textContent = speakerLabel(row.classList.contains('user') ? 'user' : 'assistant');
      }
      log.firstElementChild.querySelector('p').textContent = copy.welcome;
    } else {
      log = container;
      chatLogs.set(soul, log);
      log.append(message('assistant', copy.welcome));
      for(const entry of histories[soul])log.append(message(entry.role,entry.content));
    }
  }
  function showRideTurn(turn,replyLocale,playback){
    lastReplies.set(turn.soul,{text:turn.reply,language:replyLocale,playback});
    const log=chatLogs.get(turn.soul);
    if(log)log.append(message('user',turn.user,turn.soul),message('assistant',turn.reply,turn.soul));
  }
  function setStatus(text,isError=false){const el=find('#chatStatus');if(el){el.textContent=text;el.classList.toggle('error',isError);}}
  function retryHint(code,retryAfter){return ['service_busy','minute_limit','provider_rate_limited','rate_limited'].includes(code)?retryAfterLabel(language,retryAfter):'';}
  function controls(busy){find('#chatMic').disabled=busy;find('#chatSend').disabled=busy||!configured;find('#chatStop').hidden=!busy;find('#chatInput').disabled=busy;find('#chatClear').disabled=busy;find('#chatListen').disabled=busy||!latestReply;dialog.querySelectorAll('[data-starter]').forEach(b=>b.disabled=busy);}
  function setUp(){const s=SOULS[soul];dialog.style.setProperty('--accent',s.color);dialog.style.setProperty('--tint',s.tint);
    // Only static trusted UI labels are inserted as markup. User and model text always use textContent.
    dialog.innerHTML=`<header class="chat-head"><div class="avatar soul-chat-avatar">${soulPuppet(soul)}</div><div><span class="eyebrow">${s.en.toUpperCase()} · VOICE COMPANION</span><h2 id="chatTitle">${copy.title}</h2></div><button class="icon-btn" id="chatClose" aria-label="${copy.close}">×</button></header><div class="chat-intro"><p>${copy.subtitle}</p><span class="small">${copy.pause}</span></div>${weatherMarkup(language)}<details class="chat-settings"><summary>${{ko:"대화 설정",en:"Conversation settings",zh:"对话设置"}[language]}</summary><div class="chat-options"><label><input type="checkbox" id="chatAutoRead" ${autoRead?'checked':''}>${LIVE_COPY[language].auto}</label><label><input type="checkbox" id="chatShareContext" ${shareContext?'checked':''}>${LIVE_COPY[language].share}</label><span id="chatSensors" class="small"></span></div></details><div id="chatLog" class="chat-log" role="log" aria-live="polite" aria-relevant="additions"></div><div class="chat-starters">${copy.starter.map((text,i)=>`<button type="button" data-starter="${i}">${text}</button>`).join('')}</div><form id="chatForm"><div class="chat-voice"><select id="chatInputLanguage" aria-label="${conversationLanguageLabel[language]}"><option value="auto">Auto · 자동 · 自动</option><option value="en">English</option><option value="ko">한국어</option><option value="zh">中文</option></select><button class="secondary" type="button" id="chatMic">${HANDS_FREE_COPY[language].start}</button></div><p class="continuous-hint">${{ko:"한 번 켜면 계속 대화해요. 말하고 잠시 쉬어주세요.",en:"Start once. Speak, pause, and keep the conversation going.",zh:"开启一次，持续交流。说完稍作停顿，我会回答并继续听。"}[language]}</p><meter id="chatMicLevel" min="0" max="1" value="0" aria-label="Microphone level"></meter><details class="chat-typing"><summary>${{ko:"글로 입력",en:"Type a message",zh:"用文字输入"}[language]}</summary><label for="chatInput" class="sr-only">${copy.placeholder}</label><textarea id="chatInput" rows="2" placeholder="${copy.placeholder}"></textarea><div class="chat-submit"><button type="button" class="text-button" id="chatClear">${copy.clear}</button><button type="button" class="secondary" id="chatStop" hidden>${copy.stop}</button><button type="submit" class="primary accent" id="chatSend" disabled>${copy.send}</button></div></details></form><p class="chat-status" id="chatStatus" role="status"></p><button id="chatAudioRetry" class="audio-retry" type="button" hidden>${{ko:"소리 켜고 다시 듣기",en:"Enable sound & replay",zh:"开启声音并重播"}[language]}</button><div class="chat-bottom">${audioDeviceButton(language)}<button type="button" class="text-button" id="chatListen" disabled>${copy.listen}</button><details><summary>${{ko:"개인정보 안내",en:"Privacy",zh:"数据使用说明"}[language]}</summary><p>${copy.privacy}</p><p>${VOICE_PRIVACY[language]}</p></details></div>`;
    find('#chatClose').onclick=()=>dialog.close();find('#chatForm').onsubmit=e=>{e.preventDefault();send();};
    find('#chatStop').onclick=()=>{cancel();controls(false);setStatus(copy.cancelled);};
    find('#chatClear').onclick=()=>{
      cancel();
      histories[soul]=[];
      lastReplies.delete(soul);
      latestReply='';
      latestPlayback=undefined;
      find('#chatLog').replaceChildren(message('assistant',copy.welcome));
      controls(false);
      setStatus(configured?copy.ready:copy.not_configured,!configured);
    };
    find('#chatListen').onclick=readReply;find('#chatAudioRetry').onclick=readReply;find('#chatMic').onclick=recognize;find('#chatInputLanguage').value=inputLanguage;find('#chatInputLanguage').onchange=e=>{setInputLanguage(e.target.value);onInputLanguage(inputLanguage);};
    dialog.querySelectorAll('[data-starter]').forEach(b=>b.onclick=()=>{find('#chatInput').value=copy.starter[Number(b.dataset.starter)];find('#chatInput').focus();});
    find('#chatInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!find('#chatSend').disabled)send();}};
    find('#chatAutoRead').onchange=e=>{autoRead=e.target.checked;if(autoRead)readReply();else{voiceSession.stop();stopSpeech();}};
    find('#chatShareContext').onchange=e=>{shareContext=e.target.checked;};
    const sensors=getContext(false);find('#chatSensors').textContent=`GPS ${sensors.context?.location?'●':'○'} · CAMERA ${sensors.cameraConnected?'●':'○'}`;
    mountLog();setStatus(copy.checking);
  }
  async function open(id){if(!Object.hasOwn(SOULS,id))return;cancel();soul=id;language=getUILanguage();inputLanguage=getInputLanguage();copy=COPY[language]||COPY.ko;configured=false;const previous=lastReplies.get(soul);
    latestReply=previous?.text||'';
    latestPlayback=previous?.playback;
    replyLanguage=previous?.language||language;
    onOpen();setUp();
    if(!dialog.open)dialog.showModal();
    scrollLog(find('#chatLog'));
    const serial=epoch;controller=new AbortController();const statusController=controller;const timeout=setTimeout(()=>statusController.abort(),8000);
    try{const r=await appFetch('/api/chat/status',{signal:controller.signal,cache:'no-store'});if(!r.ok)throw new Error();const status=await r.json();if(serial!==epoch||!dialog.open)return;configured=status.configured===true;controls(false);setStatus(configured?copy.ready:copy.not_configured,!configured);}
    catch{if(serial===epoch&&dialog.open){controls(false);setStatus(copy.failed,true);}}
    finally{clearTimeout(timeout);if(serial===epoch)controller=null;}
  }
  async function send(){const input=find('#chatInput'),text=input.value.trim();if(!text||!configured||controller)return;stopSpeech();stopRecognition();prepareSpeech();if(!speakReply)speech.prepare();const requestedLanguage=chooseReplyLanguage(text,inputLanguage,soul),voiceTurnId=newVoiceTurnId();const serial=++epoch,requestSoul=soul,requestCopy=copy;controller=new AbortController();const requestController=controller;const timer=setTimeout(()=>requestController.abort(),35000);controls(true);setStatus(copy.pending);
    const previous=find('#chatLog').lastElementChild;
    const row=previous?.dataset.delivery==='unanswered' && previous.querySelector('p').textContent===text
      ? previous : appendLine('user',text);
    row.dataset.delivery='unanswered';
    onRiderInput(text);
    try{const read=()=>permittedContext(needsCamera(text,histories[soul]));const extra=await awaitQuestionFrame(read(),read,controller.signal);const r=await appFetch(extra.image?'/api/chat/scene':'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({soul,language:requestedLanguage,voiceTurnId:serverVoiceTurnId(voiceTurnId),context:extra.context,image:extra.image,messages:conversationMessages(histories[soul],text)})});const data=await r.json();if(serial!==epoch||!dialog.open)return;if(!r.ok)throw conversationServiceError(data,r.headers,'failed');if(typeof data.reply!=='string'||!data.reply.trim()||data.soul!==requestSoul||isOnlyHesitation(data.reply)&&!allowsLiteralHesitation(text,histories[soul].at(-1)?.content))throw new Error('failed');const answer={role:'assistant',content:data.reply};setLastReply(data.reply,requestedLanguage,{voiceTurnId});voiceSession.playbackByMessage.set(answer,latestPlayback);histories[soul].push({role:'user',content:text},answer);histories[soul]=histories[soul].slice(-40);onTurn({soul,user:text,reply:data.reply});input.value='';delete row.dataset.delivery;appendLine('assistant',data.reply);setStatus(data.truncated?copy.truncated:copy.ready);if(autoRead&&canSpeak())readReply();}
    catch(error){if(serial!==epoch||!dialog.open)return;const code=requestController.signal.aborted?'timeout':error.message;const label=Object.hasOwn(requestCopy,code)?requestCopy[code]:copy.failed;setStatus(label+retryHint(code,error.retryAfter),true);}
    finally{clearTimeout(timer);if(serial===epoch&&dialog.open){controller=null;controls(false);input.focus();}}
  }
  const voiceSession=new HandsFreeConversation({Recognition,onTurn,introduced,getOpening,onOpening:(text,lang)=>{setLastReply(text,lang);appendLine('assistant',text);find('#chatListen').disabled=false;},releaseInput:()=>microphone.release(),getContext:permittedContext,stopSpeech,
    prefetchSpeech:prefetchSpeech||(speakReply?undefined:(text,language,soul,options)=>speech.preloadContinuation(text,{language,soul,...options})),
    primeReplies:primeReplies||((id,lang)=>speech.primeRideReplies(id,lang)),
    canPrepareFirstSpeech:()=>autoRead&&canSpeak()&&(speakReply?Boolean(canPrepareFirstSpeech?.()):speech.canPrepareFirstSpeech()),
    speak:(text,lang,id,onState,options)=>{if(speakReply)speakReply(text,lang,id,onState,options);else speech.speak(text,{...options,language:lang,soul:id,onState});},
    onState:state=>{
      if(!voiceSession.active||state==='starting'){
        const draft=find('[data-transcript-state="interim"]');
        if(draft)draft.dataset.transcriptState='unconfirmed';
      }
      if(state==='listening')setTimeout(onVoiceIdle,350);paintSoulExpression(dialog,state==='speaking'?'talking':['thinking','transcribing','synthesizing'].includes(state)?'thinking':['listening','hearing','quiet'].includes(state)?'listening':'rest');if(!voiceSession.active){chatWakeLock?.release().catch(()=>{});chatWakeLock=null;}if(!dialog.open)return;const c=HANDS_FREE_COPY[language];const button=find('#chatMic');if(button){button.textContent=voiceSession.active?c.stop:c.start;button.setAttribute('aria-pressed',String(voiceSession.active));}dialog.dataset.voiceState=state;setStatus(c[state]||c.failed);const retry=find('#chatAudioRetry');if(retry)retry.hidden=!voiceSession.audioIssue;},
    onTranscript:(text,confirmed)=>{if(confirmed)onRiderInput(text);if(dialog.open)renderVoiceTranscript(find('#chatLog'),message,text,confirmed);},
    onReply:(text,playback)=>{
      if (!dialog.open || !text?.trim()) return;
      setLastReply(text,chooseReplyLanguage(text,inputLanguage,soul),playback);
      const row=renderVoiceReply(find('#chatLog'),message,text,streamingRows.get(playback));
      if (playback) streamingRows.set(playback,row);
      find('#chatListen').disabled=false;
    }
  });
  voiceSession.histories=histories;
  voiceSession.playbackByMessage=playbackByMessage;
  function recognize(){
    if(voiceSession.active){voiceSession.stop();return;}
    if(!configured)return;
    cancel();onOpen();prepareSpeech();if(!speakReply)speech.prepare();autoRead=true;find('#chatAutoRead').checked=true;
    voiceSession.start(soul,inputLanguage);onVoiceStart();
    navigator.wakeLock?.request('screen').then(lock=>{if(voiceSession.active&&!document.hidden){chatWakeLock=lock;lock.addEventListener('release',()=>{if(chatWakeLock===lock)chatWakeLock=null;});}else lock.release().catch(()=>{});}).catch(()=>{});
  }

  function readReply(){prepareSpeech();if(!speakReply)speech.prepare();if(voiceSession.active){voiceSession.announce(latestReply,replyLanguage,undefined,latestPlayback);return;}stopSpeech();if(!latestReply)return;onOpen();const locale=replyLanguage;const onState=(state,error)=>{
    if(!dialog.open)return;
    if(isConversationLimit(state)){setStatus(copy[state]+retryHint(state,error?.retryAfter),true);return;}
    setStatus(state==='playing'?copy.speaking:['blocked','unavailable'].includes(state)?copy.unavailable:copy.ready);
  };if(speakReply)speakReply(latestReply,locale,soul,onState,latestPlayback);else speech.speak(latestReply,{...latestPlayback,language:locale,soul,onState});}
  dialog.addEventListener('close',()=>{cancel();onClose();});dialog.addEventListener('cancel',()=>{cancel();onClose();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){cancel();controls(false);setStatus(copy.cancelled);}});
  function setInputLanguage(value){
    if(value===inputLanguage||!['auto','en','ko','zh'].includes(value))return;
    inputLanguage=value;
    const select=find('#chatInputLanguage');if(select)select.value=value;
    if(!dialog.open)return;
    if(voiceSession.active){voiceSession.setLanguage(value);return;}
    if(controller&&configured){
      ++epoch;controller.abort();controller=null;
      controls(false);setStatus(copy.ready);
    }
    stopSpeech();
  }
  function canAnnounceWeather(){return dialog.open&&shareContext&&autoRead&&!voiceSession.audioIssue&&voiceSession.active&&['listening','quiet'].includes(voiceSession.state)&&Date.now()-voiceSession.stateSince>250;}
  function announceWeather(line,lang){if(!canAnnounceWeather())return false;const ok=voiceSession.announce(line,lang);if(ok){setLastReply(line,lang);appendLine('assistant',line);find('#chatListen').disabled=false;}return ok;}
  return {showRideTurn,forget(id){if(!Object.hasOwn(histories,id))return;if(soul===id){cancel();latestReply='';if(dialog.open)dialog.close();}histories[id]=[];chatLogs.delete(id);lastReplies.delete(id);introduced.delete(id);},voiceActive:()=>voiceSession.active,open,setInputLanguage,canAnnounceWeather,announceWeather,isOpen(){return dialog.open;},close(){cancel();if(dialog.open)dialog.close();}};
}
