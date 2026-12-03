import {CATEGORY_NAMES,invitation,invitationCount,placeName} from './public/nearby-core.mjs';
import {destinationIntent} from './public/destination-intent.mjs';

const placeSearch=[
 {
  near:/\b(?:near(?:by| (?:me|us|here))|nearest|closest|around (?:here|me|us)|in (?:the|this) area)\b/iu,
  place:/\b(?:places?|spots?|stops?|caf[eé]s?|coffee ?shops?|baker(?:y|ies)|restaurants?|ice cream|food courts?|parks?|gardens?|nature reserves?|viewpoints?|galler(?:y|ies)|museums?|sights?|attractions?|artworks?|landmarks?)\b/iu,
  request:/^(?:any|which|where(?:['’]s| is| are| can| do| could)|what(?:['’]s| is| are)|(?:please )?(?:recommend|suggest|find))\b|\b(?:is there|are there|can you (?:recommend|suggest|find)|looking for|do you know)\b/iu
 },
 {
  near:/附近|周[边围]|这一带|最近/u,
  place:/地方|景点|名胜|咖啡|餐[厅馆]|饭[店馆]|面包店|公园|花园|美术馆|博物馆|画廊|冰淇淋|小吃|美食|观景/u,
  request:/有(?:没有|什么|哪些|哪家|哪儿)|有.{1,25}(?:吗|么|嘛|[？?])|哪[儿里家个些]|推荐|找(?:找|个|一家)|想找/u
 },
 {
  near:/근처|주변|이\s*동네|가까운|(?:제일|가장)\s*가까/u,
  place:/곳|장소|명소|카페|커피숍|식당|음식점|맛집|빵집|공원|정원|전망대|미술관|박물관|갤러리|아이스크림/u,
  request:/있(?:어(?:요)?|을까(?:요)?|나요|나|니)[.?!？！\s]*$|어디|추천(?:해|할)|찾아\s*줘|찾고\s*있/u
 }
];
const soughtCategories={
 artMuseum:/\bart museums?\b|美术馆|美術館|미술관/iu,
 cafe:/\bcaf[eé]s?(?![\p{L}\p{N}])|\bcoffee\s?shops?\b|咖啡(?:馆|店|厅)?|카페|커피숍/iu,
 bakery:/\bbaker(?:y|ies)\b|面包店|빵집|베이커리/iu,
 restaurant:/\brestaurants?\b|餐[厅馆]|饭[店馆]|식당|음식점|맛집/iu,
 ice_cream:/\bice[ -]cream(?: shops?)?\b|冰淇淋(?:店)?|아이스크림(?:\s*가게)?/iu,
 food_court:/\bfood courts?\b|美食广场|푸드\s*코트/iu,
 museum:/\bmuseums?\b|博物馆|박물관/iu,
 gallery:/\bgaller(?:y|ies)\b|画廊|갤러리|화랑/iu,
 park:/\bparks?\b|公园|공원/iu,
 garden:/\bgardens?\b|花园|庭园|정원/iu,
 nature_reserve:/\bnature reserves?\b|自然保护区|자연\s*보호\s*구역/iu,
 rest_area:/\brest (?:areas?|stops?)\b|休息[点区站]|쉼터|휴게소/iu,
 viewpoint:/\b(?:viewpoints?|lookouts?)\b|观景[点台]|전망대/iu,
 historic:/\b(?:historic sites?|monuments?|memorials?)\b|古迹|历史遗迹|유적지|기념물/iu,
 artwork:/\b(?:public art|artworks?|sculptures?)\b|公共艺术|雕塑|공공\s*미술|조각상/iu,
 attraction:/\b(?:sights?|attractions?|landmarks?)\b|景点|名胜|명소/iu
};
const nearestWord=/\b(?:nearest|closest)\b|最近|(?:제일|가장)\s*가까(?:운|이)/iu;
function categoriesIn(text){
 // An art museum is more specific than the map's generic museum classification.
 const rest=text.replace(soughtCategories.artMuseum,'');
 return Object.entries(soughtCategories).filter(([kind,pattern])=>pattern.test(kind==='museum'?rest:text)).map(([kind])=>kind);
}
function categoryMatches(place,kind){
 if(kind!=='artMuseum')return place.kind===kind;
 return ['museum','gallery'].includes(place.kind)&&[place.name,...Object.values(place.names||{})].some(name=>soughtCategories.artMuseum.test(name));
}
function shortNearest(text,kinds){
 if(!kinds.length||!nearestWord.test(text))return false;
 let rest=text.replace(nearestWord,'');
 for(const kind of kinds)rest=rest.replace(soughtCategories[kind],'');
 return /^(?:the|的|离我|离我们|哪里|在哪[里儿]?|은|는|가|이|어디|[?？.!\s])*$/iu.test(rest);
}
function otherDistanceOrigin(text){
 if(/\b(?:closest|nearest)\b[^.?!]{0,60}\b(?:to|near|around)\s+(?!(?:me|us|here|(?:my|our) (?:current )?(?:location|position))\b)[\p{L}\p{N}]/iu.test(text))return true;
 if(/(?:距离?|离)(?!(?:我(?:们)?(?:现在的位置)?|这(?:里|儿)|当前位置|我所在的位置)\s*最近)[^，。！？\s]{1,32}最近/u.test(text))return true;
 const origin=text.match(/([\p{L}\d]+?)(?:에서|에)\s*(?:제일|가장)\s*가까/u)?.[1];
 return Boolean(origin&&!['여기','이곳','현위치','현재위치'].includes(origin));
}

