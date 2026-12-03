import {SEOUL_PLACES} from './public/seoul-places.mjs';
import {assertsCurrentSunlight} from './ride-observations.mjs';
import {currentViewQuestions,cameraViewFollowup} from './public/input-language.mjs';
import {WEATHER_CODES,weatherFresh,weatherSummary} from './public/weather-core.mjs';

const cameraFrameReasons={
  off:{en:'The camera is off, so I haven’t received a picture.',ko:'카메라가 꺼져 있어서 화면을 받지 못했어.',zh:'摄像头还没开启，所以我没收到画面。'},
  paused:{en:'Camera sharing is paused. I can see a new frame once you resume it.',ko:'화면 공유가 일시 정지돼 있어. 공유를 다시 켜면 새 화면을 볼 수 있어.',zh:'相机画面分享已暂停。恢复分享后，我就能看新画面了。'},
  starting:{en:'The camera is starting. Its first picture hasn’t arrived yet.',ko:'카메라가 켜지는 중이야. 아직 첫 화면이 도착하지 않았어.',zh:'摄像头正在启动，第一帧还没传过来。'},
  unclear:{en:'The latest image has too little detail for me to make anything out.',ko:'방금 화면은 구분할 수 있는 부분이 너무 적어서 알아보기 어려워.',zh:'刚才的画面缺少能辨认的细节，我没看清。'},
  unavailable:{en:'The app couldn’t capture a still from the camera preview this time.',ko:'방금 앱이 카메라 미리보기에서 사진 한 장을 가져오지 못했어.',zh:'这次应用没能从相机预览里取到一张图。'},
  blocked:{en:'Camera access hasn’t been granted. You can allow it in the camera permissions.',ko:'카메라 사용 권한이 없어. 권한 설정에서 카메라를 허용하면 돼.',zh:'应用还没有摄像头权限，可以在权限设置里允许使用相机。'}
};
export function validCameraFrameStatus(value){
  return typeof value==='string'&&Object.hasOwn(cameraFrameReasons,value)?value:null;
}
export function cameraFrameReason(payload){
  return !payload.image&&cameraFrameReasons[validCameraFrameStatus(payload.cameraFrameStatus)]?.[payload.language]||null;
}
export function cameraFrameProblem(question){
  return /\b(?:why|how come)\b|为什么|為什麼|怎么|怎麼|为啥|왜/iu.test(question)&&
    /\b(?:camera|frame|preview|live view)\b|摄像头|攝像頭|镜头|鏡頭|相机|相機|画面|畫面|카메라|화면/iu.test(question)&&
    /\b(?:can(?:not|['’]t)|(?:do|does|did)n['’]t) (?:you |i |we |it |the app )?(?:see|get|capture|take|receive|access|open|share|show|load|have|turn on)\b|\b(?:no|missing|blank) (?:camera |live )?(?:frame|preview|picture|view|image)|\b(?:camera|frame|preview)\b.{0,20}\b(?:missing|blank|unavailable|off|paused|blocked)\b|(?:看|收|取|拿|抓|拍)不到|(?:没有|沒有|没收到|没拿到|不显示|无法获取|没开)(?:摄像头|相机|镜头|画面|图像|camera|frame)|(?:摄像头|相机|画面).{0,8}(?:打不开|没有显示|是空的|黑屏)|안\s*(?:보|나오|떠|열)|(?:화면|프레임)(?:이|은)?\s*(?:없|안\s*잡|못\s*받)|못\s*(?:보|받)/u.test(question.toLowerCase());
}

// These are requests for a concrete observation, not topic keywords. An offer
// to go somewhere, a story about the weather, and a question about how a camera
// works all belong in the ordinary conversation.
const requests={
 route:[
  /\b(?:which way (?:do|should) (?:we|i) turn|(?:should (?:we|i)|do (?:we|i)|shall we) turn (?:left|right)|what(?:'s| is) (?:our|my|the) next turn|how (?:do (?:we|i)|can (?:we|i)) get to .{1,60} from here)\b/u,
  /(?:下(?:个|一个|一個)|前面(?:那个|的)?|这个|這個)(?:路口|街口).{0,12}(?:怎么走|怎麼走|往哪|哪边|左转|右转|左拐|右拐)|(?:我|我们|咱们)(?:现在|現在)?(?:该|要|应该)(?:左转|右转|左拐|右拐)|从这里怎么(?:骑|走|去|到)/u,
  /(?:다음|이|저|앞)\s*(?:사거리|교차로|갈림길|모퉁이).{0,20}(?:어디로|어느\s*쪽|좌회전|우회전|왼쪽|오른쪽)|(?:여기서|지금)\s*(?:좌회전|우회전|왼쪽|오른쪽).{0,12}(?:할까|가야|가면|돌아)/u
 ],
 road:[
  /\b(?:is (?:this|the) (?:road|crossing|intersection|bike lane|street|path)(?: ahead)? (?:clear|safe|blocked|closed|icy|slippery)|(?:is it safe|can i safely) to (?:cross|turn) (?:now|here)|is there (?:traffic|ice) (?:ahead|here))\b/u,
  /(?:前面|这里|这段|这个|現在|现在).{0,8}(?:路|路口|过街|过马路).{0,10}(?:安全吗|有冰吗|结冰了吗|堵吗|能过吗|封了吗)/u,
  /(?:여기|지금|앞|이)\s*.{0,8}(?:길|도로|횡단보도).{0,10}(?:안전해|건너도|막혔|얼었|미끄러워)/u
 ],
 hours:[
  /\b(?:is (?:it|that place|the place) open|(?:when|what time) do they (?:open|close)|what(?:'s| are) (?:its|their) (?:business|opening) hours)\b/u,
  /\b(?:is|are) .{1,60}\b(?:open (?:now|right now|today|yet|still)|still open|closed (?:now|today)|(?:cafe|café|shop|store|bakery|restaurant|it|that place) open)\b|\b(?:what (?:are|time)|when (?:does|do|will)).{1,65}\b(?:opening hours|business hours|open|close)\b/u,
  /(?:现在|今天|这家|那家|这店|那里|他们|它|咖啡馆|咖啡店|面包店).{0,32}(?:营业吗|在营业|打烊了吗|开门吗|开门了吗)|(?:几点|什么时候)(?:开门|关门|打烊)|营业时间(?:是|到|多少|呢|[?？]|$)/u,
  /(?:지금|오늘|거기|카페|가게|빵집|식당).{0,26}(?:영업\s*(?:중|해|하나)|문\s*(?:열었|닫았)|열려\s*있)|(?:몇\s*시|언제).{0,16}(?:문\s*)?(?:열어|닫아|마감|오픈)|영업\s*시간.{0,8}(?:어떻게|언제|알아|몇)/u
 ],
 menu:[
  /\b(?:what(?:'s| is) (?:their|its) (?:signature|specialty|speciality) (?:dish|drink)|what (?:is|does) .{1,45}(?:known for serving|have on (?:the|its) menu))\b/u,
  /\b(?:what(?:'s| is) on (?:the|their|its) menu|what (?:does .{1,50}|do they) (?:serve|sell|have on (?:the|its) menu)|(?:does (?:this|that|the) (?:cafe|café|bakery|restaurant|shop)|do they) (?:serve|sell|have) )/u,
  /(?:这家|那家|这间|那间|他们家|店里|菜单上).{0,28}(?:卖什么|有什么(?:吃|喝|菜|甜点|招牌)|有(?:没有|什么)|卖.{1,12}吗|招牌是什么)|(?:它|这家店|那家店|这里|那里)(?:的)?菜单(?:是|有|上|呢|[?？])/u,
  /(?:거기|여기|이\s*집|이\s*카페|그\s*카페|빵집|식당).{0,24}(?:뭐\s*팔|뭘\s*팔|무엇을\s*팔|메뉴.{0,7}(?:뭐|어때)|.{1,10}\s*팔아)|(?:대표|시그니처)\s*메뉴.{0,8}(?:뭐|무엇)/u
 ],
 rating:[
  /\b(?:what(?:'s| is) (?:its|their) (?:star |review )?rating|what(?:'s| is) .{1,50}'s (?:star |review )?rating)\b/u,
  /\b(?:what(?:'s| is) (?:the |its |their )?(?:star |review |google )?rating (?:of |for |at |there|on |now|today)|how (?:many stars (?:does .{1,40} have|did .{1,40} get)|is .{1,40} rated)|is (?:this |that |the ).{1,35}well[- ]rated)\b/u,
  /(?:这家|那家|这店|那店|咖啡馆|面包店|餐厅|店铺).{0,25}(?:评分多少|评分(?:是)?几分|评分(?:是)?多少|几颗星|评分怎么样|评价怎么样)|(?:评分|打分)(?:是)?多少/u,
  /(?:평점|별점)(?:이|은|은요)?\s*(?:몇|얼마|어때|어떻게)/u
 ],
 price:[
  /\b(?:how much (?:is|are) (?:its|their) (?:coffee|latte|cake|drinks?|pastries)|what are (?:its|their) prices)\b/u,
  /\b(?:how much (?:is|are) .{1,45} (?:at |there\b)|how much (?:does .{1,40} (?:cost (?:there|at )|charge for)|do they charge for)|what(?:'s| is) (?:the |their )?price (?:there|at |of .{1,35} at ))/u,
  /(?:这家|那家|这店|那店|他们家|咖啡馆|面包店|餐厅|店里).{0,30}(?:多少钱|多少韩元|价格(?:是|为|多少)|人均多少)/u,
  /(?:여기|거기|카페|빵집|식당|가게).{0,30}(?:얼마(?:야|예요|죠|지)|몇\s*원|가격(?:이|은)?\s*(?:어때|얼마))/u
 ],
 hearing:[
  /\b(?:what (?:can|do|did) you hear|(?:can|do|did) you hear (?:that|the|any|a |music|birds|bells|anything)|what(?:'s| is| was) that (?:noise|sound)|what (?:noise|sound)s? (?:can|do|did) you hear)\b/u,
  /(?:你|刚才|现在).{0,8}(?:听见|听到).{0,22}(?:什么|了吗|了没|吗|没有)|(?:刚才|这个|那是|这是什么).{0,6}(?:什么声音|声音[?？])/u,
  /(?:지금|방금|무슨|어떤|뭐|종|새|음악|소리).{0,18}(?:들려|들렸|들리니|들리는\s*거)|(?:무슨|어떤)\s*소리(?:야|지|였어)/u
 ],
 smell:[
  /\b(?:what (?:can|do|did) you smell|(?:can|do|did) you smell (?:that|any|the|bread|coffee)|what(?:'s| is) that smell)\b/u,
  /(?:你|现在|刚刚).{0,8}闻(?:到|见).{0,18}(?:吗|什么|没有)|这是什么(?:味道|气味)/u,
  /(?:무슨|어떤)\s*(?:냄새|향).{0,8}(?:나|맡)|(?:너도|지금|빵|커피).{0,8}냄새.{0,6}(?:맡|나[?？]|나니|나지)/u
 ],
 sight:currentViewQuestions,
 weather:[
  /\b(?:(?:what(?:'s| is) (?:the )?(?:weather|temperature|forecast)(?: like)?|how(?:'s| is) (?:the )?weather|is it (?:raining|snowing|sunny|windy|foggy|cold|hot|cloudy))(?: outside| here| today| now| right now| at the moment| for (?:this|our) ride)*[?.! ]*$|will it (?:rain|snow) (?:soon|here|today|this (?:morning|afternoon|evening)|on (?:our|this) ride)\b)/u,
  /(?:现在|今天|这里|附近|当地|外面|待会儿?|一会儿?).{0,12}(?:天气|气温|温度).{0,8}(?:怎样|怎么样|如何|多少|好吗|呢|[?？]|$)|(?:天气|气温)(?:怎么样|如何|多少度|好吗)|(?:现在|今天|这里|附近|外面|等下|待会儿?).{0,10}(?:会下雨|在下雨|下雨了|下雨|下雪|刮风)(?:吗|没|了没|[?？])|现在多少度/u,
  /(?:지금|오늘|여기|현재|밖에|근처|이따).{0,14}(?:(?:날씨|기온)(?:가|이|는|은)?\s*(?:어때|어떤가|어떻니|알려\s*줘|[?]|$)|몇\s*도(?:야|지|예요)?|(?:비|눈)(?:가|이)?\s*(?:와|오니|올까)(?:요)?[?.! ]*$)|날씨(?:가|는)?\s*(?:어때|어떤가|어떻니)/u
 ],
 wind:[
  /\b(?:how (?:strong|fast) is the wind|what(?:'s| is) the wind speed|how windy is it|which (?:way|direction) is the wind (?:coming|blowing)|is it windy (?:here|now|today))\b/u,
  /(?:现在|这里|附近|今天).{0,6}(?:风(?:有多大|速(?:是)?多少|向如何|从哪.{0,2}吹)|刮什么风)|风速(?:有|是)?多少/u,
  /(?:지금|오늘|여기).{0,8}(?:풍속|풍향|바람(?:은|이)?\s*(?:얼마나|어느\s*쪽))|풍속(?:은|이)?\s*(?:얼마|몇)/u
 ],
 forecast:[
  /\b(?:how(?:'s| is)|what(?:'s| is)) (?:the )?weather(?: like)? (?:tomorrow|tonight|later|next week|at \d+)\b/u,
  /\b(?:will it (?:rain|snow)|(?:what(?:'s| is) (?:the )?(?:weather )?forecast|what will the weather be like)(?: (?:tomorrow|later|soon|at |for |this |in |next ))|(?:what(?:'s| is) (?:the )?forecast)[?.! ]*$|is (?:rain|snow) (?:expected|forecast))\b/u,
  /(?:明天|后天|稍后|稍晚|等下|待会儿?|接下来|未来|今晚|下午|早上|\d+点).{0,22}(?:天气|下雨|下雪|预报)|天气预报(?:怎么样|呢|是什么|[?？]|$)/u,
  /(?:내일|모레|이따|곧|다음\s*주|오후|\d+\s*시).{0,20}(?:날씨.{0,8}(?:어때|어떨|알려|[?])|비(?:가)?\s*(?:와|올까|올지)|눈(?:이)?\s*(?:와|올까|올지))|(?:날씨\s*)?예보(?:가|는)?\s*(?:어때|어떤|알려)/u
 ],
 location:[
  /^(?:so[, ]+)?(?:where (?:am i|are we)(?: (?:right )?now)?|what (?:street|road|area|neighbou?rhood) (?:am i|are we) (?:on|in))\s*[?.!]*$/u,
  /(?:我们|咱们|我)(?:现在|目前)?(?:在哪(?:里|儿)?|的位置是哪里|在(?:哪条路|什么街|什么地方))(?:啊|呀|呢|[?？。]|$)/u,
  /(?:지금\s*)?(?:우리|나)\s*(?:지금\s*)?(?:어디야|어디에?\s*있(?:어|지|니)|무슨\s*(?:길|도로)에\s*있)/u
 ],
 speed:[
  /\b(?:how fast (?:am i|are we) (?:going|riding|cycling)|what(?:'s| is) (?:my|our) (?:current )?speed)\b/u,
  /(?:我|我们|咱们)?现在(?:的)?(?:骑行)?(?:时速|车速|速度)(?:是|有)?多少|(?:我|我们)现在骑得(?:有)?多快/u,
  /(?:지금|현재|우리)\s*(?:주행\s*)?속도(?:가|는)?\s*(?:몇|얼마)|지금\s*얼마나\s*빨리\s*(?:달리|가고)/u
 ],
 distance:[
  /\b(?:how far (?:is|are) |how close is |how many (?:meters|metres|kilometers|kilometres) (?:to|away|is it to) )/u,
  /(?:离|距).{0,38}(?:多远|多少米|几公里)|(?:还有多远|还要骑多远)/u,
  /(?:까지|에서|거기).{0,24}(?:얼마나\s*멀|몇\s*(?:미터|킬로)|거리가\s*얼마|얼마나\s*남)/u
 ],
 memory:[
  /\b(?:what|where|when|who|which|did (?:we|i)|do you remember|can you remember)\b.{0,85}\b(?:last (?:time|ride)|(?:our|my|the) (?:previous|last) ride|on (?:our|my) (?:previous|last) trip)\b/u,
  /(?:上次|上回|前一次).{0,28}(?:去哪|去的哪|去了哪|在哪|做了什么|吃(?:了)?什么|喝(?:了)?什么|聊(?:了)?什么|看到(?:了)?什么|还记得|记得吗)|(?:记得|记不记得).{0,10}(?:上次|上回|上一次)/u,
  /(?:지난번|지난\s*(?:라이딩|번|주행)|저번).{0,36}(?:기억(?:해|나)|어디|뭐\s*했|뭘\s*(?:먹|봤|했)|무슨\s*얘기)/u
 ]
};

const copy={
 en:{
  route:'I don’t have turn-by-turn directions here. Check your navigation when you’re stopped.',
  road:'I can’t check the road ahead or tell when it’s safe to cross.',
  hours:'I don’t have verified opening hours for that place.',
  menu:'I don’t have a current menu for that place.',
  price:'I don’t have current prices for that place.',rating:'I don’t have a verified rating for that place.',
  hearing:'Your words reach me as text. I can’t hear the sounds around you.',
  smell:'I can’t smell what’s around us.',
  sight:'I don’t have a camera frame for this moment. What caught your eye?',
  weather:'I don’t have a current local weather report.',
  forecast:'I don’t have a forecast for that time.',wind:'I don’t have that wind measurement.',
  estimate:s=>'The estimate for this area is '+s.replace(' · ',', about ')+'.',
  windEstimate:n=>'The estimated wind speed in this area is about '+n+' km/h.',
  location:'I don’t have a reliable location to name this spot.',
  speed:'I don’t have a current speed reading.',speedEstimate:n=>'GPS reports about '+n+' km/h.',
  distance:'I don’t have a verified distance to that place.',
  ambiguous:'That could refer to more than one map listing. Which branch or full place name do you mean?',
  otherRide:'I don’t have that companion’s ride record.',
  memory:'I don’t have a record that tells me that about our last ride.',
  earlier:s=>'Earlier in this chat, you said “'+s+'”',
  saved:s=>'A rider on this device said “'+s+'” I can’t tell which ride it was.',
  position:(name,d)=>'GPS puts us about '+d+' m from '+name+' in a straight line.',
  listing:(name,d)=>'The map lists '+name+(Number.isFinite(d)?', about '+d+' m away in a straight line':'')+'.'
 },
 ko:{
  route:'여기서는 어느 쪽으로 돌아야 할지 확인할 수 없어. 멈췄을 때 길 안내를 확인해 줘.',
  road:'앞길 상황이나 지금 건너도 안전한지는 내가 확인할 수 없어.',
  hours:'그곳의 영업시간은 확인할 수 없어.',menu:'그곳의 현재 메뉴는 확인할 수 없어.',
  price:'그곳의 현재 가격은 확인할 수 없어.',rating:'그곳의 평점은 확인할 수 없어.',
  hearing:'네 말은 글자로 전달돼. 주변 소리까지 들리지는 않아.',smell:'주변 냄새는 내가 맡을 수 없어.',
  sight:'지금 들어온 카메라 화면이 없어. 뭐가 눈에 띄었어?',
  weather:'지금 이 주변의 날씨 정보는 들어와 있지 않아.',location:'여기가 어디인지 짚을 만한 위치 정보가 없어.',
  speed:'지금 속도 정보가 없어.',speedEstimate:n=>'GPS 기준으로 시속 약 '+n+'km야.',
  forecast:'그 시간대의 예보는 확인할 수 없어.',wind:'그 바람 정보는 확인할 수 없어.',
  estimate:s=>'이 지역의 추정 날씨는 '+s.replace(' · ',', 기온은 약 ')+'야.',windEstimate:n=>'이 지역의 추정 풍속은 시속 약 '+n+'km야.',
  distance:'그곳까지 얼마나 먼지 확인할 만한 정보가 없어.',memory:'지난 라이딩에 대해 그걸 확인할 수 있는 기록이 없어.',
  ambiguous:'지도에서 어느 곳을 말하는지 하나로 정할 수 없어. 어느 지점인지, 전체 이름을 알려 줄래?',otherRide:'그 친구와 달린 기록은 나에게 없어.',
  earlier:s=>'이 대화에서 아까 네가 “'+s+'”라고 했어.',saved:s=>'이 기기의 이전 대화에 “'+s+'”라는 말이 남아 있어. 어느 라이딩 때인지는 알 수 없어.',
  position:(name,d)=>'GPS 기준으로 '+name+'까지 직선거리 약 '+d+'m야.',
  listing:(name,d)=>'지도에 '+name+'이라는 곳이 있어.'+(Number.isFinite(d)?' 직선거리로 약 '+d+'m야.':'')
 },
 zh:{
  route:'我没有这个路口的转向信息。停稳后再看导航吧。',road:'我确认不了前方路况，也判断不了现在能不能安全通过。',
  hours:'我没有这家店当前的营业时间。',menu:'我没有这家店现在的菜单。',
  price:'我没有这家店现在的价格信息。',rating:'我没有这家店经过核实的评分。',
  hearing:'我收到的是你说的话转成的文字，听不到周围的声音。',smell:'我闻不到周围的气味。',
  sight:'我这会儿没收到摄像头画面。你看到什么了？',weather:'我没有这里最新的天气资料。',
  forecast:'我没有那个时段的天气预报。',wind:'我没有这项风况数据。',
  estimate:s=>'这片区域的天气估计是'+s.replace(' · ','，气温约 ')+'。',windEstimate:n=>'这片区域的估计风速约为每小时 '+n+' 公里。',
  location:'我没有能确认当前位置的定位信息。',distance:'我没有查到去那个地方的距离。',memory:'我手里的记录确认不了上次骑行的这件事。',
  ambiguous:'地图上有不止一个可能的地点。你说的是哪家分店，或者它的全名是什么？',otherRide:'我没有你和那位伙伴一起骑行的记录。',
  speed:'我没有现在的骑行速度读数。',speedEstimate:n=>'定位显示我们的速度约为每小时 '+n+' 公里。',
  earlier:s=>'你刚才在这段对话里说过：“'+s+'”',saved:s=>'这台设备以前留下过一句：“'+s+'” 我不能确定是哪次骑行。',
  position:(name,d)=>'定位显示我们离「'+name+'」直线大约 '+d+' 米。',
  listing:(name,d)=>'地图上有「'+name+'」'+(Number.isFinite(d)?'，直线距离大约 '+d+' 米':'')+'。'
 }
};

function normalized(text){return text.normalize('NFKC').replace(/[’‘]/gu,"'").replace(/\s+/gu,' ').trim().toLowerCase();}
const fiction=/\b(?:make (?:it|something) up|make up (?:a|an)|tell (?:me|us) (?:a|an) .{0,15}story|tell me a story|write (?:a|an|me a) (?:\w+ )?(?:poem|story)|in (?:a|my|our|the) (?:story|dream|novel)|give .{1,55} (?:a|an) (?:\w+ )?nickname|what would you (?:call|name)|compare .{1,50} to .{1,45} in a (?:poem|story)|as a metaphor)\b|(?:编|写|讲|讲讲|创作)(?:一个|个|一段|首|一首)?.{0,8}(?:故事|诗|童话)|(?:在|当作|当成).{0,8}(?:故事|小说|童话)里|(?:取|起)(?:一个|个)?.{0,8}(?:外号|绰号|昵称)|(?:打个|用个)比方|把.{1,24}比作|(?:동화|이야기|시)(?:를|을)?\s*(?:써|지어|만들)|소설\s*속|별명(?:을)?\s*(?:붙여|지어|만들)|비유(?:해|하자면)/u;
const imagining=/\b(?:imagine|pretend)\b|想象|假装|상상(?:해|하면|하자)|(?:如果|要是|만약).{0,25}(?:树|云|바람|구름|나무).{0,10}(?:说话|会唱歌|말을?\s*(?:한|할))/u;
export function isFictionalRideRequest(value){
 if(typeof value!=='string')return false;
 const text=normalized(value);
 if(fiction.test(text))return true;
 const actualDirections=[...requests.route,...requests.road].some(pattern=>pattern.test(text));
 return !actualDirections&&imagining.test(text);
}
const general=/\b(?:in general|usually|do you see (?:the point|what i mean)|can you see (?:the point|why|what i mean|that i|the difference|the irony))\b|一般来说|通常|일반적으로|보통은/u;
const quoting=/\b(?:translate|how do you say|what did i (?:say|tell you)|i (?:told|just told|just said) you)\b|怎么翻译|翻译一下|我刚才说的|我刚告诉你的|번역|아까\s*내가\s*(?:말한|한\s*말)/u;
const riderReport=/\b(?:i|we) (?:went|saw|visited|ate|had|heard|stopped|told|rode)\b|(?:上次|上回).{0,10}(?:我|我们|咱们)|(?:我们|我).{0,12}(?:去了|看到|见到|吃了|骑到|聊了)|(?:지난번|저번|지난\s*라이딩).{0,28}(?:갔어|먹었어|봤어|들렀어|탔어)/u;
const pastRide=/\b(?:last (?:ride|time)|previous ride)\b|上次|上回|지난번|저번|지난\s*(?:번|라이딩)/u;
const withCompanion={
 lumi:/\b(?:(?:with|to|tell|told) mori|mori and i)\b|(?:和|跟|与|告诉)\s*(?:莫里|mori)|모리(?:랑|와|하고|에게|한테)/iu,
 mori:/\b(?:(?:with|to|tell|told) lulu|lulu and i)\b|(?:和|跟|与|告诉)\s*(?:露露|lulu)|루루(?:랑|와|하고|에게|한테)/iu,
 bori:/\b(?:(?:with|to|tell|told) popo|popo and i)\b|(?:和|跟|与|告诉)\s*(?:波波|popo)|포포(?:랑|와|하고|에게|한테)/iu
};
const rememberedConversation=/\bwhat did (?:i|we) (?:tell|say to|discuss|talk about|talk to)\b|(?:聊|说|讲)(?:了|过)?什么|무슨\s*(?:얘기|이야기)|뭐라고\s*(?:했|말했)/u;
function otherCompanion(text,soul){
 return Object.keys(withCompanion).find(id=>id!==soul&&withCompanion[id].test(text));
}
function memoryReply(payload,c,question){
 const mentioned=otherCompanion(question,payload.soul);
 const categories=[/where|哪|어디/iu,/eat|ate|drink|먹|吃|喝/iu,/see|saw|봤|보았|看到|看见/iu];
 const specific=categories.findIndex(test=>test.test(question));
 const evidence=[/\b(?:went|visited|stopped|rode) (?:at |to |in |by )?\S|去了|去过|骑到|에\s*(?:갔|들렀)/iu,/\b(?:ate|drank|ordered)\b|吃了|喝了|먹었|마셨/iu,/\bsaw\b|看到|看见|봤어|보았/iu];
 const openQuestion=/what (?:do you remember|happened|did we do)|(?:做了什么|还记得.{0,8}(?:什么|哪些))|뭐\s*했|무슨\s*일/iu.test(question);
 const matches=text=>text?.length<=220&&!/[?？]/u.test(text)&&otherCompanion(text,payload.soul)===mentioned&&(evidence[specific]?evidence[specific].test(text):openQuestion);
 const prior=payload.messages.slice(0,-1).filter(m=>m.role==='user').findLast(m=>pastRide.test(normalized(m.content))&&riderReport.test(normalized(m.content))&&matches(m.content));
 if(prior)return c.earlier(prior.content);
 if(mentioned)return c.otherRide;
 const saved=payload.deviceMemory&&payload.deviceMemory.soul===payload.soul&&payload.deviceMemory.exchanges?.findLast(e=>matches(e.user));
 return saved?c.saved(saved.user):c.memory;
}

function weatherReply(kind,text,language,weather,now,c){
 const fresh=weatherFresh(weather,now)&&WEATHER_CODES.has(weather.code)&&Number.isFinite(weather.temperatureC);
 if(!fresh)return kind==='weather'?c.weather:c[kind];
 if(kind==='wind'){
  if(/direction|which way|风向|从哪|什么风|풍향|어느\s*쪽/u.test(text)||!Number.isFinite(weather.windKmh))return c.wind;
  return c.windEstimate(Math.round(weather.windKmh));
 }
 if(kind==='forecast'){
  const specificTime=/\b(?:tomorrow|tonight|morning|afternoon|evening|weekends?|saturdays?|sundays?|next week|at \d+)\b|明天|后天|今晚|下午|早上|周末|星期[一二三四五六日天]|周[一二三四五六日天]|点钟|\d+\s*点|내일|모레|주말|토요일|일요일|다음\s*주|오후|\d+\s*시/u;
  const hours=weather.nextHours?.filter(h=>h.at>now&&h.at<=now+2*3600000&&WEATHER_CODES.has(h.code));
  return !hours?.length||specificTime.test(text)?c.forecast:null;
 }
 return c.estimate(weatherSummary(weather,language));
}

// Old assistant lines can identify what is being challenged, never establish the answer.
const checkPhrase=/\b(?:are you (?:really )?sure|is that (?:still )?(?:true|right|confirmed|accurate)|can you (?:verify|confirm) that)\b|(?:你|你能)?(?:真的)?(?:确定吗|肯定吗|能确认吗|能核实吗)|真的吗|是这样吗|확실(?:해|한\s*거야|한가요)|정말이야|그게\s*맞아/u;
const shortCheck=/^(?:really|are you (?:really )?sure(?: about (?:it|that))?|is that (?:true|right|confirmed)|can you (?:confirm|verify) that|你?(?:真的)?确定吗|真的(?:吗)?|是这样吗|확실해(?:요)?|정말(?:이야|이에요)?|그게\s*맞아)[ ?.!,。]*$/u;
const timeFollow=/^(?:(?:(?:and|then)[, ]+)?(?:(?:how|what) about )?(?:tomorrow|tonight|today|on (?:saturdays?|sundays?|weekends?)|later today)|(?:那|那么|那要是|那如果)?(?:明天|明晚|今晚|今天|周末|星期[一二三四五六日天]|周[一二三四五六日天])(?:呢|的话呢)?|(?:(?:그럼|그러면)\s*)?(?:내일|오늘|오늘\s*밤|주말|토요일|일요일)(?:은|에는|엔|요|은요)?)[ ?.!,。]*$/u;
const reportedFacts={
 hours:/\b(?:open (?:until|till|from|at)|(?:opens?|closes?|closed|shuts?) at|opening hours)\b|(?:开到|营业到|营业至).{0,10}(?:点|时)|(?:\d+|[一二两三四五六七八九十]+)点.{0,5}(?:关门|开门|打烊)|营业时间|(?:[가-힣\d]+\s*시까지\s*(?:영업|열)|[가-힣\d]+\s*시에\s*(?:문을?\s*)?(?:닫|열))|영업시간/u,
 price:/\b(?:costs?|priced at) (?:[$£€₩]|\d)|(?:价格是|售价|卖|要)\s*\d+\s*(?:元|韩元|块)|\d[\d,]*\s*원(?:이|에|이라고)/u,
 rating:/\b(?:rated|rating (?:is|of)) \d|评分(?:是|为)?\s*\d|(?:평점|별점)(?:이|은)?\s*\d/u,
 menu:/\b(?:the (?:menu|sign) (?:says|lists)|on (?:their|the) menu|their signature (?:drink|dish))\b|菜单(?:上|里)(?:写|有)|招牌(?:菜|饮品)(?:是|有)|메뉴판에.{0,18}(?:있|써|적)/u,
 hearing:/\bi (?:could hear|heard)\b|我(?:刚才)?听(?:到了?|见)|(?:내가|방금).{0,10}들었/u,
 sight:/\bi (?:could see|saw)\b|我(?:刚才)?看(?:到了?|见)|(?:내가|방금).{0,12}(?:봤어|봤다)/u
};
const futureFields=new Set(['hours','menu','price','rating','weather','wind','forecast']);
function directKind(text){
 if(requests.memory.some(pattern=>pattern.test(text)))return 'memory';
 return Object.keys(requests).find(key=>requests[key].some(pattern=>pattern.test(text)));
}
function reportedKind(text){
 return Object.keys(reportedFacts).find(key=>reportedFacts[key].test(text));
}
const earlierClaim=/\b(?:you (?:said|told me|claimed)|(?:mori|popo|lulu) (?:said|claimed))\b|(?:你|莫里|波波|露露).{0,6}说|(?:네가|너가|아까).{0,35}(?:했지|말했|했잖)/u;
function followUpFact(messages,text){
 const timed=timeFollow.test(text),check=checkPhrase.test(text);
 const challenged=check&&reportedKind(text);
 if(challenged)return {kind:challenged,subject:text};
 if(!timed&&!shortCheck.test(text)&&!(check&&earlierClaim.test(text)))return null;
 for(let i=messages.length-3;i>=0;i-=2){
  const raw=messages[i].content,previous=normalized(raw);
  if(timeFollow.test(previous)||shortCheck.test(previous))continue;
  if(isFictionalRideRequest(previous)||general.test(previous)||quoting.test(previous))return null;
  const asked=directKind(previous),report=reportedKind(previous);
  const kind=asked||report||(!timed&&reportedKind(normalized(messages[i+1].content)));
  if(!kind||(timed&&!futureFields.has(kind)))return null;
  const riderReport=!asked&&report&&raw.length<=220&&!/[?？]/u.test(raw)&&!earlierClaim.test(previous);
  return {kind:timed&&['weather','wind'].includes(kind)?'forecast':kind,subject:previous,report:riderReport&&!timed?raw:null};
 }
 return null;
}

function placeMatches(places,text){
 const spans=[];
 const latinOrDigit=/[\p{Script=Latin}\d]/u;
 for(const place of places||[]){
  for(const candidate of [place.name,...Object.values(place.names||{})]){
   if(typeof candidate!=='string'||!candidate.trim())continue;
   const name=normalized(candidate);
   for(let start=text.indexOf(name);start!==-1;start=text.indexOf(name,start+name.length)){
    const end=start+name.length;
    if(latinOrDigit.test(name[0])&&latinOrDigit.test(text[start-1]||'')||
       latinOrDigit.test(name.at(-1))&&latinOrDigit.test(text[end]||''))continue;
    spans.push({place,start,end});
   }
  }
 }
 // Keep both entries with exactly the same name. A shorter name inside a
 // fully specified branch name does not identify a second destination.
 const full=spans.filter(s=>!spans.some(o=>o.start<=s.start&&o.end>=s.end&&(o.start<s.start||o.end>s.end)));
 return [...new Set(full.map(s=>s.place))];
}

const branchQuestions=new Set(Object.values(copy).map(c=>c.ambiguous));
function clarifiedPlaceKind(messages,text,places){
 if(!branchQuestions.has(messages.at(-2)?.content))return null;
 const name=text.replace(/^(?:i mean |the one called |我说的是|我是说|내가 말한 곳은\s*)/u,'').replace(/^[“「"']|[ .?!。！？”」"']+$/gu,'');
 const matches=places?.some(p=>[p.name,...Object.values(p.names||{})].some(n=>typeof n==='string'&&normalized(n)===name));
 if(!matches)return null;
 const earlier=directKind(normalized(messages.at(-3)?.content||''));
 return ['hours','menu','price','rating','distance'].includes(earlier)?earlier:null;
}

// Call before opening any text or audio stream. A string is a complete reply.
// Null leaves creative chat and genuinely observable image/weather requests
// on their regular service paths. Candidates and weather must be server-resolved.
function answerRideFact(payload,{weather,places=[],now=Date.now()}={}){
 const raw=payload.messages?.at(-1)?.content;
 if(!raw||payload.event)return null;
 const text=normalized(raw),c=copy[payload.language]||copy.en;
 if(isFictionalRideRequest(text)||general.test(text)||quoting.test(text))return null;
 if(rememberedConversation.test(text)&&otherCompanion(text,payload.soul))return memoryReply(payload,c,text);
 const follow=followUpFact(payload.messages,text);
 const kind=(cameraFrameProblem(text)||cameraViewFollowup(text,payload.messages.slice(0,-1)))?'sight':follow?.kind||directKind(text)||clarifiedPlaceKind(payload.messages,text,places);
 if(!kind)return null;
 const subject=follow?.subject||text;
 if(kind==='memory')return memoryReply(payload,c,subject);
 if(follow?.report&&c[kind])return c.earlier(follow.report)+' '+c[kind];
 if(['sight','hearing','smell'].includes(kind)&&
   (/^(?:我|我们)(?:刚才|刚刚|现在)?(?:看到|听到|闻到).{1,60}(?:都|就|所以).{1,60}[。！!.]?$/u.test(text)||
    /(?:들려서|보여서).{0,26}(?:멈췄어|했어|같아|좋아)[.! ]*$/u.test(text)))return null;
 if(payload.image&&(kind==='sight'||kind==='menu'&&/in (?:this|the) (?:photo|image|picture)|menu board|照片上|图中|사진\s*속|메뉴판에/u.test(text)))return null;
 if(kind==='sight')return cameraFrameReason(payload)||c.sight;
 if(kind==='weather'||kind==='forecast'||kind==='wind'){
  const detail=['forecast','wind'].find(key=>requests[key].some(pattern=>pattern.test(text)));
  return weatherReply(detail||kind,text,payload.language,weather,now,c);
 }
 if(kind==='location'){
  const loc=payload.location,place=SEOUL_PLACES.find(p=>p.id===loc?.placeId);
  return place&&Number.isFinite(loc.distanceMeters)?c.position(place.name[payload.language],loc.distanceMeters):c.location;
 }
 if(kind==='speed')return Number.isFinite(payload.location?.speedKmh)?c.speedEstimate(payload.location.speedKmh):c.speed;
 if(['hours','menu','price','rating','distance'].includes(kind)){
  const matches=placeMatches(places,subject);
  if(matches.length>1)return c.ambiguous;
  const [place]=matches;
  if(kind==='distance'&&!place&&/\b(?:earth|the moon|the sun|mars)(?: (?:from (?:earth|the sun|the moon|mars|us)|away))?[ ?.!]*$|\b(?:marathon|light[- ]year|kilometre|kilometer)\b|(?:地球|月球|太阳)(?:有)?(?:多远|多少公里)|马拉松|지구까지|달까지|마라톤/u.test(text))return null;
  if(place&&(kind!=='distance'||Number.isFinite(place.distance))){
   const line=c.listing(place.names?.[payload.language]||place.name,place.distance);
   return kind==='distance'?line:line+' '+c[kind];
  }
 }
 return c[kind];
}

// The first answer names the missing evidence. On a follow-up, explain what
// can actually settle the question without consulting the language model.
const missingFollowups={
 en:{
  sight:['No new frame came through. Describe the detail and I can think about it with you.','I still don’t have a current view from the ride camera.'],
  hearing:['I get the words you say, without the background audio. What did it sound like to you?','I can help think through a description, but I can’t identify a sound I didn’t hear.'],
  weather:['I’d need a recent report for this area to answer. I don’t have one yet.','No local reading has come in. I can listen to what it feels like where you are.'],
  location:['I still have no reliable GPS fix. Is there a landmark you can name?','A map pin or a landmark would give us a starting point. I can’t place us from here.'],
  speed:['There’s no fresh GPS speed to read yet.','I can’t put a number on our pace without a measurement.'],
  smell:['I have no smell sensor. If you describe it, I can offer a guess as a guess.'],
  forecast:['I have no forecast covering that time.'],wind:['I have no reading to confirm that wind measurement.'],
  hours:['The map entry doesn’t confirm opening hours. The venue itself could confirm them.'],menu:['I can’t confirm any dishes from the map entry alone.'],
  price:['There’s no price in the information I have.'],rating:['There’s no rating in the information I have.'],
  distance:['I’d need a mapped stop and a location fix to give a distance.'],memory:['I can work from a detail you remember; I don’t have that previous ride on record.']
 },
 ko:{
  sight:['새 화면은 아직 안 들어왔어. 뭐가 보였는지 말해 주면 같이 생각해 볼게.','아직 라이딩 카메라에서 현재 장면을 받지 못했어.'],
  hearing:['말한 내용은 글로 받아. 주변에서는 어떤 소리가 났어?','네 설명을 들으면 같이 짐작할 수는 있어. 내가 직접 들은 소리는 아니야.'],
  weather:['이 근처의 최신 날씨 정보가 들어와야 알 수 있어.','아직 관측값이 없어. 지금 그쪽에서는 어떻게 느껴져?'],
  location:['아직 GPS 위치가 확실하지 않아. 근처에 아는 지명이 있어?','지도 핀이나 랜드마크가 있으면 좋겠어. 지금은 위치를 짚기 어려워.'],
  speed:['아직 새로 받은 GPS 속도값이 없어.','측정값이 있어야 지금 속도를 숫자로 말할 수 있어.'],
  smell:['냄새를 맡는 센서는 없어. 어떤 냄새였는지 알려 주면 같이 짐작해 볼게.'],
  forecast:['그 시간대를 확인할 수 있는 예보가 없어.'],wind:['그 바람을 확인할 측정값은 없어.'],
  hours:['지도만으로는 영업시간까지 확인되지 않아. 가게 쪽 안내가 필요해.'],menu:['지금 있는 지도 정보로는 메뉴까지 알 수 없어.'],
  price:['확인된 가격 정보는 없어.'],rating:['내가 확인할 수 있는 평점은 없어.'],
  distance:['거리를 말하려면 지도에 표시된 장소와 현재 위치가 필요해.'],memory:['지난번 기록에는 그 내용이 없어. 떠오르는 게 있으면 거기서 이야기를 이어 가자.']
 },
 zh:{
  sight:['新的画面还没传过来。你可以告诉我哪个细节吸引了你。','这会儿我还看不到骑行相机里的景象。'],
  hearing:['我收到的是你说的话，周围的声音没有录给我。你听起来像什么？','你可以形容一下，我能陪你猜，但没法亲耳辨认。'],
  weather:['要回答得准，需要这一带最近的天气资料，我还没有。','当地的读数还没来。你那边现在感觉怎么样？'],
  location:['还没有可靠的定位。你认得旁边哪个地标吗？','有地图标记或地标才好判断，现在还说不准我们在哪。'],
  speed:['还没收到新的 GPS 速度读数。','得有测量值，我才能说出我们现在的时速。'],
  smell:['我没有嗅觉传感器。你形容一下，我可以陪你猜猜。'],
  forecast:['我能查到的资料里没有那个时段的预报。'],wind:['没有测量值可以确认你问的风况。'],
  hours:['地图资料没有确认营业时间，得看店家的公告。'],menu:['单凭地图条目还不能确认菜单。'],
  price:['现有资料里没有价格信息。'],rating:['现有资料里没有核实过的评分。'],
  distance:['要说距离，我需要定位和地图上对应的地点。'],memory:['我的上次骑行记录里没有这个细节。你记得什么，我们可以从那里接着聊。']
 }
};

const nightOrIndoors=[
 /^(?:(?:no|actually|but|wait|hang on)[, ]+)*(?:(?:it(?:'s| is)|it's already) (?:already |actually |still |currently )?(?:night(?:time)?|night[- ]time|the middle of the night)|(?:i'm|i am|we're|we are) (?:actually |still |currently )?(?:indoors|inside))(?: (?:now|right now|here|already|though|outside))*$/u,
 /^(?:(?:不对|不是吧|可是|但是|可|但|其实|明明)[, ]*)*(?:(?:(?:我这边|我们这里|这里|外面|现在|这会儿|都|已经|明明|才|就是|是)*)(?:晚上|夜里|夜晚|半夜|深夜)|(?:我(?:们)?|咱们)(?:这会儿|现在|明明|其实|还)?(?:是|就)?在(?:室内|屋里|屋内|房间里|房里))(?:了|呢|呀|啊|吧|的|嘛|诶)*$/u,
 /^(?:(?:아니|아니야|근데|그런데|하지만|사실)[, ]*)*(?:(?:우리|난|나|저|저희|여기|밖)(?:는|은|가|이|도)?\s*)?(?:(?:지금[은도]?|벌써|이미|분명)\s*)*(?:밤(?:이야|이에요|입니다|이거든요?|이잖아요?|인데요?|이라니까요?|이네요?)|(?:실내|방\s*안|집\s*안)(?:야|예요|에요|입니다|인데요?|잖아요?|에\s*있(?:어요?|는데요?)))$/u
];
const sunlightChallenge=/(?:[,，。.!！;；—\s]*(?:where (?:did|do|can) you see (?:the |any )?(?:sun|sunlight)|how (?:can|could) (?:you see (?:the |any )?(?:sun|sunlight)|(?:that|it) be sunlight)|(?:你)?(?:从?哪(?:里|儿)?|怎么(?:可能)?|怎会|怎么会)(?:来|能)?(?:的|看到|看见|有)(?:的|了)?(?:太阳光?|阳光)|哪(?:儿|里)?来(?:的)?(?:太阳光?|阳光)|(?:무슨|어디에?서?)\s*(?:해|햇빛|햇살|태양)(?:이야|이에요|을?\s*봤어|이?\s*보여)?))[?？!！。.,，\s]*$/iu;
const sunlightRetraction={
 en:{lumi:"I jumped to a conclusion about the sun. I can’t tell what the light source was.",mori:"I shouldn’t have called it sunlight. I can’t tell what lit the scene.",bori:"I take back what I said about the sun. That was a guess on my part."},
 ko:{lumi:'해를 봤다고 너무 빨리 단정했어. 어디서 나는 빛인지는 모르겠어.',mori:'햇빛이라고 한 건 내 착각이야. 어떤 빛인지는 알 수 없어.',bori:'아까 해 얘기는 취소할게. 내가 지레짐작했어.'},
 zh:{lumi:'我刚才太快就认定是太阳了。光到底从哪儿来，我说不准。',mori:'刚才我不该说那是阳光。我没法确认光源。',bori:'我收回刚才关于太阳的判断。那是我猜的。'}
};
function correctedSunlight(payload){
 const messages=payload.messages||[];
 const rider=messages.at(-1),companion=messages.at(-2);
 if(payload.event||rider?.role!=='user'||companion?.role!=='assistant')return null;
 const text=normalized(rider.content),withoutChallenge=text.replace(sunlightChallenge,'');
 if(withoutChallenge===text&&/[?？]/u.test(text))return null;
 const report=withoutChallenge.replace(/[\s.!。！,，]+$/u,'');
 if(!nightOrIndoors.some(rule=>rule.test(report))||!assertsCurrentSunlight(companion.content))return null;
 const previous=messages.at(-3);
 if(previous?.role==='user'&&(isFictionalRideRequest(previous.content)||quoting.test(normalized(previous.content))))return null;
 return sunlightRetraction[payload.language]?.[payload.soul]||null;
}

export function groundedRideFactReply(payload,context){
 const correction=correctedSunlight(payload);
 if(correction)return correction;
 const reply=answerRideFact(payload,context);
 if(!reply)return null;
 const history=payload.messages.slice(0,-1).filter(m=>m.role==='assistant').map(m=>m.content);
 if(!history.includes(reply))return reply;
 const alternatives=missingFollowups[payload.language];
 const base=copy[payload.language];
 const kind=Object.keys(alternatives).find(key=>reply.endsWith(base[key]));
 if(!kind)return reply;
 const prefix=reply.slice(0,-base[kind].length);
 const choices=[reply,...alternatives[kind].map(text=>prefix+text)];
 return choices.sort((a,b)=>history.lastIndexOf(a)-history.lastIndexOf(b))[0];
}
