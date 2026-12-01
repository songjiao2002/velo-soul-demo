import {appFetch} from './app-network.mjs';
import {freshPoint,invitation,CATEGORY_NAMES,routeLink} from './nearby-core.mjs';
import {metersBetween} from './seoul-places.mjs';
const COPY={
 en:{entry:'Nearby ideas',title:'A little detour together?',start:'Find nearby places',refresh:'Refresh places',stop:'Pause suggestions',close:'Close',gps:'Enable location to find real places nearby.',waiting:'Waiting for a recent GPS fix. Allow location access and try outdoors.',loading:'Looking for places that suit my personality…',empty:'No matching places were found within 2 km. Try again after moving.',failed:'Places could not load. Try again in a moment.',busy:'The place service is busy. Please try again later.',routeFailed:'A cycling route could not be found. Try another place or open BRouter.',routing:'Planning a cycling route…',route:'Plan cycling route',view:'Show route on map',clear:'Clear route',listen:'Hear suggestion',source:'Place information',privacy:'Finding places shares an approximate 200 m location area with OpenStreetMap / Overpass through our server. Planning a route shares the start and destination with BRouter. Your full ride trail is not sent.',scope:'Within 2 km · distances below are straight-line estimates · opening now is not verified.',routeNote:'Cycling route estimate. Some sections may require walking your bike; follow signs on site. The dashed line is a proposed route, not your recorded trail.',auto:'Nearby suggestions are on for this ride. I will wait until our conversation is quiet.',more:'Open in BRouter',minutes:'min',estimated:'Estimated',preferences:{lumi:'Mori · sights, art & discoveries',mori:'Lulu · parks, gardens & a gentle pause',bori:'Popo · cafés, bakeries & food'},why:{lumi:'Something new to discover together.',mori:'A green place for an unhurried pause.',bori:'A possible stop for something tasty.'}},
 ko:{entry:'근처 제안',title:'잠깐 함께 들러볼까?',start:'근처 장소 찾기',refresh:'장소 새로 찾기',stop:'제안 잠시 끄기',close:'닫기',gps:'위치를 켜면 실제 주변 장소를 찾을 수 있어요.',waiting:'최근 GPS 신호를 기다려요. 위치를 허용하고 실외에서 다시 시도해주세요.',loading:'내 성격에 맞는 주변 장소를 찾고 있어요…',empty:'2km 안에서 맞는 장소를 찾지 못했어요. 이동한 뒤 다시 찾아보세요.',failed:'장소를 불러오지 못했어요. 잠시 후 다시 시도해주세요.',busy:'장소 서비스가 혼잡해요. 잠시 후 다시 시도해주세요.',routeFailed:'자전거 경로를 찾지 못했어요. 다른 장소를 고르거나 BRouter에서 확인해주세요.',routing:'자전거 경로를 찾고 있어요…',route:'자전거 경로 찾기',view:'지도에서 경로 보기',clear:'경로 지우기',listen:'제안 듣기',source:'장소 정보',privacy:'장소를 찾으면 서버를 통해 약 200m 격자의 위치를 OpenStreetMap / Overpass에 보내요. 경로를 찾으면 출발점과 목적지를 BRouter에 보내요. 전체 이동 기록은 전송하지 않아요.',scope:'2km 이내 · 아래 거리는 직선거리 · 현재 영업 여부는 확인되지 않았어요.',routeNote:'예상 자전거 경로예요. 일부 구간은 자전거를 끌어야 할 수 있으니 현장 표지를 따라주세요. 점선은 제안 경로이며 실제 이동 기록이 아니에요.',auto:'이번 여정의 근처 제안이 켜졌어요. 대화가 조용할 때 말을 걸게요.',more:'BRouter에서 열기',minutes:'분',estimated:'예상',preferences:{lumi:'모리 · 명소와 작은 발견',mori:'루루 · 공원과 정원, 느긋한 쉼',bori:'포포 · 카페와 빵집, 맛있는 곳'},why:{lumi:'함께 새로운 것을 발견할 수 있는 곳.',mori:'서두르지 않고 쉬어갈 초록 공간.',bori:'맛있는 쉬는 시간을 보낼 수 있는 곳.'}},
 zh:{entry:'附近建议',title:'要一起绕过去看看吗？',start:'寻找附近地点',refresh:'刷新附近地点',stop:'暂停沿途建议',close:'关闭',gps:'开启定位后，可以寻找真实的附近地点。',waiting:'正在等待新的 GPS 定位。请允许定位，并在室外重试。',loading:'正在寻找适合我性格的附近地点…',empty:'2 公里内暂未找到匹配的地点。移动后可以再试一次。',failed:'暂时无法加载地点，请稍后重试。',busy:'地点服务暂时繁忙，请稍后再试。',routeFailed:'暂时无法规划自行车路线。可以换一个地点，或在 BRouter 中查看。',routing:'正在规划自行车路线…',route:'规划骑行路线',view:'在地图上查看路线',clear:'清除路线',listen:'听听建议',source:'地点资料',privacy:'寻找地点会经服务器向 OpenStreetMap / Overpass 提供约 200 米网格的位置区域。规划路线会向 BRouter 提供起点和终点，不发送完整骑行轨迹。',scope:'范围 2 公里 · 下列距离为直线距离 · 尚未确认当前是否营业。',routeNote:'自行车路线为估计结果，部分路段可能需要推行，请遵循现场标识。虚线是建议路线，与实际骑行记录分开显示。',auto:'本次骑行的沿途建议已开启，我会等对话安静时再开口。',more:'在 BRouter 中打开',minutes:'分钟',estimated:'预计',preferences:{lumi:'Mori · 景点、艺术与新发现',mori:'Lulu · 公园、绿地与悠闲休息',bori:'Popo · 咖啡馆、面包店与餐厅'},why:{lumi:'想和你一起发现新的风景与故事。',mori:'适合放慢节奏、停下来歇一歇的绿地。',bori:'可能适合来一场美味的小停留。'}}
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const distance=m=>m<1000?`${m} m`:`${(m/1000).toFixed(1)} km`;
export class NearbyCompanion{
 constructor({getPoint,getSoul,getLanguage,getVoiceLanguage=getLanguage,getSession,ensureGPS,canSpeak,speak,onRoute=()=>{},onClearRoute=()=>{},fetchImpl=appFetch,document:doc=globalThis.document,now=Date.now}){
  Object.assign(this,{getPoint,getSoul,getLanguage,getVoiceLanguage,getSession,ensureGPS,canSpeak,speak,onRoute,onClearRoute,fetchImpl,doc,now});this.serial=0;this.session=null;this.enabled=false;this.seen=new Set();this.lastSpoken=-Infinity;this.state='gps';
  this.onClick=e=>{const b=e.target.closest?.('[data-nearby]');if(!b)return;const a=b.dataset.nearby;if(a==='open')this.open();else if(a==='close')this.dialog.close();else if(a==='start')this.enable();else if(a==='stop'){this.enabled=false;this.cancel();this.render();}else if(a==='route')void this.plan(b.dataset.place);else if(a==='listen'){const p=this.result?.places.find(p=>p.id===b.dataset.place);if(p)this.speak(invitation(p,this.getSoul(),this.getVoiceLanguage()),this.getVoiceLanguage());}else if(a==='view'){this.dialog.close();this.onRoute(this.route);}else if(a==='clear'){this.route=null;this.onClearRoute();this.render();}};
  doc.addEventListener('click',this.onClick);this.onVisibility=()=>{if(doc.hidden)this.cancel();};doc.addEventListener('visibilitychange',this.onVisibility);
  this.timer=setInterval(()=>this.tick(),2000);this.tick();
 }
 get c(){return COPY[this.getLanguage()]||COPY.en;}
 cancel(){this.serial++;this.controller?.abort();this.controller=null;if(['loading','routing'].includes(this.state))this.state=this.result?'ready':'gps';}
 reset(){this.cancel();this.enabled=false;this.result=null;this.route=null;this.pendingSpeech=null;this.lastPoint=null;this.lastSearch=0;this.lastSpoken=-Infinity;this.seen.clear();this.state='gps';this.onClearRoute();this.dialog?.close();}
 tick(){
  const session=this.getSession();if(session!==this.session){this.reset();this.session=session;}
  const host=this.doc.querySelector('.camera-fullscreen');if(host&&!host.querySelector('[data-nearby="open"]')){const b=this.doc.createElement('button');b.type='button';b.className='nearby-entry';b.dataset.nearby='open';b.dataset.noTranslate='';host.append(b);}
  for(const b of this.doc.querySelectorAll('[data-nearby="open"]'))b.textContent=this.c.entry;
  if(this.language!==this.getLanguage()){this.language=this.getLanguage();this.render();}
  if(this.doc.hidden||!host||!this.enabled)return;
  const point=this.getPoint();if(!freshPoint(point,this.now())){if(this.controller)this.cancel();this.state='waiting';this.render();return;}
  if(!this.controller&&(!this.lastPoint||(this.now()-this.lastSearch>300000&&metersBetween(point,this.lastPoint)>400)))void this.search();
  if(this.pendingSpeech&&this.now()-this.lastSpoken>180000&&this.canSpeak()){
   const p={...this.pendingSpeech,distance:Math.round(metersBetween(point,this.pendingSpeech))};this.pendingSpeech=null;
   if(p.distance<=2000&&this.speak(invitation(p,this.getSoul(),this.getVoiceLanguage()),this.getVoiceLanguage())!==false){this.lastSpoken=this.now();this.seen.add(p.id);}
  }
 }
 context(){const p=this.getPoint();return this.enabled&&freshPoint(p,this.now())&&this.result&&this.now()-this.lastSearch<1800000&&metersBetween(p,this.lastPoint)<400?{nearbyId:this.result.id}:{};}
 open(){
  if(!this.dialog){this.dialog=this.doc.createElement('dialog');this.dialog.className='nearby-dialog';this.dialog.dataset.noTranslate='';this.dialog.setAttribute('aria-label',this.c.entry);this.doc.body.append(this.dialog);this.dialog.addEventListener('click',e=>{if(e.target===this.dialog){const r=this.dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.dialog.close();}});}
  this.render();if(!this.dialog.open)this.dialog.showModal();
 }
 enable(){this.enabled=true;this.pendingSpeech=null;if(!freshPoint(this.getPoint(),this.now())){this.state='waiting';this.ensureGPS();this.render();}else void this.search();}
 async search(){
  const point=this.getPoint();if(!freshPoint(point,this.now()))return;this.cancel();const serial=this.serial,soul=this.getSoul(),controller=new AbortController();this.controller=controller;this.result=null;this.pendingSpeech=null;this.route=null;this.selectedPlace=null;this.onClearRoute();this.state='loading';this.lastSearch=this.now();this.lastPoint={...point};this.render();
  const timer=setTimeout(()=>controller.abort(),30000);
  try{const r=await this.fetchImpl('/api/places/nearby',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({point,soul,language:this.getLanguage()}),signal:this.controller.signal});const d=await r.json();if(!r.ok)throw Error(d.error);if(serial!==this.serial||soul!==this.getSoul())return;
   if(!Array.isArray(d.places)||d.soul!==soul)throw Error('places_unavailable');this.result=d;this.state=d.places.length?'ready':'empty';this.pendingSpeech=d.places.find(p=>!this.seen.has(p.id))||null;
  }catch(e){if(serial!==this.serial)return;this.state=e.message==='places_busy'?'busy':'failed';}finally{clearTimeout(timer);if(serial===this.serial){this.controller=null;this.render();}}
 }
 async plan(id){
  const point=this.getPoint(),p=this.result?.places.find(p=>p.id===id);if(!p)return;if(!freshPoint(point,this.now())){this.state='waiting';this.ensureGPS();this.render();return;}
  this.cancel();const serial=this.serial,controller=new AbortController();this.controller=controller;this.state='routing';this.route=null;this.onClearRoute();this.selectedPlace=p;this.render();const timer=setTimeout(()=>controller.abort(),30000);
  try{const r=await this.fetchImpl('/api/places/route',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({point,searchId:this.result.id,placeId:id}),signal:this.controller.signal});const d=await r.json();if(!r.ok)throw Error(d.error);if(serial!==this.serial)return;this.route=d;this.state='ready';}
  catch{if(serial===this.serial)this.state='routeFailed';}finally{clearTimeout(timer);if(serial===this.serial){this.controller=null;this.render();}}
 }
 render(){
  if(!this.dialog)return;const c=this.c,soul=this.getSoul(),disabled=!!this.controller,lang=this.getLanguage(),kinds=CATEGORY_NAMES[lang]||CATEGORY_NAMES.en;
  const cards=(this.result?.places||[]).map(p=>`<article class="nearby-card"><div><span>${esc(kinds[p.kind]||p.kind)} · ${distance(p.distance)}</span><h3>${esc(p.names?.[lang]||p.name)}</h3><p>${esc(c.why[soul])}</p></div><div class="nearby-card-actions"><button type="button" data-nearby="route" data-place="${esc(p.id)}" ${disabled?'disabled':''}>${c.route}</button><button type="button" data-nearby="listen" data-place="${esc(p.id)}">${c.listen}</button><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">${c.source}</a></div></article>`).join('');
  const route=this.route,external=this.selectedPlace&&freshPoint(this.getPoint(),this.now())?routeLink(this.getPoint(),this.selectedPlace):null;
  this.dialog.innerHTML=`<header><div><small>${esc(c.preferences[soul])}</small><h2>${c.title}</h2></div><button type="button" data-nearby="close" aria-label="${c.close}">×</button></header><div class="nearby-scroll"><p class="nearby-privacy">${c.privacy}</p><div class="nearby-controls"><button type="button" data-nearby="start" ${disabled?'disabled':''}>${this.result?c.refresh:c.start}</button>${this.enabled?`<button type="button" data-nearby="stop">${c.stop}</button>`:''}</div><p class="nearby-status" role="status">${c[this.state]||''}</p>${this.enabled?`<p class="nearby-auto">${c.auto}</p>`:''}${route?`<section class="nearby-route"><h3>${esc(this.selectedPlace.names?.[lang]||this.selectedPlace.name)}</h3><b>${distance(route.distance)} · ${c.estimated} ${Math.ceil(route.seconds/60)} ${c.minutes}</b><p>${c.routeNote}</p><button type="button" data-nearby="view">${c.view}</button><button type="button" data-nearby="clear">${c.clear}</button></section>`:''}${external?`<a href="${esc(external)}" target="_blank" rel="noopener noreferrer">${c.more}</a>`:''}<p class="nearby-scope">${c.scope}</p>${cards}<footer><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors · ODbL</a> · BRouter</footer></div>`;
 }
 destroy(){this.cancel();clearInterval(this.timer);this.doc.removeEventListener('click',this.onClick);this.doc.removeEventListener('visibilitychange',this.onVisibility);this.dialog?.remove();}
}
const routePaintVersion=new WeakMap();
export function paintSuggestedRoute(map,route,{fit=false}={}){
 const version=(map&&routePaintVersion.get(map)||0)+1;if(map)routePaintVersion.set(map,version);
 if(!map)return;const paint=()=>{if(routePaintVersion.get(map)!==version||!map.getStyle?.())return;const data={type:'FeatureCollection',features:route?[{type:'Feature',geometry:route.geometry,properties:{}}]:[]};
  if(map.getSource('soul-suggested-route'))map.getSource('soul-suggested-route').setData(data);else{map.addSource('soul-suggested-route',{type:'geojson',data});map.addLayer({id:'soul-suggested-route',type:'line',source:'soul-suggested-route',paint:{'line-color':'#7042a5','line-width':5,'line-dasharray':[2,1.2]}});}
  if(fit&&route){const xy=route.geometry.coordinates;map.fitBounds([[Math.min(...xy.map(p=>p[0])),Math.min(...xy.map(p=>p[1]))],[Math.max(...xy.map(p=>p[0])),Math.max(...xy.map(p=>p[1]))]],{padding:65,maxZoom:16,duration:500});}
 };if(map.isStyleLoaded?.())paint();else map.once('load',paint);
}
