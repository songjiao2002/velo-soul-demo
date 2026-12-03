// A short content word such as "Tea" or "서울숲" can be meaningful. Filter
// conversational scaffolding by what it says, never by a character count.
const englishFiller=/\b(?:so|yes|yeah|yep|yup|no|nope|ok(?:ay)?|alright|right|well|sure|really|exactly|basically|anyway|actually|thanks|uh+|um+|hmm*|oh+|ah+|mm+|mhm|like|you know|i mean|got it|all right|thank you|and|but|because)\b/gu;
const englishUnfinished=/^(?:(?:i|we|you|it|that|this|he|she|they|there)(?:['’](?:m|re|d|ve|ll|s)|\s+(?:am|are|is|was|were|will|would|could|should|might|may|can|have|has|had))(?:\s+(?:have|be|been|to|a|an|the))?|(?:i|we) (?:think|guess|mean|want to|would like to)|(?:it|that) (?:seems|looks|sounds)(?: like)?|(?:what if|and then|sort of|kind of|the|a|an|to|if|or))$/u;
const chineseFiller=/嗯+|唔+|呃+|哦+|啊+|好(?:的|吧|啊|呀)?|对(?:的|啊|呀)?|是的|没错|就是(?:说)?|然后(?:呢)?|所以(?:说)?|那个|这个|我觉得|我想说|那会|那就|可以|谢谢|行/gu;
const koreanFiller=/으?음+|어+|아+|응+|네+|예+|그래서(?:요)?|그래(?:요)?|맞아(?:요)?|알겠(?:어요|어|습니다)|그러니까(?:요)?|그런데|근데|그리고|그러면|그럼|저기|그게|그거는|그건|글쎄(?:요)?|고마워(?:요)?/gu;
const unfinishedEnd=/(?:\b(?:and|but|because|if|would|could|should|going to|want to)\s*(?:…|\.\.\.|[-—])|(?:然后|所以|但是|그리고|그래서|그런데)\s*[…—])$/iu;

export function isDiaryFragment(value){
 if(typeof value!=='string')return true;
 const text=value.normalize('NFKC').trim().toLowerCase();
 const words=text.replace(/[\p{P}\p{S}]+/gu,' ').trim().replace(/\s+/gu,' ');
 if(!words||unfinishedEnd.test(text))return true;
 const english=text.replace(/[‘’]/gu,"'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'').replace(/\s+/gu,' ');
 return !words.replace(englishFiller,'').trim()||englishUnfinished.test(english)||
  !words.replace(chineseFiller,'').trim()||!words.replace(koreanFiller,'').trim();
}

export function diaryRiderStatements(conversation=[]){
 const statements=[];
 for(const turn of conversation||[]){
  if(typeof turn?.user!=='string')continue;
  for(let line of turn.user.match(/[^.!?。！？\n]+[.!?。！？]*/gu)||[]){
   // Preserve a contiguous piece of the rider's original words. A leading
   // acknowledgement next to a real report is not itself the report.
   let leading;
   while((leading=/^\s*([^,，;；—]+)[,，;；—]\s*/u.exec(line))&&isDiaryFragment(leading[1]))line=line.slice(leading[0].length);
   line=line.trim();
   if(!isDiaryFragment(line))statements.push(line);
  }
 }
 return statements;
}

// Counting transcript snippets cannot establish how much the person spoke
// during the ride. Do not explain their character from that count or quiet.
export function diarySpeechInference(text){
 return /\b(?:the rider|they)\s+(?:(?:had|just|only|deliberately|intentionally|barely|hardly)\s+)*(?:said|spoke|uttered|used|offered|shared)\s+(?:(?:just|only|merely|barely)\s+)*(?:(?:one|two|three|four|five|\d+|a few)\s+(?:(?:little|short|brief|small)\s+)*(?:words?|phrases?|utterances?)|(?:very |so )?(?:little|few words)|next to nothing)|\b(?:the rider['’]s|their)\s+(?:economy of (?:speech|words)|deliberate silence|brevity|few words|sparse words)|\b(?:their|the rider['’]s) silence\s+(?:meant|showed|was (?:a|their) (?:kindness|gift|choice))|(?:骑手|骑行者|对方).{0,12}(?:只说了|只讲了|惜字如金|刻意沉默|故意少说)|(?:라이더|그 사람|동행한 사람).{0,20}(?:(?:한두|몇|세|두)\s*(?:마디|단어).{0,10}(?:만|뿐)|의도적(?:인|으로)\s*침묵|일부러\s*말을\s*아꼈)/iu.test(text);
}

const briefCopy={
 en:{
  lumi:['One for next time','I’m already curious what will catch my eye on the next ride.'],
  mori:['A little company','I liked being along for the ride. I’d happily do that again.'],
  bori:['A snack for next time','If I got to pack a snack for the next ride, I’d pick a little bread roll.']
 },
 ko:{
  lumi:['다음엔 뭘 발견할까','다음 라이딩에선 또 뭐가 내 눈길을 끌지 벌써 궁금해.'],
  mori:['같이 간다는 것','같이 달리는 게 좋았어. 다음에도 함께하고 싶어.'],
  bori:['다음 라이딩 간식','다음 라이딩에 간식을 하나 챙길 수 있다면, 난 동그란 모닝빵을 고를래.']
 },
 zh:{
  lumi:['留给下次的好奇心','下次骑车时，什么会最先吸引我的目光呢？我已经有点好奇了。'],
  mori:['有个伴儿','一起骑一程，我挺喜欢的。下次也想作伴。'],
  bori:['下次的点心','要是下次骑车能带一样点心，我想选个小面包。']
 }
};
export function briefDiary(soul,language='en'){
 const translations=Object.hasOwn(briefCopy,language)?briefCopy[language]:briefCopy.en;
 const [title,body]=Object.hasOwn(translations,soul)?translations[soul]:translations.mori;
 return {title,body};
}
