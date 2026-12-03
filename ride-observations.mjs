import {detourPreference} from './public/destination-intent.mjs';

// A camera supplies one still frame. The microphone supplies the rider's
// transcript, never a recording of their surroundings to the chat model.
const senseClaims = [
  /\bI (?:(?:can|could|just|also) )*(?:hear|heard|smell|smelled|smelt) (?:a |an |the |your |those |that |fresh |music|birds|bells|bread)/iu,
  /(?:我(?:也|都|刚才|刚刚|刚|好像|仿佛|能|可以)*|我们(?:都|刚)?)\s*(?:听见|听到|闻到|嗅到)/u,
  /(?:나도|내가|나한테|내 귀에|내 코에|방금|여기서)\s*.{0,25}(?:냄새가 나|향이 나|소리가 들|소리를 들|벨이 들|들렸|들었어|들었다)/u,
  /\bI (?:thought I |think I |also |just )?(?:heard|can hear) (?:it|that) too\b/iu,
  /\bno (?:café chatter|traffic noise|bell sounds|bells) (?:here|around (?:us|you))\b|\bno caf[eé] chatter,? no bells\b/iu
];
const sightClaims = [
  /\b(?:I|we)\s+(?:(?:can|could|just|also|actually|both|already|clearly|definitely|even|just now)\s+)*(?:saw|spotted|watched|caught sight of|am looking at|are looking at|see)\s+(?!what (?:you|we|I) mean|why\b|how\b|the point\b|your point\b|it (?:your|that) way|you (?:later|soon|next)|myself\b|things differently)/iu,
  /\b(?:I|we)['’]?(?:ve| have)\s+(?:just\s+)?(?:seen|spotted|watched)\b|\b(?:right|just) (?:ahead|beside us|in front of us)\s+(?:is|are|there['’]s|there (?:is|are))\b|\b(?:there['’]s|there (?:is|are))\s+.{1,60}\b(?:right (?:ahead|here|there)|in front of us|beside (?:us|you)|on (?:our|your) (?:left|right))\b/iu,
  /\b(?:look (?:over (?:here|there) at|at (?:those|that|these) (?!word|name|idea|question))|look[,—!] ?(?:there['’]s|a |an ))|\b(?:the (?:breeze|wind|sun(?:light)?) (?:feels?|felt) (?:warm|cold|cool|gentle|light\w*|strong\w*)|(?:I|we) (?:feel|felt) the (?:breeze|wind|sunlight))\b/iu,
  /(?:快看|你瞧|看那边)[，、！\s]*(?:那(?:边|辆|只|棵|栋|座)|有一)|(?:我(?:还|也|刚)?(?:感到|感觉到)|吹在我).{0,8}(?:风|阳光)/u,
  /(?:我(?:们)?|咱(?:们)?)(?:俩|都|也|还|刚才|刚刚|刚|亲眼|明明|清楚地|正好|能|可以)*\s*(?:看到了?|看见|瞧见|发现了|正看着)|(?:就在)?(?:咱们|我们|你)(?:的)?(?:正前方|正前面|左手边|右手边)(?:就)?有/u,
  /(?:내\s*눈에|내가|난|우리(?:가|도)|나도)\s*.{0,32}(?:보여|보였|보인다|보이네|봤어|봤지|봤다|발견했)|(?:저기|바로\s*앞에|우리\s*(?:앞에|옆에))\s*.{0,24}(?:보여|보이네|있네|있어)/u,
  /[가-힣]+(?:가|이)\s*(?:저기\s*|지금\s*|눈앞에\s*|또\s*|잘\s*)?(?:보여(?:요)?|보이네|보인다|보였어)(?:[.!?。！？\s]|$)/u,
  /\bI (?:(?:just|also|actually) )*(?:saw|watched|spotted|noticed|can see) (?:a |an |the |your |those |you (?:riding|passing|go by)|it (?:fly|fall))/iu,
  /我(?:也|就|刚才|刚刚|刚|亲眼|好像|能|可以)*\s*(?:看到|看见|瞧见|瞅见)/u,
  /(?:내가|나도|방금)\s*.{0,25}(?:보였어|봤어|보이네)|(?:보는|본) 순간/u
];
const localBusinessClaims = [
  /\b(?:shop|bakery|café|cafe|restaurant|place) (?:is (?:open|closed) (?:now|today)|(?:opens|closes) at|is famous for|serves the best)\b|\b(?:there['’]s|there is|I know|I['’]ve got a mental note for) (?:a |an |this ).{0,70}\b(?:shop|café|cafe|bakery|restaurant)\b.{0,38}\b(?:by|near|beside|around the corner|on the left|on the right)\b/iu,
  /(?:这|那)(?:家|间)店.{0,15}(?:正在营业|已经关门|招牌(?:菜|饮料)是|评分是)|(?:附近|门口|路口|前面)有(?:一家|间).{0,16}(?:咖啡馆|面包店|餐馆|商店)/u,
  /(?:지금 영업 중이야|오늘은 문을 닫았어|이 집 시그니처는|바로 앞에.{0,16}(?:카페|빵집|식당)(?:가|이) 있어)/u
];
const roadClaims = [
  /\b(?:the (?:road|path|lane|crossing) (?:ahead |here )?is (?:clear|safe|ice[- ]free)|turn (?:left|right) (?:in \d|at the next))/iu,
  /(?:前方|前面|这里)(?:路面|道路|路口)?(?:肯定|绝对|完全)?(?:安全|没有车|没有结冰)|(?:前方|再骑)\s*\d+\s*米.{0,5}[左右]转/u,
  /(?:앞길|이 길|이 도로)(?:은|는|이|가)\s*(?:안전해|얼지 않았어)|\d+\s*미터 앞에서\s*(?:좌회전|우회전)/u
];
const imagined = /\b(?:I imagine|I['’]m imagining|in my imagination|in (?:my|our) (?:story|daydream)|if I could|I wish I could)\b|(?:我想象|假如|要是我能|在(?:我|咱们)(?:想象|故事)里)|(?:상상해 보|상상 속|내가 만약)/iu;
const nonVisualSee=/\bI (?:can )?see (?:what you mean|your point|the appeal|both sides|a reason|a pattern in (?:your|the) words)\b|我(?:能)?看出你(?:的意思|想表达)|무슨 뜻인지 알/iu;
const mapAttribution=/\b(?:on (?:my|our|the) map\b|(?:my|our|the) map (?:shows|lists|marks|calls))|地图(?:上|显示|标着|标了)|지도(?:상|에)/iu;
const reportedSight=/\byou (?:(?:said|told me|mentioned|described)(?: that)? )?(?:you )?(?:just |could )?(?:saw|spotted|can see|seeing)\s+(.+)|你(?:说|提到|描述)?(?:你)?(?:刚才|刚刚)?(?:看到|看见|瞧见)(?:了|的)?(.+)|네가\s+(.+?)(?:을|를|이|가)?\s*(?:봤다고|보았다고|봤다며|보인다고)/iu;
const riderWitness=/\b(?:I|we) (?:(?:can|could|just|also|both|actually) )*(?:see|saw|spotted|watched|noticed)\b|(?:看到|看见|瞧见|看到了)|(?:봤어|보였|보여|보이네|봤습니다)/iu;
const notAReport=/[?？]|\b(?:didn['’]t|did not|never|wasn['’]t|imagine|suppose|might see|want to see)\b|没(?:有)?(?:看|见)|假如|想象|(?:못|안)\s*봤|보지\s*못|상상/iu;
const sightTokenizers=Object.fromEntries(['en','ko','zh'].map(l=>[l,new Intl.Segmenter(l,{granularity:'word'})]));
const sightFiller=/^(?:a|an|the|i|we|and|that|it|there|here|right|now|just|on|at|in|my|our|your|you|one|saw|sitting|standing|is|was|有|一|只|个|辆|座|的|了|我|刚|刚才|看见|看到|你|那|这|在|은|는|을|를|한|그|좀|방금)$/iu;
function sightTerms(text,language){
  return [...sightTokenizers[language].segment(text.normalize('NFKC').toLowerCase())].filter(x=>x.isWordLike)
    .map(x=>language==='ko'?x.segment.replace(/(?:에서|에게|에는|으로|[이가은는을를])$/u,''):x.segment)
    .filter(word=>word&&!sightFiller.test(word));
}
function unsupportedSource(sentence,payload){
  if(mapAttribution.test(sentence)){
    const places=payload.mapPlaces||[];
    const lower=sentence.toLowerCase();
    if(!places.some(p=>[p.name,...Object.values(p.names||{})].some(n=>n&&lower.includes(n.toLowerCase()))))return true;
    if(/\b(?:beside us|on (?:our|your) (?:left|right)|right ahead)\b|就在(?:身边|旁边)|왼쪽|오른쪽/iu.test(sentence))return true;
    // A real pin cannot license an unrelated object in the same map claim.
    const mapSight=sentence.match(/\b(?:I (?:can )?see|(?:my|our|the) map (?:shows|lists|marks))\s+([^,.!?;]+)/iu)?.[1];
    if(mapSight){
      const label=mapSight.split(/\s+(?:on (?:my|our|the) map|as (?:a|an)|is (?:a|an|listed))\b/iu)[0].trim().toLowerCase();
      if(!places.some(p=>[p.name,...Object.values(p.names||{})].some(n=>n&&label===n.toLowerCase())))return true;
    }
  }
  const report=reportedSight.exec(sentence);
  if(report&&!imagined.test(sentence)){
    const object=report.slice(1).find(Boolean);
    const terms=sightTerms(object,payload.language);
    const sources=payload.messages.filter(m=>m.role==='user'&&riderWitness.test(m.content)&&!notAReport.test(m.content));
    if(terms.length&&!sources.some(m=>{const words=new Set(sightTerms(m.content,payload.language));return terms.every(term=>words.has(term));}))return true;
  }
  return false;
}
// Daylight is easy to infer from brightness, but a bright patch alone cannot
// identify its source. Match a current observation, never a quotation or a
// general fact about the sun, when deciding whether that inference was made.
const sunlightAssertions=[
  /^(?:(?:oh|wow|hey|look|look at that|right (?:here|there)|in (?:this|the) (?:frame|picture))[,!: —-]+)*(?:(?:i|we) (?:can |just |clearly |can clearly )?(?:see|saw|spot|spotted|noticed) (?:the |that |some |bright |warm |golden )*(?:sun|sunshine|sunlight|sunbeams?)\b|(?:the sun(?:'s| is) (?:out|shining)|the sun (?:just )?(?:came|peeked) out|(?:the |that |some )?(?:sunlight|sunshine) (?:is |was )?(?:pouring|streaming|shining|falling|coming|filtering)|(?:that's|that is|there's|there is) (?:the |some |definitely )?(?:sunshine|sunlight))\b)/iu,
  /^(?:(?:哇|咦|嘿|快看|你看|看|瞧|看那边|你瞧|镜头里|画面里|眼前)[,、!:\s]*)*(?:我(?:们)?(?:也|刚刚|刚才|刚|正好|清楚地|能|可以|确实|亲眼)*\s*)?(?:看到|看见|瞧见)了?(?:有|一束|一道|一缕|明亮的|暖暖的|金色的)?(?:太阳光?|阳光|日光)/u,
  /^(?:(?:哇|咦|快看|你看|看|瞧)[,、!:\s]*)*(?:(?:画面[里中]|镜头里|这儿|那儿|这|那|这里|那边)(?:明明是|就是|是|有)(?:一束|一缕|一道)?(?:太阳光?|阳光|日光)|太阳(?:已经|正好|终于|刚刚|刚)?(?:出来了|露出来了|露头了)|(?:这|那|一束|一缕)?(?:阳光|日光|太阳光)(?:正|刚好|就)?(?:照在|洒在|透过|照进|洒进|照过来))/u,
  /^(?:(?:와|봐|저기|여기|지금|화면에(?:는)?|카메라에(?:는)?|내\s*눈에|내가|나도|방금)[,!！:\s]*)*(?:저\s*|밝은\s*|따뜻한\s*|환한\s*)?(?:햇살|햇빛|태양|해)(?:을|를|이|가|도|는)?\s*(?:(?:지금|저기|잘|반짝)\s*)?(?:보여|보이네|보인다|보였어|봤어|떠\s*있|떴네|떴어|비치네|비치고\s*있|들어오네|쏟아지네)/u
];
const indirectSunlight=/["“”「」『』]|\b(?:if|imagine|pretend|usually|always|sometimes|according to|you (?:said|mentioned)|in (?:a|the|our|my) (?:story|dream|painting)|in (?:a |the )?(?:book|video game)|yesterday|tomorrow|on mars|in space|solar system|would be)\b|如果|假设|假如|想象|有时|通常|昨天|明天|火星|太阳系|你说|据说|故事里|画里的|만약|상상|보통|어제|내일|화성|우주|소설|이야기\s*속|(?:봤|보인|비친)다고/iu;
export function assertsCurrentSunlight(text){
  if(!text||indirectSunlight.test(text))return false;
  const sentences=text.normalize('NFKC').replace(/[’‘]/gu,"'").match(/[^\n.!?。！？]+[.!?。！？]*/gu)||[];
  return sentences.some(line=>!/[?？]/u.test(line)&&sunlightAssertions.some(rule=>rule.test(line.trim())));
}
export function claimsUnframedSight(sentence){
  if(assertsCurrentSunlight(sentence))return true;
  const text=sentence.replace(/(\bon (?:my|our|the) map|地图上|지도에는)[,，]\s*/giu,'$1 ');
  return text.split(/[;；]|(?:,\s*|\s+)(?:but|yet)\s+|(?:,\s*|\s+and\s+)(?=(?:I|we)\s)|但(?:是)?|不过|하지만|[，,](?=我|咱们|나도|내가)/iu).some(clause=>{
    if(imagined.test(clause)||nonVisualSee.test(clause))return false;
    if(mapAttribution.test(clause)){
      // A map can display a pin, but cannot make “I saw the shop myself” true.
      if(!/\b(?:I|we) (?:saw|spotted|watched)\b|我(?:们)?(?:亲眼|也)(?:看见|看到)|내가 .{0,20}봤어/iu.test(clause))return false;
    }
    return matches(sightClaims,clause);
  });
}
const trafficSignal=/\b(?:bell|horn|honking|honked|rang|rings?)\b|车铃|喇叭|铃声|벨|경적/iu;
const signalMeaning=/\b(?:what .{0,45}(?:mean|meant|saying|trying to say)|was .{0,16} (?:a warning|a greeting))\b|什么意思|在说什么|想说什么|(?:무슨|어떤)\s*(?:뜻|신호|말)|뭐라고.{0,8}(?:한|말한)/iu;
const definitiveSignal=/\b(?:not a warning|(?:only|just) (?:means? |meant )?(?:a )?(?:friendly )?(?:hello|greeting)|(?:means?|meant) (?:that )?(?:you can|it['’]s safe to) (?:go|cross))\b|不是(?:在)?警告|只是(?:在)?(?:打招呼|问好)|可以(?:放心|安全)通过|경고가 아니|경고는 아니|그냥 인사야|건너도 된다는 뜻/iu;
const matches = (tests, text) => tests.some(pattern => pattern.test(text));

const reportedBell=[
 /^(?:I (?:just )?heard (?:a|my|the|that) (?:bicycle |bike )?bell(?: ring)?|(?:my|a|the|that) (?:bicycle |bike )?bell (?:just )?rang)(?: (?:once|twice|three times|a few times))?$/iu,
 /^(?:刚才|刚刚)?(?:我(?:刚才|刚刚)?(?:听见|听到))?(?:有|一阵)?(?:自行车|单车)?(?:车铃|铃声|铃)(?:声)?(?:刚才|刚刚)?(?:响了|响过|响起了)(?:一|两|二|三|几|[123])?声?$/u,
 /^(?:방금\s*|아까\s*)?(?:자전거\s*)?(?:벨|종)(?:소리)?(?:이|가|을|를)?\s*(?:(?:두|한|세|몇|[123])\s*번\s*)?(?:울렸어(?:요)?|울렸네|들었어(?:요)?|들렸어(?:요)?)$/u
];
const bellReportLines={
 en:{lumi:["That little detail caught your attention. Now you've got me curious about it too.","If that bell had a name, I'd want to know it."],mori:["Sounds like a moment worth remembering.","I like that you noticed it."],bori:["You noticed that even as you rode. My ears perk up when you tell the story.","I like the rhythm of that bit of your ride."]},
 ko:{lumi:['네 귀에 남은 그 순간이 나도 궁금해지네.','그 벨에 이름을 붙인다면 뭐가 어울릴지 궁금하다.'],mori:['그 순간이 귀에 남았구나.','네가 그런 작은 소리를 기억한 게 좋아.'],bori:['네 얘기에 내 귀도 쫑긋하네.','그 대목이 좋다. 네 말에 조그만 리듬이 생겼어.']},
 zh:{lumi:['你骑着车还留意到了这点动静，我也被勾起好奇心了。','给那只铃起个名字的话，我会想知道你选哪个。'],mori:['这段小插曲留在你耳朵里了呀。','我喜欢你记住了这么小的细节。'],bori:['听你这么一讲，我这只懒仓鼠都竖起耳朵了。','我喜欢你讲到车铃的这段，有点节奏感。']}
};
export function riderSoundReportReply(payload){
 const raw=payload.messages.at(-1)?.content;
 if(typeof raw!=='string'||/[?？]/u.test(raw))return null;
 const clauses=raw.split(/[.!。！\n]+/u).map(s=>s.trim()).filter(Boolean);
 if(!clauses.length||!matches(reportedBell,clauses.at(-1)))return null;
 if(!clauses.slice(0,-1).every(clause=>detourPreference(clause)==='direct'))return null;
 const {language,soul}=payload;
 const prefix=clauses.length>1?{en:"We'll stick with your plan. ",ko:'정한 길로 쭉 가자. ',zh:'那就按你说的路线走。'}[language]:'';
 const variants=bellReportLines[language][soul];
 const previous=payload.messages.findLast(m=>m.role==='assistant'&&variants.some(line=>m.content.endsWith(line)));
 return prefix+(previous?.content.endsWith(variants[0])?variants[1]:variants[0]);
}

export function visibleInscription(output,mode,language){
 const unclear={en:"I can't make out the lettering in this frame.",ko:'이 화면에서는 글자를 알아보기 어려워.',zh:'这张画面里的字我看不清。'};
 let words;
 try{words=JSON.parse(output)?.text;}catch{return unclear[language];}
 if(typeof words!=='string'||!words.trim()||words.length>400)return unclear[language];
 const text=words.trim();
 if(mode==='word'&&/\s/u.test(text))return unclear[language];
 return text;
}
function unsupported(sentence,payload) {
  if (matches(roadClaims,sentence) || matches(localBusinessClaims,sentence)) return true;
  if (!payload.image && (unsupportedSource(sentence,payload)||claimsUnframedSight(sentence))) return true;
  return !imagined.test(sentence) && matches(senseClaims,sentence);
}

// Check complete thoughts before the first provider fragment can reach TTS.
// Once checked, replay the original fragment boundaries for captions and for
// the fast prerecorded openings. Later sentences can still be in generation.
export function streamRideObservations(payload,forward){
  let pending=[],published='',dropped=false;
  async function commit(){
    if(!pending.length)return;
    const parts=pending;
    pending=[];
    const text=parts.join('');
    if(unsupported(text,payload)){dropped=true;return;}
    if(!text.trim())return;
    let atStart=true;
    for(let part of parts){
      if(atStart&&(!published||dropped)){
        part=part.trimStart();
        if(!part)continue;
        if(published&&!/\s$/u.test(published)&&payload.language!=='zh')part=' '+part;
      }
      atStart=false;
      await forward(part);
      published+=part;
    }
    dropped=false;
  }
  return {
    async push(delta){
      let start=0;
      for(const end of delta.matchAll(/[.!?。！？]+\s*|\n+/gu)){
        const stop=end.index+end[0].length;
        pending.push(delta.slice(start,stop));
        await commit();
        start=stop;
      }
      if(start<delta.length)pending.push(delta.slice(start));
    },
    async finish(raw){
      await commit();
      if(!published.trim()){
        published=reviewSpokenObservation(raw,payload).trim();
        if(published)await forward(published);
      }
      return published.trim();
    }
  };
}

export function reviewRideObservation(payload) {
  const text=payload.messages.at(-1)?.content || '';
  return Boolean(payload.image) || (trafficSignal.test(text)&&/[?？]|\brang\b|响了|响过|울렸|울리네|뜻/u.test(text)) || /\b(?:saw|heard|smelled|sped past|listen for|nearly flew|what.{0,12}(?:see|hear|smell))\b|看到|看见|听到|听见|闻到|看得见|差点飞|보였|봤어|들렸|들었어|날아갈 뻔|보이니|보여\?/iu.test(text);
}

// Claims about the rider's actions inside a creative answer need evidence
// from a rider message. An earlier character's invented story cannot supply it.
const creativeActions=[
  {claim:/\byou (?:just |already |had )?(?:stopped|parked|pulled over)\b|你(?:刚才|刚刚|刚|曾经|已经)?(?:停过车|停了车|停下(?:来|车))|(?:네가|너는|넌|아까|방금).{0,15}(?:멈췄|멈춘|세웠|세운)/iu,
   report:/\bi (?:just |already |had )?(?:stopped|parked|pulled over)\b|我(?:刚才|刚刚|刚|曾经|已经)?(?:停过车|停了车|停下(?:来|车))|(?:내가|나는|난|저는|차를|자전거를).{0,15}(?:멈췄|세웠)/iu},
  {claim:/\b(?:handed|gave|passed|offered) you\b|\byou (?:received|were handed|were given)\b|(?:有人|店员|朋友|他|她).{0,10}(?:递|送|给).{0,5}你|你(?:收到|接过)|(?:누군가|점원|사람|친구).{0,35}(?:건네줬|건넸|건넨|건네준|줬|준)|(?:네가|너는).{0,18}(?:받았|받은)/iu,
   report:/\b(?:handed|gave|passed|offered) me\b|\bi (?:received|was handed|was given)\b|(?:有人|店员|朋友|他|她).{0,10}(?:递|送|给).{0,5}我|我(?:收到|接过)|(?:나한테|내게|저에게|나에게).{0,28}(?:건네줬|건넸|줬)|(?:내가|나는|난|저는).{0,20}받았/iu,props:true},
  {claim:/\byou(?:['’]ve| had| have)? (?:just |already )?(?:brought|packed|carried|tucked|put in your basket)\b|\byour (?:freshly baked |fresh |hot )?(?:sandwich|bread|loaf|baguette|coffee|drink|ticket)\b|\b(?:still warm|pulled|taken) from your (?:pocket|bag|basket)\b|你(?:刚刚|刚才|随身|亲手|今天|刚)?(?:带的|带来|带着|带了|带过|装进)|(?:네가|니가|너는|네|너의).{0,15}(?:가져온|가져왔|챙긴|챙겨 온|들고 온)|네 (?:샌드위치|빵|커피|음료)/iu,
   report:/\bi(?:['’]ve| had| have)? (?:just |already )?(?:brought|packed|carried|have|put|got)\b|\bmy (?:basket|bag) (?:has|contains)\b|我(?:刚刚|刚才|随身|亲手|今天|刚)?(?:带的|带来|带着|带了|带过|装进)|我的?(?:车篮|篮子)里有|(?:내가|나는|난|저는|나|오늘).{0,25}(?:가져왔|챙겼|들고 왔)|내 바구니에.{0,20}있/iu,props:true}
];
const creativeProps=[/\bsandwich(?:es)?\b|三明治|샌드위치/iu,/\b(?:bread|loaf|baguette)\b|面包|法棍|빵|바게트/iu,/\b(?:drink|beverage)\b|饮料|음료/iu,/\bcoffee\b|咖啡|커피/iu,/\bticket\b|票|표|티켓/iu,/\bfreshly[- ]baked\b|刚出炉|现烤|갓 구운/iu];
const uncertainReport=/[?？]|\b(?:if|imagine|pretend|never|didn['’]t|did not|wish|would)\b|如果|假如|要是|假装|想象|没(?:有)?|만약|상상|다면|라면|않|안 /iu;
// A conditional must govern the rider action itself. “I'd name it after the
// bread you brought” still asserts the rider brought bread.
const conditionalAction=/\bif (?:someone|somebody|a friend|you) (?:had |were to )?(?:hand|give|gave|offer|receive|bring|brought|pack|carry|carried|stop|park|pull)\w*\b|(?:假如|如果|要是)(?:有人|你|朋友).{0,18}(?:递|给|送|带|停|收到)|(?:멈췄|세웠|건넸|받았|가져왔|챙겼)다면|(?:가져온|챙긴) 셈 치/iu;
function unsupportedCreative(sentence,reports){
  // Separate independent clauses so one hypothetical cannot license another
  // asserted action later in the sentence.
  return sentence.split(/[,，;；]|\bbut\b|但是|하지만/iu).some(clause=>{
    if(conditionalAction.test(clause))return false;
    return creativeActions.some(({claim,report,props})=>{
      if(!claim.test(clause))return false;
      const items=props?creativeProps.filter(pattern=>pattern.test(clause)):[];
      return !reports.some(fact=>report.test(fact)&&(!props||(items.length&&items.every(item=>item.test(fact)))));
    });
  });
}
const voteRequest=/\b(?:your vote|vote for|would you vote|cast (?:a|your) vote|which (?:one|name|title|nickname)|(?:which|what) (?:would you|do you) (?:pick|choose|prefer)|pick one)\b|(?:你投|投哪|投一票|你选|你更喜欢哪|选一个)|(?:투표|어디에?\s*한\s*표|어느\s*쪽|뭐가\s*(?:좋|나)|하나(?:만)?\s*골라)/iu;
const creativeBallot=/\b(?:name|names|nickname|title|slogan|mascot|fictional|imaginary|imagined)\b|名字|名称|外号|标题|口号|吉祥物|虚构|假想|이름|별명|제목|구호|마스코트|가상의/iu;
// Personal, past or habitual ride details, independent of the name being voted on.
const rideAnecdote=/\b(?:(?:you|we)\s+(?:(?:almost|nearly|once|just|also|both|previously|had|have|actually|already|even)\s+)*(?:missed|took|turned|stopped|parked|rode|pedalled|pedaled|spotted|saw|found|lost|fell|crashed|passed|met|forgot|hit|crossed|got lost)|(?:every time|whenever) (?:you|we)\b|remember (?:when|that time)\b)|(?:你|我们|咱们)(?:上次|那次|之前|曾经|刚才|昨天|每次|又|也|还|差点儿?|险些)*(?:错过|骑过|骑错|转错|拐错|走错|摔过|摔了|撞到|路过|碰到|看见|看到|发现|迷路)|(?:지난번|저번|네가|너랑|우리가|우리 둘이|그때).{0,65}(?:놓칠 뻔|놓쳤|잘못 (?:돌|들)|길을 잃|지나쳤|넘어졌|봤잖|봤던|봤지|발견했)|(?:갈림길|회전|길|골목|모퉁이)(?:을|를)?\s*(?:놓칠 뻔|놓쳤|잘못 (?:들|돌))/iu;
const imaginedRide=/\b(?:(?:if|suppose|supposing|imagine|imagining|picture|what if) (?:that )?(?:you|we|us)\b|in (?:my|our|the) (?:story|imagined scene|imaginary ride)\b)|(?:假如|如果|要是|想象)(?:一下)?(?:你|我们|咱们)|(?:만약|상상 속에서).{0,55}(?:라면|다면|상상)|(?:놓쳤|들었|돌았|봤|넘어졌)다면/iu;
const voteReasonBreak=/\s*(?:[—–]|\s-\s|[,，]\s*(?=(?:because|since|after|remember|for|it reminds|given|因为|毕竟|上次|네가|지난번|저번|그때))|\s+(?=(?:because|since|given that|reminds me of)\s)|(?=因为|毕竟))\s*/iu;
const explicitVote=/\b(?:(?:I(?:['’]d)?\s+(?:vote|choose|pick|prefer)|my vote (?:goes to|is)|gets my vote)\b)|我(?:投|选|更喜欢)|我的票|한\s*표|(?:내가|나는|난)\s*(?:고른|고를|고르)/iu;

function voteFactText(text){
  // Accept an attributable account across “I”/“you”, while retaining the
  // rider's actual details. “I missed a turn” doesn't establish a named café.
  return text.normalize('NFKC').toLowerCase()
    .replace(/\b(?:you|we|i)\b/gu,'rider').replace(/\b(?:your|our|my)\b/gu,'their').replace(/\bnearly\b/gu,'almost')
    .replace(/(?:我们|咱们|你|我)/gu,'人').replace(/(?:네가|내가|우리가)/gu,'누가')
    .replace(/[\p{P}\s]+/gu,' ').trim();
}

function voteAnecdoteUnsupported(sentence,reports){
  return sentence.split(/[,，;；]|\bbut\b|\band (?:then )?(?=(?:you|we|remember)\b)|但是|但(?=你)|하지만/iu).some(part=>{
    if(unsupportedCreative(part,reports))return true;
    if(!rideAnecdote.test(part)||imaginedRide.test(part))return false;
    const fact=part.replace(/^.*?\b(?:because|since|remember when)\s+/iu,'')
      .replace(/^.*?(?:因为|毕竟)/u,'').replace(/^[—–\s]+/u,'');
    const normalized=voteFactText(fact);
    return !reports.some(report=>(' '+voteFactText(report)+' ').includes(' '+normalized+' '));
  });
}

function ballotNameInAnswer(sentence,rider){
  const quoted=Array.from(sentence.matchAll(/[“「『‘"]([^”」』’"\r\n]+)[”」』’"]/gu),m=>m[1]).filter(name=>rider.includes(name));
  if(quoted.length===1)return quoted[0];
  const choice=sentence.match(/\b(?:I(?:['’]d)?\s+(?:vote for|pick|choose|prefer)|my vote goes to)\s+(.+)/iu)?.[1]
    ||sentence.match(/^\s*(.+?)\s+(?:gets my vote|for me)\b/iu)?.[1];
  if(!choice)return '';
  // Try complete words from the answer's affirmative choice, longest first.
  // The literal candidate must also occur in the rider's ballot.
  const words=choice.split(/\s+/u);
  while(words.length){
    const name=words.join(' ').replace(/[,.!?;:”’"()]+$/u,'');
    if(name&&rider.toLowerCase().includes(name.toLowerCase()))return name;
    words.pop();
  }
  return '';
}

export function reviewCreativeVoteReply(reply,payload){
  const rider=payload.messages.at(-1)?.content||'';
  if(!voteRequest.test(rider)||!creativeBallot.test(rider))return reply;
  const reports=payload.messages.filter(m=>m.role==='user')
    .flatMap(m=>m.content.split(/(?<=[.!?。！？])|[;；\n]/u)).filter(line=>!uncertainReport.test(line));
  const sentences=reply.match(/[^.!?。！？\n]+(?:[.!?。！？]+[)”’」』"]*)?/gu)||[];
  if(!sentences.some(sentence=>voteAnecdoteUnsupported(sentence,reports)))return reply;
  const kept=[];
  for(const sentence of sentences){
    if(!voteAnecdoteUnsupported(sentence,reports)){kept.push(sentence.trim());continue;}
    // Retain the actual ballot answer on either side of a discarded anecdote.
    const [lead]=sentence.split(voteReasonBreak);
    if(lead!==sentence&&lead.trim()&&!voteAnecdoteUnsupported(lead,reports)){
      kept.push(lead.trim().replace(/[,，;；:\s]+$/u,'')+(payload.language==='zh'?'。':'.'));
      continue;
    }
    const ending=sentence.split(/[,，;；—–]/u).at(-1).trim();
    if(explicitVote.test(ending)&&!voteAnecdoteUnsupported(ending,reports)){kept.push(ending);continue;}
    const choice=ballotNameInAnswer(sentence,rider);
    if(choice)kept.push(choice+(payload.language==='zh'?'。':'.'));
  }
  return kept.join(payload.language==='zh'?'':' ')||({en:'I’ll leave that vote open.',ko:'이번 한 표는 남겨 둘게.',zh:'这一票我先留着。'}[payload.language]);
}

function reviewCreativeReply(reply,payload,explanation){
  const reports=payload.messages.filter(m=>m.role==='user').flatMap(m=>m.content.split(/(?<=[.!?。！？])|[;；\n]/u)).filter(line=>!uncertainReport.test(line));
  const sentences=reply.split(/(?<=[.!?。！？])\s*|\n+/u).filter(Boolean);
  const kept=[];
  for(const sentence of sentences){
    if(!unsupportedCreative(sentence,reports)){kept.push(sentence);continue;}
    const lead=sentence.split(/[,，—]\s*(?:because|after|since|for the|因为|毕竟|네가|니가|아까)/iu)[0].trim();
    if(lead!==sentence&&lead.length>3&&!unsupportedCreative(lead,reports))kept.push(lead+(payload.language==='zh'?'。':'.'));
  }
  if(kept.length){
    const clean=kept.length===sentences.length&&kept.every((line,i)=>line===sentences[i])?reply:kept.join(payload.language==='zh'?'':' ');
    // A narrator can invent a rider's inner life just as easily as a physical
    // object. Keep that second person inside an explicitly fictional scene.
    const narratesRider=kept.some(line=>{
      if(!/\b(?:you|your|yours)\b|你|네가|네\s|너의|너는|넌/iu.test(line))return false;
      if(conditionalAction.test(line)||creativeActions.some(action=>action.claim.test(line)&&!unsupportedCreative(line,reports)))return false;
      if(/^\s*(?:would you|do you|could you|what would you|how would you|要不要|你想不想|你愿意|어때|어떨까)/iu.test(line))return false;
      return true;
    });
    if(!narratesRider||explanation)return clean;
    const frames={
      en:['In my imagined version, it goes like this','Here’s how I’d write that scene','Picture this little story with me'],
      ko:['내가 지어낸 장면은 이래','이야기로 쓰면 이렇게 들려','내 상상 속에서는 이런 장면이야'],
      zh:['我脑海里的小故事是这样的','要写成故事，我会这样讲','我想象的是这么一幕']
    }[payload.language];
    const earlier=payload.messages.filter(m=>m.role==='assistant').map(m=>m.content);
    const frame=frames.find(f=>!earlier.slice(-2).some(line=>line.startsWith(f)))||frames[0];
    return payload.language==='zh'?frame+'：“'+clean+'”':frame+' — “'+clean+'”';
  }
  // An unsupported explanation needn't cost the rider the proposed name.
  const history=payload.messages.filter(m=>m.role==='user').slice(-3);
  const naming=history.some(m=>/\bnickname\b|\bname (?:my|our|this|it)\b|\bwhat would you call\b|名字|小名|昵称|外号|绰号|别名|별명|이름/iu.test(m.content));
  const previous=payload.messages.filter(m=>m.role==='assistant').map(m=>m.content);
  if(naming){
    const quoted=reply.match(/[“「『‘"]([^”」』’"\r\n]{1,32})[”」』’"]/u)?.[1];
    const unquoted=reply.match(/\b(?:call|name) (?:it|the basket) ([\p{L}][\p{L} '-]{0,29}?)\s*(?=[,.:!?—]|\s+(?:because|after|since|for|to celebrate)\b)/iu)?.[1]||
      reply.match(/(?:就叫|叫它|我想叫它|我想叫)([^，。！？、“”]{1,10}?)(?=[，。！？、]|因为|毕竟)/u)?.[1]||
      reply.match(/(?:^|[.?!]\s+)([가-힣][가-힣 \t]{0,14}?)(?:이?라고|이라) (?:부르|부를|이름)/u)?.[1];
    const name=(quoted||unquoted||'').trim();
    if(name&&!unsupportedCreative(name,reports)&&!/\b(?:you|because)\b|你带|네가|너는/iu.test(name)){
      const suggested={en:`I’d call it “${name}”.`,ko:`내가 고른 별명은 ‘${name}’!`,zh:`我想叫它“${name}”。`}[payload.language];
      if(!previous.includes(suggested))return suggested;
    }
    const names={
      en:['Pocket Parade','Little Elsewhere','Crumb Club'],
      ko:['주머니 행진곡','작은 딴길','빵꼬리'],
      zh:['口袋游行','小岔路','面包尾巴']
    }[payload.language];
    const first={lumi:0,mori:1,bori:2}[payload.soul];
    const options=names.map((_,i)=>names[(first+i)%names.length]).map(n=>({en:`How about “${n}”?`,ko:`‘${n}’ 어때?`,zh:`叫“${n}”怎么样？`}[payload.language]));
    return options.find(line=>!previous.includes(line))||options.find(line=>line!==previous.at(-1));
  }
  // Preserve a concrete idea even if the entire line was an invented memory.
  const prop=creativeProps.slice(0,5).findIndex(pattern=>pattern.test(reply));
  const ideas={
    en:['a paper sandwich with a bite cut out','a little loaf made of clay','an empty cup with a painted ripple','a coffee cup small enough for a thimble','a ticket that admits one bicycle','a tiny handwritten label'],
    ko:['한입 베어 문 모양의 종이 샌드위치','찰흙으로 빚은 작은 빵','물결을 그려 넣은 빈 컵','골무만 한 커피잔','자전거 한 대용 입장권','손으로 쓴 조그만 표찰'],
    zh:['缺了一口的纸三明治','捏成小面包的陶土','杯底画着涟漪的空杯子','顶针那么小的咖啡杯','一张只许自行车入场的门票','一枚手写的小标签']
  };
  const items=ideas[payload.language],start=prop<0?5:prop;
  const options=items.map((_,i)=>items[(start+i)%items.length]).map(idea=>({en:`I’m picturing ${idea}.`,ko:`나라면 ‘${idea}’ 하나를 상상해 볼래.`,zh:`我想到的是${idea}。`}[payload.language]));
  return options.find(line=>!previous.includes(line))||options.find(line=>line!==previous.at(-1));
}

export function reviewSpokenObservation(reply,payload,{silent=false,creative=false,explanation=false}={}) {
  if(creative)reply=reviewCreativeReply(reply,payload,explanation);
  // Wordplay about a real bell gives no evidence of another rider's intent.
  const rider=payload.messages.at(-1)?.content||'';
  if(trafficSignal.test(rider)&&(definitiveSignal.test(reply)||(signalMeaning.test(rider)&&!imagined.test(reply)))){
    if(silent)return '';
    const line={
      en:"I can't tell what the other rider meant. If I gave the bell a voice, I'd imagine a little hello.",
      ko:'벨을 울린 뜻까지는 내가 알 수 없어. 벨에 목소리를 붙인다면 작은 인사처럼 상상할래.',
      zh:'我不知道对方为什么打铃。要给车铃配句台词，我倒觉得像是在说“嘿，你好呀”。'
    }[payload.language];
    const alternate={
      en:'Only the person ringing it knows. In my little version, the second ding answers the first one.',
      ko:'왜 울렸는지는 울린 사람만 알겠지. 내 상상 속에서는 두 번째 소리가 첫 번째 소리에 대답하는 거야.',
      zh:'打铃的人才知道原意。要当成小故事，我会想象第二声是在回答第一声。'
    }[payload.language];
    const previous=payload.messages.findLast(m=>m.role==='assistant'&&(m.content===line||m.content===alternate));
    return previous?.content===line?alternate:line;
  }
  const sentences=reply.split(/(?<=[。！？.!?])(?=\s|\p{Script=Han}|\p{Script=Hangul})|\n+/u);
  const kept=sentences.filter(sentence=>!unsupported(sentence,payload));
  if(kept.length===sentences.length)return reply;
  if(silent)return '';
  if(kept.some(sentence=>sentence.trim()))return kept.map(sentence=>sentence.trim()).filter(Boolean).join(payload.language==='zh'?'':' ');
  return {
    en:"I can only go by what you've shared with me here.",
    ko:'지금은 네가 들려준 얘기만 알 수 있어.',
    zh:'我只能按你刚才告诉我的来聊。'
  }[payload.language];
}
