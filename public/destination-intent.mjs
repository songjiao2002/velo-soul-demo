// A request for ideas can coexist with a chosen final destination.
const choices = [
 /추천할\s*만한\s*(?:곳|장소|데)(?:이|가)?\s*(?:있어|있나|있니|있을까)/u,
 /\b(?:recommend|suggest|pick|choose|find) (?:us |me )?(?:(?:a|an|some|another|a nearby|a local|a good) )?(?:caf[eé]|bakery|park|gallery|museum|spot|destination)s?(?![\p{L}\p{N}])/iu,
 /推荐(?:一下|一?个|一?家|一?处|附近|周围|周边|点儿?|些){0,3}(?:地点|地方|去处|景点|咖啡[馆店]|公园|面包店)|(?:附近|周围|周边).{0,10}(?:去哪儿好|有什么好去处)/u,
 /(?:갈\s*만한\s*곳|(?:근처|주변)(?:에|의)?\s*(?:장소|곳|카페|공원|명소)?|(?:장소|카페|공원|명소)(?:를|을)?\s*(?:하나|좀)?)\s*추천(?:해|해줘|해 줘|해줄래|해주실래|\s*부탁)/u,
 /\bwhere (?:shall|should|could|can|do) we (?:go|ride|head)|\bwhere are we (?:going|headed|heading)|\b(?:suggest|recommend|show me|find me).{0,42}(?:place|stop|somewhere|detour)|where else/iu,
 /^(?:(?:okay|ok|then|please)[,\s]+)*(?:you (?:choose|pick)|your pick|surprise me)(?:[,\s]+(?:please|this time|for us|where we go(?: next)?|(?:a|the|our)(?: next)? (?:place|stop|destination|detour)))*[.!?\s]*$/iu,
 /(?:我们|咱们|你想|你想带我)?去(?:哪[里儿]?|哪兒)|你(?:来选|选吧|决定)|换个地方|推荐(?:别的|其他|一个|个地方)/u,
 /어디(?:로|에)?\s*(?:갈까|갈래|가볼까|가면|가요|가는)|어디\s*가|네가\s*(?:골라|정해)|다른\s*(?:곳|장소).{0,16}추천/u
];
export function asksForPlaceChoice(text=''){
 if(/原(?:本|来).{0,8}去哪|where were we going|원래\s*어디/iu.test(text))return false;
 return choices.some(pattern=>pattern.test(text));
}
export function declinesStop(text=''){
 if(/^(?:(?:let['’]s\s+)?(?:skip|pass on)\s+(?:this|that)\s+(?:caf[eé]|bakery|shop|place|restaurant)|(?:跳过|不去|不去逛)(?:这|那)(?:家|个)|(?:这|那)(?:家|个)[^。！？]{0,14}?(?:不去|算了|跳过)|(?:이|그|저)\s*(?:카페|가게|식당|빵집|곳)(?:에는|에도|에|는|엔|은)?\s*(?:안\s*(?:갈|가|들)|들르지\s*말|말고|건너뛰))/iu.test(text.trim()))return true;
 return /^(?:no(?: thanks)?|not (?:now|this time|today)|skip (?:it|that(?: one| stop)?)|let['’]s skip (?:it|that one)|这次不去|先不去|不去(?:了)?|不了|不用了|跳过|이번엔? (?:됐어|안 갈래|패스)|안 갈래|다음에|아니(?:요)?)(?:[。！？.,!?，\s]|$)/iu.test(text.trim());
}
const directDestination=[
 /\b(?:(?:go|ride|head|cycle|take (?:me|us)) (?:straight|directly) to|(?:stay|keep) on (?:the|our) (?:way|route) to|stick to (?:the|our) route to)\s+\S/iu,
 /(?:直接(?:骑?去|到|前往)|径直(?:去|前往)|直奔|直达)\s*[^\s，。！？]/u,
 /(?:으로|로|에)\s*(?:쭉|곧장|곧바로|바로)\s*(?:가|갈)/u
];
export function detourPreference(text=''){
 if(directDestination.some(pattern=>pattern.test(text)))return 'direct';
 if(/\b(?:no (?:more )?(?:detours|stops)(?!\s+at\b)|stop (?:suggesting|recommending) (?:detours|places|stops))\b|不要绕路|别绕路|不绕路|别再推荐|不再推荐|(?:어디에도|아무\s*데도|다른\s*(?:곳|데)(?:에|는|도)?)\s*들르지\s*말|바로\s*가자|추천하지\s*마/iu.test(text))return 'direct';
 if(asksForPlaceChoice(text)||/suggest detours again|可以再推荐|다시\s*추천/u.test(text.toLowerCase()))return 'open';
 return null;
}
export function destinationIntent(text=''){
 const t=String(text).normalize('NFKC').trim();
 if(/(?:cancel|clear|forget) (?:my |our |the )?destination|取消目的地|목적지\s*취소/iu.test(t))return 'clear';
 if(/(?:原本|原来|之前).{0,6}去哪|where (?:did (?:I|we) (?:say|plan)|were we going)|원래\s*어디/iu.test(t))return null;
 if(asksForPlaceChoice(t))return 'explore';
 if(/\b(?:take (?:me|us) there|(?:let['’]s )?(?:go|stop) there(?: first)?|yes,? let['’]s)|\b(?:stop (?:at|by)|go to) .+? first\b|先(?:绕去|去|到)|去那[里儿]|거기\s*(?:먼저|가자|갈래)|먼저\s*(?:가자|들르)/iu.test(t))return 'stopover';
 if(directDestination.some(pattern=>pattern.test(t)))return 'focus';
 if(/\b(?:I|we) wanna (?:go|ride|head|cycle|visit|reach)\b|\S\s+가고\s*싶/iu.test(t))return 'focus';
 if(/\b(?:I|we)(?:['’]d| would)?\s+(?:want|like|need|plan|intend)\s+to\s+(?:go|head|ride|cycle|visit|reach)|\b(?:take|guide|navigate|direct)\s+(?:me|us)\s+to\b|\b(?:let['’]s|shall we)\s+(?:go|head|ride|visit)\b|\b(?:how (?:do|can) (?:I|we) (?:get|go)|directions)\s+to\b|\b(?:I['’]m|we['’]re|I am|we are)\s+(?:going|heading|riding)\s+to\b|(?:我|我们)?(?:想|要|打算|准备)去|(?:带我|带我们|导航到|怎么去|如何去|就去|去那里|去那儿|目的地是)|(?:에|로|으로)\s*(?:가고\s*싶|갈래|갈게|가자|가려고|안내해|데려다)|(?:거기|그곳|저기)\s*(?:가자|갈래)|어떻게\s*가|목적지는/iu.test(t))return 'focus';
 return null;
}

const placeKey=text=>text.normalize('NFKC').toLowerCase().replace(/^the\s+/u,'').replace(/[\s\p{P}]+/gu,'');
const forestNames=new Set(['Seoul Forest','Seoul Forest Park','서울숲','서울숲공원','首尔林','首尔森林','首尔森林公园','首爾林','首爾森林','首爾森林公園'].map(placeKey));
function canonicalPlaceName(text){
 const key=placeKey(text);
 return forestNames.has(key)?'seoulforest':key;
}
export function rideDestinationKey(statement){
 if(!statement)return '';
 const text=statement.normalize('NFKC').trim();
 const target=text.match(/\b(?:go|ride|head|cycle|get|going|heading|riding|directions|way|route|(?:take|guide|navigate|direct) (?:me|us))\s+(?:(?:straight|directly)\s+)?to\s+(.+)|\b(?:visit|reach|destination is)\s+(.+)/iu);
 const chinese=text.match(/(?:目的地(?:是|改成)|(?:想|要|打算|准备|直接|带我|带我们)?去|导航到|前往|直奔|直达)\s*(.+)/u);
 const korean=text.match(/^(?:(?:나는|난|저는|우리(?:는)?|오늘(?:은)?)\s+)*(.+?)(?:으로|로|에|까지|\s+)\s*(?:(?:쭉|곧장|곧바로|바로)\s*)?(?:가고\s*싶|갈래|갈게|가자|가려고|안내해|데려다)/u);
 const name=(target?.[1]||target?.[2]||chinese?.[1]||korean?.[1]||text).split(/[?!。！？,，;；\n]|\.(?:\s|$)|\s+(?:before we|on the way|and then)\b/iu)[0]
  .replace(/\s+please$|(?:吧|呀|啊)$/iu,'').trim();
 return canonicalPlaceName(name);
}
export function matchesRideDestination(place,key){
 return Boolean(key&&place&&[place.name,...Object.values(place.names||{}),...(place.aliases||[])].some(name=>name&&canonicalPlaceName(name)===key));
}

export const DESTINATION_GUIDANCE = [
 'Ride together as characters with your own tastes. A named destination stays the final goal until the rider explicitly changes it. With a verified nearby candidate, you may volunteer ONE optional stop before continuing there. Ask if they feel like it and leave the choice open.',
 'For an open “where should we go?” or “you choose”, pick one verified candidate yourself and give one personal reason. Mori follows curiosity about art or history; Lulu likes an unhurried green break; Popo looks for cafes, bakeries and food. Vary the wording. Without a verified candidate, suggest the kind of stop you would enjoy without inventing a venue.',
 'A yes to a detour accepts a stopover. A no skips that offer; acknowledge it and carry on with the original plan. A request to go directly or for quiet overrides invitations. Only claim a new final destination when the rider chooses it. Never invent a turn, route, opening hours or claim navigation started. A nearby place is not necessarily on the route.'
].join(' ');
