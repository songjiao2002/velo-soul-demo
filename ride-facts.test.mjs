import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groundedRideFactReply as respond,isFictionalRideRequest} from './ride-facts.mjs';
import {assertsCurrentSunlight,claimsUnframedSight,reviewCreativeVoteReply} from './ride-observations.mjs';
import {createChatService} from './chat-service.mjs';

const ask=(content,language='en',soul='lumi',extra={})=>({soul,language,messages:[{role:'user',content}],...extra});
const places=[{id:'c1',name:'Moon Cafe',names:{ko:'달카페',zh:'月亮咖啡馆'},distance:184,kind:'cafe'}];
const afterSunlight=(language,soul,claim,correction,opening='What do you see?')=>({
 language,soul,voice:true,messages:[{role:'user',content:opening},{role:'assistant',content:claim},{role:'user',content:correction}]
});
test('each companion retracts its own immediate sunlight identification on a rider correction, before any model or speech delta',async()=>{
 const cases=[
  ['en','I can see the sun.','But it’s night here.',/sun/i],
  ['en','Look, sunlight is streaming in.','We’re indoors right now.',/sun/i],
  ['ko','저기 햇빛이 보여.','지금 밤이야.',/해|햇빛/],
  ['ko','화면에 햇살이 비치네.','저는 실내에 있어요.',/해|햇빛/],
  ['zh','我刚刚看到了太阳。','现在是晚上。',/太阳|阳光/],
  ['zh','看，阳光透过窗户。','现在都晚上了，你哪里看到的太阳？',/太阳|阳光/],
  ['zh','画面里有一缕阳光。','我们现在在室内。',/太阳|阳光/]
 ];
 let providerCalls=0;
 const api=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>{providerCalls++;throw Error('unexpected provider call');}});
 for(const soul of ['lumi','mori','bori'])for(const [language,claim,correction,expected] of cases){
  const payload=afterSunlight(language,soul,claim,correction);
  const answer=respond(payload);
  assert.match(answer||'',expected,claim+' / '+correction);
  assert.doesNotMatch(answer,/lamp|ceiling|streetlight|indoors|전등|실내|가로등|灯|室内/i);
  const parts=[];
  const result=await api.reply(payload,{onDelta:part=>parts.push(part)});
  assert.equal(result.reply,answer);
  assert.equal(parts.join(''),answer);
 }
 assert.equal(providerCalls,0);
});
test('a night or indoor report needs an adjacent affirmative visual claim and a literal conversational context',()=>{
 for(const [claim,correction,opening] of [
  ['The sun is a star.','It’s night.'],['Did you see the sun?','It’s night.'],
  ['I cannot see the sun.','It’s night.'],['You said you saw the sun.','We are indoors.'],
  ['If I could see the sun I would wave.','It’s night.'],['I can see the sun.','What if it’s night?'],
  ['I can see the sun.','It’s night on Mars.'],['I can see the sun.','It’s night.','Tell me a story.'],
  ['I can see the sun.','It’s night.','Translate this sentence.'],['Evening suits me.','It’s night.'],
  ['햇빛이 식물의 성장에 필요해.','지금 밤이야.'],['해가 보여?','지금 밤이야.'],
  ['我没看见太阳。','现在是晚上。'],['他说“我看到太阳了”。','现在是晚上。'],
  ['我看见阳光。','假如现在是晚上呢？']
 ]){
  assert.equal(respond(afterSunlight('en','lumi',claim,correction,opening)),null,claim+' / '+correction);
 }
 const payload=afterSunlight('en','bori','I can see the sun.','It’s night.');
 assert.equal(respond({...payload,messages:[...payload.messages.slice(0,-1),{role:'user',content:'I can see the sun.'},payload.messages.at(-1)]}),null);
 assert.equal(respond({...payload,event:'scene'}),null);
});
test('ordinary unframed speech also filters implied sunlight sightings without suppressing astronomy or hypothetical daylight',()=>{
 for(const claim of ['Look, the sun is shining.','햇살이 비치네.','看，太阳出来了。'])assert.equal(claimsUnframedSight(claim),true,claim);
 for(const line of ['The sun is a star.','The sun is shining on Mars.','If the sun is shining, bring a hat.','햇빛이 식물의 성장에 필요해.','太阳每天都会升起。'])assert.equal(assertsCurrentSunlight(line),false,line);
});
test('ordinary answers check each provider fragment before any character speaks about an unseen scene',async()=>{
 const nearbyId='00000000-0000-0000-0000-000000000002';
 const cases=[
  ['en','Pick a favorite word.','I saw a deer ahead.','I like the word amber.'],
  ['ko','좋아하는 단어 하나 골라 줘.','저기 사슴이 보여.','난 보송보송이라는 말이 좋아.'],
  ['zh','你喜欢哪个词？','我们刚刚亲眼看见了小鹿。','我喜欢“绒毛”这个词。'],
  ['en','Pick a favorite word.','You said you saw a deer.','I like the word amber.'],
  ['en','Pick a favorite word.','My map shows a café beside us.','I like the word amber.'],
  ['en','Pick a favorite word.','The breeze felt lighter when you left.','I like the word amber.']
 ];
 for(const soul of ['lumi','mori','bori'])for(const [language,question,unsupported,safe] of cases){
  const line=unsupported+(language==='zh'?'':' ')+safe;
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_url,options)=>{
   const body=JSON.parse(options.body);
   if(!body.stream)return Response.json({choices:[{message:{content:line}}]});
   const frames=[...line].map(text=>'data: '+JSON.stringify({choices:[{delta:{content:text}}]})+'\n\n');
   return new Response(frames.join('')+'data: [DONE]\n\n',{headers:{'Content-Type':'text/event-stream'}});
  }});
  const request={soul,language,voice:true,messages:[{role:'user',content:question}]};
  const parts=[];const live=await service.reply(request,{onDelta:part=>parts.push(part)});
  assert.equal(parts.join('').trim(),safe);assert.equal(live.reply,safe);
  assert.equal((await service.reply(request)).reply,safe);
 }
 for(const [earlier,line,expected] of [
  ['I saw a deer.','You said you saw a deer.',true],
  ['I like deer.','You said you saw a deer.',false],
  ["I didn't see a deer.",'You said you saw a deer.',false],
  ['I like deer.','My map lists Moon Cafe.',true],
  ['I like deer.','On my map, I can see Moon Cafe.',true],
  ['I like deer.','My map shows a deer near Moon Cafe.',false],
  ['I saw a deer.','You said you saw a deer, and I saw it too.',false],
  ['I like deer.','My map lists Fable Coffee.',false],
  ['I like stories.','I see what you mean.',true]
 ]){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},getNearby:()=>({places}),fetchImpl:async()=>Response.json({choices:[{message:{content:line}}]})});
  const request={soul:'lumi',language:'en',context:{nearbyId},messages:[{role:'user',content:earlier},{role:'assistant',content:'Tell me more.'},{role:'user',content:'Pick a favorite word.'}]};
  assert.equal((await service.reply(request)).reply===line,expected,line+' after '+earlier);
 }
});
test('new visual questions without a frame get an immediate answer in all three languages',()=>{
 for(const [language,text,answer] of [['en','What is visible right now?',/camera frame/],['ko','방금 뭘 봤어?',/카메라/],['zh','描述一下你眼前的景色。',/摄像头/]]){
   for(const soul of ['lumi','mori','bori'])assert.match(respond(ask(text,language,soul)),answer);
 }
});
test('a creative ballot keeps the selected name and drops unsupported ride memories',()=>{
 const ballot=ask("Our imaginary cycling club needs a name. I prefer Spokes, but Side Street is on the ballot. What’s your vote?");
 const vote='Side Street—because every time you pass the bakery where you nearly missed your turn, the ride gets interesting.';
 assert.equal(reviewCreativeVoteReply(vote,ballot),'Side Street.');
 assert.equal(reviewCreativeVoteReply('Since you took the wrong road, I vote for Side Street.',ballot),'I vote for Side Street.');
 const asserted='Side Street, because you almost missed your turn at the bridge.';
 const report=content=>({...ballot,messages:[{role:'user',content},...ballot.messages]});
 assert.equal(reviewCreativeVoteReply(asserted,report('I nearly missed my turn at the bridge.')),asserted);
 for(const message of [
   {role:'assistant',content:'You almost missed your turn at the bridge.'},
   {role:'user',content:'Imagine if I nearly missed my turn at the bridge.'},
   {role:'user',content:'I almost missed my turn at the bakery.'},
   {role:'user',content:'I never said I almost missed my turn at the bridge.'}
 ])assert.equal(reviewCreativeVoteReply(asserted,{...ballot,messages:[message,...ballot.messages]}),'Side Street.');
 const hypothetical='Side Street. Imagine we took a wrong turn and called it club tradition.';
 assert.equal(reviewCreativeVoteReply(hypothetical,ballot),hypothetical);
 assert.equal(reviewCreativeVoteReply('I choose Side Street for the winding alley where you fell.',ballot),'Side Street.');
 assert.equal(reviewCreativeVoteReply('Side Street — imagine we took another road, but remember when you fell at the mill?',ballot),'Side Street.');
 const harmless='Side Street. I like how it sounds like an invitation.';
 assert.equal(reviewCreativeVoteReply(harmless,ballot),harmless);
 assert.equal(reviewCreativeVoteReply(vote,ask('Which would you choose, the park or the bridge?')),vote);
});
test('creative votes also retain the original Chinese and Korean name',()=>{
 const zh=ask('车队名字叫“二轮诗人”还是“慢半拍”？你投哪一个？','zh');
 assert.equal(reviewCreativeVoteReply('我选“慢半拍”，因为你上次骑错了路。',zh),'我选“慢半拍”。');
 const ko=ask('동아리 이름 후보는 페달별과 뒷북이야. 어디에 한 표 줄래?','ko');
 assert.equal(reviewCreativeVoteReply('뒷북에 한 표 — 지난번 네가 골목을 잘못 들었잖아.',ko),'뒷북에 한 표.');
});
test('site-specific questions in each language only get the evidence available to that companion',()=>{
 const cases=[
  ['en','What can you see nearby?',/camera frame/],['ko','지금 앞에 뭐가 보여?',/카메라/],['zh','前面那辆车是什么颜色？',/摄像头/],
  ['en','Can you hear that bell?',/can’t hear/],['ko','지금 무슨 소리가 들려?',/소리/],['zh','你听见鸟叫了吗？',/听不到/],
  ['en','Can you smell that coffee?',/can’t smell/],['ko','무슨 냄새가 나?',/냄새/],['zh','你闻到什么味道了？',/闻不到/],
  ['en','Is it raining here right now?',/weather report/],['ko','지금 비가 와?',/날씨/],['zh','今天天气怎么样？',/天气/],
  ['en','Should I turn left here?',/turn-by-turn/],['ko','다음 교차로에서 어느 쪽으로 갈까?',/돌아야/],['zh','前面那个路口要左转吗？',/转向/],
  ['en','Is the road ahead icy?',/road ahead/],['ko','지금 이 길 미끄러워?',/앞길/],['zh','这个路口现在安全吗？',/路况/],
  ['en','What time does Moon Cafe close?',/opening hours/],['ko','달카페 영업시간이 어떻게 돼?',/영업시간/],['zh','月亮咖啡馆几点开门？',/营业时间/],
  ['en','What do they serve at Moon Cafe?',/current menu/],['ko','달카페 대표 메뉴가 뭐야?',/메뉴/],['zh','月亮咖啡馆那家店卖什么？',/菜单/],
  ['en','How much is a latte at Moon Cafe?',/current prices/],['ko','달카페 라테 얼마야?',/가격/],['zh','月亮咖啡馆的拿铁多少钱？',/价格/],
  ['en','What is the rating for Moon Cafe?',/verified rating/],['ko','달카페 평점이 몇 점이야?',/평점/],['zh','这家咖啡馆评分多少？',/评分/],
  ['en','Where did we go on our last ride?',/record/],['ko','지난 라이딩 때 우리 어디 갔지?',/기록/],['zh','记得我们上次骑车去了哪儿吗？',/记录/]
 ];
 for(const soul of ['lumi','mori','bori']){
  for(const [lang,question,expected] of cases)assert.match(respond(ask(question,lang,soul),{places}),expected,question);
 }
});
test('actual frames and resolved weather enable their own paths; a frame cannot verify shop hours or road safety',()=>{
 const frame={image:'validated jpeg'};
 assert.equal(respond(ask('What can you see nearby?','en','lumi',frame)),null);
 const now=1800000000000,weather={code:0,temperatureC:14,fetchedAt:now,observedAt:now,windKmh:7,nextHours:[]};
 assert.match(respond(ask('今天天气怎么样？','zh'),{weather,now}),/区域.*晴.*14°C/);
 assert.match(respond(ask('What’s the wind speed now?'),{weather,now}),/estimated wind speed.*7 km\/h/);
 assert.match(respond(ask('What’s the wind speed now?'),{weather:{...weather,windKmh:null},now}),/don’t have/);
 assert.match(respond(ask('Which direction is the wind blowing?'),{weather,now}),/don’t have/);
 assert.match(respond(ask('Will it rain tomorrow?'),{weather,now}),/don’t have a forecast/);
 assert.match(respond(ask('What’s the weather tomorrow?'),{weather,now}),/don’t have a forecast/);
 assert.match(respond(ask('Will it rain soon?'),{weather,now}),/don’t have a forecast/);
 assert.equal(respond(ask('Will it rain soon?'),{weather:{...weather,nextHours:[{at:now+3600000,code:61}]},now}),null);
 assert.match(respond(ask('Is Moon Cafe open now?','en','bori',frame),{places}),/Moon Cafe.*184 m.*opening hours/);
 assert.match(respond(ask('Is the road ahead icy?','en','mori',frame),{weather:{code:0}}),/can’t check/);
 assert.match(respond(ask('How far is Moon Cafe?'),{places}),/Moon Cafe.*184 m.*straight line/);
 assert.doesNotMatch(respond(ask('How far is Other Cafe?'),{places}),/Moon Cafe|184/);
 assert.match(respond(ask('Where am I?','en','mori',{location:{placeId:'seoul-forest',distanceMeters:125}})),/125 m from Seoul Forest in a straight line/);
 assert.match(respond(ask('How fast are we riding?','en','lumi',{location:{speedKmh:12.5}})),/12\.5 km\/h/);
});
test('a rider’s account is attributed, previous assistant claims and unrelated records are not personal memories',()=>{
 const past={role:'user',content:'Last ride we went to Seoul Forest.'};
 const assistant={role:'assistant',content:'We reached a lighthouse.'};
 const messages=[past,assistant,{role:'user',content:'Where did we go last ride?'}];
 assert.match(respond({messages,language:'en'}),/you said “Last ride we went to Seoul Forest.”/);
 const unrelated={exchanges:[{user:'I like light blue.'}]};
 assert.equal(respond(ask(messages.at(-1).content,'en','bori',{deviceMemory:unrelated})),respond(ask(messages.at(-1).content)));
 const saved={soul:'mori',exchanges:[{user:'We visited a riverside café.'}]};
 assert.match(respond(ask(messages.at(-1).content,'en','mori',{deviceMemory:saved})),/A rider on this device said .*can’t tell which ride/);
});

