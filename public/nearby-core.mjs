import {metersBetween} from './seoul-places.mjs';
export const INTERESTS={lumi:['museum','gallery','attraction','historic','artwork','viewpoint'],mori:['park','garden','nature_reserve','viewpoint','rest_area'],bori:['cafe','bakery','restaurant','ice_cream','food_court']};
export const CATEGORY_NAMES={en:{museum:'museum',gallery:'gallery',attraction:'sight',historic:'historic place',artwork:'public art',viewpoint:'viewpoint',park:'park',garden:'garden',nature_reserve:'nature reserve',rest_area:'rest area',cafe:'café',bakery:'bakery',restaurant:'restaurant',ice_cream:'ice cream shop',food_court:'food court'},ko:{museum:'박물관',gallery:'갤러리',attraction:'명소',historic:'역사 장소',artwork:'공공 미술',viewpoint:'전망대',park:'공원',garden:'정원',nature_reserve:'자연 보호 구역',rest_area:'쉼터',cafe:'카페',bakery:'빵집',restaurant:'음식점',ice_cream:'아이스크림 가게',food_court:'푸드 코트'},zh:{museum:'博物馆',gallery:'画廊',attraction:'景点',historic:'历史地点',artwork:'公共艺术',viewpoint:'观景点',park:'公园',garden:'花园',nature_reserve:'自然保护区',rest_area:'休息点',cafe:'咖啡馆',bakery:'面包店',restaurant:'餐厅',ice_cream:'冰淇淋店',food_court:'美食广场'}};
export function suggestionPoint(p,now=Date.now()){return !!p&&[p.lat,p.lon,p.accuracy,p.time].every(Number.isFinite)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&p.accuracy>=0&&p.accuracy<=250&&now-p.time<=30000&&p.time-now<=5000;}
export function freshPoint(p,now=Date.now()){return suggestionPoint(p,now)&&p.accuracy<=60;}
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
  .filter(p=>p.distance+(point.accuracy>60?point.accuracy:0)<=2000).sort(compare);
 const selected=[];
 if(limit>5){
  // Reserve one slot per available interest before filling the rest by the usual score.
  const represented=new Set();
  for(const p of ranked)if(!represented.has(p.kind)&&!selected.some(q=>samePlace(p,q))){selected.push(p);represented.add(p.kind);}
 }
 for(const p of ranked){if(selected.length>=limit)break;if(!selected.some(q=>samePlace(p,q)))selected.push(p);}
 return selected.sort(compare).map(p=>({...p,distance:point.accuracy>60?null:Math.round(p.distance)}));
}
const popoThoughts={
 en:{cafe:"I could make one cup last all afternoon.",bakery:"For a bread break, I’d put my nap on hold.",restaurant:"Lunch is the one thing I never like to rush.",ice_cream:"I could spend all day choosing a flavour.",food_court:"Deciding what to eat counts as exercise, right?"},
 ko:{cafe:'난 한 잔만 시켜도 오후 내내 앉아 있을 수 있어.',bakery:'빵 먹으러 가는 거라면 낮잠은 좀 미뤄도 좋아.',restaurant:'밥 먹을 때만큼은 서두르기 싫더라.',ice_cream:'난 무슨 맛 먹을지 고르다가 하루가 다 갈 것 같아.',food_court:'뭐 먹을지 고민하는 것도 운동으로 쳐 주려나?'},
 zh:{cafe:'给我一杯咖啡，我能慢慢喝一下午。',bakery:'要是去找面包，我的午觉可以往后挪挪。',restaurant:'吃饭这件事，我向来不赶时间。',ice_cream:'光是挑冰淇淋口味，我就能挑上半天。',food_court:'认真考虑午饭吃什么，也算运动量吧？'}
};
const popoOffers={
 en:[
  (n,d,thought,detour)=>`${n} is ${d?`about ${d} away in a straight line`:'nearby'}. ${thought} Shall we check whether it's open${detour?' before we carry on':''}?`,
  n=>`My stomach perked up at the name ${n}. How's yours doing? We could stop if you're hungry.`,
  (n,d)=>`How about ${n} for a break? ${d?`It's about ${d} as the crow flies. `:''}I can wait till the ride back, too.`,
  n=>`I vote for a peek at ${n}. Just a peek. Well… that's what I always say. What do you think?`,
  n=>`I could happily daydream a little longer. Unless you fancy a snack hunt at ${n}?`,
  n=>`Fancy a stop at ${n}? If we find a treat we both like, my vote’s to split it.`,
  n=>`We could stop at ${n} for a chat. You pick the topic. I’ll supply the completely biased opinion.`
 ],
 ko:[
  (n,d,thought,detour)=>`지도에 ‘${n}’ 보인다. ${d?`직선으로 ${d}쯤이야. `:''}${thought} ${detour?'계속 가기 전에 잠깐':'잠깐'} 들러 볼까?`,
  n=>`‘${n}’ 이름을 보니까 내 배가 먼저 대답하네. 넌 어때? 출출하면 들렀다 가자.`,
  (n,d)=>`잠깐 쉴 거면 ‘${n}’ 어때? ${d?`직선으로 ${d} 정도래. `:''}난 돌아오는 길까지 기다려도 돼.`,
  n=>`난 ‘${n}’에 한 표. 딱 구경만 하자고 해 놓고 매번 내가 제일 오래 고르긴 하지. 넌 어때?`,
  n=>`조금 더 멍하니 달리는 것도 좋지. 혹시 ‘${n}’에 간식 보러 갈 거면 나도 끼워 줘.`,
  n=>`‘${n}’에 잠깐 들를까? 둘 다 마음에 드는 걸 찾으면 반씩 나눠 먹고 싶어.`,
  n=>`‘${n}’에서 수다 좀 떨다 갈래? 주제는 네가 골라. 난 마음 가는 쪽 편들래.`
 ],
 zh:[
  (n,d,thought,detour)=>`「${n}」${d?`离这里直线大约 ${d}`:'就在附近'}。${thought}要不要${detour?'先':''}去看看开门了没？`,
  n=>`一看到「${n}」这名字，我的肚子就醒了。你的呢？要是也饿了，咱们可以去看看。`,
  (n,d)=>`想歇脚的话，「${n}」怎么样？${d?`直线大约 ${d}。`:''}回程再去，我也等得起。`,
  n=>`我投「${n}」一票。就去瞄一眼……好吧，每回说这话的都是我。你想去吗？`,
  n=>`我本来还想再发会儿呆。你要是想去「${n}」找点吃的，记得叫我。`,
  n=>`想去「${n}」看看吗？要是真有咱俩都馋的，我申请一人一半。`,
  n=>`要不去「${n}」歇会儿，聊个天？话题你挑，意见嘛，我可不保证公正。`
 ]
};
const moriOffers={
 en:[
  (n,d,_,detour)=>`I’d love a closer look at ${n}.${d&&!detour?` It’s about ${d} away in a straight line.`:''} Fancy a little detour${detour?' before we carry on':''}?`,
  n=>`${n} has me wondering. If we stop, shall we each pick one detail to show the other?`,
  n=>`What do you imagine when you hear “${n}”? I’m tempted to go and see if we guessed right.`,
  (n,d)=>`My vote goes to ${n}${d?`, about ${d} away in a straight line`:''}. Want to take a peek, or keep rolling?`,
  n=>`I wonder what I’d miss on a quick visit to ${n}. Fancy taking a proper look?`,
  n=>`${n} belongs on my “come back someday” list. Unless you’d like to explore it now?`,
  n=>`I wonder what you’d hear if we stopped at ${n} for a moment. Shall we try?`,
  n=>`Suppose you were showing me round ${n}. Where would you start? We could stop and let you play guide.`
 ],
 ko:[
  (n,d,_,detour)=>`‘${n}’에선 뭐가 제일 먼저 눈에 들어올까? ${d&&!detour?`직선으로 ${d}쯤이래. `:''}${detour?'가던 길 계속 가기 전에 잠깐':'우리 잠깐'} 들러 볼래?`,
  n=>`지도에서 ‘${n}’ 이름을 보니 궁금해졌어. 들르게 되면 각자 눈에 띈 걸 하나씩 골라서 보여 줄까?`,
  n=>`‘${n}’ 하면 뭐가 떠올라? 난 우리가 상상한 거랑 얼마나 비슷한지 보러 가고 싶어.`,
  (n,d)=>`나라면 ‘${n}’에 한 표야. ${d?`직선으로 ${d} 정도래. `:''}잠깐 구경할까, 좀 더 달릴까?`,
  n=>`‘${n}’에서 딱 한 가지만 자세히 볼 수 있다면 뭘 고르게 될까? 내키면 같이 찾아보자.`,
  n=>`‘${n}’은 다음에 궁금한 곳으로 남겨 둬도 좋겠다. 아니면 이번에 한번 볼래?`,
  n=>`‘${n}’에 잠깐 멈추면 어떤 소리가 들릴까? 내키면 귀 기울여 보자.`,
  n=>`네가 나한테 ‘${n}’을 소개한다면 어디부터 보여 주고 싶어? 잠깐 들러서 네가 안내해 줘도 좋겠다.`
 ],
 zh:[
  (n,d,_,detour)=>`我想凑近看看「${n}」。${d&&!detour?`直线大约 ${d}。`:''}要不要${detour?'先':''}绕过去瞧一眼？`,
  n=>`「${n}」勾起了我的好奇心。要是停一停，我们各挑一个小细节指给对方看，好吗？`,
  n=>`听见「${n}」这个名字，你会想到什么？我有点想去对对答案。`,
  (n,d)=>`我投「${n}」一票。${d?`直线大约 ${d}。`:''}你想去探个究竟，还是再骑一段？`,
  n=>`要是在「${n}」只能仔细看一样东西，我会挑什么呢？有兴趣的话一起去找找。`,
  n=>`我想把「${n}」记在下次探险的清单上。除非你现在就想去？`,
  n=>`我有点好奇「${n}」那边会有什么声音。想过去停一停，一起听听吗？`,
  n=>`想不想在「${n}」当一回我的向导？我好奇你会先带我看哪儿。`
 ]
};
const luluOffers={
 en:[
  (n,d,_,detour)=>`${n} is ${d&&!detour?`about ${d} away in a straight line`:'nearby'}. Fancy a quiet pause there${detour?' first':''}?`,
  n=>`I’m happy to keep you company a little longer. If your legs fancy a rest, my pick is ${n}.`,
  n=>`Could we have a minute at ${n}, just to ourselves? Another day would suit me too.`,
  (n,d)=>`How does a breather at ${n} sound?${d?` It’s about ${d} away as the crow flies.`:''} There’s no hurry.`,
  n=>`I like a ride with room to linger. If you feel that way too, we could stop at ${n}.`,
  n=>`Shall we save ${n} for the way back? I’m enjoying riding along with you just now.`,
  n=>`We could pause at ${n} and see how long we feel like staying. That’s all the planning I need.`,
  n=>`Fancy stopping at ${n} to trade one favourite bit of the ride? I’d like to hear yours.`,
  n=>`If we gave ourselves one little stop today, would you pick ${n}?`
 ],
 ko:[
  (n,d,_,detour)=>`‘${n}’이 근처에 있어. ${d&&!detour?`직선으로 ${d}쯤이야. `:''}${detour?'먼저 잠깐':'잠깐'} 쉬어 갈래?`,
  n=>`난 너랑 좀 더 달려도 좋아. 다리가 쉬고 싶다고 하면 ‘${n}’은 어때?`,
  n=>`‘${n}’에서 우리끼리 잠깐 조용히 있어 볼까? 오늘 그냥 지나가도 괜찮아.`,
  (n,d)=>`숨 한번 돌리고 싶으면 ‘${n}’에 들러도 좋겠다. ${d?`직선으로 ${d} 정도야. `:''}서두를 건 없어.`,
  n=>`난 한 곳에 조금 오래 머무는 쪽이 좋아. 너도 그런 기분이면 ‘${n}’에 잠깐 들를래?`,
  n=>`‘${n}’은 돌아오는 길로 남겨 둘까? 난 지금 이렇게 나란히 달리는 것도 좋아.`,
  n=>`‘${n}’에 잠깐 들를까? 얼마나 머물지는 그때 정해도 되잖아.`,
  n=>`‘${n}’에서 잠깐 쉬면서 오늘 좋았던 순간을 하나씩 얘기해 볼래? 네 얘기가 듣고 싶어.`,
  n=>`오늘 딱 한 군데만 쉬어 간다면 ‘${n}’은 어때?`
 ],
 zh:[
  (n,d,_,detour)=>`「${n}」${d&&!detour?`离这里直线大约 ${d}`:'就在附近'}。想${detour?'先':''}去那儿安静地歇一会儿吗？`,
  n=>`我还想陪你慢慢骑一段。要是腿想放个假，我会选「${n}」。`,
  n=>`想去「${n}」留一分钟给我们自己吗？今天先路过也好。`,
  (n,d)=>`要是想缓口气，「${n}」怎么样？${d?`直线大约 ${d}。`:''}咱们不赶时间。`,
  n=>`我喜欢在一个地方多待一会儿。你也有这个兴致的话，可以在「${n}」停一停。`,
  n=>`把「${n}」留到回程再去，好不好？我还挺喜欢现在这样陪着你骑。`,
  n=>`想去「${n}」停一停吗？待多久，到时候咱们再商量。`,
  n=>`要不要在「${n}」歇一会儿，各说一件这趟骑得开心的小事？我想听听你挑哪件。`,
  n=>`要是今天只给自己留一站，你愿意选「${n}」吗？`
 ]
};
const soulOffers={lumi:moriOffers,mori:luluOffers,bori:popoOffers};
export const invitationCount=soul=>soulOffers[soul]?.en.length||0;
export const POPO_INVITATION_COUNT=invitationCount('bori');
export function invitation(place,soul,language='en',withDestination=false,variation=0){
 const catalog=soulOffers[soul];
 if(!catalog)return;
 const name=placeName(place,language),offers=catalog[language]||catalog.en;
 let distance=null;
 if(Number.isFinite(place.distance)&&place.distance>=0)distance=place.distance<1000?`${place.distance} m`:`${(place.distance/1000).toFixed(1)} km`;
 const thoughts=popoThoughts[language]||popoThoughts.en;
 return offers[variation%offers.length](name,distance,thoughts[place.kind]||thoughts.restaurant,withDestination);
}
// For ongoing rides the relevant distance is the new fix, not the order of a previous search.
export function approachingStop(places,point,anchor,previous,excluded,recentFix){
 const progressNeeded=Math.max(24,point.accuracy+anchor.accuracy);
 const candidates=[];
 for(const place of places){
  if(excluded.some(other=>samePlace(place,other)))continue;
  const distance=metersBetween(point,place),gained=metersBetween(anchor,place)-distance;
  if(!Number.isFinite(distance)||!Number.isFinite(gained)||distance>500||gained<progressNeeded)continue;
  if(recentFix&&distance>metersBetween(recentFix,place)+Math.max(18,point.accuracy+recentFix.accuracy))continue;
  candidates.push({place,distance,score:distance+(place.kind===previous?.kind?55:0)});
 }
 candidates.sort((a,b)=>a.score-b.score||a.place.id.localeCompare(b.place.id));
 return candidates[0]?.place||null;
}

