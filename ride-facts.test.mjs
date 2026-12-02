import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groundedRideFactReply as respond,isFictionalRideRequest} from './ride-facts.mjs';

const ask=(content,language='en',soul='lumi',extra={})=>({soul,language,messages:[{role:'user',content}],...extra});
const places=[{id:'c1',name:'Moon Cafe',names:{ko:'달카페',zh:'月亮咖啡馆'},distance:184,kind:'cafe'}];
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
 const saved={exchanges:[{user:'We visited a riverside café.'}]};
 assert.match(respond(ask(messages.at(-1).content,'en','mori',{deviceMemory:saved})),/A rider on this device said .*can’t tell which ride/);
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