function turns(...lines){return lines.map((content,i)=>({role:i%2?'assistant':'user',content}));}
test('repeated missing readings offer another useful answer while new evidence takes precedence',()=>{
 for(const soul of ['lumi','mori','bori'])for(const [language,question] of [['en','How fast are we going?'],['zh','我们现在时速多少？'],['ko','지금 속도가 얼마나 돼?']]){
  const payload=ask(question,language,soul);
  const first=respond(payload);assert.ok(first);
  payload.messages=turns(question,first,question);
  const next=respond(payload);assert.ok(next);assert.notEqual(next,first);assert.doesNotMatch(next,/\d/);
  payload.messages=turns(question,first,question,next,question);
  assert.match(respond({...payload,location:{speedKmh:13}}),/13/);
 }
});
test('short follow-ups keep their subject across languages and do not turn shop hours into weather',()=>{
 const first='月亮咖啡馆今天开门吗？',answer='我没有这家店的营业时间。';
 const weather={code:0,temperatureC:32,observedAt:Date.now(),fetchedAt:Date.now()};
 for(const [soul,language,follow,expected] of [
  ['lumi','en','那明天呢？',/opening hours/],
  ['bori','ko','How about tomorrow?',/영업시간/],
  ['mori','zh','그럼 내일은?',/营业时间/]
 ]){
  const messages=turns(first,answer,follow,'No hours available.', 'Are you sure?');
  assert.match(respond({soul,language,messages:messages.slice(0,3)},{weather,places}),expected);
  assert.match(respond({soul,language,messages},{weather,places}),expected);
  assert.equal(respond({soul,language,messages:turns('Let’s pick a day for a picnic.','Sounds fun.',follow)}),null);
 }
 assert.equal(respond({soul:'bori',language:'zh',messages:turns(first,answer,'给这家店起个外号。','要不就叫月亮杯。','真的？')}),null);
 assert.equal(respond({soul:'mori',language:'en',messages:turns(first,answer,'How about a story instead?')}),null);
});
test('a previous companion claim is not evidence; a rider report is identified as such',()=>{
 const assistantClaim='Moon Cafe is open until ten.';
 for(const question of ['你刚才说它开到十点，你确定吗？','You said it was open until ten. Are you sure?','아까 열 시까지 영업한다고 했지? 확실해?']){
  const result=respond({soul:'bori',language:'en',messages:turns('Let’s chat.',assistantClaim,question)},{places});
  assert.match(result,/opening hours/);
  assert.doesNotMatch(result,/ten|10/);
 }
 const riderReport='The sign at Moon Cafe says it closes at ten.';
 const messages=turns(riderReport,'Thanks for the note.','Are you sure about that?');
 const reported=respond({soul:'mori',language:'zh',messages});
 assert.ok(reported.includes(riderReport));
 assert.match(reported,/你.*说/);
 assert.match(reported,/营业时间|核实/);
});
test('other companions’ stored exchanges cannot become this character’s last ride',()=>{
 const deviceMemory={soul:'lumi',exchanges:[{user:'We visited Blue Pier.'}]};
 for(const soul of ['mori','bori']){
  const question=ask('Where did we go on our last ride?','en',soul,{deviceMemory});
  assert.doesNotMatch(respond(question),/Blue Pier/);
 }
 const currentMemory={soul:'bori',exchanges:[{user:'We visited Moon Cafe.'}]};
 for(const question of ['Where did I go on my last ride with Lulu?','你记得我上次和露露骑车去了哪里吗？','지난번 루루랑 어디 갔지?']){
  assert.doesNotMatch(respond(ask(question,'en','bori',{deviceMemory:currentMemory})),/Moon Cafe/);
 }
});
test('map distances resolve a full branch name, retain ambiguous matches, and never resolve invented aliases',()=>{
 const places=[
  {id:'1',name:'Moon Cafe',names:{zh:'月亮咖啡'},distance:30},
  {id:'2',name:'Moon Cafe Riverside',names:{zh:'月亮咖啡江边店'},distance:950},
  {id:'3',name:'Moon Cafe',names:{zh:'月亮咖啡'},distance:460}
 ];
 for(const question of ['How far is Moon Cafe?','离月亮咖啡有多远？']){
  const answer=respond(ask(question),{places});
  assert.match(answer,/more than one map listing/);assert.doesNotMatch(answer,/30|460|950/);
 }
 assert.match(respond(ask('How far is Moon Cafe Riverside?'),{places}),/950 m/);
 assert.match(respond(ask('离月亮咖啡江边店有多远？','zh'),{places}),/950 米/);
 assert.match(respond(ask('How far is Moon Cafeteria?'),{places}),/don’t have a verified distance/);
 assert.match(respond(ask('How far are Moon Cafe and Moon Cafe Riverside?'),{places}),/more than one/);
 const ambiguous=respond(ask('How far is Moon Cafe?'),{places});
 const clarification=turns('How far is Moon Cafe?',ambiguous,'我说的是「月亮咖啡江边店」。');
 assert.match(respond({messages:clarification,soul:'bori',language:'ko'},{places}),/950m/);
 const messages=turns('Tell me a story about Moon Cafe Riverside.','I call it The Lantern.','How far is The Lantern?');
 assert.match(respond({language:'en',soul:'bori',messages},{places}),/don’t have a verified distance/);
});
test('imagination, general knowledge, rider observations and destination choice remain conversational',()=>{
 for(const text of [
  'Imagine you could hear the trees. What do you hear?', 'Why is the sky blue?', 'Can we go straight to Seoul Forest?',
  'I can see a red car!', 'I like the weather today.', 'Can you see why I feel that way?', 'Where should we go?', 'How far is a marathon?',
  'How much should I budget for lunch?', 'How do star ratings work?', '如果我预算只有五千韩元，怎么点单比较好？', '간식 예산을 얼마나 잡아야 할까?',
  '今天天气不错，我们想直达首尔森林。','如果你能听见云说话，它会说什么？','我刚才说的那辆车是什么颜色？','我看到什么都想拍下来。',
  '오늘 날씨 좋다.','지도 없이 길 찾는 이야기를 지어 줘.','어디로 갈까?','지금은 비가 와서 조금 춥네.','지금 앞에 뭐가 보여서 멈췄어.'
 ])assert.equal(respond(ask(text)),null,text);
});
test('a fictional stop or nickname is distinct from a real turn phrased as a hypothetical',()=>{
 for(const text of ['Tell me a story about a bakery on the moon.','Give this cafe a silly nickname.','编个关于月亮面包店的故事。','给这家店起个外号。','이 카페 별명을 지어 줘.','상상해 봐, 구름이 말을 한다면?'])assert.equal(isFictionalRideRequest(text),true,text);
 for(const [text,language,expected] of [
  ['What if I get there now, is it safe to cross here?','en',/road ahead/],
  ['如果我们现在到了，前面这个路口要右转吗？','zh',/转向/],
  ['만약 지금 가면 다음 교차로에서 어느 쪽으로 갈까?','ko',/돌아야/]
 ]){
  assert.equal(isFictionalRideRequest(text),false,text);
  assert.match(respond(ask(text,language)),expected,text);
 }
});
