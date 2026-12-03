import test from 'node:test';
import assert from 'node:assert/strict';
import {createGroundedPlaceReason} from './followup-place.mjs';
import {invitation} from './public/nearby-core.mjs';

const user=content=>({role:'user',content}),assistant=content=>({role:'assistant',content});
const scenarios=[
 {soul:'lumi',kind:'gallery',name:'Atelier B'},
 {soul:'mori',kind:'garden',name:'Green Square'},
 {soul:'bori',kind:'cafe',name:'Mango Table'}
];
const questions={
 en:['Why did you recommend that place just now?','Why?'],
 ko:['방금 그 장소를 왜 추천했어?','그게 왜 중요해?'],
 zh:['为什么推荐刚才那个地点？','那为什么呢？']
};
function setup(t,language,form=0){
 const place={id:'current-map-stop',kind:t.kind,name:t.name,distance:179};
 const [question,again]=questions[language],line=invitation(place,t.soul,language,true,form);
 const body={soul:t.soul,language,nearbyId:'search-one',invitedPlaceId:place.id,playedInvitation:{form:'base'+form,line,language},messages:[user(question)]};
 return {place,body,again};
}
for(const t of scenarios)for(const lang of Object.keys(questions))test(t.soul+' '+lang+' explains a played offer and the specific earlier reason',()=>{
 const reply=createGroundedPlaceReason(),{body,place,again}=setup(t,lang);
 const first=reply(body,place);
 assert.ok(first?.includes(place.name));assert.ok(!first.includes('179'));assert.notEqual(first,body.playedInvitation.line);
 const secondBody={...body,playedInvitation:undefined,messages:[...body.messages,assistant(first),user(again)]};
 const next=reply(secondBody,place);
 assert.ok(next);assert.notEqual(next,first);assert.deepEqual(reply(secondBody,place),next);
 assert.equal(reply({...secondBody,messages:[user(again),assistant(next),...secondBody.messages]},place),null);
 assert.equal(reply({...secondBody,messages:[...secondBody.messages,assistant(next),user(again)]},place),null);
});
test('an explicit question about a different subject, factual detail, destination or offer never uses a local place reason',()=>{
 for(const [lang,examples] of [
  ['en',['Why that name?','Why did you recommend the other café?','Why is it safe?','Why is it open now?','Why is the detour shorter?','Why did you choose that place over the bakery?','Actually, why not?','No, why that spot?']],
  ['ko',['왜 그 이름을 골랐어?','그곳이 안전하다고 한 이유는 뭐야?','거기 지금 영업 중이야?','근처 다른 카페는 왜 추천했어?']],
  ['zh',['为什么起这个名字？','为什么推荐别家咖啡馆？','为什么说那条路安全？','是不是开门？','为什么绕过去更近？','为什么有座位？','我不想去，为什么推荐那里？']]
 ]){
  const {body,place}=setup(scenarios[2],lang);
  const reply=createGroundedPlaceReason();
  for(const text of examples)assert.equal(reply({...body,messages:[user(text)]},place),null,text);
 }
});
test('both answers are scoped to a verified playback, current map and the actual preceding turn',()=>{
 let time=0;
 const reply=createGroundedPlaceReason(()=>time),{body,place,again}=setup(scenarios[2],'en');
 const first=reply(body,place);
 const raw={...body,playedInvitation:undefined,messages:[...body.messages,assistant(first),user(again)]};
 for(const changed of [
  {directRide:true},{declinedPlaceIds:[place.id]},{nearbyId:'other-ride'},{invitedPlaceId:'replacement'},{soul:'mori'},{language:'ko'},{image:'picture'},{event:'nearby'},
  {playedInvitation:{...body.playedInvitation,line:'You stopped there yesterday.'}},
  {messages:[user('Tell me something different.'),assistant(first),user(again)]},
  {messages:[...raw.messages.slice(0,-1),user('Which name do you like?'),assistant('Pebble.'),user('Why?')]}
 ])assert.equal(reply({...raw,...changed},place),null);
 assert.equal(reply(raw,null),null);
 assert.equal(reply(raw,{...place,id:'replacement'}),null);
 assert.equal(reply(raw,{...place,name:'Replacement'}),null);
 assert.equal(reply(raw,{...place,kind:'bakery'}),null);
 assert.equal(createGroundedPlaceReason()(raw,place),null);
 assert.equal(reply({...body,playedInvitation:undefined},place),null);
 assert.equal(reply({...body,playedInvitation:{...body.playedInvitation,form:'base3'}},place),null);
 time=300000;assert.equal(reply(raw,place),null);
});
