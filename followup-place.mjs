import {CATEGORY_NAMES,INTERESTS,verifiedInvitationQuote} from './public/nearby-core.mjs';
import {luluLines} from './lulu-lines.mjs';

// Each sequence starts with the companion's motive and then explains why that
// motive matters. None of the explanations depend on conditions at the venue.
const motives={
 notice:{
  cue:/notice|look first|different eyes|细节|先看|留意|먼저 보|먼저 보이는|눈에 들어|눈길/iu,
  en:["At @ I’d like us each to pick one thing to look at first. I’m curious whether we’d pick the same thing.","Your first choice might be the very thing I’d have overlooked. I like getting a second pair of eyes that way.","Otherwise I only find out what catches my own eye. I’d miss the surprise of hearing you say, ‘That bit?’"],
  ko:['@, 거기서 우리 눈에 뭐가 먼저 들어올지 궁금했어. 같은 걸 고를까?','네 눈길을 따라가 보면 내가 그냥 넘겼을 것도 한 번 더 보게 되잖아.','나 혼자 고르면 내 취향만 확인하게 되니까. 네가 왜 하필 그걸 골랐는지 듣는 게 재밌어.'],
  zh:['我想在「@」跟你各挑一个最先留意到的细节，看看咱俩会不会挑中同一个。','你先看到的，可能正是我会漏掉的。要是各自先挑，我就能借你的眼睛再看一遍。','只听自己的，我每次都能猜到自己会看哪儿。听你指给我看，才有让我意外的机会。']
 },
 guess:{
  cue:/guess|question|picture it|猜|猜想|想象|问题|상상|짐작|궁금한 점/iu,
  en:["The name @ made me want to make a guess about the place before looking. I’d like to see where my guess goes wrong.","Finding out my guess was wrong would give me a much better question to ask.","A good question gives me something specific to pay attention to. Otherwise I just glance around and call it exploring."],
  ko:['@, 이름만 듣고 어떤 곳일지 먼저 짐작해 보고 싶었어. 내 짐작이 어디서 빗나갈까 싶어서.','내 짐작이 빗나간 대목을 알면 거기서 새로 궁금한 점이 생기거든.','궁금한 점이 하나 있으면 뭘 더 살펴볼지 보이잖아. 그냥 둘러보고 지나가는 것보다 난 그게 재밌어.'],
  zh:['「@」这个名字让我想先猜猜它是什么样，再看看自己猜错了哪一点。','要是猜错了，我就知道该从哪儿问起。猜对反倒没那么有意思。','心里有个具体的问题，下回我才知道该留意什么。光说“去逛逛”，我自己也容易一眼带过。']
 },
 pace:{
  cue:/pace|speed|hurry|keeping up|not in a rush|taking my time|节奏|赶路|赶时间|速度|步调|慢慢|속도|서두|페이스|천천히/iu,
  en:["I picked @ because I’d like a pause we choose for ourselves, before either of us feels the need to keep up.","When I stop measuring the ride by how fast we’re going, I can pay more attention to how it feels to be alongside you.","That matters to me because I want to know whether this pace suits us both. I can’t tell that just by counting how far we’ve gone."],
  ko:['@, 누군가 속도를 맞추느라 애쓰기 전에 우리 마음으로 잠깐 멈추고 싶어서 골랐어.','속도에 마음을 덜 쓰면 지금 너랑 나란히 가는 느낌이 어떤지 살필 여유가 생겨.','얼마나 왔는지만 세서는 이 속도가 우리 둘한테 맞는지 모르잖아. 난 그게 더 궁금해.'],
  zh:['我选「@」，是想让我们自己挑个停顿，不必等到谁觉得跟不上了才歇。','不再琢磨该骑多快，我才有心思留意，跟你并排走是种什么感觉。','我想知道眼下的步调合不合咱俩的心意。只顾着数走了多远，可听不出这个。']
 },
 silence:{
  cue:/company|silence|quiet|talk|sharing a pause|安静|沉默|不说话|陪伴|聊天|一起歇|조용|말없이|말이 없|얘기|같이 쉬/iu,
  en:["@ came to mind because I’d like to share a pause without having to think of something to say.","If neither of us has to fill the silence, I can just enjoy your company without wondering what to say next.","I like being able to speak when I have a thought, and still feel just as welcome when I don’t."],
  ko:['@, 잠깐 멈춰서 무슨 말을 해야 하나 고민하지 않고 같이 있고 싶었어.','말없이 있어도 괜찮으면 다음에 할 말을 찾느라 애쓰지 않고 네 곁에 있을 수 있잖아.','하고 싶은 말이 있을 때만 해도 된다는 건 내가 조용해도 여기 있어도 좋다는 뜻 같거든.'],
  zh:['想到「@」，是因为我想跟你一起歇一会儿，连找话聊的功夫都省下来。','要是沉默也自在，我就不用惦记下一句该说什么，安心陪你就好。','我喜欢有话时再开口，没话时也觉得自己在你身边挺合适。']
 },
 craving:{
  cue:/craving|fancy|anticipat|daydream|taking my time|慢慢[想挑选]|期待|馋|想吃|입맛|고민|기대|천천히 고/iu,
  en:["@ got me thinking about what I’d actually fancy. Taking my time over that is half the treat for me.","While I’m still choosing, I get to imagine more than one possibility. I’d miss that part if I made up my mind straight away.","Sometimes what I thought I wanted changes while I’m daydreaming. I like leaving enough room for that little surprise."],
  ko:['@, 내가 지금 뭘 먹고 싶은지 느긋하게 생각해 보고 싶어서 골랐어. 난 그 고민부터가 간식이거든.','아직 고르는 중이면 이 맛도 저 맛도 상상해 볼 수 있잖아. 바로 정하면 그 재미는 끝이야.','상상하다 보면 처음 생각한 것과 다른 게 당길 때도 있거든. 그 작은 반전이 좋더라.'],
  zh:['「@」让我想到一个好问题：我这会儿究竟馋什么？对我来说，慢慢想也是解馋的一半。','还没选的时候，可以在心里多尝几种可能。一上来就决定，我可舍不得那点乐趣。','有时候想来想去，我会发现自己馋的跟起初猜的不同。我想给这个小意外留点余地。']
 },
 share:{
  cue:/sharing|your pick|your choice|you would pick|you’d pick|hearing what you think|口味|你会选|一起挑|先选|네 취향|네가 (?:먼저 )?고|나눠/iu,
  en:["I thought of @ because I’d love to hear what you’d pick for a snack before I give away my own choice.","If I say mine first, you’ll know what I’m hoping for. I’d rather hear the choice you’d make all on your own.","That tells me a little about your taste. Otherwise I’d just keep bringing up the things I like."],
  ko:['@, 간식 얘기라면 내 취향부터 말하기보다 네가 고를 걸 먼저 듣고 싶었어.','내가 먼저 고르면 내가 뭘 원하는지 다 티 나잖아. 그걸 모를 때 네가 고르는 게 궁금해.','그래야 네 취향도 조금 알게 되니까. 안 그러면 맨날 내가 좋아하는 것만 떠들 것 같아.'],
  zh:['我挑「@」，是想听听你会选什么当点心。这次我想忍住，先不报自己的答案。','我要是先开口，你就知道我在惦记哪一口了。我想听的是你自己原本会挑的。','那样我才会慢慢知道你的口味。要不然呀，聊来聊去全是我爱吃的。']
 },
 choice:{
  cue:/option|choice|decide|destination|keep riding|whether to|选项|选择权|目的地|决定|绕不绕|후보|목적지|선택권|네가 정/iu,
  en:["I mentioned @ to give you a specific choice while keeping your destination in mind.","I’d like you to be able to turn down the idea as easily as you can take it. Then it really is your choice.","If every suggestion sounded like a new plan, it would be harder to say what you actually want. I want to leave that room for you."],
  ko:['@, 목적지를 정해 둔 채로 들를지 말지 고를 수 있는 후보 하나는 있으면 해서 말했어.','들러도 되고 지나쳐도 된다고 느껴야 진짜 네 선택이잖아.','제안할 때마다 정해진 일정처럼 들리면 네 마음을 말하기 어렵잖아. 그럴 여지는 남겨 두고 싶어.'],
  zh:['我提「@」，是想让你知道还有个具体的选择，原来的目的地照样算数。','我希望你拒绝这个提议跟接受它一样容易。这么一来，才真的是由你决定。','要是我一提议就像已经拿定主意，你反而不好说自己想怎么走了。我想把这份自在留给你。']
 }
};
const paths={lumi:['notice','guess'],mori:['pace','silence'],bori:['craving','share']};
const compact=text=>text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
const rendered=(line,name)=>line.replaceAll('@',()=>name);
const spokenDistance=/\d+(?:\.\d+)?\s*(?:km|met(?:er|re)s?|m\b|公[里尺]|千?米|미터|킬로)/iu;

