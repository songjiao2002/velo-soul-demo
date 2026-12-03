// A reason for a nickname stays about the preceding exchange even as GPS
// changes. Route choices, visual evidence and new constraints need a new turn.
const namingRequest=/^(?:what (?:nick)?name would you (?:give|pick|choose)|what would you (?:call|name)|(?:(?:can|could|would) you )?(?:give|suggest|pick|choose) .{0,40} (?:nick)?name)\b|(?:给|帮).{0,24}(?:起|取)(?:一?个)?(?:名字|外号)|(?:이름|별명)(?:을|를)?\s*.{0,15}(?:지어|지을|붙여|붙일)/iu;
const questions={
 en:'Why did you choose that name?',
 ko:'왜 그 이름을 골랐어?',
 zh:'为什么选这个名字？'
};
const sameQuestion=/^(?:why (?:that (?:nick)?name|(?:did|would) you (?:choose|pick|suggest) (?:that|this) (?:nick)?name)|(?:你)?(?:为什么|为何)(?:会|要)?(?:选|挑)(?:了)?(?:这个|那个)(?:名字|外号)|왜\s*그\s*(?:이름|별명)(?:을)?\s*(?:골랐어|골랐어요|선택했어|선택했어요))$/iu;
export function nameFollowupQuestion(prompt,reply,language){
 if(!namingRequest.test(prompt.trim())||/为什么|为何|왜|\b(?:names|nicknames)\b/iu.test(prompt)||reply.length>260||/[?？]|\sor\s|或者|아니면/iu.test(reply))return;
 return questions[language];
}
export function asksAboutName(text){
 return sameQuestion.test(text.normalize('NFC').trim().replace(/[.!?。！？]+$/u,'').trim());
}
export function startsNameQuestion(text){
 return asksAboutName(text)||/^(?:why (?:that|(?:did|would) you (?:choose|pick|suggest)(?: (?:that|this))?)|(?:你)?(?:为什么|为何)(?:会|要)?(?:选|挑)(?:了)?(?:这个|那个)?|왜\s*그\s*(?:이름|별명)(?:을)?)[.?!？。！…—-]*$/iu.test(text.trim());
}
