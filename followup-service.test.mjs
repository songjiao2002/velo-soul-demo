import test from 'node:test';
import assert from 'node:assert/strict';
import {createChatService} from './chat-service.mjs';
import {invitation} from './public/nearby-core.mjs';
import {planReasonFollowup,reasonFallback} from './followup-reason.mjs';

const user=content=>({role:'user',content});
const assistant=content=>({role:'assistant',content});
const completion=content=>Response.json({choices:[{message:{content},finish_reason:'stop'}]});
const verdict=(value,replacement='')=>completion(JSON.stringify({verdict:value,reason:'Compared the two explanations.',replacement}));

function mockService(respond,getNearby){
 const requests=[];
 const service=createChatService({env:{DASHSCOPE_API_KEY:'offline-test'},getNearby,fetchImpl:async(_,options)=>{
  const request=JSON.parse(options.body);
  requests.push(request);
  return respond(request,options);
 }});
 return {service,requests};
}

const conversations=[
 {soul:'lumi',language:'en',question:'Which object should we exhibit in our tiny museum?',choice:'A creased receipt. Its folds make me picture a different decision at each turn.',why:'What makes that worth exhibiting?',draft:'Every crease in that receipt reminds me of a choice.',revision:'I like that a receipt records what someone chose, but leaves me to imagine what they passed up.'},
 {soul:'mori',language:'ko',question:'바구니에 시 한 줄만 써 줘.',choice:'바람에게는 목적지가 없다. 소리 내어 읽으면 느긋해져.',why:'왜 그 말을 골랐어?',draft:'그 말을 읽으면 마음이 느긋해지거든.',revision:'목적지가 없다고 말하는 순간에는 제시간에 닿아야 한다는 생각도 잠깐 내려놓을 수 있거든.'},
 {soul:'bori',language:'zh',question:'给我们的车篮起个小名。',choice:'叫“小饭盒”吧，合起来像个点心盒。',why:'为什么喜欢这个名字？',draft:'我觉得“小饭盒”合上的样子特别像一盒点心。',revision:'叫它“小饭盒”，空车篮也像是在等我给谁留一口。'}
];
const chat=t=>({soul:t.soul,language:t.language,voice:true,messages:[
 user('Tell me an unrelated joke.'),assistant('An older turn about a blue umbrella.'),
 user(t.question),assistant(t.choice),user(t.why)
]});
const audit=request=>request.response_format?.type==='json_object';
const personalChoices=[
 {language:'en',soul:'lumi',question:'Do you prefer a bookmark or a folded corner?',choice:'A bookmark.',why:'Why?',reason:'I can move it to another book.',
  premise:'move it to another book',consequence:'one small familiar thing',reply:'When I move it to another book, I get to take one small familiar thing into a brand new story.'},
 {language:'ko',soul:'mori',question:'노란 끈과 파란 고리 중 어느 쪽이 좋아?',choice:'파란 고리.',why:'왜?',
  premise:'파란 고리',consequence:'다음 동작을 고를 수 있어',reply:'나는 파란 고리를 기준으로 다음 동작을 고를 수 있어.'},
 {language:'zh',soul:'bori',question:'画画时用蓝色圆圈还是红色方框作标记？',choice:'我选蓝色圆圈。',why:'为什么？',
  premise:'蓝色圆圈',consequence:'决定从哪里起笔',reply:'我用蓝色圆圈就能决定从哪里起笔。'}
];
const choicePayload=t=>({language:t.language,soul:t.soul,voice:true,messages:[
 user(t.question),assistant(t.choice),user(t.why),...(t.reason?[assistant(t.reason),user(t.why)]:[])
]});
for(const t of personalChoices)test(t.language+' ordinary choice reaches speech in one editorial request',async()=>{
 const {service,requests}=mockService(request=>{
  const evidence=JSON.parse(request.messages[1].content);
  assert.equal(evidence.precedingAnswer,t.reason||t.choice);
  assert.match(request.messages[0].content,/personal_consequence/);
  return completion(JSON.stringify({premise:t.premise,consequence:t.consequence,reply:t.reply,review:'personal_consequence'}));
 });
 const chunks=[];
 const result=await service.reply(choicePayload(t),{onDelta:line=>chunks.push(line)});
 assert.equal(requests.length,1);
 assert.equal(result.reply,t.reply);
 assert.deepEqual(chunks,[t.reply]);
});

