// Deliberate acknowledgements (yes, 응, 好, uh-huh) carry an answer. These
// narrower forms are nonlexical hesitation when they occupy the whole turn.
const sound=/^(?:u+h+|u+m+|e+rm*|h+m+|m{2,}|[呃额唔嗯]+|(?:으?음|어)+)$/iu;
const partial=/^(?:u+|e+|h+|m|으)$/iu;
const affirmative=/^[“"'‘「『\s]*(?:uh[\s-]+huh|uh[\s-]+uh|mm*[\s-]+hmm*|mhm+|嗯嗯)[\p{P}\s]*$/iu;
const tokens=text=>text.normalize('NFKC').match(/[\p{L}\p{M}\p{N}]+/gu)||[];

export function isOnlyHesitation(text){
 if(typeof text!=='string'||affirmative.test(text.trim()))return false;
 const words=tokens(text);
 return words.length>0&&words.every(word=>sound.test(word));
}

export function couldBeHesitationPrefix(text){
 if(typeof text!=='string'||affirmative.test(text.trim()))return false;
 const words=tokens(text);
 if(!words.length)return true;
 const last=words.pop();
 return words.every(word=>sound.test(word))&&(sound.test(last)||partial.test(last)&&/[\p{L}\p{M}]$/u.test(text));
}

export function allowsLiteralHesitation(requestText,previousReply){
 if(typeof requestText!=='string')return false;
 const text=requestText.normalize('NFKC').trim();
 if(isOnlyHesitation(previousReply)&&/^(?:please\s+)?(?:repeat (?:that|your (?:answer|last line))|say (?:that|it) again|再说(?:一次|一遍)|重复(?:一次|一遍)|다시\s*(?:말해|말해줘|들려줘))(?:\s*please)?[.!?。！？\s]*$/iu.test(text))return true;
 const target=text.match(/^(?:(?:please|just|only|literally|simply|exactly|can you|could you)\s+)*(?:say|repeat|echo|pronounce|read aloud)(?:\s+(?:just|only|exactly|the word|the sound|the syllable|after me))*[\s:：]+(.+?)(?:\s+(?:exactly|verbatim|only|please|for me))?[.!?]*$/iu)?.[1]
  ||text.match(/^(?:请|你|能不能|可以|只要|只|就|原样|照着|再)*(?:重复|复读|念|说|读)(?:一下|一声|一遍|出|这个词|这个字|这句话)?[\s：:]*(.+?)(?:这(?:个字|个词|一声)|就好|即可|给我听)?[。！？]*$/u)?.[1]
  ||text.match(/^(?:그냥\s*|딱\s*)?(.+?)(?:이?라고(?:만)?|만|[을를])\s*(?:그대로\s*|한\s*번\s*|다시\s*)*(?:말해|따라\s*해|반복해|읽어)(?:\s*(?:줘|봐|주세요|줄래|주세요))?[.!?。！？]*$/u)?.[1];
 return !!target&&isOnlyHesitation(target);
}
