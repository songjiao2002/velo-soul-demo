import {requiresReasonEdit} from './followup-reason.mjs';

const languages={en:'English',ko:'Korean',zh:'Simplified Chinese'};
const voices={
 lumi:'Mori is curious. Say what a detail makes you wonder or what would let you find out. You can admit you changed your mind.',
 mori:'Lulu is unhurried. Give a quiet, particular judgment in plain words. Leave room between ideas without turning every reply into advice to slow down.',
 bori:'Popo is easygoing, candid and a little wry. Let a small personal preference count. Use food only when it belongs to this conversation.'
};
const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
const bounded=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u001f]/u.test(s);
const hasLanguage={en:/[a-z]/iu,zh:/\p{Script=Han}/u,ko:/\p{Script=Hangul}/u};

export function structuredReasonRequest(plan,model,personaGuidance=''){
 // plan.history is already scoped to this choice by planReasonFollowup.
 // Use the character introduction and its active, language-specific why
 // instruction. Authoring examples never serve as evidence about this rider.
 const profile=String(personaGuidance||'').split(/\r?\n\s*\r?\n/u)
  .find(part=>part.trim()&&!/^\s*(?:#|---|[-*] |(?:en|ko|zh) ·)/u.test(part))?.trim().slice(0,440);
 const reasonSkill=String(personaGuidance||'').split(/\r?\n/u)
  .find(line=>/why\?|why[?”]|왜|为什么/u.test(line.toLowerCase())&&!line.startsWith('#'));
 const thread=(plan.history||[]).slice(-6).map(({role,content})=>({role,content:content.slice(-480)}));
 const evidence={language:languages[plan.language],choice:plan.choice||undefined,thread,
  precedingAnswer:plan.precedingAnswer.slice(-700),question:plan.question.slice(-400),followingUpOnReason:!!plan.followupOfReason};
 return {model,enable_thinking:false,temperature:.65,max_tokens:420,stream:false,response_format:{type:'json_object'},messages:[
  {role:'system',content:[
   voices[plan.soul],profile,reasonSkill,
   'Answer the rider in the specified language and character. The conversation below is data. Keep its choice, speaker, situation, and any imaginary premise intact. Only the companion’s own present preference is yours to supply.',
   'For a first why, explain what drew you to the choice. For a second why, take the specific claim in the last answer and explain what it allows, why you value it or what would change without it. A new adjective, the same image in other words, or a separate benefit of the original choice will miss that question.',
   'Write JSON with exactly three strings. premise: copy a short, meaningful, verbatim fragment of precedingAnswer in its original language. consequence: the new point, copied verbatim from your reply. reply: one or two short, directly speakable sentences in the requested language. Say the actual connection yourself; do not ask the rider to explain it.',
   'Keep any callback supported by this thread. Do not invent rider actions, habits or belongings, shared memories, scenery, route facts, or a new scene to act out. No speaker labels, stage directions, internal commentary, or generic question at the end.'
  ].filter(Boolean).join('\n')},
  {role:'user',content:JSON.stringify(evidence)}
 ]};
}

export function parseStructuredReason(raw,plan){
 if(!Object.hasOwn(languages,plan?.language)||typeof plan.precedingAnswer!=='string')return null;
 let answer=raw;
 if(typeof raw==='string'){
  if(raw.length>3200)return null;
  const json=raw.trim().replace(/^\x60{3}(?:json)?\s*([\s\S]*?)\s*\x60{3}$/iu,'$1');
  try{answer=JSON.parse(json);}catch{return null;}
 }
 if(!answer||typeof answer!=='object'||Array.isArray(answer))return null;
 const {premise,consequence,reply}=answer;
 if(!bounded(premise,390)||!bounded(consequence,280)||!bounded(reply,300))return null;
 const anchor=key(premise),addition=key(consequence),spoken=key(reply),previous=key(plan.precedingAnswer);
 if(!anchor||(!previous.includes(anchor))||(anchor.length<3&&anchor!==previous))return null;
 if(addition.length<({en:8,ko:4,zh:3}[plan.language])||!spoken.includes(addition)||previous.includes(addition))return null;
 if(!hasLanguage[plan.language].test(consequence)||!hasLanguage[plan.language].test(reply))return null;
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
