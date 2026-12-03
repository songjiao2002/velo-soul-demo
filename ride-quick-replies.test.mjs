import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contextualRideQuickReply,getRideQuickReply,RIDE_QUICK_REPLIES} from './public/ride-quick-replies.mjs';

const souls=['lumi','mori','bori'];
const languages=['en','ko','zh'];
test('Lulu varies repeated requests for quiet in each language and never attaches the old recording to new words',()=>{
 for(const [language,requests] of Object.entries({en:['Please stop talking.','Let’s ride in silence.'],ko:['잠깐 조용히 해줘.','우리 잠시 조용히 달리자.'],zh:['请先别说话。','咱们安静地骑一会儿吧。']})){
  const options={soul:'mori',language},history=[],lines=[];
  const original=getRideQuickReply(requests[0],options);
  for(let index=0;index<12;index++){
   const request=requests[index%requests.length],reply=contextualRideQuickReply(request,options,history);
   assert.equal(Boolean(reply.silent),index>0);assert.notEqual(reply.text,lines.at(-1));
   if(reply.text!==original.text)assert.equal(reply.path,undefined);
   history.push({role:'user',content:request},{role:'assistant',content:reply.text});lines.push(reply.text);
  }
  assert.equal(new Set(lines.slice(0,5)).size,5);
  history.push({role:'user',content:'New topic'},{role:'assistant',content:'A different conversation.'});
  assert.ok(!contextualRideQuickReply(requests[0],options,history).silent);
  for(const soul of ['lumi','bori']){
   const other={soul,language};
   assert.equal(contextualRideQuickReply(requests[0],other,history),getRideQuickReply(requests[0],other));
  }
 }
});
test('all three riders retire a previously played rest clip even after a different practical turn',()=>{
 for(const soul of souls)for(const language of languages){
  const opts={soul,language},rest=getRideQuickReply('Can we take a break?',opts),pace=getRideQuickReply('Can we slow down?',opts);
  const history=[rest,pace].map(clip=>({role:'assistant',content:clip.text}));
  assert.equal(contextualRideQuickReply('I could use a breather.',opts,history),undefined);
  assert.equal(contextualRideQuickReply('Please stop talking.',opts,history).intent,'quiet');
 }
});
test('a personal exchange gets a contextual response, while a quiet request stays brief',()=>{
 const options={soul:'mori',language:'zh'},asking='我想歇口气。';
 const personal={role:'assistant',content:'好，不问。陪你。'};
 assert.equal(contextualRideQuickReply(asking,options,personal),undefined);
 assert.equal(contextualRideQuickReply('请先别说话。',options,personal)?.intent,'quiet');
 const pace=getRideQuickReply('慢慢骑吧。',options);
 assert.equal(contextualRideQuickReply(asking,options,{role:'assistant',content:pace.text})?.intent,'rest');
});
const examples={
  pace:[
    'Should we slow down on this hill?', 'Please, can we cycle a little slower?',
    'Let’s slow down a bit here.', 'I want to ride slower.', 'Can we slow down?',
    '우리 속도를 좀 줄일까?', '이 오르막길에서 우리 조금 더 천천히 갈까요?',
    '这段上坡路我们要不要骑慢一点？', '慢点骑吧。', '我想慢慢骑。'
  ],
  rest:[
    'Can we take a break?', 'I could use a breather.', 'Let’s stop for a minute.',
    '우리 잠깐 쉬고 갈까?', '잠깐 쉴까?', '잠시 쉬어도 될까요?',
    '我们可以停下来歇一会儿吗？', '我想歇口气。'
  ],
  quiet:[
    'Can you stay quiet for a bit?', 'Please stop talking.', 'Let’s ride in silence.',
    '잠깐 조용히 해줘.', '우리 잠시 조용히 달리자.',
    '请先别说话。', '咱们安静地骑一会儿吧。'
  ]
};

