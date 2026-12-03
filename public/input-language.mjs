export function detectInputLanguage(text,fallback='en'){return /[\uac00-\ud7af]/.test(text)?'ko':/[\u3400-\u9fff]/.test(text)?'zh':/[a-z]/i.test(text)?'en':fallback;}
const spoken=['en','ko','zh'];
export function outputLanguage(language){return spoken.includes(language)?language:'en';}

export function createSpeechLanguagePreferences(getStorage=()=>globalThis.localStorage){
 const inputKey='velo-soul-input-language',voiceKey='velo-soul-voice-language';
 let input,voice;
 try{
  const storage=getStorage();
  const savedInput=storage.getItem(inputKey),savedVoice=storage.getItem(voiceKey);
  if(savedInput==='auto'||spoken.includes(savedInput))input=savedInput;
  if(spoken.includes(savedVoice))voice=savedVoice;
 }catch{}
 return {
  input(uiLanguage){return input||voice||outputLanguage(uiLanguage);},
  voice(uiLanguage){
   return (input!=='auto'&&input)||voice||outputLanguage(uiLanguage);
  },
  select(value){
   if(value!=='auto'&&!spoken.includes(value))return;
   input=value;
   if(value!=='auto')voice=value;
   try{
    const storage=getStorage();
    storage.setItem(inputKey,value);
    if(value!=='auto')storage.setItem(voiceKey,value);
   }catch{}
  }
 };
}
export function replyLanguage(text,preferred='auto'){
 return spoken.includes(preferred)?preferred:detectInputLanguage(text);
}
export function frameReadingRequest(text){
 const reading=/\b(?:read|transcribe) .{0,66}\b(?:label|sign|notice|poster|board|photo|picture|image)\b|\bwhat (?:does|do) (?:this|that|the|these) (?:sign|label|poster|notice|words) say\b|(?:读|念|抄).{0,22}(?:字牌|牌子|招牌|标牌|照片|图片)|(?:牌子|标牌|招牌|图片|照片).{0,24}(?:写了什么|写的什么|写着什么|读出|抄下)|(?:간판|표지판|팻말|사진|라벨).{0,35}(?:읽어|적어\s*줘|뭐라고\s*(?:적|쓰))/iu;
 if(!reading.test(text)||/\b(?:translate|translation|story|as a metaphor)\b|翻译|故事|번역|이야기를 지어/iu.test(text))return null;
 return /\b(?:single word|one word)\b|(?:一个|那个|一个个).{0,5}单词|단어\s*(?:하나|한 개)/iu.test(text)?'word':'text';
}
// The phone and the no-frame reply must recognize the same spoken questions.
export const currentViewQuestions=[
 /^(?:(?:hey[, ]+)?(?:mori|lulu|popo)[, ]+)?(?:can you see(?: (?:it|me|us|now|yet))?|(?:what|which things?) (?:are you looking at|can you make out)|what(?:['’]s| is) (?:this|that)(?: here| there)?|(?:take a |have a )?look (?:at (?:this|that)|around (?:us|you)))\s*[?.!]*$/iu,
 /^(?:你(?:现在|现在还)?能看见吗|你能看到吗|这是什么|那是什么|你看看这[个边]|(?:이게|저게)\s*뭐(?:야|예요)|(?:볼 수 있어|보여)(?:요)?)\s*[?？。.!]*$/u,
 /\b(?:describe (?:what you see|the (?:live |current )?(?:view|scene|surroundings)(?: around (?:us|you))?)|what are (?:you|we) seeing|what(?:'s| is) (?:visible|in view)(?: right now)?|what (?:did|have) (?:you|we) (?:just )?(?:spot|spotted|pass|passed))\b/iu,
 /\b(?:what (?:can|do|did) you see|(?:can|do|did) you see (?:this|that|the|anything|any |a |my )|what(?:'s| is) (?:in front of (?:us|me)|in (?:the|this) (?:camera|frame|picture|photo))|what (?:colou?r|shape) is (?:this|that|the|my) |what does (?:this|that|the) (?:sign|menu board|notice|label) say|what are we (?:riding past|looking at))\b/iu,
 /\bwhat(?:'s| is) (?:around (?:you|us|me)|on (?:the|your) screen|in front of you)\b|\bis (?:this|that)(?: bright (?:light|spot))? (?:the sun|sunlight|sunshine|sunset|sunrise)\b/iu,
 /(?:描述|说说|讲讲)(?:一下)?(?:你(?:眼前|面前|现在|刚才)|当前画面|眼前的景色)|(?:你.{0,5})?(?:看见|看到|瞧见|看得见|看得到).{0,18}(?:什么|啥|吗|了吗|没有)|(?:镜头|相机|画面|照片|屏幕)里.{0,12}(?:有什么|是什么|有啥|看到了啥)|(?:前面|眼前|那边|那辆|这辆|那台|这台|这块牌子).{0,12}(?:是什么|有什么|有啥|什么色|什么颜色|写了什么)/u,
 /(?:这|那)(?:个|团|道)?(?:亮点|光点|亮光|光)?(?:是|是不是)(?:太阳|阳光|日出|日落)(?:吗|么|嘛|啊|吧|[?？]|$)/u,
 /(?:눈앞에|주변에|지금)\s*.{0,15}(?:뭐가 있니|뭐가 있어|풍경을 (?:말해|설명해))|(?:지금|방금)\s*뭘?\s*봤/u,
 /(?:지금|화면에|카메라에|앞에|저기|뭐가|뭐|무엇이|어떤\s*게).{0,12}(?:보여|보이니|보이나|보이지)|(?:저|이|그)\s*(?:차|자동차|간판|표지판).{0,12}(?:무슨\s*색|어떤\s*색|뭐라고\s*쓰)/u,
 /(?:저게|이게|저거|이거|저\s*빛이)\s*(?:해|햇빛|햇살|태양)(?:야|이야|인가|니|예요|이에요|맞아|[?？]|$)/u
];
const retryView=/^(?:what about (?:now|this one)|how about (?:now|this one)|and now|now|try again|check again|(?:take )?another look|(?:现在|这次|这个|这张)呢|再看(?:一眼|一下|看)|再试(?:试|一次)|(?:지금|이번에|이제|이건)(?:은|는|요)?|다시\s*(?:봐|봐줘|봐 줘|볼래|확인해\s*줘)(?:요)?)\s*[?.!。！？]*$/iu;
export function cameraViewFollowup(text,history=[]){
 if(typeof text!=='string'||!retryView.test(text.trim()))return false;
 for(let i=history.length-1;i>=0;i--){
  const turn=history[i];
  if(turn.role!=='user')continue;
  if(retryView.test(turn.content.trim()))continue;
  return currentViewQuestions.some(pattern=>pattern.test(turn.content))||Boolean(frameReadingRequest(turn.content));
 }
 return false;
}
export function needsCamera(text,history=[]){
 return cameraViewFollowup(text,history)||Boolean(frameReadingRequest(text))||currentViewQuestions.some(pattern=>pattern.test(String(text).replace(/’/g,"'")))||
  /看|画面|镜头|摄像|眼前|颜色|这是什么|那是什么|\b(see|look|camera|colour|color|in front|what(?:'s| is) (?:this|that|it))\b|보여|보이|보여줘|보이는|보니|봐|봤|카메라|색|이거|저거|무엇|풍경/iu.test(text);
}
