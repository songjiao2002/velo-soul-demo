import test from 'node:test';
import assert from 'node:assert/strict';
import {planReasonFollowup,quickGroundedReason,reasonGenerationCue,reasonAuditMessages,readReasonVerdict,reasonFallback,requiresReasonEdit} from './followup-reason.mjs';

const user=content=>({role:'user',content});
const assistant=content=>({role:'assistant',content});
const make=(language,messages,invitation)=>planReasonFollowup({language,soul:{en:'lumi',ko:'mori',zh:'bori'}[language],messages},invitation);
const invitation={place:{name:'Center Coffee',kind:'cafe',distance:284},line:'How about Center Coffee?'};

test('mobile119 spoken bell names can explain the actual sound, object or repeated beat',()=>{
 const prompt='What name would you give a bell that sounds like a spoon tapping a mug?';
 const why='Why did you choose that name?';
 const proposed={
  lumi:'*Clang-a-mug* — because it’s not just a bell, it’s a tiny kitchen concert.',
  mori:'*Clang-a-mug* — fits the rhythm, doesn’t it?',
  bori:'In my imagined version, it goes like this — “*Popo* — because it’s got that *clink-clank* rhythm, like me knocking my little cheek against a cereal bowl when I’m hungry.  \n\nWhy? Because it’s the sound of something small and cheerful doing its job without drama.  \n\nWhy? Because without that tap-tap, I’d miss the whole idea of a bell that doesn’t *ring*, just *nudges* you into noticing.”'
 };
 for(const [soul,pick] of Object.entries(proposed)){
  const before=[user(prompt),assistant(pick),user(why)];
  const reason=quickGroundedReason(planReasonFollowup({soul,language:'en',messages:before}));
  assert.match(reason,soul==='bori'?/Po-po.*two beats.*clink-clank/iu:/clang.*sound.*mug|clang.*noise.*mug/iu);
  assert.doesNotMatch(reason,/cheek|cereal|I heard you|felt like choosing/u);
  assert.equal(quickGroundedReason(make('en',[...before,assistant(reason),user('Why does that matter to you?')])),null);
 }
 const fresh='What name would you give a handle that sounds like a key knocking a tin?';
 const check=(topic,pick,ask=why)=>quickGroundedReason(make('en',[user(topic),assistant(pick),user(ask)]));
 assert.match(check(fresh,'I’d call it Clack-a-Tin.'),/clack.*tin/iu);
 for(const [topic,pick,ask] of [
  [fresh,'*Fern* — a tiny concert.'],[fresh,'*Clink-a-Mug* — a tiny concert.'],
  [fresh,'*Popo* — because it’s my favourite berry.'],[fresh,'I’d call it Clack-a-Tin because of my uncle.'],
  [fresh,'*Clack-a-Tin* — clack imitates the noise and tin refers to the object.'],
  [fresh,'*Popo* — because it’s got that *clink-clank* rhythm. The name and the noise both take two beats.'],
  [fresh,'*Clack-a-Tin* — remember when we heard that sound?'],[fresh,'I’d call it Clack-a-Tin.','Why do spoons rust?'],
  ['What name would you give a handle that sounds like a heavy key knocking a tin?','I’d call it Clack-Heavy.'],
  ['What name would you give a handle that does not sound like a key knocking a tin?','I’d call it Clack-a-Tin.'],
  ['What name would you give a bell?','I’d call it Clack-a-Tin.']
 ])assert.equal(check(topic,pick,ask),null,topic+pick);
});
test('mobile119 creative whys can use their actual gesture, drawing or fictional excuse before a cloud call',()=>{
 const graphic=[user('I tried two dots instead. Now it looks like a colon waiting for the rest of a sentence. How would you finish it?'),assistant('With a wink.'),user('Why that ending?')];
 const first=quickGroundedReason(make('en',graphic));assert.match(first,/wink.*without saying a word/u);
 const next=[...graphic,assistant(first),user('Why does that matter to you?')];
 const second=quickGroundedReason(make('en',next));assert.match(second,/discovery belongs to you/u);assert.notEqual(second,first);
 assert.equal(quickGroundedReason(make('en',[...next,assistant(second),user('Why?')])),null);
 const korean=make('ko',[user('난 의자 옆에 몽당연필을 하나 그렸어. 이제 보니 딴 느낌이네.'),assistant('몽당연필이 의자에 기대서 낮은 노래를 부르고 있어.'),user('왜 그렇게 표현했어?')]);
 assert.match(quickGroundedReason(korean),/기댄 자세.*낮은 노래/u);
 const note=make('zh',[user('副手今天只有一个任务：替我忘带的那双手套写一句请假理由。'),assistant('手套说它被风拐跑了，正躲在便利店后巷躲雨呢。——毕竟，谁让临时队长的车篮太显眼了？'),user('为什么要这么写？')]);
 assert.match(quickGroundedReason(note),/躲雨.*亲口/u);
 // The writer can change props without changing the dramatic device.
 assert.match(quickGroundedReason(make('en',[user('How would you finish my comic panel?'),assistant('A tiny shrug.'),user('Why that ending?')])),/shrug/);
 const paper=[user('Put the old drawing in a record sleeve or on the fridge?'),assistant('The sleeve. I like finding it again by chance.'),user('Why?')];
 const rediscovery=quickGroundedReason(make('en',paper));assert.match(rediscovery,/caught off guard/u);
 assert.match(quickGroundedReason(make('en',[...paper,assistant(rediscovery),user('Why does that matter to you?')])),/detail I no longer remember/u);
 // Even across a topic break, replaying our old sentence is not a new reason.
 const repeat=make('en',[...graphic,assistant(first),user('Could we discuss a new comic panel?'),assistant('Sure.'),...graphic]);
 assert.equal(quickGroundedReason(repeat),null);
});
test('the quick reason path abstains on mere nouns, a negated choice, extra questions, stale or unsupported claims',()=>{
 const cases=[
  ['en','How should my comic end?','An umbrella.','Why that ending?'],
  ['en','How should my comic end?','No wink. I would leave the space blank.','Why that ending?'],
  ['en','How should my comic end?','With a wink.','Why that ending? And what does tomorrow’s forecast say?'],
  ['en','Which item would you exhibit?','A bent receipt.','Why?'],
  ['en','Would you use the drawer?','I like to avoid surprises when I find something again by chance.','Why?'],
  ['en','Was the bus shelter crowded?','I just saw you there. I like finding things again by chance.','Why?'],
  ['en','Why are you quoting stage directions?','With a wink.','Why that ending?'],
  ['ko','의자 옆에 그렸어.','몽당연필이 의자에 기대서 가만히 있어.','왜 그렇게 표현했어?'],
  ['zh','别替我编故事，昨天为什么请假？','它说它躲雨。','为什么？'],
  ['zh','替伞写一句请假理由。','伞说它并没有躲雨。','为什么这么写？'],
  ['zh','你会选哪一样？','我比较喜欢这个，就是个人偏好。','为什么？']
 ];
 for(const [language,topic,said,why] of cases)assert.equal(quickGroundedReason(make(language,[user(topic),assistant(said),user(why)])),null,topic+said+why);
 assert.equal(quickGroundedReason(make('en',[user('Why?')],invitation)),null);
});

