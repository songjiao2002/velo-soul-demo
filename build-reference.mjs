import {readFile,writeFile,copyFile,cp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {BUILD} from './public/build-version.mjs';
import {VOICE_PRIVACY} from './public/voice-privacy.mjs';
import {SEOUL_FOREST_PLACES} from './public/seoul-forest-catalog.mjs';
import {FOREST_FOOD} from './public/seoul-forest-food.mjs';
import {FOREST_SIGHTS} from './public/seoul-forest-sights.mjs';
const source=new URL('./ui-reference/',import.meta.url),publicRoot=new URL('./public/',import.meta.url);
const read=name=>readFile(new URL(name,source),'utf8');
const normalize=text=>text.replaceAll('\r\n','\n').replaceAll('/ride/','/').replace(/\?v=(?:left-front|mono13|close-save-diary-20261126|model-ready-shift12-20261126|companion-pause-20261126)/g,'?v='+BUILD).replace(/2026\d{4}-[a-z]+\d+[a-z]*/g,BUILD);
let js=await read('app.pretty.js');
function replace(before,after){if(js.split(before).length!==2)throw Error('Reference anchor changed: '+before.slice(0,100));js=js.replace(before,after);}
replace('ka.innerHTML = Io(P), ji(), ut.render()','ka.innerHTML = Io(P), researchRecording?.welcome(), ji(), ut.render()');
replace('    finishingRide = true;','    finishingRide = true;\n    void researchRecording?.finish();');
replace('      await Rn("readwrite", (store) => store.delete(id));','      await deleteResearchRecording(id);\n      await Rn("readwrite", (store) => store.delete(id));');
replace('  var Ao = ',(await read('live-adapter.js'))+'\n  var Ao = ');
replace('new ya({ capture: () => gn(p("cameraVideo"))','new LiveVisionObserver({ probe: createVisionProbe(() => p("cameraVideo")), capture: () => liveCameraFrame(p("cameraVideo"))');
replace('ys({ state: e, code: a, language: S(), selected: P, scanning: i })','currentCameraError=a, ys({ state: e, code: a, language: S(), selected: P, scanning: i })');
replace('    let s = ee === "live" && !!ae?.active && !document.hidden && !cameraPaused && Z && quietSceneRide !== y?.id, o = { context: e, cameraConnected: s };\n    if (i && s) try {\n      o.image = gn(p("cameraVideo"));\n    } catch {\n    }\n    return o;',
 '    const snapshot=questionCameraContext({state:ee,code:currentCameraError,paused:document.hidden||cameraPaused||Boolean(y&&observationOffRide===y.id),video:p("cameraVideo"),withImage:i});\n    return {...snapshot,context:{...e,...snapshot.context}};');
replace('  function Js(i, e, t = 42) {','  Vi=liveLandmarks; et=liveMapRegions; Ks=liveMapKinds; Ys=liveMapIcons;\n  function Js(i, e, t = 42) {');
replace('Vi.filter((n) => e === "all" || n.region === e)','Vi.filter((n) => inMapRegion(n,e))');
replace('Vi.filter((e) => this.region === "all" || e.region === this.region)','Vi.filter((e) => inMapRegion(e,this.region))');
replace('a.playbackRate = 1, a.onplaying', 'liveSetMediaTempo(a), a.onplaying');
replace('on(this.bike, this.memory.theme, this.getLanguage() === "zh" ? "en" : this.getLanguage())','on(this.bike, this.memory.theme, this.getLanguage())');
replace('W === "ko" ? Di.mori[0].line','W === "zh" ? "唔，骑得有点快啦。想慢一点就慢一点吧。" : W === "ko" ? Di.mori[0].line');
replace('function In(i, e, t = P, a = () => {\n  }) {','function In(i, e, t = P, a = () => {}, speechOptions) {');
replace('p("cameraCaption") && (p("cameraCaption").textContent = Fe(i, W))', 'showCameraReply(p("cameraCaption"), Fe(i, W))');
replace('p("cameraCaption") && (p("cameraCaption").textContent = i), !Z', 'showCameraReply(p("cameraCaption"), i, speechOptions, true), !Z');
replace('p("cameraCaption") && (p("cameraCaption").textContent = i);', 'showCameraReply(p("cameraCaption"), i);');
replace(`    p("cameraCaption") && (p("cameraCaption").textContent = "");
    for (let t of ["heardText"]) {
      let a = p(t);
      a && (a.textContent = i, a.dataset.transcriptState = e ? "confirmed" : "interim");
    }
  }, onReply: (i) => {
    p("rideQuote")`, `    showCameraTranscript(p("heardText"), i, e);
  }, onReply: (i, playback) => {
    showCameraReply(p("cameraCaption"), i, playback);
    p("rideQuote")`);
replace('function ze(i, e, t = P, a = () => {\n  }) {','function ze(i, e, t = P, a = () => {}, speechOptions) {');
replace(' : In(i, e, t, a);',' : In(i, e, t, a, speechOptions);');
replace('source: Kt(i, t, e), onState: (n) => {','...speechOptions, source: speechOptions?.voiceTurnId ? undefined : Kt(i, t, e), onState: (n, failure) => {');
replace('}[n]), a(n);','}[n] || (liveLimitCopy[S()][n] || "") + liveRetryAfter(S(),failure?.retryAfter)), a(n,failure);');
replace('        case "voice-start":','        case "ride-text-chat":\n          openRideTextChat(); break;\n        case "voice-start":');
// Keep the published mic button in the user gesture that unlocks audio.
// The conversation itself reports permission, connection and service failures.
replace(`    const response = await Q("/api/chat/status", { cache: "no-store" });
    const service = await response.json();
    if (!service.configured) {
      const status = p("cameraControlStatus");
      if (status) status.textContent = "";
      return;
    }
`,'');
// A restored camera URL renders ride settings immediately and needs its language table initialized.
const openInitialView='  Vo();\n  D !== "journal" && setTimeout(Go, 0);';
replace(openInitialView,'');
const readyEvent='  window.dispatchEvent(new window.Event("velo:ready"));';
replace(readyEvent,openInitialView+'\n'+readyEvent);
replace('  ko();','  ko(); syncSpeechLanguage();');
replace('const selected = M?.language || yi();','const selected = yi();');
replace('p("rideSettings")?.querySelector("[name=ride-language]:checked")?.value || yi()','yi()');
replace('V.setInputLanguage(i.target.value), e ? (M.start(P, yi()), _n()) : !V.isOpen()', '!e && !V.isOpen()');
replace('      if (M?.active) {\n        M.start(P, option.value);\n        _n();\n      }','');
replace('fi(), M?.stop(), ae?.stop();','fi();');
replace('if (ct && y && D === "ride") { ct = false; qt(); if (de === null) It(); }','if (ct && y && D === "ride") { ct = false; qt(); }');
replace('W === "ko" ? Di.mori[0].line', 'W === "zh" ? "骑得有点快啦，我们慢一点吧。" : W === "ko" ? Di.mori[0].line');
replace('playing: e === "ko" ? "한국어 목소리 재생 중" : "영어 목소리 재생 중"', 'playing: e === "zh" ? "正在播放中文语音" : e === "ko" ? "한국어 목소리 재생 중" : "English voice playing"');
replace('playing: W === "en" ? "영어 목소리 재생 중" : "한국어 목소리 재생 중"', 'playing: W === "zh" ? "正在播放中文语音" : W === "ko" ? "한국어 목소리 재생 중" : "English voice playing"');
replace('  p("voiceSelect").addEventListener','  p("languageSelect").addEventListener("change", () => queueMicrotask(syncSpeechLanguage));\n  p("voiceSelect").addEventListener');
js=js.replaceAll('p("voiceSelect").value = W;','p("voiceSelect").value = yi();');
replace('record.generatedDiary?.body ? "" : diaryTranslationMenu(originalDiaryLanguage(record))','diaryTranslationMenu(originalDiaryLanguage(record))');
replace('      showDiary(record);\n      void Go();','      showDiary(record);\n      void Uo(record, S());\n      void Go();');
replace('Z = true, Ca(B[P].hello, "hello")','Z = true, playLiveIntroduction(true)');
if(js.split('Ca(B[P].hello, "hello")').length!==3)throw Error('Intro anchors changed');
js=js.replaceAll('Ca(B[P].hello, "hello")','playLiveIntroduction()');
// Enter the hands-free conversation once per ride. Its opening owns both the
// greeting and the transition back to listening, independently of the camera.
replace('    playLiveIntroduction();\n    ve.start();','    qt();\n    ve.start();');
await writeFile(new URL('reference-entry.generated.mjs',publicRoot),(await read('live-imports.txt'))+normalize(js));
let html=normalize(await read('ride/index.html'));
html=html.replace('<title>', '<script>'+await read('layout-bootstrap.js')+'</script><title>');
html=html.replace('</head>',`<link rel="stylesheet" href="native-layout.css?v=${BUILD}"><link rel="preload" as="fetch" type="application/wasm" crossorigin="anonymous" fetchpriority="low" href="/vendor/rnnoise/rnnoise.wasm?v=${BUILD}"></head>`);
html=html.replace(/<script>\(function\(\)\{function c\(\)[\s\S]*?<\/script>/g,'');
const aboutVoice={en:'Qwen generates replies, voices and ride diaries. Diaries stay on this device.',ko:'답변, 캐릭터 목소리와 라이딩 일기는 Qwen이 생성해요. 일기는 이 기기에 저장돼요.',zh:'千问生成角色回复、声音和骑行后记。后记保存在本机。'};
const nearbyPrivacy={en:'With location allowed, the companion sends your position to VELO SOUL to find real places nearby. Map providers receive an approximate area.',ko:'위치를 허용하면 실제 주변 장소를 찾기 위해 위치를 VELO SOUL에 보내요. 지도 제공자에게는 대략적인 지역만 전달돼요.',zh:'允许定位后，伙伴会把位置发送给 VELO SOUL，用来寻找附近的真实地点。地图服务只收到大致区域。'};
const serviceNote=Object.keys(VOICE_PRIVACY).map(lang=>`<span lang="${lang}">${VOICE_PRIVACY[lang]} ${aboutVoice[lang]} ${nearbyPrivacy[lang]}</span>`).join('');
html=html.replace(/<p class="embedded-service-note"[\s\S]*?<\/p>/,`<p class="embedded-service-note" data-no-translate>${serviceNote}</p>`);
html=html.replace('<span id="voiceSelectLabel">','<span id="voiceSelectLabel" role="button" tabindex="0" aria-expanded="false">');
html=html.replace('<div class="settings-actions" data-no-translate>','<label class="settings-local-english" data-no-translate><input id="localEnglishChoice" type="checkbox"><span id="localEnglishLabel"></span></label><div class="settings-actions" data-no-translate>');
html=html.replace(/<select id="voiceSelect"[^>]*>([\s\S]*?)<\/select>/,(_,options)=>'<select id="voiceSelect" aria-labelledby="voiceSelectLabel"><option value="auto">Auto</option>'+options+'<option value="zh" lang="zh">中文</option></select>');
await writeFile(new URL('index.html',publicRoot),html);
const escapeHTML=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function forestList(title,places){
  const items=places.map(place=>{
    const names=[...new Set([place.names.en,place.names.zh])].filter(name=>name!==place.names.ko);
    const lat=place.lat.toFixed(6),lon=place.lon.toFixed(6);
    const map='https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=19/'+lat+'/'+lon;
    return '<li><strong lang="ko">'+escapeHTML(place.names.ko)+'</strong><br>'+names.map(escapeHTML).join(' · ')+
      '<br><small>'+lat+', '+lon+'</small><div><a href="'+escapeHTML(map)+'" target="_blank" rel="noopener">지도 / Map / 地图 ↗</a> · '+
      '<a href="'+escapeHTML(place.source)+'" target="_blank" rel="noopener">출처 / Source / 来源 ↗</a></div></li>';
  });
  return '<h3>'+title+' ('+places.length+')</h3><ul>'+items.join('')+'</ul>';
}
const forestHeading='서울숲 일대 · Seoul Forest area · 首尔林周边';
const forestSources='<section id="seoul-forest"><h2>'+forestHeading+' ('+SEOUL_FOREST_PLACES.length+')</h2>'+
  forestList('공원·명소 / Park & sights / 公园与景点',FOREST_SIGHTS)+forestList('카페·음식 / Food & drink / 餐饮',FOREST_FOOD)+
  '<p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p></section>';
const sourcePage=(await read('ride/landmark-sources.html'))
  .replace('</style>','#seoul-forest ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:0 16px}#seoul-forest li{padding:12px 0;border-top:1px solid #ccc}#seoul-forest a{display:inline-block;padding:5px 0}</style>')
  .replace('</h1>','</h1><a href="#seoul-forest">'+forestHeading+' ↓</a>')
  .replace('</main>',forestSources+'</main>');
await writeFile(new URL('landmark-sources.html',publicRoot),sourcePage);
for (const file of ['boot.js','app.css','screen.css','interactions.js','character-toon.bundle.mjs']) {
  let content = normalize(await read('ride/'+file));
  if (file === 'screen.css') {
    // Keep the reference balloon and tail visible for the latest text even
    // after audio ends, is paused, or cannot play.
    content = content
      .replace('body.voice-playing .camera-fullscreen #cameraCaption:not(:empty)',
        '.camera-fullscreen [data-speaker="companion"] #cameraCaption:not(:empty),\n.camera-fullscreen [data-speaker="rider"] #heardText:not(:empty)')
      .replaceAll('body.voice-playing .camera-fullscreen .camera-live-caption:has(#cameraCaption:not(:empty))',
        '.camera-fullscreen .camera-live-caption[data-speaker]')
      .replace('.camera-fullscreen[data-companion-paused="true"] .camera-live-caption { display: none; }', '');
  }
  await writeFile(new URL(file,publicRoot), content);
}
await cp(new URL('ride/assets/',source),new URL('assets/',publicRoot),{recursive:true});
for(const file of ['soul-blue.webp','soul-mint.webp','soul-orange.webp'])await copyFile(new URL('ride/'+file,source),new URL(file,publicRoot));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const files={};for(const file of ['app.bundle.js','app.css','screen.css','boot.js','interactions.js','index.html','character-toon.bundle.mjs'])files[file]=hash(await readFile(new URL('ride/'+file,source)));
await writeFile(new URL('SOURCE.json',source),JSON.stringify({url:'https://velo-soul-galaxy-s25-ultra.xiaolimao666.chatgpt.site/',downloaded:'2026-11-27',files},null,2)+'\n');
console.log('Published UI copied; live service adapters applied.');