export function asksForNearbyPlace(text=''){
 if(/\b(?:hours|open|opens|opened|opening|close|closes|closed|rating|rated|menu|prices?)\b|营业|几点|开门|关门|评分|菜单|价格|영업|몇\s*시|문\s*(?:연|열|닫)|평점|메뉴|가격/iu.test(text))return false;
 const kinds=categoriesIn(text);
 return shortNearest(text,kinds)||(kinds.length>0&&nearestWord.test(text)&&otherDistanceOrigin(text)&&/[?？]\s*$/u.test(text))||
  placeSearch.some(({near,place,request})=>near.test(text)&&(kinds.length||place.test(text))&&request.test(text));
}

const simplePicks={
 en:n=>[n+' would be my pick.',"I'd pick "+n+'.','We could try '+n+'.','How about '+n+'?','Shall we try '+n+'?'],
 ko:n=>[n+' 어때?',n+'에 들러 볼까?',n+'에 가 볼래?',n+' 쪽으로 잠깐 가 볼까?'],
 zh:n=>['要不要去「'+n+'」看看？','我们去「'+n+'」怎么样？','我想去「'+n+'」看看。',n+'怎么样？']
};
const noVerifiedPlace={
 en:"I don't have a verified place to suggest here yet.",
 ko:'아직 이 근처에서 확인된 장소가 없어.',
 zh:'我这边还没查到可以推荐的附近地点。'
};
const categoryCopy={
 en:{artMuseum:'art museum',join:' or ',missing:label=>"I don't have a verified match for “"+label+"” in the places checked here.",nearest:(name,d)=>'Of the matching map entries with a distance, '+name+' is closest in a straight line, about '+d+' m. I haven’t compared cycling routes.',unknown:name=>'The map lists '+name+', but the matching entries have no verified distances. I can’t tell which is closest.'},
 ko:{artMuseum:'미술관',join:' 또는 ',missing:label=>'지금 확인한 장소 중에는 ‘'+label+'’에 맞는 곳이 없어.',nearest:(name,d)=>'거리 정보가 있는 후보 중에서는 ‘'+name+'’까지 직선으로 약 '+d+'m라서 가장 가까워. 자전거 경로는 비교하지 않았어.',unknown:name=>'지도에 ‘'+name+'’이 있어. 그런데 조건에 맞는 장소들의 거리 정보가 없어서 어디가 제일 가까운지는 몰라.'},
 zh:{artMuseum:'美术馆',join:'或',missing:label=>'这次查到的地点里，没有能确认是「'+label+'」的。',nearest:(name,d)=>'这次查到且有距离的匹配地点里，「'+name+'」的直线距离最近，约 '+d+' 米。实际骑行路线还没比较过。',unknown:name=>'地图上查到「'+name+'」，但匹配地点都没有可核实的距离，我没法判断哪一个最近。'}
};
const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").trim();
const unmappedIdeas={
 en:{
  lumi:["I'd look for some public art. I don't have a piece pinned on the map yet. Shall we keep an eye out together?","A little gallery would get my vote. I haven't found a specific one nearby to point you to.","I'd be curious to see a local museum. I can't name one from the map yet, though."],
  mori:["I'd choose a garden for a quiet pause. I don't have a particular one on the map yet.","A park bench sounds lovely. I haven't found a specific park nearby to suggest.","Somewhere to sit and watch the water would suit me. I don't have a spot pinned down yet."],
  bori:["I'd get out of my basket for a bakery. I don't have a particular one on the map yet.","A café would be my pick. One cup, no hurry. I haven't found a specific place nearby to suggest.","Ice cream might just wake me up. I don't have a shop pinned down yet, but that's my vote."]
 },
 ko:{
  lumi:['나라면 길에서 만날 수 있는 작품을 찾아볼래. 아직 지도에서 확인한 작품은 없어. 우리 같이 찾아볼까?','작은 갤러리가 궁금해. 이 근처에서 콕 집어 말할 만한 곳은 아직 못 찾았어.','동네 박물관을 구경하고 싶어. 아직 지도에서 확인한 곳은 없지만, 내 취향은 그쪽이야.'],
  mori:['나라면 조용한 정원에서 좀 쉬고 싶어. 아직 지도에서 확인한 정원은 없어.','공원 벤치에 잠깐 앉으면 좋겠다. 근처에 추천할 만한 공원은 아직 못 찾았어.','물 보면서 쉴 만한 곳이면 좋겠어. 아직 어디라고 콕 집을 만한 곳은 없어.'],
  bori:['빵집이라면 나도 바구니에서 나올 마음이 있어. 아직 지도에서 확인한 빵집은 없어.','난 카페에 한 표. 한 잔 시켜 놓고 느긋하게 있고 싶거든. 이 근처에서 콕 집을 곳은 아직 못 찾았어.','아이스크림 생각하니까 잠이 좀 깨네. 아직 지도에서 가게를 찾진 못했지만, 난 그쪽이 좋아.']
 },
 zh:{
  lumi:['我想找件街头雕塑看看。地图上还没查到具体哪一件，我们一起留意？','我会选小画廊。附近还没查到具体哪一家，我倒是很想逛逛。','我对本地博物馆有点好奇。不过地图上还没找到合适的那一家。'],
  mori:['我想挑个安静的花园，坐一小会儿。地图上还没查到具体哪一个。','要是能去公园长椅上坐坐，我会很开心。附近还没查到具体能推荐的公园。','我偏心能坐着看水的地方。只是眼下还说不出一个查实的地点。'],
  bori:['要是去面包店，我倒愿意爬出车篮。地图上还没查到具体哪一家。','我投咖啡馆一票。一杯慢慢喝多好。附近还没查到可以推荐的那家店。','想到冰淇淋，我好像醒了点。还没查到具体的店，不过这是我的私心。']
 }
};

