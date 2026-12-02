import {metersBetween} from './seoul-places.mjs';
export const INTERESTS={lumi:['museum','gallery','attraction','historic','artwork','viewpoint'],mori:['park','garden','nature_reserve','viewpoint','rest_area'],bori:['cafe','bakery','restaurant','ice_cream','food_court']};
export const CATEGORY_NAMES={en:{museum:'museum',gallery:'gallery',attraction:'sight',historic:'historic place',artwork:'public art',viewpoint:'viewpoint',park:'park',garden:'garden',nature_reserve:'nature reserve',rest_area:'rest area',cafe:'café',bakery:'bakery',restaurant:'restaurant',ice_cream:'ice cream shop',food_court:'food court'},ko:{museum:'박물관',gallery:'갤러리',attraction:'명소',historic:'역사 장소',artwork:'공공 미술',viewpoint:'전망대',park:'공원',garden:'정원',nature_reserve:'자연 보호 구역',rest_area:'쉼터',cafe:'카페',bakery:'빵집',restaurant:'음식점',ice_cream:'아이스크림 가게',food_court:'푸드 코트'},zh:{museum:'博物馆',gallery:'画廊',attraction:'景点',historic:'历史地点',artwork:'公共艺术',viewpoint:'观景点',park:'公园',garden:'花园',nature_reserve:'自然保护区',rest_area:'休息点',cafe:'咖啡馆',bakery:'面包店',restaurant:'餐厅',ice_cream:'冰淇淋店',food_court:'美食广场'}};
export function freshPoint(p,now=Date.now()){return !!p&&[p.lat,p.lon,p.accuracy,p.time].every(Number.isFinite)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&p.accuracy>=0&&p.accuracy<=60&&now-p.time<=30000&&p.time-now<=5000;}
export function placeName(p,language){return p.names?.[language]||p.name;}
export const SEOUL_FOREST_RESULT_LIMIT=12;
export function samePlace(a,b){
 if(a.id&&b.id&&(a.id===b.id||a.mapIds?.includes(b.id)||b.mapIds?.includes(a.id)))return true;
 if(!(metersBetween(a,b)<=75))return false;
 const names=p=>[p.name,...Object.values(p.names||{}),...(p.aliases||[])].filter(Boolean)
  .map(n=>n.normalize('NFKC').toLowerCase().replace(/\p{Script=Latin}+/gu,word=>word.normalize('NFD').replace(/\p{M}/gu,'')).replace(/[\s\p{P}]+/gu,'')).filter(Boolean);
 const aNames=new Set(names(a));return names(b).some(n=>aNames.has(n));
}
export function rankPlaces(places,point,soul,language='en',limit=5){
 const interests=INTERESTS[soul];if(!interests)return [];
 const compare=(a,b)=>(interests.indexOf(a.kind)*100+a.distance)-(interests.indexOf(b.kind)*100+b.distance)||a.id.localeCompare(b.id);
 const ranked=places.filter(p=>interests.includes(p.kind)).map(p=>({...p,name:placeName(p,language),distance:metersBetween(point,p)}))
  .filter(p=>p.distance<=2000).sort(compare);
 const selected=[];
 if(limit>5){
  // Reserve one slot per available interest before filling the rest by the usual score.
  const represented=new Set();
  for(const p of ranked)if(!represented.has(p.kind)&&!selected.some(q=>samePlace(p,q))){selected.push(p);represented.add(p.kind);}
 }
 for(const p of ranked){if(selected.length>=limit)break;if(!selected.some(q=>samePlace(p,q)))selected.push(p);}
 return selected.sort(compare).map(p=>({...p,distance:Math.round(p.distance)}));
}
const popoThoughts={
 en:{cafe:"I could make one cup last all afternoon.",bakery:"I'd get out of my basket for a bread break.",restaurant:"Lunch is the one thing I never like to rush.",ice_cream:"I could spend all day choosing a flavour.",food_court:"Deciding what to eat counts as exercise, right?"},
 ko:{cafe:'난 한 잔만 시켜도 오후 내내 앉아 있을 수 있어.',bakery:'빵 먹으러 가는 거라면 나도 바구니에서 나올 수 있어.',restaurant:'밥 먹을 때만큼은 서두르기 싫더라.',ice_cream:'난 무슨 맛 먹을지 고르다가 하루가 다 갈 것 같아.',food_court:'뭐 먹을지 고민하는 것도 운동으로 쳐 주려나?'},
 zh:{cafe:'给我一杯咖啡，我能慢慢喝一下午。',bakery:'平时懒得爬出车篮，为了面包我倒是愿意。',restaurant:'吃饭这件事，我向来不赶时间。',ice_cream:'光是挑冰淇淋口味，我就能挑上半天。',food_court:'认真考虑午饭吃什么，也算运动量吧？'}
};
const popoOffers={
 en:[
  (n,d,thought,detour)=>`${n} is ${d?`about ${d} away in a straight line`:'nearby'}. ${thought} Shall we check whether it's open${detour?' before we carry on':''}?`,
  n=>`My stomach perked up at the name ${n}. How's yours doing? We could stop if you're hungry.`,
  (n,d)=>`How about ${n} for a break? ${d?`It's about ${d} as the crow flies. `:''}I can wait till the ride back, too.`,
  n=>`I vote for a peek at ${n}. Just a peek. Well… that's what I always say. What do you think?`,
  n=>`I'm quite comfy back here. But say the word and I'll come snack-hunting with you at ${n}.`
 ],
 ko:[
  (n,d,thought,detour)=>`지도에 ‘${n}’ 보인다. ${d?`직선으로 ${d}쯤이야. `:''}${thought} ${detour?'계속 가기 전에 잠깐':'잠깐'} 들러 볼까?`,
  n=>`‘${n}’ 이름을 보니까 내 배가 먼저 대답하네. 넌 어때? 출출하면 들렀다 가자.`,
  (n,d)=>`잠깐 쉴 거면 ‘${n}’ 어때? ${d?`직선으로 ${d} 정도래. `:''}난 돌아오는 길까지 기다려도 돼.`,
  n=>`난 ‘${n}’에 한 표. 딱 구경만 하자고 해 놓고 매번 내가 제일 오래 고르긴 하지. 넌 어때?`,
  n=>`여기 바구니도 꽤 편하네. 그래도 ‘${n}’에 먹을 거 보러 갈 땐 나도 데려가 줘.`
 ],
 zh:[
  (n,d,thought,detour)=>`「${n}」${d?`离这里直线大约 ${d}`:'就在附近'}。${thought}要不要${detour?'先':''}去看看开门了没？`,
  n=>`一看到「${n}」这名字，我的肚子就醒了。你的呢？要是也饿了，咱们可以去看看。`,
  (n,d)=>`想歇脚的话，「${n}」怎么样？${d?`直线大约 ${d}。`:''}回程再去，我也等得起。`,
  n=>`我投「${n}」一票。就去瞄一眼……好吧，每回说这话的都是我。你想去吗？`,
  n=>`窝在车篮里还挺舒服的。不过，要是你想去「${n}」找点吃的，记得叫我。`
 ]
};
export const POPO_INVITATION_COUNT=popoOffers.en.length;
export function invitation(place,soul,language='en',withDestination=false,variation=0){
 const n=placeName(place,language),d=place.distance<1000?`${place.distance} m`:`${(place.distance/1000).toFixed(1)} km`;
 if(soul==='bori'){
  const offers=popoOffers[language]||popoOffers.en;
  const thoughts=popoThoughts[language]||popoThoughts.en;
  return offers[variation%offers.length](n,Number.isFinite(place.distance)?d:null,thoughts[place.kind]||thoughts.restaurant,withDestination);
 }
 if(withDestination){
  const offers={
   en:{lumi:`I’d love a closer look at ${n}. Feel like a little detour before we carry on?`,mori:`${n} is nearby. Fancy a quiet pause there first?`},
   ko:{lumi:`근처에 ${n}이래. 난 거기가 좀 궁금한데, 가던 길 계속 가기 전에 살짝 들러 볼까?`,mori:`${n} 근처야. 먼저 잠깐 느긋하게 쉬었다 갈래?`},
   zh:{lumi:`附近有个地方叫「${n}」，我有点好奇。要不要先绕过去瞧瞧？`,mori:`「${n}」就在附近。想先去那儿歇一会儿，再接着走吗？`}
  };
  return (offers[language]||offers.en)[soul];
 }
 const lines={en:{lumi:`${n} is about ${d} away in a straight line. I'm curious what we might discover there. Fancy a little detour?`,mori:`There's ${n}, about ${d} away in a straight line. We could take a gentle break there, if you feel like it.`},ko:{lumi:`직선거리로 약 ${d}에 ${n}이 있대. 어떤 작은 발견이 기다릴지 궁금해. 잠깐 들러볼까?`,mori:`직선거리로 약 ${d}에 ${n}이 있대. 쉬고 싶으면 천천히 들러도 좋겠어.`},zh:{lumi:`${n}离这里直线大约${d}。我有点好奇那里有什么新发现，想绕过去看看吗？`,mori:`${n}离这里直线大约${d}。如果你想歇一歇，我们可以慢慢过去。`}};
 return (lines[language]||lines.en)[soul];
}
export function routeLink(from,to){const u=new URL('https://brouter.de/brouter-web/');u.hash='map=15/'+from.lat+'/'+from.lon+'&lonlats='+[from,to].map(p=>p.lon+','+p.lat).join(';')+'&profile=trekking';return u.href;}
