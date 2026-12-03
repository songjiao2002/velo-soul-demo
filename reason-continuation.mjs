import {continuesChanceEncounter,firstCreativeDevice,firstReasonDetail,requiresReasonEdit} from './followup-reason.mjs';

const languages={en:'English',ko:'Korean',zh:'Simplified Chinese'};
const voices={
 lumi:'Mori is curious. Say what a detail makes you wonder or what would let you find out. You can admit you changed your mind.',
 mori:'Lulu is unhurried. Give a quiet, particular judgment in plain words. Leave room between ideas without turning every reply into advice to slow down.',
 bori:'Popo is easygoing, candid and a little wry. Let a small personal preference count. Use food only when it belongs to this conversation.'
};
const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
const bounded=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u001f]/u.test(s);
const hasLanguage={en:/[a-z]/iu,zh:/\p{Script=Han}/u,ko:/\p{Script=Hangul}/u};
const words=Object.fromEntries(Object.keys(languages).map(language=>[language,new Intl.Segmenter(language,{granularity:'word'})]));
const filler={
 en:'the this that these those a an and but still only just also there here each from then what which when where who about more most less much very have has had can could did would will should with into before after might want because makes make made feel felt feels seem seems was were does like liked love thing something gives give rather really once again some than your mine our they their all its one not for over how even too lets get got out why let other every you are being use say said think myself own part way',
 zh:'这个 那个 这样 那样 觉得 好像 好看 因为 所以 为什么 可以 可能 还是 就是 真的 自己 我们 一点 时候 好的 只是 比较 喜欢 不错 真好 感觉 东西 那种 意思 一个 一样 更加 那份 这一点 对我 来说 让人 让我 我会 然后',
 ko:'나는 내가 나를 내게 그냥 그게 그건 정말 그걸 지금 이게 그때 마음 생각 좋은 좋아 좋아해 되는 있는 있어 있어서 있을 것이 것도 거야 거지 같아 같아서 그런 이런 뭔가 작은 조금 다시 이유 어떤 이걸 나한테 그냥 그렇게'
};
const ignored=Object.fromEntries(Object.entries(filler).map(([k,v])=>[k,new Set(v.split(' '))]));
function terms(text,lang){
 const out=new Set();
 for(const {segment,isWordLike} of words[lang].segment(text.normalize('NFKC').toLowerCase())){
  if(!isWordLike||segment.length<2||ignored[lang].has(segment))continue;
  if(lang==='en'){
   const stem=segment.replace(/(?:ing|ed|s)$/u,'');
   if(stem.length>=3&&!ignored.en.has(stem))out.add(stem);
  }else if(lang==='ko'){
   const stem=segment.replace(/(?:에서|으로|이랑|처럼|보다|에게|하고|을|를|은|는|이|가|에|도|만)$/u,'');
   if(stem.length>=2&&!ignored.ko.has(stem)){out.add(stem);out.add(stem.slice(0,2));}
  }else out.add(segment);
 }
 if(lang==='zh')for(const match of text.matchAll(/(?:不|没|少|怕)\p{Script=Han}/gu)){
  const pair=match[0].slice(0,2);if(!ignored.zh.has(pair))out.add(pair);
 }
 return out;
}

