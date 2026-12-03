// This is a formatting choice for a spoken creative answer. Directions,
// explanations and choices with material safety consequences need the full reply.
const protectedTopic=/\b(?:route|directions|navigate|destination|traffic|brak(?:e|es|ing)|crash|injur\w*|medical|pain|danger\w*|emergency|allerg\w*|safe(?:ty|r)?|job interview)\b|路线|导航|目的地|刹车|路况|受伤|过敏|危险|安全|急救|就医|面试|동선|길\s*안내|목적지|교통|브레이크|다쳤|위험|안전|응급|알레르기|면접/iu;
const explanation=/\b(?:why|how come|explain|compare|pros and cons|advantages|repeat (?:that|it)|say (?:that|it) again|translate|quote verbatim)\b|为什么|为何|解释|比较|优缺点|再说一遍|照原话|翻译|왜|설명|비교|장단점|다시 말|번역/iu;
const several=/\b(?:(?:two|three|four|five|six|seven|eight|nine|ten|\d+|several|multiple|both|some|a few|more than one|a couple of) (?:different )?(?:ideas|names|options|lines|choices|endings|alternatives|designs|versions|suggestions|reasons|sentences)|(?:give|list|suggest|offer|brainstorm) (?:me |us )?(?:options|alternatives|ideas|a list)|(?:and|plus|then|also) (?:a second|another)|one or two (?:lines|sentences))\b|(?:[两二三四五六七八九十几多]|\d+|不同|备选)\s*(?:种|个|条|句|套|版)(?:不同的)?(?:想法|名字|点子|结尾|方案|理由|说法|台词|答案)|再(?:给|加|来|写)(?:一|个)|另(?:加|附|给)|列出|都说说|(?:두|세|네|다섯|여러|몇|\d+)\s*(?:가지|개|문장|줄|결말|이름|후보)|하나\s*더|각각|전부|모두.{0,6}들려/iu;
const artistic=/\b(?:design|drawing|comic|cartoon|paper flag|flag design|banner|logo|poster|badge|nameplate|fictional|imaginary|pretend|make[- ]believe|in (?:our|my|the) story|poem|poetry|nickname|ending|caption|punchline|costume|mascot)\b|设计|画(?:的|画|了|幅|一幅)|漫画|纸旗|名牌|徽章|贴纸|海报|虚构|假装|想象|扮演|故事|诗句|外号|小名|结尾|台词|디자인|그림|만화|종이\s*깃발|이름표|배지|스티커|포스터|가상|상상|연극|역할극|시구|별명|결말|대사/iu;
const composeOne=/\b(?:write|give|make up|invent|pick|suggest|choose|draw|think of)\b.{0,50}\b(?:a|an|one|one[- ]line|one[- ]sentence|single)\s+(?:(?:short|funny|single|silly|new|food-related)\s+){0,2}(?:line|sentence|excuse|nickname|caption|title|ending|punchline|name|verse)\b|(?:写|编|想|给|取|起|挑|选).{0,24}(?:一句|一行|一个|个|一条).{0,12}(?:理由|假条|诗|外号|小名|昵称|名字|台词|结尾|题目|标题|标语)|(?:한\s*(?:줄|문장)|하나(?:만)?|한\s*가지).{0,22}(?:써|지어|붙여|골라|그려|정해)|(?:별명|대사|제목|결말)\s*(?:을|를)?\s*하나/iu;
const chooseDesign=/\b(?:would you (?:put|draw|pick|prefer|use|choose)|which (?:one|would you|should)|should (?:it|we|i) (?:be|use|use a|draw|pick)|vote for)\b.{0,110}\bor\b|\b(?:choose|pick|vote for) (?:just )?one\b|二选一|选一个|[？?]?[^。！？]{0,50}还是.{1,50}|둘\s*중|어느\s*쪽|뭐가\s*(?:나아|좋아)|(?:고를래|선택할래)/iu;
const continueWork=/\b(?:how would you (?:finish|end|complete) (?:it|that|this|the \w+)|what (?:comes|goes) (?:next|after that)|what would you call it)\b|(?:你会|帮我|你想|怎么).{0,8}(?:收尾|结尾|接下去|接下一句)|(?:다음\s*칸|마지막\s*줄|마무리).{0,12}(?:어떻게|뭐라고|그릴|쓸)/iu;
const roleInvite=/\b(?:want to|would you|will you) (?:be|play|like to be) (?:its|the|my|our) (?:deputy|sidekick|assistant|copilot|co-pilot)\b|(?:你(?:愿意|想不想|要不要)|能不能).{0,7}(?:当|演).{0,8}(?:副手|助手|搭档|副队长)|(?:조수|짝꿍|부대장).{0,7}(?:할래|될래|맡을래)/iu;
const literalMarkup=/\b(?:emoji|markdown|asterisks?)\b|表情符号|星号|이모지|마크다운/iu;
const quiet=/\b(?:stop talking|stay quiet|be quiet|don['’]t speak|say nothing)\b|安静|别再?说|不用说|조용히|말하지\s*마/iu;
const creativeOutput=/\b(?:excuse for (?:my|our|the) (?:lost|missing|forgotten)|nickname|caption|title|ending|punchline|verse)\b|(?:替|帮|给).{1,25}(?:忘带|丢了|落下).{0,18}请假|诗句|小名|昵称|外号|台词|结尾|标题|标语|별명|시구|대사|결말|제목/iu;
const referenceToWork=/\b(?:on it|for it|for the same|in the design|on the paper)\b|(?:画|写|用)在(?:它|这|那)|거기(?:에|다가)|그\s*그림에/u;

export function requestsSingleCreativeAnswer(payload){
  if(payload?.image||payload?.event||!Array.isArray(payload?.messages))return false;
  const message=payload.messages.at(-1);
  if(message?.role!=='user'||typeof message.content!=='string')return false;
  const current=message.content.trim();
  if(!current||protectedTopic.test(current)||several.test(current)||explanation.test(current)||literalMarkup.test(current)||quiet.test(current))return false;
  const previous=payload.messages.slice(0,-1).findLast(turn=>turn.role==='user')?.content||'';
  const currentScene=artistic.test(current);
  const inScene=currentScene||(!protectedTopic.test(previous)&&artistic.test(previous));
  if(composeOne.test(current))return inScene||creativeOutput.test(current);
  if(chooseDesign.test(current))return currentScene||(inScene&&referenceToWork.test(current));
  return inScene&&(continueWork.test(current)||roleInvite.test(current));
}

// Look for a second, independently offered idea only after a closed sentence.
// A mid-sentence contrast and the two halves of a quoted joke stay together.
const newOffer=/^(?:or (?:maybe|perhaps|instead|what if)\b|alternatively\b|wait[,—\s]+what if\b|or[,…]\s*(?:[“"‘']|maybe\b)|或者(?:说|也可以|换成|再)|要不(?:然|换|改|你让)|不过(?:我猜|你要是|你要真|如果)|아니면(?:\s|,)|혹은(?:\s|,)|또\s*다른\s*(?:방법|생각|후보)|그런데\s*내\s*생각엔)/iu;
const endOfSentence=/([.!?。！？][”’"'」』)）]*)\s*(?:[—–]+\s*)?/gu;
const setupOnly=/^(?:(?:sure|okay|here['’]s one|knock knock|好呀?|我想到了|알겠어|좋아)[,.!。！\s]*)+$/iu;
function quotesOpen(text){
  const words=text.replace(/(?<=\p{L})['’](?=\p{L})/gu,'');
  return ['"',"'"].some(mark=>(words.split(mark).length-1)%2!==0)||
    [['“','”'],['‘','’'],['「','」'],['『','』']].some(([left,right])=>words.split(left).length>words.split(right).length);
}
const emoji=/(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*)*)/gu;

export function singleCreativeAnswer(text){
  if(typeof text!=='string'||!text.trim()||protectedTopic.test(text))return text;
  const spoken=text.replace(/\*\*([^*\n]+)\*\*|(?<!\S)\*([^*\n]+)\*(?=[\s,.;:!?—]|$)/gu,(_,strong,em)=>strong??em)
    .replace(emoji,'').trim();
  for(const end of spoken.matchAll(endOfSentence)){
    const at=end.index+end[0].length;
    if(!newOffer.test(spoken.slice(at)))continue;
    const first=spoken.slice(0,end.index+end[1].length).trimEnd();
    if(first&&!setupOnly.test(first)&&!quotesOpen(first))return first;
  }
  return spoken||text;
}
