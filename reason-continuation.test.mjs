import test from 'node:test';
import assert from 'node:assert/strict';
import {planReasonFollowup} from './followup-reason.mjs';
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