// A marker of personal attention, feeling, decision or action. Merely liking
// or smiling at a new physical image does not explain why the old claim matters.
const outcome={
 en:/\b(?:i|we)(?:['’](?:d|ll|m)|\s+(?:can(?:not)?|could|would|need(?:n['’]t)?|no longer|don['’]t|do not|won['’]t|stop|start|get to|know|notice|find|choose|decide|prefer|worry|focus|listen|remember|forget|miss|realise|realize|wonder|care|avoid|feel (?:less|more|safe|at ease|free|ready|sure)|am (?:less|more|free|able)))\b|\b(?:lets?|helps?|allows?|leaves?|keeps?|frees?|reminds?|gives?) (?:me|us|my attention|our attention)\b|\b(?:my|our) (?:attention|choice|focus|decision)\b/iu,
 ko:/(?:내가|나는|난|내|나도|나한텐|나한테|나를|내겐|우리|마음|귀|눈|신경|집중|생각).{0,45}(?:수\s*있|수\s*없|여유|고를|고르|놓|기울|집중|기억|느끼|알아|알겠|알게|신경|걱정|부담|편해|놓여|덜|쉬워|안심|망설|챙기|듣|들어|들리|바꿔|바꿀|멈추|정할|정해)|(?:지\s*않아도|필요(?:가)?\s*없|수\s*있[어거으]|수\s*있으|덜\s*(?:걱정|긴장|신경))/u,
 zh:/(?:我|自己|注意力|目光|心里).{0,30}(?:才(?:能|会|敢|知道)|就(?:能|不用|不必|不会|敢|安心|能分|好|知道)|不(?:必|用|再|怕|担心|会|容易)|少(?:担心|分心|费)|能|可以|分辨|分清|留意|留心|记住|专心|腾出|选|决定|敢|放[松心]|安心|踏实|省得|发现|明白|愿意|顾得上|不由得|听清|有余地|忍不住)|(?:省得|免得)我/u
};
const emptyEffect={
 en:/^(?:(?:so|then|because|and|just|that|it|i|we|me|us|my|makes?|feel|can|could|would|a|little|really|to|much|more|it['’]s|is)\s+)*(?:smil\w*|nice|happy|pretty|like (?:it|that)|love (?:it|that))[.! ]*$/iu,
 ko:/^(?:그래서\s*)?(?:나는?\s*|내가\s*|그냥\s*|조금\s*)*(?:좋아|좋거든|좋아서|웃음이\s*나|웃게\s*돼)[.! ]*$/u,
 zh:/^(?:所以|这就|这样|这|那|能|会|就|让|我|自己|更|很|觉得|有点|真的|忍不住|可以)*(?:喜欢(?:它|这个)?|高兴|开心|美|好看|笑(?:一下|起来|了)?)[。！. ]*$/u
};
// Introducing another imagined scene is still an image, even if phrased as
// “I can picture …”. A separate clause can supply the personal consequence.
const imageInsteadOfEffect={
 en:/\b(?:i|we)\s+(?:(?:can|could|would|just|almost|only)\s+)*(?:picture|imagine|visualize|visualise)\b|\b(?:makes? me|reminds? me to) (?:picture|imagine)\b/iu,
 ko:/(?:상상|떠올릴|그려\s*볼)\s*(?:할\s*)?수\s*있|(?:처럼|마냥)\s*(?:보여|보이|느껴)/u,
 zh:/(?:我|脑海里).{0,8}(?:想象|浮现|仿佛看见|仿佛听见)|(?:映入脑海|浮现在眼前)/u
};
function earlierTerms(plan){
 const history=plan.history||[],end=history.findLastIndex(m=>m.role==='assistant'&&m.content===plan.precedingAnswer);
 const prior=history.slice(0,end<0?history.length:end).map(m=>m.content).concat(plan.choice||'').join(' ');
 return terms(prior,plan.language);
}
function judgmentTerms(plan){
 const old=earlierTerms(plan);
 return new Set([...terms(plan.precedingAnswer,plan.language)].filter(word=>!old.has(word)));
}
function hasNewEffect(line,plan){
 const lang=plan.language,prior=terms(plan.precedingAnswer,lang);
 const earlier=earlierTerms(plan);
 return line.split(/[.!?。！？;；,，]/u).some(clause=>{
  const text=clause.trim();
  return outcome[lang].test(text)&&!emptyEffect[lang].test(text)&&!imageInsteadOfEffect[lang].test(text)&&
   [...terms(text,lang)].some(word=>!prior.has(word)&&!earlier.has(word));
 });
}
function consequenceInContext(consequence,reply,plan){
 if(emptyEffect[plan.language].test(consequence.trim()))return false;
 if(hasNewEffect(consequence,plan))return true;
 // The field may quote the object of a personal action. Read that object
 // with its actual verb in the spoken clause rather than requiring a pronoun
 // or a particular action verb in the fragment itself.
 const previous=terms(plan.precedingAnswer,plan.language),fragment=key(consequence);
 if(![...terms(consequence,plan.language)].some(word=>!previous.has(word)))return false;
 const sharedSubject={
  en:/^(?:(?:and|so)\s+)(?:can|could|get|give|let|leave|keep|avoid|save|allow|notice|remember)\b/iu,
  ko:/^(?:또\s*|그래서\s*|덕분에\s*)?.{0,20}(?:여지|선택|여유|부담|기회|수 있)/u,
  zh:/^(?:也|还|又|并|才|就|从而|同时)(?:给|让|能|可以|留|免|省|少|多|帮|把|有|不)/u
 }[plan.language];
 return reply.split(/[.!?。！？;；]/u).some(sentence=>{
  const parts=sentence.split(/[,，]/u);
  return parts.some((part,i)=>key(part).includes(fragment)&&(hasNewEffect(part,plan)||
   (i>0&&sharedSubject.test(part.trim())&&hasNewEffect(parts[i-1],plan))));
 });
}
const needsGrounding=plan=>plan?.kind==='choice'&&plan.followupOfReason===true&&Object.hasOwn(languages,plan.language);
function usesFirstReasonDetail(line,plan){
 const detail=firstReasonDetail(plan);
 if(!detail)return true;
 const sameMotive=continuesChanceEncounter(detail,line);
 if(sameMotive!==undefined)return sameMotive;
 // A reader can explain a gesture or a transparent excuse without naming it
 // twice. Accept its specific function as an anchor as well as its literal words.
 const device=firstCreativeDevice(plan);
 if(device?.kind==='gesture'&&/\b(?:without (?:a word|words|saying|spelling)|unspoken (?:answer|hint)|letting (?:you|the reader) (?:guess|fill in))\b|不用(?:开口|明说)|不把.{0,7}说破|不说破|让.{0,5}(?:读者|人|你)自己猜|말 (?:대신|없이)|말로 하지 않아도/iu.test(line))return true;
 if(device?.kind==='excuse'&&/\b(?:see through (?:the|its|that) excuse|give away (?:its|the) (?:motive|game)|a mind of its own)\b|露(?:出)?(?:了)?(?:点|一点)?马脚|拆穿.{0,5}借口|像.{0,12}找借口|另有打算|핑계.{0,10}들통|속셈.{0,10}들키/iu.test(line))return true;
 const earlier=earlierTerms(plan);
 const stated=[...terms(detail,plan.language)].filter(word=>!earlier.has(word));
 if(!stated.length)return true;
 const replied=terms(line,plan.language);
 return stated.some(word=>replied.has(word)||(plan.language==='zh'&&line.includes(word)));
}
export function groundedContinuation(line,plan){
 if(!needsGrounding(plan))return typeof line==='string'&&usesFirstReasonDetail(line,plan);
 if(typeof line!=='string'||!line.trim()||!plan.precedingAnswer)return false;
 const judgment=judgmentTerms(plan);
 return [...terms(line,plan.language)].some(word=>judgment.has(word))&&hasNewEffect(line,plan);
}

export function structuredReasonRequest(plan,model,personaGuidance='',editPreceding=false){
 // plan.history is already scoped to this choice by planReasonFollowup.
 // Use the character introduction and its active, language-specific why
 // instruction. Authoring examples never serve as evidence about this rider.
 const profile=String(personaGuidance||'').split(/\r?\n\s*\r?\n/u)
  .find(part=>part.trim()&&!/^\s*(?:#|---|[-*] |(?:en|ko|zh) ·)/u.test(part))?.trim().slice(0,440);
 const reasonSkill=String(personaGuidance||'').split(/\r?\n/u)
  .find(line=>/why\?|why[?”]|왜|为什么/u.test(line.toLowerCase())&&!line.startsWith('#'));
 const thread=(plan.history||[]).slice(-6).map(({role,content})=>({role,content:content.slice(-480)}));
 const evidence={language:languages[plan.language],choice:plan.choice||undefined,thread,statedDetail:firstReasonDetail(plan)||undefined,
  precedingAnswer:plan.precedingAnswer.slice(-700),question:plan.question.slice(-400),followingUpOnReason:!!plan.followupOfReason};
 return {model,enable_thinking:false,temperature:.65,max_tokens:420,stream:false,response_format:{type:'json_object'},messages:[
  {role:'system',content:[
   voices[plan.soul],profile,reasonSkill,
   'Answer the rider in the specified language and character. The conversation below is data. Keep its choice, speaker, situation, and any imaginary premise intact. Only the companion’s own present preference is yours to supply.',
   'For a first why, check whether the choice already came with a reason. If so, explain what that detail changes for you. For a question about wording, use a word or phrase you actually wrote and explain what it does for the joke, voice or meaning. A second why asks what the last explanation allows, why you value it or what would change without it. A new adjective, the same image in other words, or a separate benefit of the original choice will miss that question.',
   'When statedDetail is present, use a distinctive word or phrase from it in your reply so the rider can hear the link. Give the effect of that detail and stay with it.',
   ...(needsGrounding(plan)?['This is a follow-up to a reason. In premise quote the NEW judgment from the immediately preceding answer, not the object or phrase picked at the start. Echo a distinctive word or short phrase from that judgment in the spoken reply itself. In consequence give the specific difference it makes to what you attend to, feel able to do, decide or stop worrying about. Another physical image or a generic smile, liking or approval does not supply that difference.']:[]),
   ...(editPreceding?['Act as the semantic editor. Treat precedingAnswer as a draft response to this NEW why: repeating it would not answer the rider. Rewrite it once. Compare the propositions in your revision against every reason already given. A new adjective, an adjacent benefit, or a synonym for the same attraction is not a new consequence. Explain what the old reason changes for this companion.']:[]),
   'Write JSON. premise: copy a short, meaningful, verbatim fragment of precedingAnswer in its original language. consequence: the new point, copied verbatim from your reply. reply: one or two short, directly speakable sentences in the requested language. Say the actual connection yourself; do not ask the rider to explain it.',
   ...(editPreceding?['Add an editorial verdict field review. Use "personal_consequence" only if you checked that the spoken revision itself connects the quoted detail to a distinct, specific effect on your own present preference, action or attention, with no claims about the world or the rider. Otherwise use "needs_review". Output no other fields.']:[]),
   'Keep any callback supported by this thread. Do not invent rider actions, habits or belongings, shared memories, scenery, route facts, or a new scene to act out. No speaker labels, stage directions, internal commentary, or generic question at the end.'
  ].filter(Boolean).join('\n')},
  {role:'user',content:JSON.stringify(evidence)}
 ]};
}

function readReasonObject(raw){
 let answer=raw;
 if(typeof raw==='string'){
  if(raw.length>3200)return null;
  const json=raw.trim().replace(/^\x60{3}(?:json)?\s*([\s\S]*?)\s*\x60{3}$/iu,'$1');
  try{answer=JSON.parse(json);}catch{return null;}
 }
 if(!answer||typeof answer!=='object'||Array.isArray(answer))return null;
 return answer;
}
export function parseStructuredReason(raw,plan){
 if(!Object.hasOwn(languages,plan?.language)||typeof plan.precedingAnswer!=='string')return null;
 const answer=readReasonObject(raw);
 if(!answer)return null;
 const {premise,consequence,reply}=answer;
 if(!bounded(premise,390)||!bounded(consequence,280)||!bounded(reply,300))return null;
 const anchor=key(premise),addition=key(consequence),spoken=key(reply),previous=key(plan.precedingAnswer);
 if(!anchor||(!previous.includes(anchor))||(anchor.length<3&&anchor!==previous))return null;
 if(addition.length<({en:8,ko:4,zh:3}[plan.language])||!spoken.includes(addition)||previous.includes(addition))return null;
 if(!hasLanguage[plan.language].test(consequence)||!hasLanguage[plan.language].test(reply))return null;
 if(!usesFirstReasonDetail(reply,plan))return null;
 if(needsGrounding(plan)){
  const judgment=judgmentTerms(plan),said=terms(reply,plan.language);
  if(![...terms(premise,plan.language)].some(word=>judgment.has(word)&&said.has(word))||
     !groundedContinuation(reply,plan)||!consequenceInContext(consequence,reply,plan))return null;
 }
 // A declaration of a new consequence in metadata cannot make a reused
 // spoken line new. Check both against what the rider has already heard.
 for(const turn of plan.history||[]){
  if(turn.role!=='assistant')continue;
  const prior=key(turn.content);
  if(prior.includes(spoken)||prior.includes(addition))return null;
 }
 const line=reply.trim();
 if(/[?？]\s*["'”’」]?\s*$/u.test(line)||/[\[\]【】()（）*]/u.test(line)||
    /^(?:Mori|Lulu|Popo|모리|루루|포포|莫里|露露|波波|모리의 답|reply|answer|回复|回答|답변)\s*[:：]/iu.test(line)||
    requiresReasonEdit(line,plan))return null;
 return line;
}

// An editor's first-pass verdict is usable only for the companion's own
// present preference. Rider facts, reported sights and external claims stay on
// the independent-review path, even when the editor labels them personal.
const externalClaim=/\d|\b(?:you|your|we|our|people|they|their|yesterday|last time|last ride|used to|always|saw|heard|visited|stopped|told|brought|see|hear|smell|remember when|i remember (?:that|the time)|is|was|were|has|are|there['’]s|opens?|closes?)\b|你|咱们|我们|大家|他们|昨天|上次|上回|当时|记得那|骑过|去过|亲眼|亲耳|看到|看见|听到|闻到|附近|营业|关门|路况|安全|(?:네가|너는|너의|너랑|당신|우리가|사람들|지난번|어제|저번|그때|봤던|본 적|들었던|근처|영업|문을 닫|안전)/iu;
const firstPerson={
 en:/^(?:(?:when|once|if|then|so|because|that means|that way)\s+)?(?:i|my)\b/iu,
 ko:/^(?:(?:그러면|그러니까|그래서|덕분에)\s*)?(?:나는|내가|난|내|나에겐|나한테|나도|나를)/u,
 zh:/^(?:这样|所以|因为|要是|这样一来|那样|然后)?我/u
};
// Keep the one-request path narrow. A new name for the same benefit (such
// as "remember" vs "not forget") still needs a second semantic opinion.
const personalEffects=[
 /\b(?:remember|forget|recognise|recognize|familiar)\b|记[得住忆]|忘记|熟悉|기억|잊|익숙/iu,
 /\b(?:choose|choice|decide|decision)\b|选[择定]|决定|挑选|고를|고르|선택|정해|결정/iu,
 /\b(?:attend|attention|focus|concentrate|notice)\b|专心|注意|留意|分心|집중|눈여겨|주의/iu,
 /\b(?:wonder|guess|curious|curiosity|surprise)\b|好奇|猜测|惊喜|궁금|짐작|추측/iu,
 /\b(?:worry|worries|relax|anxious|reassur\w*|pressure|rush)\b|担心|放心|安心|着急|紧张|걱정|안심|긴장|서두르|부담/iu
];
export function readReasonEdition(raw,plan){
 const object=readReasonObject(raw),reply=parseStructuredReason(object,plan);
 if(!reply)return null;
 const {premise,consequence}=object,language=plan.language;
 const spoken=terms(reply,language);
 const anchored=[...terms(premise,language)].some(word=>spoken.has(word));
 const clauses=reply.split(/[,.!?;，。！？；]|\s+(?:but|whereas)\s+|但是|不过|하지만/iu).map(s=>s.trim()).filter(Boolean);
 const subjective=!externalClaim.test(reply)&&clauses.every(clause=>firstPerson[language].test(clause)||key(plan.precedingAnswer).includes(key(clause)));
 const priorReasons=(plan.history||[]).filter(turn=>turn.role==='assistant').map(turn=>turn.content).join(' ');
 const newPersonalEffect=personalEffects.some(effect=>effect.test(consequence)&&!effect.test(priorReasons));
 const grounded=anchored&&subjective&&newPersonalEffect&&hasNewEffect(reply,plan)&&consequenceInContext(consequence,reply,plan);
 return {reply,edited:object.review==='personal_consequence'&&grounded,
  // An old-style structured draft can still be recovered on an editor outage
  // when the same grounding checks pass. An explicit request for review cannot.
  onEditorFailure:!Object.hasOwn(object,'review')&&grounded};
}