test('asking why the companion phrased a joke that way follows its last line',()=>{
 const answer='手套请一天假，理由是它也想摸一天鱼。';
 const thread=[user('替我的手套写一句请假理由。'),assistant(answer)];
 const plan=make('zh',[...thread,user('为什么要这么写？')]);
 assert.equal(plan.precedingAnswer,answer);
 assert.deepEqual(plan.history,thread);
 assert.equal(make('zh',[...thread,user('为什么要这么写地址才符合邮寄规定？')]),null);
});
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
test('physical imagery cannot pass as a new reason by reversing the action or adding sensory adjectives',()=>{
 const cases=[
  ['zh','给车篮起个和食物有关的小名吧','我叫它“小饭盒”，因为可以把点心放进去，盖上盖子带着走。','为什么喜欢这个名字？',
   ['因为一掀开篮子，就像打开饭盒盖——热乎的、甜的、脆的，全在里头等你伸手拿。','因为掀开篮子那一瞬间，总像打开刚蒸好的小笼包——热乎、有盼头，还带点香。','因为小笼包一掀盖就冒热气，小饭盒一掀盖就露点心，都是让人忍不住笑一下的时刻呀。'],
   '合上小饭盒像给一样东西留个位置，我喜欢那一点珍惜的意思。'],
  ['en','Which object would you exhibit?','A crumpled receipt catches my eye because of its folds.','Why choose that particular exhibit?',
   ['The tiny creases in that pale, wrinkled receipt are lovely.'], 'The folds on a receipt make me wonder which details a museum usually overlooks.'],
  ['ko','바구니에 시 한 줄을 지어 줘.','바람이 속도를 묻지 않을 때.','왜 그 말을 골랐어?',
   ['바람은 우리가 얼마나 빨리 가는지 묻지 않아서.'],'바람이 속도를 묻지 않는다는 건 누군가의 평가를 받을 필요가 없다는 뜻이라서.']
 ];
 for(const [lang,question,prior,why,bad,good] of cases){
  const plan=make(lang,[user(question),assistant(prior),user(why)]);
  for(const line of bad){
   assert.equal(requiresReasonEdit(line,plan),true,line);
   const [system,data]=reasonAuditMessages(plan,line);assert.match(JSON.parse(data.content).requiredRevision,/physical action/);assert.match(system.content,/must provide a replacement/);
  }
  assert.equal(requiresReasonEdit(good,plan),false,good);
  assert.equal(JSON.parse(reasonAuditMessages(plan,good)[1].content).requiredRevision,undefined);
 }
});
test('reject long spoken drafts, stage directions, swapped subject and unsupported real experience in all three languages',()=>{
 const zh=make('zh',[user('给篮子起个小名。'),assistant('叫“小饭盒”吧。'),user('为什么喜欢这个名字？')]);
 const en=make('en',[user('What would you exhibit?'),assistant('An imaginary receipt.'),user('Why choose that particular exhibit?')]);
 for(const line of ['（小声）而且我闻着就饿。','我重要？不重要。','因为你随手把水壶、纸条、半块苹果搁进去，它都接得住。','第一句。第二句。第三句。'])assert.ok(requiresReasonEdit(line,zh),line);
 for(const line of ['(whispering) I like the way it sounds.','Because I’m a bike who’s carried a thousand intentions.','That receipt is proof we paused.','We exchanged a receipt at the bakery.'])assert.ok(requiresReasonEdit(line,en),line);
 assert.ok(requiresReasonEdit('(작은 목소리로) 그 말이 참 좋았어.','ko'));
 assert.equal(requiresReasonEdit('A receipt could stand for a pause in our imaginary ride.',en),false);
 const confirmed=make('zh',[user('我把水壶搁进篮子了，给车篮起个名字吧。'),assistant('我想叫它“小窝”。'),user('为什么喜欢这个名字？')]);
 assert.equal(requiresReasonEdit('你把水壶搁进去，这让我想到照顾东西的那个动作。',confirmed),false);
 const absent=make('zh',[user('我的水壶还在家。给车篮起个名字吧。'),assistant('我想叫它“小窝”。'),user('为什么喜欢这个名字？')]);
 assert.equal(requiresReasonEdit('你把水壶搁进去，这让我想到照顾东西的那个动作。',absent),true);
});
test('a verified place follows consecutive reason turns including a pronoun, until the rider changes subjects',()=>{
 const passive={place:invitation.place},history=[user('What stop do you recommend?'),assistant('I’d pick Center Coffee.'),user('Why there?'),assistant('Because I like a break with a concrete destination.')];
 const plan=make('en',[...history,user('And why does that matter to you?')],passive);
 assert.equal(plan.kind,'place');assert.deepEqual(plan.place,invitation.place);assert.equal(plan.followupOfReason,true);
 const changed=[...history,user('Give my bell a nickname.'),assistant('I’d call it Pip.'),user('Why do you like that name?')];
 assert.equal(make('en',changed,passive).place,null);
 const newFact=[...history,user('Why do bicycle chains rust?'),assistant('A combination of oxygen and moisture.'),user('Why?')];
 assert.equal(make('en',newFact,passive).place,null);
 assert.equal(make('en',[user('Why?')],passive),null);
});
test('validate verdict and replacement together before speaking the correction',()=>{
 for(const verdict of ['repeats','off_topic'])assert.deepEqual(readReasonVerdict(JSON.stringify({verdict,reason:'same analogy',replacement:'The shorter word feels more like a greeting.'})),{verdict,replacement:'The shorter word feels more like a greeting.'});
 assert.deepEqual(readReasonVerdict({verdict:'adds_reason',reason:'new link',replacement:''}),{verdict:'adds_reason',replacement:''});
 for(const raw of [null,'not JSON',{}, {verdict:'maybe',replacement:'No'},{verdict:'repeats',replacement:''},{verdict:'adds_reason',replacement:'say this instead'}])assert.equal(readReasonVerdict(raw),null);
});
test('a metaphor or an imaginary premise cannot turn a bicycle part into a witness to rider history',()=>{
 const cases=[
  ['zh','给篮子起个名字吧。','要是真装过春卷，我会喊它“小饭盒”。','为什么喜欢这个名字？',[
   '因为打招呼，车篮才会记得自己是装过春卷、也等过你下一站买糖葫芦的——不是个冷冰冰的配件，是咱们路上一起馋过的伙计。',
   '车篮以前装过春卷，就像想象中的老朋友。','它是等过你买糖葫芦的伙伴。','咱们路上一起馋过。'
  ],'要是真装过春卷，我会把这个名字当成一个玩笑。','我的车篮以前装过春卷。','车篮以前装过春卷。'],
  ['en','Name the basket.','Suppose the basket once carried spring rolls.','Why do you like that name?',[
   'The basket remembers carrying spring rolls, like a friend in an imaginary story.','It waited while you bought candied fruit.','We once craved cinnamon together.'
  ],'If the basket had carried spring rolls, the name might have made me laugh.','My basket carried spring rolls.','The basket once carried spring rolls.'],
  ['ko','바구니에 별명을 지어 줘.','만약 바구니에 춘권을 담았다면 좋았겠다.','왜 그 이름이야?',[
   '춘권을 담았던 바구니는 그 일을 기억해.','네가 탕후루를 사는 동안 기다렸던 친구야.','우리가 함께 먹었던 추억이지, 상상 속 이야기처럼.'
  ],'만약 춘권을 담았던 바구니라면 그 이름을 좋아할 거야.','그 바구니에 춘권을 담았어.','춘권을 담았던 바구니야.']
 ];
 for(const [lang,first,hypothesis,why,bad,fiction,report,grounded] of cases){
  const seed=[user(first),assistant(hypothesis),user(why)];
  const plan=make(lang,seed);
  for(const draft of bad)assert.ok(requiresReasonEdit(draft,plan),draft);
  assert.equal(requiresReasonEdit(fiction,plan),false,fiction);
  const genuine=make(lang,[user(report),assistant('…'),...seed]);
  assert.equal(requiresReasonEdit(grounded,genuine),false,grounded);
  assert.deepEqual(JSON.parse(reasonAuditMessages(genuine,grounded)[1].content).corroboratingRiderStatements,[report]);
  const mereStory=make(lang,[user(hypothesis),assistant('…'),...seed]);
  assert.equal(requiresReasonEdit(grounded,mereStory),true,grounded);
 }
});
test('an uninformative stock fallback needs a concrete reason when it is a generated candidate',()=>{
 const cases=[
  ['zh','那是我的第一感觉。你更想知道哪一点吸引了我，还是换掉哪一点我就会改主意？'],
  ['zh','说到刚才那一步，我能确定的就是自己的偏好。再往下，我还真说不出一个靠得住的理由。'],
  ['en','That was my first impression. Would it help more to hear what drew me to it?'],
  ['ko','그 대목은 내 취향에서 나온 거야. 그보다 더 깊은 이유까지 있다고 말하긴 어려워.']
 ];
 for(const [lang,line] of cases)assert.ok(requiresReasonEdit(line,lang),line);
 assert.equal(requiresReasonEdit('对我来说，更轻的节奏让我有余力听到下一声。','zh'),false);
});
test('audit parser accepts a grounded verdict without a replacement and strictly unwraps JSON fences',()=>{
 const base={verdict:'adds_reason',reason:'Explains why sharing the last word matters.'};
 for(const raw of [base,{...base,replacement:null},'```json\n'+JSON.stringify(base)+'\n```','```\r\n'+JSON.stringify(base)+'\r\n```']){
  assert.deepEqual(readReasonVerdict(raw),{verdict:'adds_reason',replacement:''});
 }
 const revision='我想把最后的决定留给你。';
 assert.deepEqual(readReasonVerdict({...base,replacement:revision}),{verdict:'adds_reason',replacement:revision});
 for(const raw of [{verdict:'adds_reason'},{verdict:'adds_reason',reason:'ok',replacement:null},{...base,replacement:false},{...base,replacement:'-'},{...base,replacement:'N/A'},'```json\n{}\n``` trailing','before '+JSON.stringify(base)])assert.equal(readReasonVerdict(raw),null);
});
test('a second why after a recognisable meaning can still get a substantive consequence when editing is unavailable',()=>{
 const cases=[
  ['zh','因为一声能刚好撞上风，让整条街都听见，又不吵。',/提醒到了/],
  ['zh','清晨的路像没醒透的梦，骑着骑着，人也慢下来了。',/挑一件事留心/],
  ['zh','留着点声音，路上就不怕静得发慌了。',/不用一直找话说/],
  ['zh','这个小物件记录了那时的选择，不能只拿距离来讲。',/看重的究竟是什么/],
  ['zh','我想把最后一句留给别人接下去。',/读法/],
  ['en','A small trace records a choice that distance alone cannot describe.',/worth making/],
  ['en','I’d like the signal to be noticed without interrupting someone.',/attention/],
  ['en','A little sound can make silence less lonely.',/conversation/],
  ['en','It gives me room to slow down.',/attention/],
  ['en','I want to leave the ending to someone else.',/your reading/],
  ['ko','그 흔적에는 거리가 아니라 선택이 남아서 좋아.',/그 선택/],
  ['ko','신호가 시끄럽지 않게 들리면 좋겠어.',/주의를/],
  ['ko','고요할 땐 작은 소리가 곁에 있는 느낌이 좋아.',/듣고만/],
  ['ko','걸음을 늦추면 조금 여유가 생겨.',/고를 수/],
  ['ko','다른 사람이 채울 자리를 남기고 싶어서.',/네 해석/]
 ];
 for(const [lang,reason,consequence] of cases){
  const plan={language:lang,history:[assistant(reason)],precedingAnswer:reason,kind:'choice',followupOfReason:true};
  const spoken=reasonFallback(plan);assert.match(spoken,consequence,reason);
  assert.equal(requiresReasonEdit(spoken,plan),false,spoken);
 }
 const last='我更喜欢三角形。',unrelated={language:'zh',history:[assistant('有人能听见又不吵。'),assistant(last)],precedingAnswer:last,kind:'choice',followupOfReason:true};
 assert.doesNotMatch(reasonFallback(unrelated),/借别人一瞬间|留心|找话说/);
});
test('a reason cannot certify audibility across a street or claim a rider is smiling without evidence',()=>{
 for(const [lang,bad,unreported,grounded,wish] of [
  ['en','One note means everyone on the street hears it.','You’re smiling right now.','I am smiling now.','I hope everyone on the street hears it.'],
  ['ko','온 거리 전체에 들려.','너 지금 웃고 있네.','나 지금 웃고 있어.','만약 너 지금 웃고 있다면 이 말이 어울리겠다.'],
  ['zh','因为一声能刚好撞上风，让整条街都听见，又不吵。','你现在在笑，这就够了。','我现在在笑。','如果你现在在笑，我会觉得这个想法值得。']
 ]){
  const plan={language:lang,history:[assistant('…')]};
  assert.ok(requiresReasonEdit(bad,plan),bad);assert.ok(requiresReasonEdit(unreported,plan),unreported);
  assert.equal(requiresReasonEdit(wish,plan),false,wish);
  assert.equal(requiresReasonEdit(unreported,{...plan,riderEvidence:[grounded]}),false,grounded);
 }
});
