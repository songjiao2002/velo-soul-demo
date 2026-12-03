import test from 'node:test';
import assert from 'node:assert/strict';
import {planReasonFollowup,reasonFallback} from './followup-reason.mjs';
import {structuredReasonRequest,parseStructuredReason,groundedContinuation} from './reason-continuation.mjs';

const user=content=>({role:'user',content});
const assistant=content=>({role:'assistant',content});
const cases=[
 {soul:'lumi',language:'en',topic:'Which shape would you choose?',choice:'I’d pick a curve.',why:'Why?',claim:'A curve leaves its ending open.',question:'Why does that matter to you?',answer:{premise:'leaves its ending open',consequence:'I can change my guess',reply:'With the ending open, I can change my guess as I follow it.'}},
 {soul:'mori',language:'ko',topic:'이 색에 이름을 지어 줘.',choice:'‘뜸’이라고 부르고 싶어.',why:'왜 그 이름이야?',claim:'한 번 멈춰서 부를 수 있는 이름이 좋아.',question:'그게 왜 중요해?',answer:{premise:'멈춰서 부를 수 있는',consequence:'내가 느낀 게 뭔지 고를 여유가 생겨',reply:'멈춘 사이에 내가 느낀 게 뭔지 고를 여유가 생겨.'}},
 {soul:'bori',language:'zh',topic:'你会选哪个形状？',choice:'我选圆的。',why:'为什么？',claim:'因为尖角总让我先看边缘。',question:'那为什么呢？',answer:{premise:'先看边缘',consequence:'自己的目光能多待一会儿',reply:'不用先看边缘，自己的目光能多待一会儿，慢慢挑个地方落下来。'}}
];
function plan(t){
 return planReasonFollowup({soul:t.soul,language:t.language,messages:[user('Old unrelated topic.'),assistant('An unrelated lighthouse.'),user(t.topic),assistant(t.choice),user(t.why),assistant(t.claim),user(t.question)]});
}
for(const t of cases)test(t.language+' requests only the active thread and returns only its validated spoken explanation',()=>{
 const p=plan(t),req=structuredReasonRequest(p,'qwen-test','Warm, plain language.');
 assert.deepEqual(req.response_format,{type:'json_object'});assert.equal(req.stream,false);assert.equal(req.enable_thinking,false);assert.equal(req.model,'qwen-test');
 const evidence=JSON.parse(req.messages[1].content);
 assert.equal(evidence.precedingAnswer,t.claim);assert.equal(evidence.followingUpOnReason,true);assert.equal(evidence.question,t.question);
 assert.ok(evidence.thread.some(m=>m.content===t.topic));assert.ok(!req.messages[1].content.includes('lighthouse'));
 assert.ok(req.messages[0].content.includes({lumi:'Mori',mori:'Lulu',bori:'Popo'}[t.soul]));
 assert.ok(req.messages[0].content.includes('Warm, plain language.'));
 assert.equal(parseStructuredReason(JSON.stringify(t.answer),p),t.answer.reply);
 assert.equal(parseStructuredReason(t.answer,p),t.answer.reply);
});
test('the two metadata fields must anchor to what was actually said and what the rider will hear',()=>{
 const t=cases[0],p=plan(t),a=t.answer;
 for(const invalid of [
  'not json',{},[],null,{...a,premise:t.choice},{...a,premise:'I'},
  {...a,consequence:'The reader can bring their own interpretation.'},
  {...a,consequence:'leaves its ending open',reply:t.claim},
  {...a,consequence:'I’d pick a curve',reply:'I’d pick a curve. I’d pick it again.'},
  {...a,premise:'A'.repeat(400)}
 ])assert.equal(parseStructuredReason(invalid,p),null);
});
test('attribution errors, stage directions and generic counterquestions never go to speech',()=>{
 const t=cases[2],p=plan(t),a=t.answer;
 for(const reply of [
  '（想了想）'+a.reply,'*轻轻一笑*'+a.reply,'波波：'+a.reply,
  a.reply+'你觉得呢？',a.reply+'你把水壶搁进去，让我看到了你喜欢的颜色。',
  a.reply+'这说明了很多事。还有更多话要说。'
 ])assert.equal(parseStructuredReason({...a,reply},p),null,reply);
 assert.equal(parseStructuredReason({...a,consequence:'I can sit with that',reply:'I can sit with that for a moment.'},p),null);
});
const causalChecks=[
 {soul:'bori',language:'zh',topic:'给安静的清晨选一点声音。',choice:'我选一声轻响。',why:'为什么？',claim:'那一声轻响让我不怕静得发慌。',question:'为什么？',
  anchor:'静得发慌',object:'一声轻响',detour:'一声轻响很好记，我不用数节拍。',
  image:'静得发慌的时候，连风都像在等什么。',imagined:'静得发慌的时候，我能想象风也在等什么。',empty:'静得发慌的时候，我就笑了。',
  effect:'我就不用把注意力都花在等待上',good:'静得发慌时，知道声音还会回来，我就不用把注意力都花在等待上。'},
 {soul:'lumi',language:'en',topic:'Which kind of note do you prefer?',choice:'A clear note.',why:'Why?',claim:'A clear note carries without startling anyone.',question:'Why?',
  anchor:'without startling anyone',object:'clear note',detour:'A clear note is short, so I can count each beat.',
  image:'Without startling anyone, the air seems to hold its breath.',imagined:'Without startling anyone, I can picture the whole street floating.',empty:'Without startling anyone, I just smile.',
  effect:'I can let someone notice me and still leave them free to ignore me',good:'Without startling anyone, I can let someone notice me and still leave them free to ignore me.'},
 {soul:'mori',language:'ko',topic:'둘 중에 어떤 쉼표가 좋아?',choice:'긴 쉼표가 좋아.',why:'왜?',claim:'긴 쉼표는 말 사이에 여백을 남겨 줘.',question:'그게 왜 중요해?',
  anchor:'여백을 남겨',object:'긴 쉼표',detour:'긴 쉼표면 글자를 읽는 횟수를 줄일 수 있어.',
  image:'여백은 허공에 뜬 깃털 같아.',imagined:'여백을 보면 깃털이 날아가는 걸 떠올릴 수 있어.',empty:'여백을 보면 그냥 웃음이 나.',
  effect:'난 대답을 서두르지 않아도 돼',good:'여백이 생기면 난 대답을 서두르지 않아도 돼.'}
];
for(const t of causalChecks)test(t.language+' second why carries the new judgment into the spoken consequence',()=>{
 const p=plan(t);assert.equal(p.kind,'choice');assert.equal(p.followupOfReason,true);
 for(const line of [t.detour,t.image,t.imagined,t.empty]){
  assert.equal(groundedContinuation(line,p),false,line);
  assert.equal(parseStructuredReason({premise:t.anchor,consequence:line,reply:line},p),null);
 }
 assert.equal(groundedContinuation(t.good,p),true);
 assert.equal(parseStructuredReason({premise:t.object,consequence:t.effect,reply:t.good},p),null,'the object alone is an old premise');
 assert.equal(parseStructuredReason({premise:t.anchor,consequence:t.effect,reply:t.good},p),t.good);
 assert.equal(groundedContinuation(t.detour,{...p,kind:'place'}),true);
 assert.equal(groundedContinuation(t.image,{...p,followupOfReason:false}),true);
});

