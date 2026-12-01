// A request for ideas can coexist with a chosen final destination.
const choices = [
 /\bwhere (?:shall|should|could|can|do) we (?:go|ride|head)|\bwhere are we (?:going|headed|heading)|\b(?:you (?:choose|pick)|surprise me|your pick)|\b(?:suggest|recommend|show me|find me).{0,42}(?:place|stop|somewhere|detour)|where else/iu,
 /(?:我们|咱们|你想|你想带我)?去(?:哪[里儿]?|哪兒)|你(?:来选|选吧|决定)|换个地方|推荐(?:别的|其他|一个|个地方)/u,
 /어디(?:로|에)?\s*(?:갈까|갈래|가볼까|가면|가요|가는)|어디\s*가|네가\s*(?:골라|정해)|다른\s*(?:곳|장소).{0,16}추천/u
];
export function asksForPlaceChoice(text=''){
 if(/原(?:本|来).{0,8}去哪|where were we going|원래\s*어디/iu.test(text))return false;
 return choices.some(pattern=>pattern.test(text));
}
export function declinesStop(text=''){
 return /^(?:no(?: thanks)?|not (?:now|this time|today)|skip (?:it|that(?: one| stop)?)|let['’]s skip (?:it|that one)|这次不去|先不去|不去(?:了)?|不了|不用了|跳过|이번엔? (?:됐어|안 갈래|패스)|안 갈래|다음에|아니(?:요)?)(?:[。！？.,!?，\s]|$)/iu.test(text.trim());
}
export function detourPreference(text=''){
 if(/\b(?:no (?:more )?(?:detours|stops)|stop (?:suggesting|recommending) (?:detours|places|stops)|(?:go|ride|head) (?:straight|directly) to)\b|不要绕路|别绕路|别再推荐|不再推荐|直接去|들르지\s*말|바로\s*가자|추천하지\s*마/u.test(text.toLowerCase()))return 'direct';
 if(asksForPlaceChoice(text)||/suggest detours again|可以再推荐|다시\s*추천/u.test(text.toLowerCase()))return 'open';
 return null;
}
export function destinationIntent(text=''){
 const t=String(text).normalize('NFKC').trim();
 if(/(?:cancel|clear|forget) (?:my |our |the )?destination|取消目的地|목적지\s*취소/iu.test(t))return 'clear';
 if(/(?:原本|原来|之前).{0,6}去哪|where (?:did (?:I|we) (?:say|plan)|were we going)|원래\s*어디/iu.test(t))return null;
 if(asksForPlaceChoice(t))return 'explore';
 if(/\b(?:take (?:me|us) there|(?:let['’]s )?(?:go|stop) there(?: first)?|yes,? let['’]s)|\b(?:stop (?:at|by)|go to) .+? first\b|先(?:绕去|去|到)|去那[里儿]|거기\s*(?:먼저|가자|갈래)|먼저\s*(?:가자|들르)/iu.test(t))return 'stopover';
 if(/\b(?:I|we)(?:['’]d| would)?\s+(?:want|like|need|plan|intend)\s+to\s+(?:go|head|ride|cycle|visit|reach)|\b(?:take|guide|navigate|direct)\s+(?:me|us)\s+to\b|\b(?:let['’]s|shall we)\s+(?:go|head|ride|visit)\b|\b(?:how (?:do|can) (?:I|we) (?:get|go)|directions)\s+to\b|\b(?:I['’]m|we['’]re|I am|we are)\s+(?:going|heading|riding)\s+to\b|(?:我|我们)?(?:想|要|打算|准备)去|(?:带我|带我们|导航到|怎么去|如何去|就去|去那里|去那儿|目的地是)|(?:에|로|으로)\s*(?:가고\s*싶|갈래|갈게|가자|가려고|안내해|데려다)|(?:거기|그곳|저기)\s*(?:가자|갈래)|어떻게\s*가|목적지는/iu.test(t))return 'focus';
 return null;
}

export const DESTINATION_GUIDANCE = [
 'Ride together as characters with your own tastes. A named destination stays the final goal until the rider explicitly changes it. With a verified nearby candidate, you may volunteer ONE optional stop before continuing there. Ask if they feel like it and leave the choice open.',
 'For an open “where should we go?” or “you choose”, pick one verified candidate yourself and give one personal reason. Mori follows curiosity about art or history; Lulu likes an unhurried green break; Popo looks for cafes, bakeries and food. Vary the wording. Without a verified candidate, suggest the kind of stop you would enjoy without inventing a venue.',
 'A yes to a detour accepts a stopover. A no skips that offer; acknowledge it and carry on with the original plan. A request to go directly or for quiet overrides invitations. Only claim a new final destination when the rider chooses it. Never invent a turn, route, opening hours or claim navigation started. A nearby place is not necessarily on the route.'
].join(' ');
