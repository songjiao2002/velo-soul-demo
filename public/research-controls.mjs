import {ResearchRecorder,readResearchRecording,listResearchRecordings,deleteResearchRecording} from './research-recorder.mjs';
import {createRideCaptureView} from './ride-capture-view.mjs';
import {createResearchAudio,releaseResearchAudio} from './research-audio.mjs';

const copy={
 en:{title:'Research recording',enable:'Record rides on this device',notice:'Automatically save the ride view, captions, your microphone and the companion’s voice on this device when the ride ends.',recording:'Recording · Stop',starting:'Starting recording…',stopping:'Saving recording…',saved:'Recording saved on this device',download:'Download video',remove:'Delete video',confirm:'Delete this recording from this device?',empty:'No saved recordings',archive:'Saved recordings',permission:'Recording did not start. Microphone permission is needed.',unsupported:'This browser cannot record the ride.',storage:'Could not finish saving. Check the available device storage.',failed:'Recording was interrupted. Check Saved recordings for any video kept.',interrupted:'Partial recording',system:'Record a selected browser tab instead',screen:'Select the ride tab to record its full interface.',error:'Could not open the recording.',retry:'Start recording',off:'Recording off'},
 ko:{title:'연구용 녹화',enable:'이 기기에서 라이딩 녹화',notice:'출발하면 라이딩 화면, 자막, 마이크 소리와 캐릭터 목소리를 녹화하고, 라이딩이 끝나면 이 기기에 자동 저장해요.',recording:'녹화 중 · 중지',starting:'녹화 준비 중…',stopping:'녹화 저장 중…',saved:'이 기기에 녹화를 저장했어요',download:'영상 다운로드',remove:'영상 삭제',confirm:'이 기기에서 이 녹화를 삭제할까요?',empty:'저장한 녹화가 없어요',archive:'저장한 녹화',permission:'마이크 사용을 허용해야 녹화를 시작할 수 있어요.',unsupported:'이 브라우저에서는 라이딩을 녹화할 수 없어요.',storage:'저장을 마치지 못했어요. 기기 저장 공간을 확인해 주세요.',failed:'녹화가 중단됐어요. 저장한 녹화에서 남은 영상을 확인해 주세요.',interrupted:'부분 녹화',system:'선택한 브라우저 탭 전체 녹화',screen:'라이딩 탭을 선택하면 화면 전체를 녹화해요.',error:'녹화 파일을 열 수 없어요.',retry:'녹화 시작',off:'녹화 꺼짐'},
 zh:{title:'研究录制',enable:'在这台设备上录制骑行',notice:'出发时录下骑行画面、字幕、麦克风和角色的声音，结束后自动存到这台设备。',recording:'录制中 · 停止',starting:'正在启动录制…',stopping:'正在保存录像…',saved:'录像已存到这台设备',download:'下载视频',remove:'删除录像',confirm:'从这台设备删除这段录像？',empty:'暂无录像',archive:'已存录像',permission:'录制未开始。需要允许使用麦克风。',unsupported:'当前浏览器无法录制骑行。',storage:'录像未能完整保存，请检查设备剩余空间。',failed:'录制已中断。可在“已存录像”查看已保留的片段。',interrupted:'部分录像',system:'录制所选浏览器标签页的完整界面',screen:'在系统提示中选择骑行标签页，即可录下完整界面。',error:'无法打开这段录像。',retry:'开始录制',off:'录制已关闭'}
};
const names={lumi:'Mori',mori:'Lulu',bori:'Popo'};
function downloadVideo(record){
 if(!record?.blob?.size)return false;
 const url=URL.createObjectURL(record.blob);
 const a=document.createElement('a');a.href=url;a.download=record.fileName;
 document.body.append(a);
 try{a.click();return true;}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
}

