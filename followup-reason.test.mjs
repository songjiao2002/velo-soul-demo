import test from 'node:test';
import assert from 'node:assert/strict';
import {planReasonFollowup,reasonGenerationCue,reasonAuditMessages,readReasonVerdict,reasonFallback} from './followup-reason.mjs';

const user=content=>({role:'user',content});
const assistant=content=>({role:'assistant',content});
const make=(language,messages,invitation)=>planReasonFollowup({language,soul:{en:'lumi',ko:'mori',zh:'bori'}[language],messages},invitation);
const invitation={place:{name:'Center Coffee',kind:'cafe',distance:284},line:'How about Center Coffee?'};

test('build a reason plan in each language with the preceding choice, including existing reasons',()=>{
 const examples=[
  ['en','Suppose the basket were a museum. Which object would you exhibit?','A crumpled receipt. Its creases look like decisions.','What makes that worth exhibiting?','exhibit'],
  ['ko','바구니에 시 한 줄만 써 줘.','바람에게는 목적지가 없다. 소리 내어 읽으면 느긋해져.','왜 그 말을 골랐어?','verse'],
  ['zh','假如给我们的车篮起个和食物有关的小名，你想叫什么？','叫“小饭盒”吧，因为像合上的点心盒。','为什么喜欢这个名字？','name']
 ];
 for(const [lang,q,a,why,kind] of examples){
  const plan=make(lang,[user('…'),assistant(invitation.line),user(q),assistant(a),user(why)],invitation);
  assert.equal(plan.kind,kind);assert.equal(plan.history.length,2);assert.equal(plan.place,null);
  if(kind==='name')assert.equal(plan.choice,'小饭盒');
  assert.ok(reasonGenerationCue(plan).length>20);
  const messages=reasonAuditMessages(plan,'candidate'),audit=JSON.parse(messages[1].content);
  assert.equal(audit.question,why);assert.equal(audit.thread[1].content,a);
  assert.match(messages[0].content,/actual propositions/);assert.match(messages[0].content,/new answer must keep the choice/);
 }
});
test('a bare why uses a verified invitation only when anchored, and stays out of new factual questions',()=>{
 for(const [lang,why] of [['en','Why?'],['ko','왜?'],['zh','为什么？']]){
  assert.equal(make(lang,[user(why)]),null);
  const plan=make(lang,[user(why)],invitation);assert.deepEqual(plan.place,invitation.place);assert.match(reasonFallback(plan),/284/);
 }
 assert.equal(make('en',[user('How would you compare these?'),assistant('Gentle curves.'),user('Why do chains rust?')],invitation),null);
 assert.equal(make('en',[user('Which place?'),assistant(invitation.line),user('Why is that café closed?')],invitation),null);
 assert.equal(make('en',[user('Why did you recommend Center Coffee?')],invitation).kind,'place');
 assert.equal(make('en',[user('Why do you like that name?')],invitation),null);
 const onlyLast=make('en',[user('Which place?'),assistant(invitation.line),user('Tell me a poem.'),assistant('a pocket of time'),user('Why?')],invitation);
 assert.equal(onlyLast.place,null);assert.equal(onlyLast.kind,'verse');
});
test('include the actual history of consecutive explanations while tracking replacement names',()=>{
 const history=[user('给我的车篮起个小名。'),assistant('叫“梨窝”吧。'),user('再想一个不一样的名字。'),assistant('我想叫它“小饭盒”，合起来像个点心盒。'),user('为什么喜欢这个名字？'),assistant('合上盖子，就像在收好点心。'),user('为什么呢？')];
 const plan=make('zh',history);
 assert.equal(plan.choice,'小饭盒');assert.ok(plan.history.some(m=>m.content.includes('收好点心')));
 const line=reasonFallback(plan);assert.match(line,/留个位置|珍惜/);assert.doesNotMatch(line,/点心|盖子/);
 const first=make('zh',history.slice(0,-2));
 assert.match(reasonFallback(first),/饭盒/);
});
test('the latest verified automatic invitation disambiguates a bare why over older chat',()=>{
 const history=[user('Give my bell a nickname.'),assistant('I’d call it Moonbeam.')];
 const latest={...invitation,latest:true};
 const plan=make('en',[...history,user('But why?')],latest);
 assert.equal(plan.kind,'place');assert.deepEqual(plan.history,[assistant(invitation.line)]);assert.equal(plan.precedingAnswer,invitation.line);
 const explicit=make('en',[...history,user('Why do you like that name?')],latest);
 assert.equal(explicit.kind,'name');assert.equal(explicit.choice,'Moonbeam');assert.equal(explicit.place,null);
 const older=make('en',[...history,user('Why?')],invitation);
 assert.equal(older.kind,'name');assert.equal(older.place,null);
 assert.equal(make('en',[...history,user('Why is that place closed?')],latest),null);
});
test('conversational why variants deepen the immediately preceding claim without scooping up factual questions',()=>{
 const examples={
  en:{first:'What would you call my bell?',prior:'Why do you like that name?',name:'I’d call it Pip.',claim:'I can say it aloud in one breath.',why:['But why does that matter to you?','Okay, why?','What makes that important?'],outside:'But why does a brass bell resonate?'},
  zh:{first:'给车铃起个小名。',prior:'为什么喜欢这个名字？',name:'我选“小叮”。',claim:'我喜欢喊出来时那一声的感觉。',why:['那为什么呢？','那又是为什么？','为什么你会这么想？','再具体一点，为什么？'],outside:'那为什么金属会生锈呢？'},
  ko:{first:'벨에 별명을 지어 줘.',prior:'왜 그 이름이야?',name:'‘딩딩’ 어때?',claim:'소리 내 불러 봤을 때 짧아서 좋아.',why:['왜 그런 걸까?','그럼 왜요?','그게 왜 중요해?'],outside:'그럼 왜 금속에 녹이 슬어?'}
 };
 for(const [language,t] of Object.entries(examples)){
  const history=[user(t.first),assistant(t.name),user(t.prior),assistant(t.claim)];
  for(const q of t.why){
   const plan=make(language,[...history,user(q)]);assert.ok(plan,q);assert.equal(plan.followupOfReason,true,q);
   const [guide,data]=reasonAuditMessages(plan,'a draft');
   const input=JSON.parse(data.content);assert.equal(input.immediatelyPrecedingAnswer,t.claim);assert.equal(input.followingUpOnReason,true);
   assert.match(guide.content,/parallel unrelated benefit.*off_topic/);assert.match(reasonGenerationCue(plan),/preceding reply already explained/);
   assert.match(reasonFallback(plan),/companion|伙伴|인사/);
  }
  assert.equal(make(language,[...history,user(t.outside)]),null,t.outside);
 }
});
test('all six live probes get a reason plan, with the second probing the justification just given',()=>{
 const cases=[
  ['en','Suppose this basket were a museum. What would you exhibit?','A paper ticket.','Why choose that particular exhibit?','A ticket stands for a decision to go somewhere.','And why does that matter to you?'],
  ['zh','给车篮起个小名。','我选“小饭盒”。','为什么喜欢这个名字？','“小”字让我觉得它像个能打招呼的朋友。','那这一点为什么对你重要？'],
  ['ko','바구니에 시 한 줄을 써 줘.','빈 칸도 내 친구다.','왜 그 구절을 골랐어?','뜻을 네 방식으로 채울 수 있으니까.','그게 너한테 왜 중요한데?']
 ];
 for(const [lang,origin,pick,why,reason,again] of cases){
  const turns=[user(origin),assistant(pick),user(why)];
  assert.equal(make(lang,turns)?.precedingAnswer,pick,why);
  const next=make(lang,[...turns,assistant(reason),user(again)]);
  assert.equal(next?.followupOfReason,true,again);assert.equal(next?.precedingAnswer,reason);
 }
});
test('validate verdict and replacement together before speaking the correction',()=>{
 for(const verdict of ['repeats','off_topic'])assert.deepEqual(readReasonVerdict(JSON.stringify({verdict,reason:'same analogy',replacement:'The shorter word feels more like a greeting.'})),{verdict,replacement:'The shorter word feels more like a greeting.'});
 assert.deepEqual(readReasonVerdict({verdict:'adds_reason',reason:'new link',replacement:''}),{verdict:'adds_reason',replacement:''});
 for(const raw of [null,'not JSON',{}, {verdict:'maybe',replacement:'No'},{verdict:'repeats',replacement:''},{verdict:'adds_reason',replacement:'say this instead'}])assert.equal(readReasonVerdict(raw),null);
});