// Free-form assertions about a venue cannot be verified from its name,
// category and GPS distance. Permit whole authored sentences and a small
// grammar of personal reasons; appending a new factual clause invalidates it.
const personalReason={
 en:/^(?:@ gives (?:me|you|us) (?:a stop|an option) to consider (?:while keeping (?:your|our) destination in mind|before (?:you|we) decide)|i (?:picked|chose|suggested|mentioned) @ because (?:i(?:’d| would) (?:love|like) to hear what you(?:’d| would) (?:pick|choose|notice) first|i like (?:taking my time|having a choice|sharing a pause|trying to guess what i might notice))|i like (?:taking my time|having a choice|sharing a pause|hearing what you think first))$/iu,
 ko:/^(?:(?:@(?:을|를)?\s*)?(?:네가 뭘 먼저 (?:고를지|볼지|알아챌지) 궁금해서(?:\s*골랐어)?|같이 (?:고르는|쉬는) 시간이 좋아서(?:\s*골랐어)?|난 천천히 고르는 게 좋아)|@(?:은|는)?\s*목적지를 바꾸지 않고 생각해 볼 수 있는 후보야)$/u,
 zh:/^(?:我(?:选|提|推荐)(?:了)?@(?:[，,]?是)?因为我(?:想听听你会先(?:选什么|注意到什么)|喜欢(?:慢慢挑|跟你一起慢慢选|把选择留给你))|我喜欢(?:慢慢挑|跟你一起慢慢选|把选择留给你)|@让我想先听听你的选择)$/u
};
const metreFact={
 en:/^(?:(?:according to the map,? )?(?:@|it) (?:is|sits|lies)|the map puts @) (?:about |roughly |approximately )?(\d+)\s*(?:m|metres?|meters?)(?: away)? (?:in a straight line|as the crow flies)$/iu,
 ko:/^(?:지도(?:상|에서)\s*)?(?:@(?:까진|까지는|까지)?\s*)?(?:지도상\s*)?직선(?:거리(?:로|는)?|으로)?\s*(?:약\s*)?(\d+)\s*(?:m|미터)(?:쯤|\s*정도)?(?:야|이야|예요|이에요)?$/iu,
 zh:/^(?:地图上)?(?:到)?@(?:离这里|距这里)?(?:的)?(?:地图上)?直线(?:距离)?(?:是)?(?:约|大约|大概)?\s*(\d+)\s*(?:米|公尺)$/u
};
function verifiedOriginal(plan,line,used){
 const {name,distance}=plan.place,lang=plan.language;
 if(typeof line!=='string'||line.length>550||!line.trim()||(!plan.followupOfReason&&!line.includes(name))||used.includes(compact(line)))return false;
 const authored=[...paths[plan.soul],'choice'].flatMap(key=>motives[key][lang]);
 if(authored.some(template=>rendered(template,name)===line))return true;
 const normalized=line.replaceAll(name,'@').normalize('NFKC').replaceAll("'","’").replace(/(?<=\p{Letter})’s\b/giu,' is').replace(/[“”「」‘’](?=@)|(?<=@)[“”「」‘’]/gu,'');
 const sentences=normalized.trim().split(/(?<=[.!?。！？])\s*/u).filter(Boolean);
 const approved=authored.map(compact);
 let motive=false,measurement=false;
 for(const sentence of sentences){
  const clean=sentence.replace(/[.!?。！？]+$/u,'').trim();
  if(approved.includes(compact(clean))||personalReason[lang].test(clean)){motive=true;continue;}
  const match=clean.match(metreFact[lang]);
  if(!match||measurement||!Number.isFinite(distance)||Math.round(distance)!==Number(match[1])||
   spokenDistance.test(plan.precedingAnswer||'')||plan.history?.some(turn=>turn.role==='assistant'&&spokenDistance.test(turn.content)))return false;
  measurement=true;
 }
 return motive;
}
function fallback(plan,used){
 const {soul,language,place}=plan,previous=plan.precedingAnswer||'',name=place.name;
 const base=paths[soul];
 // A later question refers to the latest motive, not a new independent
 // justification for the place. Match our own exact lines before broad cues.
 const related=plan.followupOfReason?[...base,'choice']:base;
 const path=related.find(key=>motives[key][language].some(item=>compact(previous).endsWith(compact(rendered(item,name)))))||
  related.find(key=>motives[key].cue.test(previous));
 const preferred=base[Number([...name].reduce((sum,c)=>sum+c.codePointAt(0),0)%base.length)];
 const selected=path||preferred;
 const steps=motives[selected][language];
 const earlier=steps.findIndex(item=>compact(previous).endsWith(compact(rendered(item,name))));
 let index=earlier>=0?Math.min(earlier+1,steps.length-1):(plan.followupOfReason||path)?1:0;
 let value=rendered(steps[index],name);
 if(used.includes(compact(value))){
  index=steps.findIndex((item,i)=>i>index&&!used.includes(compact(rendered(item,name))));
  if(index>=0)value=rendered(steps[index],name);
  else {
   const end={
    en:['That’s where my preference comes from. Which part would you see differently?','I’ve reached the end of my own reason. What would make the stop worth it to you?'],
    ko:['내 마음은 거기까지야. 너라면 어느 대목을 다르게 볼 것 같아?','그게 내가 떠올린 이유의 끝이야. 너한테는 뭐가 들러 볼 이유가 될까?'],
    zh:['我的想法就到这儿了。哪一点你会有不同的看法？','这就是我心底的理由了。对你来说，什么会让这次停留值得？']
   }[language];
   value=end.find(s=>!used.includes(compact(s)))||end.find(s=>compact(s)!==compact(previous));
  }
 }
 if(!plan.followupOfReason&&!value.includes(name))value={en:`I picked ${name}. ${value}`,ko:`${name} 말이야. ${value}`,zh:`我说的是「${name}」。${value}`}[language];
 return value;
}
export function reviewPlaceReason(plan,line){
 if(plan?.kind!=='place'||typeof plan.place?.name!=='string'||!plan.place.name.trim()||!Object.hasOwn(paths,plan.soul)||!Object.hasOwn(personalReason,plan.language))return line;
 const used=(plan.history||[]).filter(turn=>turn.role==='assistant').map(turn=>compact(turn.content));
 return verifiedOriginal(plan,line,used)?line:fallback(plan,used);
}