export function installResearchRecording({getRide,getLanguage,getAudioSession,notify}){
 const enabledKey='velo-research-record-rides',tabKey='velo-research-record-tab';
 const preference=key=>{try{return localStorage.getItem(key)==='yes';}catch{return false;}};
 function remember(key,value){try{localStorage.setItem(key,value?'yes':'no');}catch{}}
 let enabled=preference(enabledKey),useTab=preference(tabKey),rideId=null,attempted=null,state={state:'idle'};
 let tabRequest=null,saving=null;
 const labels=()=>copy[getLanguage()]||copy.en;
 const make=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
 const button=(text,fn)=>{const b=make('button',text);b.type='button';b.addEventListener('click',fn);return b;};
 const supportsTab=typeof navigator.mediaDevices?.getDisplayMedia==='function';
 function requestTab(){
  if(!enabled||!useTab||!supportsTab||tabRequest)return;
  // Call the picker directly in the rider's click so user activation is intact.
  tabRequest=navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:false,preferCurrentTab:true});
  tabRequest.catch(()=>{});
 }
 function discardTab(){
  const pending=tabRequest;tabRequest=null;
  pending?.then(stream=>stream.getTracks().forEach(track=>track.stop()),()=>{});
 }
 const recorder=new ResearchRecorder({
  createVideo:async()=>{
   if(!useTab||!supportsTab)return createRideCaptureView();
   if(!tabRequest)throw Object.assign(new Error('Select a tab to record'),{name:'NotAllowedError'});
   const pending=tabRequest;tabRequest=null;
   const stream=await pending;
   const surface=stream.getVideoTracks()[0]?.getSettings?.().displaySurface;
   const stop=()=>stream.getTracks().forEach(track=>track.stop());
   if(surface&&surface!=='browser'){stop();throw Error('Select the ride tab');}
   return {stream,stop};
  },
  getMic:()=>createResearchAudio({session:getAudioSession()}),releaseMic:releaseResearchAudio,
  onState:next=>{state=next;paintStatus();if(next.state==='error')notify(errorLabel(next.error));}
 });
 function errorLabel(code){return labels()[({permission:'permission',microphone:'permission',unsupported:'unsupported',storage:'storage'})[code]||'failed'];}
 function toggle(value){
  enabled=value;remember(enabledKey,value);
  document.querySelectorAll('[data-research-enable]').forEach(input=>{input.checked=value;});
  if(!value){discardTab();if(rideId)void finish();}
  paintStatus();
 }
 function choice(compact=false){
  const label=make('label');label.className='research-choice';label.dataset.noTranslate='';
  const input=make('input');input.type='checkbox';input.checked=enabled;input.dataset.researchEnable='';
  input.addEventListener('change',()=>toggle(input.checked));
  label.append(input,document.createTextNode(compact?labels().title:labels().enable));
  return label;
 }
 function start(ride){
  if(!ride?.id||saving||rideId||!enabled)return;
  attempted=ride.id;rideId=ride.id;
  void recorder.start({id:ride.id,soul:ride.soul}).then(ok=>{if(!ok&&rideId===ride.id)rideId=null;paintStatus();});
 }
 function finish(){
  if(saving)return saving;
  if(!rideId){discardTab();return Promise.resolve();}
  const id=rideId;
  rideId=null;
  saving=recorder.stop().then(async completed=>{
   const record=completed||await readResearchRecording(id);
   if(record?.blob?.size&&!document.hidden){
    notify(labels().saved);
    try{downloadVideo(record);}catch{ /* The saved video can be exported from the diary. */ }
   }
  }).catch(()=>notify(labels().storage)).finally(()=>{saving=null;discardTab();screen();});
  return saving;
 }
 function paintStatus(){
  const top=document.querySelector('.camera-fullscreen .camera-name');
  if(!top)return;
  top.querySelector('.research-status')?.remove();
  if(!enabled&&!rideId)return;
  const phase=state.id===getRide()?.id?state.state:'idle';
  const text=phase==='recording'?labels().recording:phase==='starting'?labels().starting:
   phase==='stopping'?labels().stopping:phase==='saved'?labels().saved:labels().retry;
  const control=button(text,()=>{
   if(phase==='recording'||phase==='starting'){void finish();return;}
   requestTab();start(getRide());
  });
  control.className='research-status';control.dataset.phase=phase;
  control.disabled=phase==='stopping'||phase==='saved'&&state.id===getRide()?.id;top.append(control);
 }
 async function exportId(id){
  try{if(!downloadVideo(await readResearchRecording(id)))notify(labels().error);}
  catch{notify(labels().error);}
 }
 async function refreshDiary(){
  const entry=document.querySelector('.diary-entry[data-diary-id]');if(!entry)return;
  try{
   const id=entry.dataset.diaryId,items=await listResearchRecordings();
   if(!entry.isConnected||entry.querySelector('.research-download')||!items.some(r=>r.id===id&&r.bytes>0))return;
   const b=button(labels().download,()=>exportId(id));b.className='research-download';
   (entry.querySelector('.diary-entry-body')||entry).append(b);
  }catch{}
 }
 async function renderList(list){
  try{
   const items=await listResearchRecordings();if(!list.isConnected)return;
   list.replaceChildren();
   for(const record of items.filter(item=>item.bytes>0&&item.status!=='recording')){
    const row=make('div');row.className='research-file';
    const name=names[record.soul]||'VELO SOUL';
    const day=new Date(record.createdAt).toLocaleString(getLanguage());
    row.append(make('span',name+' · '+day+(record.status==='interrupted'?' · '+labels().interrupted:'')));
    row.append(button(labels().download,()=>exportId(record.id)),button(labels().remove,async()=>{
     if(!window.confirm(labels().confirm))return;
     try{await deleteResearchRecording(record.id);await renderList(list);}catch{notify(labels().error);}
    }));list.append(row);
   }
   if(!list.childElementCount)list.textContent=labels().empty;
  }catch{list.textContent=labels().error;}
 }
 function settings(){
  const anchor=document.querySelector('#appSettingsDialog .settings-actions');if(!anchor)return;
  document.getElementById('research-settings')?.remove();
  const section=make('section');section.id='research-settings';section.dataset.noTranslate='';
  section.append(choice(),make('p',labels().notice));
  if(supportsTab){
   const label=make('label');label.className='research-choice';const input=make('input');
   input.type='checkbox';input.checked=useTab;input.onchange=()=>{useTab=input.checked;remember(tabKey,useTab);};
   label.append(input,document.createTextNode(labels().system));label.title=labels().screen;section.append(label);
  }
  const archive=make('details'),list=make('div');
  archive.append(make('summary',labels().archive),list);
  archive.ontoggle=()=>{if(archive.open)void renderList(list);};
  section.append(archive);anchor.before(section);
 }
 function welcome(){
  const startButton=document.querySelector('.encounter-player .encounter-start');
  if(!startButton||startButton.parentElement.querySelector('[data-research-enable]'))return;
  const label=choice();
  label.classList.add('research-welcome');label.title=labels().notice;
  const detail=make('small',labels().notice);label.append(detail);
  startButton.before(label);
 }
 function screen(){
  const ride=getRide(),onRide=ride&&['camera','ride'].includes(document.body.dataset.screen);
  if(rideId&&(!onRide||ride.id!==rideId))void finish();
  if(onRide&&enabled&&attempted!==ride.id){
   if(!useTab||!supportsTab||tabRequest)start(ride);
  }
  paintStatus();
  welcome();
  void refreshDiary();
 }
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-action="encounter"]')&&enabled)requestTab();
 },true);
 document.addEventListener('velo:screen',screen);
 document.getElementById('languageSelect')?.addEventListener('change',()=>{settings();paintStatus();});
 window.addEventListener('pagehide',()=>void finish());
 settings();screen();
 return {finish,welcome,refreshDiary};
}