const rideRemarks={
 en:{
  lumi:{approach:(n,d)=>`The map puts ${n} about ${d} m away in a straight line now. Close enough to tempt my curiosity. Yours too?`,change:(n,k)=>`This time the map suggests ${k}. What drew my eye on the map was the name ${n}. Want to find out more?`,category:(n,k)=>`I've been wondering about ${n}. The map lists it as ${k}. What would you want to look for first?`},
  mori:{approach:(n,d)=>`We've drawn closer to ${n}, about ${d} m in a straight line. There's an option if you'd like a breather.`,change:(n,k)=>`How do you feel about ${k} instead? ${n} is my pick for a little time together.`,category:(n,k)=>`I’m in the mood for ${k} today. If ${n} appeals to you too, we could pause there.`},
  bori:{approach:(n,d)=>`My snack vote just got a little closer. ${n} is about ${d} m away in a straight line. Tempted?`,change:(n,k)=>`Ooh, ${k} this time. I'm putting in a vote for ${n}. What do you feel like?`,category:(n,k)=>`The map lists ${n} as ${k}. My appetite is interested, even if my legs aren't. Want to take a look?`}
 },
 ko:{
  lumi:{approach:(n,d)=>`‘${n}’까지 직선으로 이제 약 ${d}m야. 가까워지니까 더 궁금해지네. 같이 볼래?`,change:(n,k)=>`이번에 눈에 띈 건 ‘${n}’이야. 지도 분류는 ${k}. 어떤 곳인지 궁금하지 않아?`,category:(n,k)=>`지도에서 ‘${n}’은 ‘${k}’ 항목에 있어. 가게 되면 뭐부터 살펴보고 싶어?`},
  mori:{approach:(n,d)=>`‘${n}’까지 직선으로 약 ${d}m, 아까보다 가까워졌어. 잠깐 쉬고 싶으면 말해 줘.`,change:(n,k)=>`이번엔 ‘${n}’은 어때? 지도에서 ‘${k}’ 항목에 있어. 잠깐 같이 머물고 싶어.`,category:(n,k)=>`오늘은 ${k} 쪽으로 마음이 가네. ‘${n}’이 너도 좋으면 잠시 들를까?`},
  bori:{approach:(n,d)=>`‘${n}’까지 이제 직선으로 약 ${d}m야. 아까보다 가까워졌네. 슬슬 배가 고파지지 않아?`,change:(n,k)=>`이번 후보는 ${k}! 난 ‘${n}’에 한 표 줄래. 네 입맛은 어때?`,category:(n,k)=>`‘${n}’ 말이야, 지도 분류가 ${k}. 다리는 쉬고 싶대도 입은 궁금하대. 가 볼까?`}
 },
 zh:{
  lumi:{approach:(n,d)=>`我们离「${n}」比刚才近了，现在直线大约 ${d} 米。我更好奇了。你也想看看吗？`,change:(n,k)=>`这次是${k}。地图上「${n}」这个名字让我有点好奇，一起探个究竟？`,category:(n,k)=>`「${n}」在地图上标的是${k}。如果去看，你想先找什么？`},
  mori:{approach:(n,d)=>`「${n}」比刚才近了，直线大约 ${d} 米。想歇口气的话，咱们可以去那里。`,change:(n,k)=>`换成${k}，你觉得怎么样？我想在「${n}」和你慢慢待一会儿。`,category:(n,k)=>`今天我偏心${k}。要是「${n}」也合你的意，我们可以停一停。`},
  bori:{approach:(n,d)=>`我惦记的「${n}」比刚才近了，现在直线大约 ${d} 米。你有没有一点心动？`,change:(n,k)=>`这回是${k}！我给「${n}」投一票。你现在想吃点什么？`,category:(n,k)=>`地图上说「${n}」是${k}。我这双腿懒得动，胃倒是举手了。要不要看看？`}
 }
};

