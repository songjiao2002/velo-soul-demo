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
export function needsCamera(text){return Boolean(frameReadingRequest(text))||/看|画面|镜头|摄像|眼前|颜色|这是什么|那是什么|\b(see|look|camera|colour|color|in front|what(?:'s| is) (?:this|that|it))\b|보여|보이|보여줘|보이는|보니|봐|봤|카메라|색|이거|저거|무엇|풍경/iu.test(text);}