// These name a personal aim, not something the companion claims to have seen.
// Each leads directly into the corresponding existing explanation in motives.
const aims={
 en:{notice:'I’d like to pick one detail each and compare notes.',guess:'I want to find out what I guessed wrong from the name.',pace:'I like choosing when to pause before keeping up becomes the whole point.',silence:'I’d like a pause together where I don’t have to think of something to say.',craving:'I’m in the mood to take my time deciding what sounds good.',share:'I want to hear your snack pick before I give mine away.'},
 ko:{notice:'각자 뭐 하나씩 골라서 서로 먼저 눈에 들어온 걸 비교해 보고 싶었어.',guess:'이름만 보고 한 내 짐작이 어디서 빗나갈지 궁금했어.',pace:'속도를 맞추느라 애쓰기 전에 우리 마음대로 한 번 쉬고 싶었어.',silence:'굳이 할 말을 찾지 않고도 같이 머무는 시간이 좋거든.',craving:'뭘 먹고 싶은지 느긋하게 고르는 시간부터 즐기고 싶었어.',share:'내가 좋아하는 간식을 말하기 전에 네가 뭘 고를지 듣고 싶었어.'},
 zh:{notice:'我想咱俩各挑一个细节，再看看彼此先留意到了什么。',guess:'我想知道，光凭名字猜的那些事，哪一点会猜错。',pace:'我想趁还没顾着赶路，自己挑个停顿。',silence:'我想跟你一起歇一会儿，连找话聊都可以省下来。',craving:'我想慢慢选出眼下最馋的那一口，光是选就挺好玩。',share:'我想先听你会挑哪种点心，忍住先不说我的答案。'}
};
const secondAimKinds={lumi:['historic','attraction'],mori:['rest_area','garden'],bori:['cafe','food_court']};
const purePlaceWhy={
 en:/^(?:(?:but |and |okay,? )?why(?: though)?|how come|why (?:there|(?:that|this) (?:one|place|spot|stop|detour)|@)|why (?:did|do|would) you (?:suggest|recommend|pick|choose) (?:@|it|there|the (?:place|spot|stop) you just mentioned|(?:that|this) (?:one|place|spot|stop|detour))(?: just now)?|why (?:does|did) (?:that|this) matter to you)$/u,
 ko:/^(?:(?:그럼 |그런데 )?왜(?:요|지|일까)?|왜 하필 거기야|(?:왜\s*(?:방금\s*)?(?:@|거기|그곳|그\s*(?:곳|장소))(?:을|를)?\s*(?:추천한 거야|추천해|추천했어|추천했어요|골랐어|골랐어요)?)|(?:방금\s*)?(?:@|거기|그곳|그\s*(?:곳|장소))(?:을|를)?\s*왜\s*(?:추천해|추천했어|추천했어요|골랐어|골랐어요)|그게 왜 중요해|왜 그런 거야)$/u,
 zh:/^(?:(?:那|可是|那又)?(?:为什么|为何)(?:呢|呀|啊)?|(?:你)?(?:为什么|为何)(?:你)?(?:会|要)?(?:推荐|选|选择|提议去)(?:刚才|刚刚)?(?:的)?(?:@|那里|那儿|这儿|它|[这那](?:个)?(?:地点|地方|站|去处|点))(?:呢|呀|啊)?|(?:你)?(?:刚才|刚刚)(?:为什么|为何)(?:会|要)?(?:推荐|选|选择)(?:@|那里|那儿|[这那](?:个)?(?:地点|地方|站|去处))|那一点为什么对你重要|这为什么对你重要)$/u
};
function placeQuestion(question,place,lang){
 if(typeof question!=='string'||question.includes('@'))return false;
 const value=question.normalize('NFC').toLowerCase().trim().replace(/[\x22“”‘’「」『』]/gu,'').replace(/\s+/gu,' ').replace(/[?!？!。！.]+$/u,'').trim();
 const name=place.name.normalize('NFC').toLowerCase();
 return purePlaceWhy[lang].test(value.replaceAll(name,'@'));
}
function placeExplanations(place,soul,language,quote){
 const candidates=paths[soul],cue=quote.replaceAll(place.name,'');
 const sameMotive=candidates.find(key=>motives[key].cue.test(cue));
 const path=sameMotive||(secondAimKinds[soul].includes(place.kind)?candidates[1]:candidates[0]);
 const steps=motives[path][language],category=CATEGORY_NAMES[language][place.kind];
 const alreadyNamedCategory=cue.toLowerCase().includes(category.toLowerCase());
 const intro={
  en:alreadyNamedCategory?'I picked '+place.name+'.':'On my map, '+place.name+' is listed under “'+category+'”.',
  ko:alreadyNamedCategory?'‘'+place.name+'’ 말이야.':'지도에 ‘'+place.name+'’ 이름 옆에 ‘'+category+'’ 표시가 있어.',
  zh:alreadyNamedCategory?'我说的是「'+place.name+'」。':'地图把「'+place.name+'」标成了'+category+'。'
 }[language];
 const explanation=sameMotive?steps[1]:aims[language][path];
 return [intro+(language==='zh'?'':' ')+explanation,sameMotive?steps[2]:steps[1]];
}

