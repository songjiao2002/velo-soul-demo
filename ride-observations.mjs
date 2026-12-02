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
const matches = (tests, text) => tests.some(pattern => pattern.test(text));
function unsupported(sentence, image) {
  if (matches(roadClaims,sentence) || matches(localBusinessClaims,sentence)) return true;
  if (imagined.test(sentence)) return false;
  return matches(senseClaims,sentence) || (!image && matches(sightClaims,sentence));
}

export function reviewRideObservation(payload) {
  const text=payload.messages.at(-1)?.content || '';
  return Boolean(payload.image) || /\b(?:saw|heard|smelled|sped past|listen for|nearly flew|what.{0,12}(?:see|hear|smell))\b|看到|看见|听到|听见|闻到|看得见|差点飞|보였|봤어|들렸|들었어|날아갈 뻔|보이니|보여\?/iu.test(text);
}

export function reviewSpokenObservation(reply,payload,{silent=false}={}) {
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
