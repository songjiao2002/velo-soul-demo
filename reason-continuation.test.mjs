import test from 'node:test';
import assert from 'node:assert/strict';
import {planReasonFollowup} from './followup-reason.mjs';
import {structuredReasonRequest,parseStructuredReason} from './reason-continuation.mjs';

const user=content=>({role:'user',content});
const assistant=content=>({role:'assistant',content});
const cases=[
 {soul:'lumi',language:'en',topic:'Which shape would you choose?',choice:'I’d pick a curve.',why:'Why?',claim:'A curve leaves its ending open.',question:'Why does that matter to you?',answer:{premise:'leaves its ending open',consequence:'I can change my guess',reply:'I can change my guess as I follow it. That’s what holds my attention.'}},
 {soul:'mori',language:'ko',topic:'이 색에 이름을 지어 줘.',choice:'‘뜸’이라고 부르고 싶어.',why:'왜 그 이름이야?',claim:'한 번 멈춰서 부를 수 있는 이름이 좋아.',question:'그게 왜 중요해?',answer:{premise:'멈춰서 부를 수 있는',consequence:'내가 느낀 게 뭔지 고를 여유가 생겨',reply:'멈춘 사이에 내가 느낀 게 뭔지 고를 여유가 생겨.'}},
 {soul:'bori',language:'zh',topic:'你会选哪个形状？',choice:'我选圆的。',why:'为什么？',claim:'因为尖角总让我先看边缘。',question:'那为什么呢？',answer:{premise:'先看边缘',consequence:'自己的目光能多待一会儿',reply:'我喜欢自己的目光能多待一会儿，慢慢挑个地方落下来。'}}
];
function plan(t){
 return planReasonFollowup({...t,messages:[user('Old unrelated topic.'),assistant('An unrelated lighthouse.'),user(t.topic),assistant(t.choice),user(t.why),assistant(t.claim),user(t.question)]});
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