test('an uncertain edit and a personal verdict on an external claim still need independent review',async()=>{
 const t=personalChoices[0],valid={premise:t.premise,consequence:t.consequence,reply:t.reply};
 for(const candidate of [{...valid,review:'needs_review'},{...valid,review:'personal_consequence',reply:t.reply+' I know the shop closes at noon.'}]){
  const {service,requests}=mockService(request=>{
   const evidence=JSON.parse(request.messages[1].content);
   if(evidence.precedingAnswer)return completion(JSON.stringify(candidate));
   return new Response('',{status:503});
  });
  const payload=choicePayload(t),chunks=[];
  const result=await service.reply(payload,{onDelta:line=>chunks.push(line)});
  assert.equal(requests.length,2);
  assert.equal(result.reply,reasonFallback(planReasonFollowup(payload)));
  assert.deepEqual(chunks,[result.reply]);
 }
});

test('a semantic edit that calls the same physical benefit new still receives independent review',async()=>{
 const t=personalChoices[0],draft='When I move it to another book, I can put it into a different volume.';
 const {service,requests}=mockService(request=>{
  const evidence=JSON.parse(request.messages[1].content);
  if(evidence.precedingAnswer)return completion(JSON.stringify({premise:t.premise,consequence:'put it into a different volume',reply:draft,review:'personal_consequence'}));
  assert.equal(evidence.candidate,draft);
  return verdict('repeats',t.reply);
 });
 const chunks=[];
 const result=await service.reply(choicePayload(t),{onDelta:line=>chunks.push(line)});
 assert.equal(requests.length,2);
 assert.deepEqual(chunks,[t.reply]);
 assert.equal(result.reply,t.reply);
});

test('an ordinary second why reaches the new consequence, with a single spoken answer when the editor is unavailable',async()=>{
 const messages=[user('Do you prefer a bookmark or a folded corner?'),assistant('A bookmark.'),user('Why?'),assistant('I can move it to another book.'),user('Why?')];
 const fresh='When I move it to another book, I get to take one small familiar thing into a brand new story.';
 const {service,requests}=mockService(request=>{
  const evidence=JSON.parse(request.messages[1].content);
  if(evidence.precedingAnswer){
   assert.equal(evidence.precedingAnswer,messages.at(-2).content);
   return completion(JSON.stringify({premise:'move it to another book',consequence:'one small familiar thing',reply:fresh}));
  }
  return new Response('',{status:503});
 });
 const chunks=[];
 const result=await service.reply({soul:'lumi',language:'en',voice:true,messages},{onDelta:line=>chunks.push(line)});
 assert.equal(requests.length,2);assert.equal(result.reply,fresh);assert.deepEqual(chunks,[fresh]);
});
for(const t of conversations)test(t.soul+' sends only the reviewed explanation for the actual preceding choice',async()=>{
 const {service,requests}=mockService(request=>audit(request)?verdict('repeats',t.revision):completion(t.draft));
 const chunks=[];
 const result=await service.reply(chat(t),{onDelta:text=>chunks.push(text)});
 assert.equal(requests.length,2);
 assert.equal(requests[0].stream,false);
 const evidence=JSON.parse(requests[1].messages[1].content);
 assert.deepEqual(evidence.thread,[user(t.question),assistant(t.choice)]);
 assert.equal(evidence.candidate,t.draft);
 assert.equal(evidence.immediatelyPrecedingAnswer,t.choice);
 assert.equal(evidence.question,t.why);
 assert.deepEqual(chunks,[t.revision]);
 assert.equal(result.reply,t.revision);
});