function recentReplies(messages){
 return messages.filter(message=>message.role==='assistant').map(message=>normalize(message.content));
}

function leastRecentlySaid(variants,recent){
 const rotation=variants.map((_,i)=>variants[(i+recent.length)%variants.length]);
 return rotation.sort((a,b)=>recent.lastIndexOf(normalize(a))-recent.lastIndexOf(normalize(b)))[0];
}

export function unmappedRideIdea({language,soul,messages}){
 return leastRecentlySaid(unmappedIdeas[language][soul],recentReplies(messages));
}

const anotherIdea=/^(?:(?:and |okay[, ]+)?(?:what else|any(?:thing|where) else|another (?:one|place|spot|stop)|(?:do you have )?any other (?:ideas?|options?|places?|spots?))|(?:那|嗯[，,]?)?(?:还有呢|还有吗|还有别的(?:吗|地方吗|选择吗)?|换一个(?:地方)?|换一家(?:呢|吧)?)|(?:그럼\s*)?(?:또\s*어디|또\s*있어|다른\s*(?:곳|데|장소|건|건\s*없어)(?:은|는|도|이)?(?:\s*(?:있어|없어|어때|추천해\s*줘))?))[?？.!。！\s]*$/iu;

function namedPlaces(line,places){
 const text=normalize(line);
 return places.filter(p=>[p.name,...Object.values(p.names||{})].some(name=>name&&text.includes(normalize(name))));
}