test('a confirmed self-contained request can get a whole reply from any character in the selected output language',()=>{
  assert.equal(RIDE_QUICK_REPLIES.length,27);
  const keys=new Set();
  for(const soul of souls)for(const language of languages)for(const [intent,requests] of Object.entries(examples)){
    const expected=RIDE_QUICK_REPLIES.find(clip=>clip.soul===soul&&clip.language===language&&clip.intent===intent);
    assert.ok(expected.text.trim());
    assert.match(expected.path,new RegExp('^/audio/ride-quick/'+soul+'-'+language+'-'+intent+'\\.wav$'));
    keys.add(expected.path);
    for(const transcript of requests)assert.equal(getRideQuickReply(transcript,{soul,language}),expected,transcript);
  }
  assert.equal(keys.size,27);
});

test('ambiguous speech, extra context, unsafe situations and device commands stay in open conversation',()=>{
  const requests=[
    '',null,'sure','stop','slow down','Speak slower please.',
    'Can we slow down the music?', 'Should we slow down on this hill or keep going?',
    "Don't slow down.",'Could we ride slower? My brakes failed.',
    'I need a break because my chest hurts.', 'Tell me when I can take a break.',
    "Can we take a break from riding together forever?", 'We should not take a break.',
    'Stop the ride.', 'Mute the mic.', 'Don’t be quiet.',
    '你可以说慢一点吗？','不要骑慢一点。','我们要不要骑慢一点还是快点？',
    '慢点骑吧，前面有车！','别说话，帮我关掉麦克风。','你想休息一下吗？','结束骑行。',
    '천천히 말해 줘.', '천천히 가지 말자.', '쉬지 말자.', '잠깐 쉴까? 가슴이 아파.',
    '지금 여기에서 멈춰도 안전할까?', '마이크 꺼 줘.', '쉬자고 한 이유가 뭐야?'
  ];
  for(const transcript of requests)assert.equal(getRideQuickReply(transcript,{soul:'mori',language:'en'}),undefined,transcript);
  assert.equal(getRideQuickReply('Can we take a break?',{soul:'unknown',language:'en'}),undefined);
  assert.equal(getRideQuickReply('Can we take a break?',{soul:'mori',language:'invalid'}),undefined);
});

test('quiet rides to the original destination use the existing quiet clip only for the whole request',()=>{
  const history=[{role:'assistant',content:'What would you pick?'}];
  const requests={
    en:["Let's go straight to our original destination and ride quietly.","No more detours, let's ride in silence.",
      "Let's ride quietly to our original destination.","Let's go straight to our original destination in silence."],
    ko:['이번엔 들르지 말고 원래 목적지까지 조용히 같이 가자.','다른 데 들르지 말고 조용히 가자.','원래 목적지까지 조용히 가자.'],
    zh:['直接去原来的目的地，安静骑吧。','这次别绕路，我们安静地骑到原来的目的地吧。','我们安静骑到原目的地吧。']
  };
  for(const soul of souls)for(const [language,phrases] of Object.entries(requests)){
    const options={soul,language},expected=getRideQuickReply('Please stop talking.',options);
    for(const phrase of phrases)assert.equal(contextualRideQuickReply(phrase,options,history),expected,phrase);
  }
  for(const phrase of [
    'No more detours.','No more detours, keep talking.','No more detours, let’s ride in silence. How far is it?',
    'Let’s ride quietly to our original destination. My brakes failed!',
    '이번엔 들르지 말고 원래 목적지까지 가자.','원래 목적지까지 조용히 같이 가자. 얼마나 남았어?',
    '원래 목적지까지 조용히 가지 말고 말 걸어 줘.','다른 데 들르지 말고 조용히 가자. 브레이크가 안 들어!',
    '直接去原来的目的地。','别绕路，继续跟我说话。','不绕路，安静骑。还要多久？',
    '直接去原来的目的地，安静骑吧，帮我拍张照。','直接去原来的目的地，安静骑吧，刹车坏了！'
  ])assert.equal(getRideQuickReply(phrase,{soul:'bori',language:'en'}),undefined,phrase);
});