test('an editor-approved parallel benefit cannot reach speech on a second why',async()=>{
 const messages=[user('给车铃选一种声音。'),assistant('我选清亮的一声。'),user('为什么？'),assistant('我想让人注意到我，又不打扰人。'),user('为什么？')];
 const offTopic='一声很方便，按一下就行，不必数拍子。';
 const next='我在意的是不打扰人。这样我能打个招呼，也给别人留着不回应的余地。';
 let writes=0;
 const {service}=mockService(request=>{
  if(!request.response_format)return completion(offTopic);
  const task=JSON.parse(request.messages[1].content);
  if(task.precedingAnswer){
   writes++;
   return completion(JSON.stringify(writes===1?{premise:'清亮',consequence:'不必数拍子',reply:offTopic}:
    {premise:'不打扰人',consequence:'给别人留着不回应的余地',reply:next}));
  }
  return verdict('adds_reason');
 });
 const chunks=[];
 await service.reply({soul:'lumi',language:'zh',voice:true,messages},{onDelta:line=>chunks.push(line)});
 assert.deepEqual(chunks,[next]);
});
test('cancelling during semantic review leaves the speech stream silent', {timeout:4000},async()=>{
 let entered;
 const reviewing=new Promise(resolve=>{entered=resolve;});
 const {service}=mockService((request,{signal})=>{
  if(!audit(request))return completion(conversations[0].draft);
  entered();
  return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
 });
 const controller=new AbortController(),chunks=[];
 const turn=service.reply(chat(conversations[0]),{signal:controller.signal,onDelta:text=>chunks.push(text)});
 await reviewing;
 controller.abort();
 await assert.rejects(turn,{code:'cancelled'});
 assert.deepEqual(chunks,[]);
});

for(const [failure,reply] of [
 ['unavailable',()=>new Response('',{status:503})],
 ['invalid JSON',()=>completion('I cannot parse that.')],
 ['invalid verdict',()=>verdict('unknown')]
])test(failure+' audit sends the topic-specific fallback once',async()=>{
 const t=conversations[2],body=chat(t);
 const {service,requests}=mockService(request=>audit(request)?reply():completion(t.draft));
 const chunks=[];
 const {reply:answer}=await service.reply(body,{onDelta:text=>chunks.push(text)});
 assert.equal(requests.length,failure==='unavailable'?2:3);
 assert.equal(answer,reasonFallback(planReasonFollowup(body)));
 assert.notEqual(answer,t.draft);
 assert.deepEqual(chunks,[answer]);
});

const nearbyId='00000000-0000-0000-0000-000000000002';
const place={id:'c1',name:'Bell Café',kind:'cafe',distance:140};
const quote={form:'base0',language:'en',line:invitation(place,'bori','en',true,0)};
const where={nearbyId,invitedPlaceId:place.id};
const resolveNearby=(id,soul)=>id===nearbyId&&soul==='bori'?{places:[place]}:null;

test('a cloud-evidenced English Y needs a server-verified invitation and a second why continues the actual raw Y turn',async()=>{
 const {service,requests}=mockService(()=>assert.fail('No open-ended fallback for an ambiguous spoken letter.'),resolveNearby);
 const input={soul:'bori',language:'en',voice:true,heardPlaceWhy:true,messages:[user('Y.')],context:{...where,playedInvitation:quote}};
 const first=await service.reply(input);assert.equal(first.model,'place-reason');assert.ok(first.reply.includes(place.name));
 const next={...input,context:where,messages:[...input.messages,assistant(first.reply),user('Why?')]};
 const second=await service.reply(next);assert.equal(second.model,'place-reason');assert.notEqual(second.reply,first.reply);
 assert.equal((await service.reply({...next,messages:[...next.messages.slice(0,-1),user('Y?')]})).reply,second.reply);
 for(const context of [{},where,{...input.context,playedInvitation:{...quote,line:'Unknown quote'}},{...input.context,directRide:true},
  {...input.context,declinedPlaceIds:[place.id]},{...input.context,nearbyId:'00000000-0000-0000-0000-000000000003'}]){
  const fallback=await service.reply({...input,context});assert.equal(fallback.model,'speech-clarification');assert.match(fallback.reply,/letter Y/);
 }
 assert.equal(requests.length,0);
});