export function anotherVerifiedStop(payload,places,question,available=places){
 const kinds=categoriesIn(question);
 const asking=/[?？]\s*$/u.test(payload.messages.at(-1)?.content||'')||/^(?:another |any other |a different |(?:please )?(?:suggest|recommend|try) |(?:换|推荐|找)|다른\s)/iu.test(question);
 const asksDifferentKind=asking&&kinds.length&&/\b(?:other|another|different)\b|另(?:一|外)|别的|其他|다른/iu.test(question)&&!/[;；]|\b(?:because|but)\b|因为|但是|하지만/iu.test(question);
 if(!places?.length||(!anotherIdea.test(question)&&!asksDifferentKind))return null;
 const {messages,language}=payload;
 const recent=messages.at(-2)?.content;
 const latest=recent?namedPlaces(recent,places):places.filter(p=>p.id===payload.invitedPlaceId);
 if(!latest.length)return null;
 const previousQuestion=messages.at(-3)?.content||'';
 const previousWasStop=latest.some(p=>p.id===payload.invitedPlaceId)||destinationIntent(previousQuestion)||
   asksForNearbyPlace(previousQuestion)||anotherIdea.test(previousQuestion);
 if(!previousWasStop)return null;
 const offered=new Set(latest.map(p=>p.id));
 // Carry an explicit request for cafés, museums, etc. across consecutive
 // “another one?” turns. A topic change ends that sequence.
 if(!recent&&!kinds.length)kinds.push(...latest.map(p=>p.kind));
 for(let i=messages.length-3;i>=0;i-=2){
  const asked=messages[i].content;
  for(const p of namedPlaces(messages[i+1].content,places))offered.add(p.id);
  if(!anotherIdea.test(asked)){
   if(!kinds.length&&asksForNearbyPlace(asked))kinds.push(...categoriesIn(asked));
   break;
  }
 }
 const alternatives=available.filter(p=>!offered.has(p.id)&&!payload.declinedPlaceIds?.includes(p.id)&&(!kinds.length||kinds.some(kind=>categoryMatches(p,kind))));
 if(alternatives.length)return groundedPlaceReply('',payload,alternatives,question);
 return {en:'That’s all the matching places I can verify nearby right now.',ko:'지금 근처에서 확인한 곳 중 그 조건에 맞는 다른 곳은 없어.',zh:'目前查到的附近地点里，没有别的符合这个条件的了。'}[language];
}

export function groundedPlaceReply(reply,payload,places,question=payload.messages.at(-1).content){
 const {language,soul,messages}=payload;
 const nearbyRequest=asksForNearbyPlace(question);
 const kinds=nearbyRequest?categoriesIn(question):[];
 const candidates=(places||[]).filter(place=>!kinds.length||kinds.some(kind=>categoryMatches(place,kind)));
 const copy=categoryCopy[language];
 if(!candidates.length){
  const label=kinds.map(kind=>CATEGORY_NAMES[language][kind]||copy[kind]).join(copy.join);
  return label?copy.missing(label):noVerifiedPlace[language];
 }
 if(nearbyRequest&&nearestWord.test(question)){
  if(otherDistanceOrigin(question))return {
   en:'These distances are measured from your last location. I can’t tell which place is closest to that other starting point.',
   ko:'지금 있는 거리는 마지막으로 확인한 네 위치를 기준으로 한 거야. 다른 지점에서 어느 곳이 제일 가까운지는 알 수 없어.',
   zh:'这些直线距离是从你上次定位的位置算的。我没法据此判断哪一家离你说的另一个地点最近。'
  }[language];
  const measured=candidates.filter(place=>Number.isFinite(place.distance)&&place.distance>=0);
  if(!measured.length)return copy.unknown(placeName(candidates[0],language));
  const closest=measured.reduce((best,place)=>place.distance<best.distance?place:best);
  return copy.nearest(placeName(closest,language),Math.round(closest.distance));
 }
 const input=normalize(reply);
 // A model may choose a map entry. Its other text supplies no facts about that entry.
 // Match the most specific alias so "Aster" cannot swallow "Aster Garden".
 const matches=candidates.flatMap(place=>[place.name,...Object.values(place.names||{})]
  .filter(alias=>alias&&input.includes(normalize(alias))).map(alias=>({place,length:normalize(alias).length})));
 matches.sort((a,b)=>b.length-a.length);
 const stop=matches[0]?.place||candidates[0];
 const name=placeName(stop,language);
 const hasDestination=Boolean(payload.riderDestination||destinationIntent(messages.at(-1).content)==='focus');
 const useShortOffer=hasDestination||!Number.isFinite(stop.distance);
 const count=invitationCount(soul);
 const offers=Array.from({length:count},(_,index)=>invitation(stop,soul,language,useShortOffer,index));
 const picks=simplePicks[language](name);
 const recent=recentReplies(messages);
 // Compare the whole utterance, never just the verified name or first sentence.
 const safeMatch=[...offers,...picks].find(line=>normalize(line)===input);
 if(safeMatch&&!recent.includes(input))return safeMatch;
 const variants=soul==='bori'?offers:[...offers,...picks];
 return leastRecentlySaid(variants,recent);
}
