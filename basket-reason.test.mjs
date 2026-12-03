import test from 'node:test';
import assert from 'node:assert/strict';
import {createChatService} from './chat-service.mjs';
import {basketReason} from './basket-reason.mjs';
import {planReasonFollowup} from './followup-reason.mjs';

const user=content=>({role:'user',content}),assistant=content=>({role:'assistant',content});
for(const [language,prompt,seed,why,motivation,consequence] of [
  ['zh','给车篮起个和食物有关的小名吧','我叫它“小饭盒”，因为可以把点心放进去，盖上盖子带着走。','为什么？',/期待半路歇/,/终点/],
  ['en','Give my basket a nickname.','I’d call it “Snack Tin” because it can carry treats.','Why?',/look forward to/,/finish/],
  ['ko','바구니에 별명을 지어 줘.','“도시락” 어때? 간식을 넣어 갈 수 있잖아.','왜?',/기다려지는/,/도착/]
])test(language+' two bare whys move from carrying food to anticipating a break to valuing the ride itself',async()=>{
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:()=>assert.fail('A resolved meaning took the cloud route')});
  const messages=[user(prompt),assistant(seed)];
  for(const expected of [motivation,consequence]){
    messages.push(user(why));
    const deltas=[];
    const result=await service.reply({soul:'bori',language,voice:true,messages},{onDelta:t=>deltas.push(t)});
    assert.equal(result.model,'basket-reason');
    assert.match(result.reply,expected);
    assert.doesNotMatch(result.reply,/掀盖|打开|香气|盖子|snacks?|간식/iu);
    assert.deepEqual(deltas,[result.reply]);
    messages.push(assistant(result.reply));
  }
});
test('an unrelated name, a different stated reason or a change of subject keeps the normal conversation',()=>{
  const messages=[user('给车篮起个小名。'),assistant('我想叫它“小饭盒”。这名字念起来很好听。'),user('为什么？')];
  const plan=planReasonFollowup({soul:'bori',language:'zh',messages});
  assert.equal(basketReason(plan),null);
  assert.equal(basketReason({...plan,choice:'小风筝',precedingAnswer:'因为能装着零食带着走。'}),null);
  assert.equal(basketReason({...plan,question:'为什么不喜欢这个名字？',precedingAnswer:'因为能装着零食带着走。'}),null);
  assert.equal(basketReason(null),null);
});
test('addressing the basket by name gives a reason about company without converting an imagined snack into history',()=>{
 const messages=[user('给车篮起个小名。'),assistant('“小饭盒”！要是真装过春卷，我连篮底都想舔。'),user('为什么喜欢这个名字？'),assistant('去掉“小”，就只是在说“饭盒”这件东西。留着这个字，我才觉得是在跟它打招呼。'),user('那这一点为什么对你重要？')];
 const line=basketReason(planReasonFollowup({soul:'bori',language:'zh',messages}));
 assert.match(line,/哪怕篮子今天空着/);
 assert.doesNotMatch(line,/装过|等过|买过|春卷|糖葫芦/);
});