test('an actually played verified offer supersedes older chat for a bare why',async()=>{
 const {service,requests}=mockService(()=>assert.fail('A confirmed map category and a new personal reason have a local answer.'),resolveNearby);
 const input={soul:'bori',language:'en',messages:[user('I want to go to Seoul Forest.'),assistant('Got it.'),user('Why?')],context:{...where,playedInvitation:quote}};
 const chunks=[];
 const result=await service.reply(input,{onDelta:text=>chunks.push(text)});
 assert.equal(requests.length,0);assert.equal(result.model,'place-reason');
 assert.ok(result.reply.includes(place.name));assert.notEqual(result.reply,quote.line);
 assert.deepEqual(chunks,[result.reply]);
});

test('unplayed, modified, declined, wrong-role and expired-map offers are never presented as heard',async()=>{
 const forged=' It serves unlimited free pastries.';
 for(const [soul,context] of [
  ['bori',where],['bori',{...where,playedInvitation:{...quote,line:quote.line+forged}}],
  ['bori',{...where,playedInvitation:quote,declinedPlaceIds:[place.id]}],
  ['lumi',{...where,playedInvitation:quote}],
  ['bori',{...where,nearbyId:'00000000-0000-0000-0000-000000000003',playedInvitation:quote}]
 ]){
  const {service,requests}=mockService(()=>completion('Can you remind me which part you mean?'),resolveNearby);
  await service.reply({soul,language:'en',messages:[user('Why?')],context});
  assert.equal(requests.length,1);
  const prompt=requests[0].messages[0].content;
  assert.ok(!prompt.includes('The rider just heard this verified invitation'));
  assert.ok(!prompt.includes(quote.line));
  assert.ok(!prompt.includes(forged));
 }
});

test('validated place whys block invented travel effort before speech, even when the semantic reviewer approves',async()=>{
 for(const [soul,language,name,kind,distance,claim,why] of [
  ['bori','zh','GAMDO','cafe',312,'GAMDO 离我们 312 米，走过去就到了。','为什么？'],
  ['mori','ko','피크닉 정원','garden',155,'피크닉 정원은 페달 한두 번이면 닿아.','왜?'],
  ['lumi','en','D Museum','museum',78,'D Museum is just one breath away.','Why?']
 ]){
  const stop={id:'verified',name,kind,distance};
  const played={form:'base0',language,line:invitation(stop,soul,language,true,0)};
  const {service,requests}=mockService(request=>audit(request)?verdict('adds_reason'):completion(claim),()=>({places:[stop]}));
  const body={soul,language,voice:true,messages:[user(why)],context:{nearbyId,invitedPlaceId:stop.id,playedInvitation:played}};
  const spoken=[];
  for(let i=0;i<3;i++){
   const chunks=[],reply=await service.reply(body,{onDelta:line=>chunks.push(line)});
   assert.deepEqual(chunks,[reply.reply]);assert.notEqual(reply.reply,claim);
   if(!i){assert.ok(reply.reply.includes(name));delete body.context.playedInvitation;}
   assert.equal(reply.reply.includes(String(distance)),false);
   if(i<2){assert.equal(requests.length,0);assert.equal(reply.model,'place-reason');}
   else{
    const evidence=JSON.parse(requests.at(-1).messages[1].content);
    assert.equal(evidence.verifiedPlace.name,name);assert.equal(evidence.immediatelyPrecedingAnswer,spoken[i-1]);
   }
   spoken.push(reply.reply);body.messages.push(assistant(reply.reply),user(why));
  }
  assert.equal(new Set(spoken).size,3);
 }
});
