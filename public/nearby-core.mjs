import {metersBetween} from './seoul-places.mjs';
export const INTERESTS={lumi:['museum','gallery','attraction','historic','artwork','viewpoint'],mori:['park','garden','nature_reserve','viewpoint'],bori:['cafe','bakery','restaurant','ice_cream','food_court']};
export const CATEGORY_NAMES={en:{museum:'museum',gallery:'gallery',attraction:'sight',historic:'historic place',artwork:'public art',viewpoint:'viewpoint',park:'park',garden:'garden',nature_reserve:'nature reserve',cafe:'café',bakery:'bakery',restaurant:'restaurant',ice_cream:'ice cream shop',food_court:'food court'},ko:{museum:'박물관',gallery:'갤러리',attraction:'명소',historic:'역사 장소',artwork:'공공 미술',viewpoint:'전망대',park:'공원',garden:'정원',nature_reserve:'자연 보호 구역',cafe:'카페',bakery:'빵집',restaurant:'음식점',ice_cream:'아이스크림 가게',food_court:'푸드 코트'},zh:{museum:'博物馆',gallery:'画廊',attraction:'景点',historic:'历史地点',artwork:'公共艺术',viewpoint:'观景点',park:'公园',garden:'花园',nature_reserve:'自然保护区',cafe:'咖啡馆',bakery:'面包店',restaurant:'餐厅',ice_cream:'冰淇淋店',food_court:'美食广场'}};
export function freshPoint(p,now=Date.now()){return !!p&&[p.lat,p.lon,p.accuracy,p.time].every(Number.isFinite)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&p.accuracy>=0&&p.accuracy<=60&&now-p.time<=30000&&p.time-now<=5000;}
export function placeName(p,language){return p.names?.[language]||p.name;}
export function samePlace(a,b){
 const names=p=>new Set([p.name,...Object.values(p.names||{})].filter(Boolean).map(n=>n.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')));
 const aNames=names(a);return [...names(b)].some(n=>aNames.has(n))&&metersBetween(a,b)<=75;
}
export function rankPlaces(places,point,soul,language='en'){
 const interests=INTERESTS[soul];if(!interests)return [];
 const ranked=places.map(p=>({...p,name:placeName(p,language),distance:Math.round(metersBetween(point,p))})).filter(p=>interests.includes(p.kind)&&p.distance<=2000)
 .sort((a,b)=>(interests.indexOf(a.kind)*100+a.distance)-(interests.indexOf(b.kind)*100+b.distance)||a.id.localeCompare(b.id));
 const unique=[];for(const p of ranked){if(!unique.some(q=>samePlace(p,q)))unique.push(p);if(unique.length===5)break;}return unique;
}
export function invitation(place,soul,language='en'){
 const n=placeName(place,language),d=place.distance<1000?`${place.distance} m`:`${(place.distance/1000).toFixed(1)} km`;
 const lines={en:{lumi:`${n} is about ${d} away in a straight line. I'm curious what we might discover there. Fancy a little detour?`,mori:`There's ${n}, about ${d} away in a straight line. We could take a gentle break there, if you feel like it.`,bori:`${n} is about ${d} away in a straight line. A little food stop sounds lovely! Shall we check it out? We'd need to check whether it's open.`},ko:{lumi:`직선거리로 약 ${d}에 ${n}이 있대. 어떤 작은 발견이 기다릴지 궁금해. 잠깐 들러볼까?`,mori:`직선거리로 약 ${d}에 ${n}이 있대. 쉬고 싶으면 천천히 들러도 좋겠어.`,bori:`직선거리로 약 ${d}에 ${n}이 있대! 맛있는 쉬는 시간을 가져볼까? 문을 열었는지는 확인해보자.`},zh:{lumi:`${n}离这里直线大约${d}。我有点好奇那里有什么新发现，想绕过去看看吗？`,mori:`${n}离这里直线大约${d}。如果你想歇一歇，我们可以慢慢过去。`,bori:`${n}离这里直线大约${d}。想不想顺路找点好吃的？我们还得确认一下有没有营业。`}};
 return (lines[language]||lines.en)[soul];
}
export function routeLink(from,to){const u=new URL('https://brouter.de/brouter-web/');u.hash='map=15/'+from.lat+'/'+from.lon+'&lonlats='+[from,to].map(p=>p.lon+','+p.lat).join(';')+'&profile=trekking';return u.href;}
