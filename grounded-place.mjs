import {invitation,placeName,POPO_INVITATION_COUNT} from './public/nearby-core.mjs';
import {destinationIntent} from './public/destination-intent.mjs';

const placeSearch=[
 {
  near:/\b(?:near(?:by| (?:me|us|here))|nearest|closest|around (?:here|me|us)|in (?:the|this) area)\b/iu,
  place:/\b(?:places?|spots?|stops?|caf[eé]s?|coffee ?shops?|baker(?:y|ies)|restaurants?|ice cream|food courts?|parks?|gardens?|nature reserves?|viewpoints?|galler(?:y|ies)|museums?|sights?|attractions?|artworks?|landmarks?)\b/iu,
  request:/^(?:any|which|where(?:['’]s| is| are)|what(?:['’]s| is| are)|(?:please )?(?:recommend|suggest|find))\b|\b(?:is there|are there|can you (?:recommend|suggest|find)|looking for|do you know)\b/iu
 },
 {
  near:/附近|周[边围]|这一带|离(?:这里|我|我们)最近/u,
  place:/地方|景点|名胜|咖啡|餐[厅馆]|饭[店馆]|面包店|公园|花园|美术馆|博物馆|画廊|冰淇淋|小吃|美食|观景/u,
  request:/有(?:没有|什么|哪些|哪家|哪儿)|有.{1,25}(?:吗|么|嘛|[？?])|哪[儿里家个些]|推荐|找(?:找|个|一家)|想找/u
 },
 {
  near:/근처|주변|이\s*동네|가까운|제일\s*가까/u,
  place:/곳|장소|명소|카페|커피숍|식당|음식점|맛집|빵집|공원|정원|전망대|미술관|박물관|갤러리|아이스크림/u,
  request:/있(?:어(?:요)?|을까(?:요)?|나요|나|니)[.?!？！\s]*$|어디|추천(?:해|할)|찾아\s*줘|찾고\s*있/u
 }
];

export function asksForNearbyPlace(text=''){
 if(/\b(?:hours|open|opens|opened|opening|close|closes|closed|rating|rated|menu|prices?)\b|营业|几点|开门|关门|评分|菜单|价格|영업|몇\s*시|문\s*(?:연|열|닫)|평점|메뉴|가격/iu.test(text))return false;
 return placeSearch.some(({near,place,request})=>near.test(text)&&place.test(text)&&request.test(text));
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

export function groundedPlaceReply(reply,payload,places){
 const {language,soul,messages}=payload;
 if(!places?.length)return noVerifiedPlace[language];
 const input=normalize(reply);
 // A model may choose a map entry. Its other text supplies no facts about that entry.
 const mentioned=places.find(place=>[place.name,...Object.values(place.names||{})]
  .some(alias=>alias&&input.includes(normalize(alias))));
 const stop=mentioned||places[0];
 const name=placeName(stop,language);
 const hasDestination=Boolean(payload.riderDestination||destinationIntent(messages.at(-1).content)==='focus');
 const useShortOffer=hasDestination||!Number.isFinite(stop.distance);
 const count=soul==='bori'?POPO_INVITATION_COUNT:1;
 const offers=Array.from({length:count},(_,index)=>invitation(stop,soul,language,useShortOffer,index));
 const picks=simplePicks[language](name);
 const recent=recentReplies(messages);
 // Compare the whole utterance, never just the verified name or first sentence.
 const safeMatch=[...offers,...picks].find(line=>normalize(line)===input);
 if(safeMatch&&!recent.includes(input))return safeMatch;
 const variants=soul==='bori'?offers:[...offers,...picks];
 return leastRecentlySaid(variants,recent);
}