function contextualRemark(place,soul,language,form){
 const name=placeName(place,language),kind=CATEGORY_NAMES[language]?.[place.kind];
 const label=language==='en'&&kind?(place.kind==='artwork'?'a piece of public art':(/^[aeiou]/i.test(kind)?'an ':'a ')+kind):kind;
 const remarks=rideRemarks[language]?.[soul];
 if(!kind||!remarks)return null;
 if(form==='approach')return Number.isInteger(place.distance)&&place.distance>=0&&place.distance<=180?remarks.approach(name,place.distance):null;
 if(form==='change'||form==='category')return remarks[form](name,label);
 return null;
}
// Keep sentence signatures on the phone instead of saving a second location history.
export function invitationSentenceKeys(line){
 const words=line.normalize('NFKC').toLowerCase().replace(/\d+(?:[.,]\d+)?\s*(?:km\b|m\b|米|公里)/gu,' distance ');
 return words.split(/[.!?。！？]+/u).map(s=>s.replace(/[^\p{L}\p{N}]+/gu,'')).filter(Boolean).map(sentence=>{
  let hash=2166136261;
  for(const letter of sentence)hash=Math.imul(hash^letter.codePointAt(0),16777619);
  return (hash>>>0).toString(36);
 });
}
export function rideInvitation(place,soul,language,withDestination,sequence,{previous,approaching,recent,heard}){
 const options=[];
 if(previous){
  const forms=[];
  if(approaching)forms.push('approach');
  if(previous.kind!==place.kind)forms.push('change');
  forms.push('category');
  for(const key of forms){
   const line=contextualRemark(place,soul,language,key);
   if(line)options.push({key,line});
  }
 }
 const count=invitationCount(soul);
 for(let i=0;i<count;i++){
  const index=(sequence+i)%count;
  options.push({key:'base'+index,line:invitation(place,soul,language,withDestination,index)});
 }
 return options.sort((a,b)=>recent.lastIndexOf(a.key)-recent.lastIndexOf(b.key))
  .find(turn=>!heard||invitationSentenceKeys(turn.line).every(key=>!heard.has(key)));
}
export const MAX_INVITATION_QUOTE_LENGTH=480;
export function verifiedInvitationQuote(place,soul,played){
 if(!place||!played||!Object.hasOwn(soulOffers,soul))return null;
 const {language,form,line}=played;
 if(!['en','ko','zh'].includes(language)||typeof line!=='string'||!line.length||line.length>MAX_INVITATION_QUOTE_LENGTH||typeof form!=='string')return null;
 const base=/^base(\d)$/.exec(form),index=base?Number(base[1]):-1;
 if(base?index>=invitationCount(soul):!['approach','change','category'].includes(form))return null;
 // A replay may quote an older fix. Re-render that distance only for matching the
 // historical sentence; it is never returned as a new measurement.
 const distances=new Set([null]);
 for(const match of line.matchAll(/(\d{1,4}(?:\.\d)?)\s*(km|m|米)/gu)){
  const meters=Number(match[1])*(match[2]==='km'?1000:1);
  if(Number.isInteger(meters)&&meters<=2000)distances.add(meters);
 }
 for(const distance of distances){
  const historical={...place,distance};
  if(base){
   for(const detour of [false,true]){
    const rendered=invitation(historical,soul,language,detour,index);
    if(line===rendered)return rendered;
   }
  }else{
   const rendered=contextualRemark(historical,soul,language,form);
   if(line===rendered)return rendered;
  }
 }
 return null;
}
export function routeLink(from,to){const u=new URL('https://brouter.de/brouter-web/');u.hash='map=15/'+from.lat+'/'+from.lon+'&lonlats='+[from,to].map(p=>p.lon+','+p.lat).join(';')+'&profile=trekking';return u.href;}
