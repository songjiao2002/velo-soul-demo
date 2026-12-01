// Detect a rider's decision, not a generic question about nearby options.
export function destinationIntent(text=''){
 const t=String(text).normalize('NFKC').trim();
 if(/\b(?:take|guide|lead)\s+(?:me|us)\s+there\b/iu.test(t))return 'focus';
 if(/(?:suggest|recommend|show me|find me).{0,45}(?:somewhere else|another place|other places)|(?:where else|what else).{0,30}(?:go|visit)|(?:取消目的地|换个地方|推荐别的|推荐其他)|(?:다른\s*(?:곳|장소).{0,20}(?:추천|갈)|목적지\s*취소)/iu.test(t))return 'explore';
 if(/\b(?:I|we)(?:['’]d| would)?\s+(?:want|like|need|plan|intend)\s+to\s+(?:go|head|ride|cycle|visit|reach)|\b(?:take|guide|navigate|direct)\s+(?:me|us)\s+to\b|\b(?:let['’]s|shall we)\s+(?:go|head|ride|visit)\b|\b(?:how (?:do|can) (?:I|we) (?:get|go)|directions)\s+to\b|\b(?:I['’]m|we['’]re|I am|we are)\s+(?:going|heading|riding)\s+to\b|(?:我|我们)?(?:想|要|打算|准备)去|(?:带我|带我们|导航到|怎么去|如何去|就去|去那里|去那儿|目的地是)|(?:에|로|으로)\s*(?:가고\s*싶|갈래|갈게|가자|가려고|안내해|데려다)|(?:거기|그곳|저기)\s*(?:가자|갈래)|어떻게\s*가|목적지는/iu.test(t))return 'focus';
 return null;
}

export const DESTINATION_GUIDANCE='RIDER DESTINATION PRIORITY: The rider’s explicitly named destination takes priority over your personality and all nearby suggestions. Preserve their place name, including a correction. Never replace it with another nearby place, treat a category preference as consent to reroute, or invent an address, bearing, turn, cycling route or arrival. Nearby candidates are optional discoveries, not the rider’s destination. For “there” or “that place”, use the last verified invitation only when the reference is clear; otherwise ask which place. If the requested destination is missing or ambiguous in the supplied data, say you cannot confirm its location and ask for the address or exact branch. Do not offer a different destination unless the rider asks for alternatives. No turn-by-turn navigation or route-start tool is available in this conversation; never claim you started navigation.';
