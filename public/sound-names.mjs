import {asksAboutName} from './name-followup.mjs';

const clean=text=>text.normalize('NFKC').trim().replace(/[.!?。！？]+$/u,'').trim();
const same=(a,b)=>clean(a).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')===clean(b).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const echoEn=/^(?:clang|clank|clink|clack|click|pong|ping|ding|ting|tink|plink|plonk|tick|tock|tap|knock|jingle|rattle|rustle|scratch|swish|whoosh|whirr|buzz|snap|zip|squeak|chirp|toot|thud|drip|boing|flap)$/u;
const echoZh=/^(?:叮当|咔嗒|咔哒|咔嚓|沙沙|唰|嗡|叮|嗒|咚|啪|吱|哗|嚓|铛)$/u;
const echoKo=/^(?:사각|바삭|짤랑|딸랑|달각|찰칵|딸깍|딱|톡|탁|똑|쏙|삭|쓱|쨍|윙|삐걱)$/u;
const nameObjectEn=/^(?:(?:bike|bicycle|desk|door|wind|paper|key|pencil) )?[a-z]{2,16}$/u;
const nameObjectZh=/^[\p{Script=Han}]{1,7}$/u;
const nameObjectKo=/^(?:자전거 |연필 |종이 |내 )?[가-힣]{1,8}$/u;
const blocked=/\b(?:never|only|without|unless|except|avoid|not|don['’]t|instead|two names|traffic|emergency|pain|danger|brake|help me stop|safe|someone|person|people)\b|至少|不要|不能|只能|只要|别用|换成|不像|没有|故障|刹车|危险|求救|的人|피해|빼고|말고|대신|아닌|없이|하나만|고장|위험|브레이크|도와줘|사람/iu;

function evidence(target,object,echo,action,lang){
 const words=[target,object];
 const noun={en:nameObjectEn,ko:nameObjectKo,zh:nameObjectZh}[lang];
 if(words.some(word=>!noun.test(word)))return null;
 if(lang==='zh'&&words.some(word=>/的|或|想|希望|请|要|给|两个|让我|再来|而且/u.test(word)))return null;
 if(lang==='ko'&&words.some(word=>/같은|않는|라는|싶은|원하는|주세요/u.test(word)))return null;
 return {object,echo,action};
}
function enEvidence(s){
 s=s.toLowerCase();
 const request=s.match(/^(?:what (?:nick)?name would you give|what would you (?:call|name)|(?:please )?(?:name|nickname)) (?:a|an|this|that|my|our|the) (.+)$/u)||
   s.match(/^(?:please )?give (?:a|an|this|that|my|our|the) (.+?) a (?:nick)?name$/u);
 if(!request)return null;
 const form=request[1].match(/^(.+?) that (?:sounds like|goes|sounds) (.+)$/u)||
   request[1].match(/^(sound) of (.+)$/u);
 if(!form)return null;
 const [,target,description]=form;
 const sound=description.replace(/^[“"']([^“”"']+)[”"']$/u,'$1').match(/^([a-z]+)(?:(?:[- ]|, )\1)?$/u);
 if(sound&&echoEn.test(sound[1]))return evidence(target,target,sound[1],'', 'en');
 const contact=description.match(/^(?:a|an|the) ([a-z]+) (tapping|knocking|clicking|clinking|scratching|brushing|rattling) (?:on |against |in )?(?:a|an|the) ([a-z]+)$/u);
 if(!contact)return null;
 const echo={tapping:'tap',knocking:'knock',clicking:'click',clinking:'clink',scratching:'scratch',brushing:'swish',rattling:'rattle'}[contact[2]];
 return evidence(target,contact[3],echo,contact[2],'en');
}
function zhEvidence(s){
 const request=s.match(/^(?:请)?(?:帮我)?给(?:这个|这把|这只|我的)?(.+?)(?:起|取)(?:个|一个)?(?:名字|小名|外号|昵称)(?:吧)?$/u);
 if(!request)return null;
 const literal=request[1].match(/^(?:会|发出)?[“「"]?(.{1,8}?)[”」"]?(?:声|响|作响)的(.+?)$/u);
 if(literal){
  const echo=literal[1].replace(/^(.{1,3})\1$/u,'$1');
  // 沙沙 is itself a common sound word.
  const word=echoZh.test(literal[1])?literal[1]:echo;
  if(echoZh.test(word))return evidence(literal[2],literal[2],word,'','zh');
 }
 const contact=request[1].match(/^像([\p{Script=Han}]{1,6}?)(轻敲|敲打|敲|轻碰|碰|摩擦|擦过)([\p{Script=Han}]{1,6}?)(?:一样响|一样|那样响|般响)的(.+)$/u)||
  request[1].match(/^([\p{Script=Han}]{1,6}?)(轻敲|敲打|敲|轻碰|碰|摩擦|擦过)([\p{Script=Han}]{1,6}?)的(声音)$/u);
 if(!contact||!nameObjectZh.test(contact[1])||/不|没|或|才|给|想|要|的/u.test(contact[1]))return null;
 const echo=/敲/u.test(contact[2])?'叩':/碰/u.test(contact[2])?'叮':'沙沙';
 return evidence(contact[4],contact[3],echo,contact[2],'zh');
}
function koEvidence(s){
 const request=s.match(/^(.+?)(?:에|의|에게|한테)?\s*(?:이름|별명)(?:을|를)?\s*(?:하나\s*)?(?:지어|붙여)\s*줘$/u);
 if(!request)return null;
 const literal=request[1].match(/^([가-힣]{1,6})\s*(?:하는 |거리는 )?소리(?:가)?\s*나는 (.+)$/u);
 if(literal){
  const echo=literal[1].replace(/^(.{1,3})\1$/u,'$1');
  if(echoKo.test(echo))return evidence(literal[2],literal[2],echo,'','ko');
 }
 const contact=request[1].match(/^([가-힣]{1,8}?)(?:으)?로 ([가-힣]{1,8}?)(?:을|를) (두드리는|톡톡 치는|치는|긁는|문지르는) (?:소리(?:가)? 나는|것처럼 들리는) (.+)$/u)||
  request[1].match(/^([가-힣]{1,8}?)(?:으)?로 ([가-힣]{1,8}?)(?:을|를) (두드리는|톡톡 치는|치는|긁는|문지르는) (소리)$/u);
 if(!contact)return null;
 const echo=/긁|문질|문지/u.test(contact[3])?'사각':'톡';
 return evidence(contact[4],contact[2],echo,contact[3],'ko');
}
function source(prompt,lang){
 const line=clean(prompt);
 if(line.length>175||blocked.test(line))return null;
 return {en:enEvidence,zh:zhEvidence,ko:koEvidence}[lang](line);
}

const singleBeat=echo=>echo.replace(/^(.+)\1$/u,'$1');
function localChoice(soul,lang,{object,echo}){
 const tail=object.split(' ').at(-1);
 if(soul==='lumi'){
  if(lang==='en')return cap(tail)+' '+cap(echo);
  if(lang==='ko')return tail+echo;
  return tail+(echo.length===1?echo+echo:echo);
 }
 if(soul==='mori')return {en:'Little '+cap(echo),ko:echo+'이',zh:'小'+echo}[lang];
 if(lang==='en')return cap(echo)+'-'+cap(echo);
 return singleBeat(echo).repeat(2);
}
function firstReason(soul,lang,{echo,object},name){
 const tail=object.split(' ').at(-1);
 if(soul==='lumi')return {
  en:'I put “'+tail+'” next to “'+echo+'”. One gives me the thing, the other gives me a sound to try with my mouth.',
  ko:'‘'+tail+'’에 ‘'+echo+'’을 붙였어. 앞은 물건이고, 뒤는 입으로 흉내 내 볼 소리야.',
  zh:'我把你提到的“'+tail+'”放在前面，后面跟一个“'+echo+'”的响动。这样叫一声，就像给它配了音。'
 }[lang];
 if(soul==='mori')return {
  en:'I like what “Little” does to “'+echo+'”. It sounds like an affectionate nickname I could actually use.',
  ko:'소리를 흉내 낸 ‘'+echo+'’에 애칭처럼 ‘이’를 붙였어. 그렇게 부르면 좀 더 정이 가.',
  zh:'我给“'+echo+'”加了个“小”。这么一叫，就有点像在喊一个熟悉的小名。'
 }[lang];
 return {
  en:'I wanted “'+echo+'” twice. The second beat answers the first, so “'+name+'” is fun to say.',
  ko:'‘'+echo+'’을 한 번 더 붙였어. 앞 소리에 뒷소리가 대답하는 것 같아서 부르는 맛이 나.',
  zh:'我把“'+singleBeat(echo)+'”念了两遍。后一声像是在应前一声，这个名字叫起来就有点好玩。'
 }[lang];
}
const deeper={
 lumi:{en:'I like names that give you a clue. Pick one apart and you can guess what gave me the idea.',ko:'조금만 뜯어보면 내가 어디서 이름을 따왔는지 짐작할 수 있잖아. 그런 수수께끼가 좋아.',zh:'我喜欢名字里藏一条线索。你拆开看，就有机会猜中我当初是从哪儿想到它的。'},
 mori:{en:'An affectionate name makes it easier for me to talk to an ordinary thing. I like that little change.',ko:'애칭으로 부르면 평범한 물건에도 말을 한번 걸어 보고 싶어져. 난 그게 좋아.',zh:'有了小名，平常只会拿来用的东西，我也愿意跟它打个招呼。我喜欢这种感觉。'},
 bori:{en:'A name with a beat gives me a little game. I can say it or tap it out, and either way it’s still the same name.',ko:'박자가 있으면 이름 하나로 장난도 칠 수 있거든. 입으로 부르든 톡톡 두드리든 같은 이름이야.',zh:'带拍子的名字本身就能玩。用嘴叫一遍，再用手指敲一遍，两遍还能对上。'}
};

// Recover a previous model's English proposal only when the chosen word and
// its stated acoustic basis are identifiable. Later imagined events do not
// establish anything about the rider or their surroundings.
function previousModelChoice(line,cue,lang){
 if(lang!=='en')return null;
 const opening=line.match(/^(?:(?:in my imagined version, it goes like this\s*[—–-]|i(?:['’]d| would) (?:call|name) it)\s*)?[“"'*]*([a-z]+(?:-[a-z]+){0,3})[*”"']*\s*[,—–:]\s*(.+)$/isu);
 if(!opening)return null;
 const [,name,rationale]=opening;
 const first=rationale.split(/[.!?\n]/u,1)[0];
 if(!/\b(?:sound|beat|rhythm|concert|clatter|music|duet|charm|echo)\b/iu.test(first)||
  /\b(?:not (?!just\b)|never|rather than|instead of|actually|remember|yesterday|named (?:it )?after|you always|as a kid|i (?:once )?(?:heard|saw|used to))\b/iu.test(first))return null;
 const parts=name.toLowerCase().split('-').filter(w=>w!=='a');
 if(parts.length===2&&echoEn.test(parts[0])&&parts[1]===cue.object.split(' ').at(-1)){
  return {name,reason:'“'+cap(parts[0])+'” imitates the noise. “'+parts[1]+'” keeps the object from your comparison in the name.',next:deeper.lumi.en};
 }
 if(parts.length===2&&parts[0]!==parts[1]&&parts.every(w=>echoEn.test(w))){
  return {name,reason:'I put “'+parts[0]+'” before “'+parts[1]+'” so the first sound gets a playful answer. Try saying them in the opposite order.',next:'Changing the order lets me try out another version right away. I like a name I can still tinker with after I’ve picked it.'};
 }
 const repeatedSyllable=name.match(/^([bcdfghjklmnpqrstvwxyz]{0,2}[aeiou])\1$/iu);
 const rhythm=rationale.match(/^(?:because )?(?:(?:it['’]s got|it has|it echoes|i liked?) (?:that |the )?)[*“"']*([a-z]+)[-–]([a-z]+)[*”"']* (?:rhythm|beat|charm)\b/iu);
 if(!repeatedSyllable||!rhythm||!echoEn.test(rhythm[1])||!echoEn.test(rhythm[2]))return null;
 const syllable=repeatedSyllable[1];
 return {name,reason:'“'+syllable+'-'+syllable.toLowerCase()+'” takes two beats, like the “'+rhythm[1]+'-'+rhythm[2]+'” I meant. I wanted a name I could tap out.',next:'A beat leaves the other person a turn. I like the idea that someone could answer me just by tapping back.'};
}

const why={
 en:/^(?:(?:but|and) )?(?:why|why that (?:name|nickname)|why did you (?:pick|choose) it|why does that matter(?: to you)?|what makes that important(?: to you)?)$/iu,
 ko:/^(?:그럼 |근데 )?(?:왜|왜요|왜 그런[데가]|왜 그 이름이야|그게 (?:너한테 )?왜 중요해|왜 그게 중요해)$/u,
 zh:/^(?:那|那又|可是)?(?:为什么(?:呢|呀|啊)?|为什么这么选|为什么这么叫|为什么这对你重要|这(?:一)?点为什么(?:对你)?重要|这有什么重要的)$/u
};
const ordinary=/^(?:hello|hi|hey|let’s ride|안녕|안녕하세요|你好|嗨|好|ok(?:ay)?|i (?:want to go|am going) to seoul forest|서울숲에 가고 싶어|我想去首尔森林)$/iu;
const ongoingStyle=/\b(?:every (?:name|nickname)|all (?:names|nicknames)|(?:let['’]s|we should) (?:stick to|keep (?:using|all)|only use)|from now on|always|never use)\b|以后|今后|名字都|每个名字|앞으로|이름은 전부|이름은 항상|이름마다/iu;
function safeHistory(prior,lang,name){
 // Unparsed earlier rider turns may impose a length, theme, language or style
 // constraint. Admit only fully understood history, even if it costs a hit.
 return prior.every(m=>m.role==='assistant'?!same(m.content,name)&&!ongoingStyle.test(m.content):
  ordinary.test(clean(m.content))||Boolean(source(m.content,lang))||why[lang].test(clean(m.content))||asksAboutName(m.content));
}
function resolveChoice(soul,lang,prompt,spoken,prior){
 const cue=source(prompt,lang);
 if(!cue)return null;
 const name=localChoice(soul,lang,cue);
 if(same(name,spoken)&&safeHistory(prior,lang,name))return {name,reason:firstReason(soul,lang,cue,name),next:deeper[soul][lang]};
 if(!safeHistory(prior,lang,name))return null;
 return previousModelChoice(spoken,cue,lang);
}

const memoryConstraint=/\b(?:names?|nicknames?|syllables?|rhym(?:e|ing)|prefer|never|always|only|must|keep using|stick to|please use|don't|do not|no more|in (?:english|korean|chinese|french))\b|名字|起名|取名|小名|外号|音节|押韵|总要|一直用|不要|只用|只能|记住|偏好|별명|이름|음절|존댓말|반말|꼭|항상|앞으로|말아|하지 마|기억해/iu;
function relevantMemory(memory,soul,messages,lang){
 if(!Array.isArray(memory?.exchanges)||memory.soul&&memory.soul!==soul)return false;
 return memory.exchanges.some(exchange=>{
  if(typeof exchange?.user!=='string'||typeof exchange.reply!=='string')return false;
  const {user,reply}=exchange;
  if(messages.some((m,i)=>m.role==='user'&&same(m.content,user)&&messages[i+1]?.role==='assistant'&&same(messages[i+1].content,reply)))return false;
  if(source(user,lang))return messages.some(m=>m.role==='user'&&same(m.content,user));
  return memoryConstraint.test(user)||memoryConstraint.test(reply);
 });
}
export function soundNameReply({soul,language,messages,image,event,deviceMemory,context}={}){
 if(image||event||!Object.hasOwn(deeper,soul)||!Object.hasOwn(why,language)||!Array.isArray(messages)||
   !messages.length||messages.at(-1)?.role!=='user'||messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'))return null;
 const latest=messages.at(-1).content;
 if(relevantMemory(deviceMemory??context?.deviceMemory,soul,messages,language))return null;
 const isWhy=s=>why[language].test(clean(s))||asksAboutName(s);
 if(isWhy(latest)){
  const pair=messages.slice(-3);
  if(pair.length!==3||pair[0].role!=='user'||pair[1].role!=='assistant')return null;
  if(isWhy(pair[0].content)){
   const earlier=messages.slice(-5,-3);
   if(earlier.length!==2||earlier[0].role!=='user'||earlier[1].role!=='assistant')return null;
   const result=resolveChoice(soul,language,earlier[0].content,earlier[1].content,messages.slice(0,-5));
   if(!result||!same(pair[1].content,result.reason)||messages.some(m=>m.role==='assistant'&&same(m.content,result.next)))return null;
   return {reply:result.next,kind:'deeper',name:result.name};
  }
  const result=resolveChoice(soul,language,pair[0].content,pair[1].content,messages.slice(0,-3));
  if(!result||messages.some(m=>m.role==='assistant'&&same(m.content,result.reason)))return null;
  return {reply:result.reason,kind:'reason',name:result.name};
 }
 const cue=source(latest,language);
 if(!cue)return null;
 const name=localChoice(soul,language,cue);
 if(!safeHistory(messages.slice(0,-1),language,name))return null;
 return {reply:name+({en:'.',ko:'.',zh:'。'}[language]),kind:'name',name};
}