// nearbyId is a random id for one search on one ride. The client clears its
// played marker after a chat reply. Carry proof across that boundary only for
// the immediately following question about the exact explanation we returned.
export function createGroundedPlaceReason(now=Date.now){
 const answers=new Map();
 return (payload,place)=>{
  const {soul,language,nearbyId,invitedPlaceId,playedInvitation,messages}=payload;
  if(!nearbyId||!place?.id||place.id!==invitedPlaceId||!place.name?.trim()||!INTERESTS[soul]?.includes(place.kind)||
    !Object.hasOwn(purePlaceWhy,language)||payload.directRide||payload.declinedPlaceIds?.includes(place.id)||
    payload.image||payload.event||messages?.at(-1)?.role!=='user')return null;
  const question=messages.at(-1).content;
  if(!placeQuestion(payload.heardPlaceWhy?'Why?':question,place,language))return null;
  const alreadySaid=text=>messages.some(turn=>turn.role==='assistant'&&turn.content===text);
  const fresh=soul==='mori'?luluLines(messages,language):text=>alreadySaid(text)?'':text;
  const at=now(),last=answers.get(nearbyId);
  const quote=playedInvitation&&verifiedInvitationQuote(place,soul,playedInvitation);
  if(playedInvitation&&(!quote||playedInvitation.language!==language))return null;
  if(last&&at>=last.at&&at-last.at<300000&&last.id===place.id&&last.soul===soul&&last.language===language&&
     last.kind===place.kind&&last.name===place.name&&(!quote||last.quote===quote)&&
     messages.at(-2)?.role==='assistant'&&messages.at(-2).content===last.first&&
     messages.at(-3)?.role==='user'&&messages.at(-3).content===last.question)return fresh(last.next)||null;
  if(!quote)return null;
  const [reason,next]=placeExplanations(place,soul,language,quote);
  const first=fresh(reason);
  if(!first)return null;
  answers.delete(nearbyId);
  if(answers.size>=128)answers.delete(answers.keys().next().value);
  answers.set(nearbyId,{at,id:place.id,name:place.name,kind:place.kind,soul,language,quote,first,next,question});
  return first;
 };
}