test('first why develops a stated preference or the actual wording, including when editing falls back',()=>{
 const examples=[
  {language:'zh',prompt:'把一张特别的纸票夹在书里还是贴到本子上，你选什么？',answer:'我会夹在书里。我喜欢下次翻到那一页，跟它碰个巧。',question:'为什么？',
   parallel:'下次翻到那一页就能快点找到纸票，夹着很省时间。',premise:'跟它碰个巧',effect:'没准备好的惊喜',line:'碰个巧就不一样了，我喜欢那一下没准备好的惊喜。',fallback:/特意去找/},
  {language:'zh',prompt:'副手今天只有一个任务：替我忘带的那双手套写一句请假理由。',answer:'手套请假？它说：“昨晚被风偷走，今早还在路边躲雨，实在没力气来上班了。”——我替它写得挺像那么回事，就差没盖个公章。',question:'为什么要这么写？',
   parallel:'因为手套要是真来了，连车篮都站不稳，更别说替你握把了。',premise:'没力气来上班',effect:'离谱的借口写得一本正经',line:'我用了“来上班”，把一个离谱的借口写得一本正经，这才有那股好笑劲儿。',fallback:/来上班.*假条/},
  {language:'en',prompt:'Would you pin the little drawing up or slip it into a record sleeve?',answer:"I'd slip it into the sleeve. I like finding it again by chance.",question:'Why?',
   parallel:'The sleeve protects the drawing from damage.',premise:'again by chance',effect:'it gets my attention all over again',line:'Finding it by chance means it gets my attention all over again.',fallback:/caught off guard/},
  {language:'ko',prompt:'그림 조각은 벽에 붙일까, 상자 안에 둘까?',answer:'상자에 둘래. 나중에 우연히 다시 보는 게 좋아.',question:'왜?',
   parallel:'상자가 그림을 잘 보호해 줘.',premise:'우연히 다시',effect:'눈길이 한 번 더 가거든',line:'우연히 마주치면 눈길이 한 번 더 가거든.',fallback:/미리 알잖아/},
  {language:'en',prompt:'Write a silly sign for an imaginary library.',answer:'“Shh. Even the comma is napping.”',question:'Why did you write it that way?',
   parallel:'A library should have plenty of books.',premise:'the comma is napping',effect:'makes silence sound like a choice',line:'Napping makes silence sound like a choice. The comma can wake up whenever it likes.',fallback:/land on its own/}
 ];
 for(const {language,prompt,answer,question,parallel,premise,effect,line,fallback} of examples){
  const p=planReasonFollowup({soul:'bori',language,messages:[user(prompt),assistant(answer),user(question)]});
  assert.equal(p.followupOfReason,false);
  assert.equal(groundedContinuation(parallel,p),false,parallel);
  assert.equal(parseStructuredReason({premise,consequence:parallel,reply:parallel},p),null);
  assert.equal(parseStructuredReason({premise,consequence:effect,reply:line},p),line);
  const safe=reasonFallback(p);
  assert.match(safe,fallback);assert.doesNotMatch(safe,/[?？]/u);
  if(prompt.includes('纸票')){
   const second=planReasonFollowup({soul:'bori',language,messages:[...p.history,user(question),assistant(safe),user('为什么呢？')]});
   assert.match(reasonFallback(second),/上回没留意的小地方/u);
  }
 }
 const plain=planReasonFollowup({soul:'bori',language:'en',messages:[user('Which stitch?'),assistant('The cross stitch.'),user('Why?')]});
 assert.doesNotMatch(reasonFallback(plain),/[?？]|chance|paperwork/u);
 assert.equal(groundedContinuation('It gives me a clear rhythm to follow.',plain),true);
});

