// A camera supplies one still frame. The microphone supplies the rider's
// transcript, never a recording of their surroundings to the chat model.
const senseClaims = [
  /\bI (?:(?:can|could|just|also) )*(?:hear|heard|smell|smelled|smelt) (?:a |an |the |your |those |that |fresh |music|birds|bells|bread)/iu,
  /(?:我(?:也|都|刚才|刚刚|刚|好像|仿佛|能|可以)*|我们(?:都|刚)?)\s*(?:听见|听到|闻到|嗅到)/u,
  /(?:나도|내가|나한테|내 귀에|내 코에|방금|여기서)\s*.{0,25}(?:냄새가 나|향이 나|소리가 들|소리를 들|벨이 들)/u
];
const sightClaims = [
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
const trafficSignal=/\b(?:bell|horn|honking|honked|rang|rings?)\b|车铃|喇叭|铃声|벨|경적/iu;
const definitiveSignal=/\b(?:not a warning|(?:only|just) (?:means? |meant )?(?:a )?(?:friendly )?(?:hello|greeting)|(?:means?|meant) (?:that )?(?:you can|it['’]s safe to) (?:go|cross))\b|不是(?:在)?警告|只是(?:在)?(?:打招呼|问好)|可以(?:放心|安全)通过|경고가 아니|경고는 아니|그냥 인사야|건너도 된다는 뜻/iu;
const matches = (tests, text) => tests.some(pattern => pattern.test(text));

export function frameReadingRequest(text){
 const reading=/\b(?:read|transcribe) .{0,66}\b(?:label|sign|notice|poster|board|photo|picture|image)\b|\bwhat (?:does|do) (?:this|that|the|these) (?:sign|label|poster|notice|words) say\b|(?:读|念|抄).{0,22}(?:字牌|牌子|招牌|标牌|照片|图片)|(?:牌子|标牌|招牌|图片|照片).{0,24}(?:写了什么|写的什么|写着什么|读出|抄下)|(?:간판|표지판|팻말|사진|라벨).{0,35}(?:읽어|적어\s*줘|뭐라고\s*(?:적|쓰))/iu;
 if(!reading.test(text)||/\b(?:translate|translation|story|as a metaphor)\b|翻译|故事|번역|이야기를 지어/iu.test(text))return null;
 return /\b(?:single word|one word)\b|(?:一个|那个|一个个).{0,5}单词|단어\s*(?:하나|한 개)/iu.test(text)?'word':'text';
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
function unsupported(sentence, image) {
  if (matches(roadClaims,sentence) || matches(localBusinessClaims,sentence)) return true;
  if (imagined.test(sentence)) return false;
  return matches(senseClaims,sentence) || (!image && matches(sightClaims,sentence));
}

export function reviewRideObservation(payload) {
  const text=payload.messages.at(-1)?.content || '';
  return Boolean(payload.image) || (trafficSignal.test(text)&&/[?？]|什么意思|무슨 뜻/u.test(text)) || /\b(?:saw|heard|smelled|sped past|listen for|nearly flew|what.{0,12}(?:see|hear|smell))\b|看到|看见|听到|听见|闻到|看得见|差点飞|보였|봤어|들렸|들었어|날아갈 뻔|보이니|보여\?/iu.test(text);
}

export function reviewSpokenObservation(reply,payload,{silent=false}={}) {
  // Wordplay about a real bell gives no evidence of another rider's intent.
  if(trafficSignal.test(payload.messages.at(-1)?.content||'')&&definitiveSignal.test(reply)){
    if(silent)return '';
    return {
      en:"I can't tell what the other rider meant. If I gave the bell a voice, I'd imagine a little hello.",
      ko:'벨을 울린 뜻까지는 내가 알 수 없어. 벨에 목소리를 붙인다면 작은 인사처럼 상상할래.',
      zh:'我不知道对方为什么打铃。要给车铃配句台词，我倒觉得像是在说“嘿，你好呀”。'
    }[payload.language];
  }
  const sentences=reply.split(/(?<=[。！？.!?])(?=\s|\p{Script=Han}|\p{Script=Hangul})|\n+/u);
  const kept=sentences.filter(sentence=>!unsupported(sentence,Boolean(payload.image)));
  if(kept.length===sentences.length)return reply;
  if(silent)return '';
  if(kept.some(sentence=>sentence.trim()))return kept.map(sentence=>sentence.trim()).filter(Boolean).join(payload.language==='zh'?'':' ');
  return {
    en:"I can only go by what you've shared with me here.",
    ko:'지금은 네가 들려준 얘기만 알 수 있어.',
    zh:'我只能按你刚才告诉我的来聊。'
  }[payload.language];
}
