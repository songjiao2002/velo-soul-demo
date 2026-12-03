// A single exposure shows the appearance of light. A confidence score cannot
// establish its source, the time of day, or the local weather.
const forbiddenInference=[
  /\b(?:natural lighting?|natural light|midnight|nightfall|at night|night sky|during the day|bright day|clear weather|sun[- ]?kissed|sun[- ]?drenched)\b|自然光|天光|夜色|夜里|白日|日头|晴空|霞光|天晴|自然採光|자연광|한낮|저물녘|아침녘|해님|(?:저게|저건|이게|이건|그게|그건)\s*(?:정말\s*)?(?:해|달)(?:야|예요|인가|인지)/iu,
  /\b(?:sun|moon|stars?|sunlight|sunshine|sunbeams?|sunrays?|sunlit|moonlit|moonlight|starlight|solar|sunrise|sunset|sundown|daybreak|dawn|dusk|twilight|daylight|daytime|nighttime|midday|noon|morning|afternoon|evening|golden hour|sunny|overcast|cloudless|cloudy|foggy|rainy|snowy|raining|snowing|weather)\b/iu,
  /太阳|太陽|日光|阳光|陽光|日照|日出|日落|夕阳|夕陽|朝阳|朝陽|落日|旭日|晨光|晨曦|曙光|清晨|早晨|早上|上午|正午|中午|午后|午後|下午|傍晚|黄昏|黃昏|暮色|黎明|白天|白昼|白晝|夜晚|夜幕|月亮|月光|星星|星光|晴(?:朗|天|空)|天气|天氣|阴天|下雨|下雪/u,
  /태양|햇(?:빛|살|볕)|해[가를는]\s*(?!되)|(?:^|\s)해(?:$|\s*(?:뜨|떠|지[는고]|진다|모양))|달빛|별빛|달(?:이|을)\s*(?:뜨|떠|보|비추)|(?:^|\s)(?:달|별)(?:$|[이을]\s*보)|일출|일몰|해돋이|해질녘|노을|새벽|아침|한낮|대낮|정오|오전|오후|저녁|한밤|밤하늘|낮(?:이[다네]|인|에)|맑은\s*(?:날|하늘)|맑은\s*날씨|흐린\s*날|비가\s*(?:와|오|내)|눈이\s*(?:와|내)|날씨/u
];
// Mask only the depicted motif or conventional object name. A separate
// assertion in the same phrase ("a sun logo in the morning sun") still counts.
const depictions=[
  /\b(?:sun|moon|star)[ -](?:artwork|art|illustration|decoration|symbolism|cutout|ornament|badge|patch|emoji)\b|\b(?:sun|moon)[ -]hat\b|(?:太阳|太陽)(?:花|帽|伞|傘|饼|餅)|해님\s*(?:그림|스티커|캐릭터)/giu,
  /\b(?:(?:drawings?|illustrations?|paintings?|pictures?|prints?|stickers?|icons?|logos?|symbols?|depictions?|cartoons?|patterns?|motifs?|doodles?) of (?:a |an |the )?(?:smiling |yellow |orange )*(?:sun|moon|stars?|sunrise|sunset)|(?:sun|moon|star)(?:[- ]shaped|[- ]patterned)|(?:sun|moon|stars?|sunrise|sunset)[ -](?:drawings?|illustrations?|paintings?|prints?|stickers?|icons?|logos?|symbols?|cartoons?|patterns?|motifs?|designs?|decals?|emblems?|doodles?|graphics?)|solar panels?|daylight bulbs?)\b/giu,
  /(?:太阳|太陽|月亮|星星|日出|日落)(?:(?:的|形状的|形状|形狀的|形狀|造型的|状的|狀的)?(?:卡通|笑脸|笑臉)?(?:图案|圖案|图标|圖標|标志|標誌|贴纸|貼紙|插画|插畫|涂鸦|塗鴉|装饰|裝飾|造型)|形)|(?:画|畫|印|绣|繡)(?:着|著|了|的|有)?(?:一[轮輪个個颗顆])?(?:笑脸|笑臉|黄色|黃色)?(?:太阳|太陽|月亮|星星)|(?:太阳|太陽)(?:能(?:板|电池|電池)|眼镜|眼鏡|镜|鏡)|日光灯|日光燈/gu,
  /(?:태양|해|달|별|일출|일몰|노을)(?:의|을|를)?\s*(?:그린\s*(?:그림|무늬)|모양|문양|무늬|그림|일러스트|스티커|아이콘|로고|낙서|캐릭터)|태양광\s*패널/gu
];
export function infersSceneLighting(text){
  const literal=depictions.reduce((line,pattern)=>line.replace(pattern,' '),text);
  return forbiddenInference.some(pattern=>pattern.test(literal));
}

// An explicit identification question needs an answer to the uncertainty
// itself, even if a different object is perfectly clear in the photo.
export function asksToIdentifyLighting(question){
  return infersSceneLighting(question)&&
    /\b(?:is (?:this|that|it|there)|are (?:those|these)|can you (?:see|tell)|(?:is|are) .{1,42} visible|why .{0,24}(?:see|visible|shining))\b|(?:是|是不是|看见|看到了?|看得到|看得见|透进|照进).{0,32}(?:吗|呢|[?？])|(?:太阳|阳光|月亮|日光).{0,12}(?:吗|对吧|是不是)|(?:보(?:이|여)|맞(?:아|지|나)|[인일]가|(?:거|태양|해|달)(?:야|예요)|(?:인지|건지)\s*(?:알|보))/iu.test(question);
}

export function answerLightingQuestion(detail,language){
  if(language==='zh')return '只凭这张画面还认不准。我能看清'+detail+'。';
  if(language==='ko')return '이 화면만으로는 확실하지 않아. 잘 보이는 건 '+detail+' 정도야.';
  const noun=/^(?:a|an|the|some|this|that|these|those|one|two|three|four|five|several|many)\b|^\d/iu.test(detail)?detail:'the '+detail;
  return 'I can’t tell from this frame. I can make out '+noun+'.';
}

// Only salvage a literal appearance that begins the model's evidence phrase.
// "Sun through a window" supplies no such description, and "no bright spot"
// must never be turned into a positive observation.
const lightAppearance={
  en:/^(?:(?:a|an|the|one|two|three)\s+)?(?:(?:small|large|little|bright|pale|warm|white|yellow|golden|orange|round|circular|oval|glowing|brightly lit)\s+)*(?:(?:round|circular|oval)\s+light|(?:spots?|patch(?:es)?|points?|circles?|dis[ck]s?) of light|bright (?:spots?|patch(?:es)?)|reflections?|glare)(?=$|[\s,.;—(-])/iu,
  zh:/^(?:(?:一|两|三)[块片团束点道个处圈])?(?:(?:明亮|发亮|白色|金色|黄色|橙色|圆形|圆圆|椭圆|暖色|耀眼|小小|小)的?)*(?:亮斑|光斑|光点|亮点|光圈|反光|倒影|亮光)/u,
  ko:/^(?:(?:작은|커다란|밝은|환한|빛나는|흰색|흰|하얀|노란|주황색|둥근|동그란|타원형의)\s*)*(?:빛\s*(?:얼룩|반점|동그라미|덩어리)|반사광|밝은\s*점|둥근\s*빛|동그란\s*빛)/u
};
export function cameraAppearance(detail,language){
  if(!infersSceneLighting(detail))return detail;
  return detail.match(lightAppearance[language])?.[0].trim()||'';
}