test('a first why about an authored gesture or a character’s excuse explains the device without retelling the scene',()=>{
 const examples=[
  ['en','It looks like a colon waiting for the rest of a sentence. How would you finish it?','With a wink.','Why that ending?',
   'It answers without words and lets the reader in on the joke.',/wink.*without saying a word/],
  ['zh','替我忘带的那双手套写一句请假理由。','手套说它被一阵风拐跑了，正躲在便利店后巷偷吃关东煮呢——毕竟它也想当个临时队长的配角。','为什么要这么写？',
   '我想让它嘴上找借口，心里却另有打算，听的人一下就能识破。',/偷吃.*露出一点马脚/],
  ['zh','想象一下，替忘在家里的雨伞编个请假的借口。','雨伞说它在等通知，其实在被窝里赖床。','为什么这么写？',
   '我想让它像个赶紧找借口的人，读的人可以先看穿它。',/赖床.*露出一点马脚/],
  ['en','How would you draw the last panel of the comic?','A tiny shrug.','Why that ending?',
   'It leaves an unspoken hint for the reader to untangle.',/shrug.*without saying a word/]
 ];
 for(const [language,topic,answer,why,spoken,device] of examples){
  const thread=[user(topic),assistant(answer),user(why)];
  const p=planReasonFollowup({soul:language==='en'?'lumi':'bori',language,messages:thread});
  const fallback=reasonFallback(p);
  assert.match(fallback,device);assert.doesNotMatch(fallback,/[?？]|真的去过|真在便利店/u);
  assert.equal(groundedContinuation(spoken,p),true);
  assert.equal(parseStructuredReason({premise:answer,consequence:spoken,reply:spoken},p),spoken);
  assert.equal(groundedContinuation(language==='en'?'The paper will last much longer.':'这样比较省时间。',p),false);
  const follow=planReasonFollowup({soul:p.soul,language,messages:[...thread,assistant(fallback),user(language==='en'?'Why?':'为什么？')]});
  assert.equal(follow.followupOfReason,true);assert.notEqual(reasonFallback(follow),fallback);
  const unrelated=language==='en'?'Why do bicycle chains rust?':'为什么自行车链条会生锈？';
  assert.equal(planReasonFollowup({soul:p.soul,language,messages:[...thread.slice(0,2),user(unrelated)]}),null);
 }
});
