import assert from 'node:assert/strict';
import test from 'node:test';
import {soundNameReply} from './public/sound-names.mjs';

const rider=content=>({role:'user',content});
const soulLine=content=>({role:'assistant',content});
const bike=['lumi','mori','bori'];
const queries={
 en:{name:'What name would you give a bell that sounds like a spoon tapping a mug?',why:'Why did you choose that name?',next:'Why does that matter to you?'},
 ko:{name:'숟가락으로 컵을 두드리는 소리가 나는 자전거 벨에 별명을 지어 줘.',why:'왜 그 이름을 골랐어?',next:'그게 왜 중요해?'},
 zh:{name:'给这个像勺子敲杯子一样响的铃铛起个名字。',why:'为什么选这个名字？',next:'那为什么呢？'}
};
const call=(soul,language,messages,extras={})=>soundNameReply({soul,language,messages,...extras});
for(const [lang,q] of Object.entries(queries)){
 test(lang+' has three distinct names, a justified why, then a consequence of that exact reason',()=>{
  const names=new Set();
  for(const who of bike){
   const history=[rider(q.name)];
   const name=call(who,lang,history);assert.equal(name?.kind,'name');names.add(name.name);
   history.push(soulLine(name.reply),rider(q.why));
   const reason=call(who,lang,history);assert.equal(reason.name,name.name);assert.equal(reason.kind,'reason');
   assert.match(reason.reply,{en:/mug|Little|tap/iu,ko:/컵|애칭|앞 소리/u,zh:/杯子|小名|应前一声/u}[lang]);
   history.push(soulLine(reason.reply),rider(q.next));
   const again=call(who,lang,history);assert.equal(again.name,name.name);assert.equal(again.kind,'deeper');
   assert.notEqual(again.reply,reason.reply);
   assert.match(again.reply,{en:/clue|ordinary thing|little game/u,ko:/수수께끼|평범한 물건|장난/u,zh:/线索|打个招呼|手指/u}[lang]);
   assert.equal(call(who,lang,[...history,soulLine(again.reply),rider(q.next)]),null);
   assert.equal(call(who,lang,[...history.slice(0,-2),soulLine('A different reason.'),rider(q.next)]),null);
   assert.equal(call(who,lang,[...history,soulLine(again.reply),rider(q.name)]),null);
  }
  assert.equal(names.size,3);
 });
}

test('sound comparisons, spoken sound words, new objects and naming the sound itself',()=>{
 const samples=[
  ['en','What would you call a handle that sounds like a key knocking against a tin?','Tin Knock'],
  ['en','Give my latch that goes “click-click” a nickname.','Latch Click'],
  ['en','What would you call a fan that goes whoosh-whoosh?','Fan Whoosh'],
  ['en','What would you name the sound of a brush scratching a tile?','Tile Scratch'],
  ['zh','给发出咔嗒声的锁扣取个小名。','锁扣咔嗒'],
  ['zh','给钥匙轻敲铁盒的声音取个名字。','铁盒叩叩'],
  ['ko','사각사각 소리가 나는 연필에 별명을 붙여 줘.','연필사각'],
  ['ko','열쇠로 깡통을 두드리는 소리에 이름을 지어 줘.','깡통톡']
 ];
 for(const [language,prompt,name] of samples)assert.equal(call('lumi',language,[rider(prompt)])?.name,name,prompt);
 assert.equal(call('bori','zh',[rider('给发出沙沙声的纸片取个小名。')])?.name,'沙沙');
});

test('mobile120 prior model choices can be explained from their actual names without imagined breakfast memories',()=>{
 const seen={
  lumi:['*Clang-a-pong* — because it’s not just a bell, it’s a tiny kitchen concert.',/clang.*pong.*answer/iu],
  mori:['*Clang-a-mug* — fits the rhythm, doesn’t it?',/Clang.*noise.*mug/iu],
  bori:['*Popo* — because it’s got that *clink-clink* charm, like someone stirring honey into tea at dawn.  \n\nWhy? Because it’s the sound of quiet mornings and warm things.  \nWhy? Because without it, I’d miss the little rituals — the way the world hums between sips.',/Po-po.*two beats.*clink-clink/iu]
 };
 for(const [who,[prior,words]] of Object.entries(seen)){
  const h=[rider(queries.en.name),soulLine(prior),rider(queries.en.why)];
  const why=call(who,'en',h);assert.match(why.reply,words);assert.doesNotMatch(why.reply,/honey|tea|dawn|breakfast|kitchen/u);
  assert.equal(call(who,'en',[...h,soulLine(why.reply),rider(queries.en.next)])?.kind,'deeper');
 }
 const unrelated=['*Lavender* — I like its colour.','*Clang-a-pong* — named after my brother and his music.','*Popo* — because it’s got a pretty label.','I once heard your mug.'];
 for(const prior of unrelated)assert.equal(call('bori','en',[rider(queries.en.name),soulLine(prior),rider(queries.en.why)]),null,prior);
});

test('new subject, physical safety, multiple tasks and current or earlier constraints stay with the ordinary conversation',()=>{
 const cases=[
  ['en','What name would you give a bell?'],['en','What name would you give a bell that does not sound like a spoon tapping a mug?'],
  ['en','What name would you give a bell that goes tap-tap, in French?'],['en','What would you call a latch that goes click-click and does it need oil?'],
  ['en','Name my brake that goes click-click.'],['en','Can you tell which shop is making this sound?'],
  ['ko','사각사각 소리가 나는 연필에 별명 세 개 지어 줘.'],['ko','브레이크에서 딸깍 소리가 나는데 위험해?'],
  ['zh','给像钥匙敲铁盒一样的车铃起个押韵的名字。'],['zh','给发出咔嗒声的锁扣起个名字，还要解释为什么。']
 ];
 for(const [lang,prompt] of cases)assert.equal(call('bori',lang,[rider(prompt)]),null,prompt);
 const q=queries.en,base=[rider(q.name)],current=call('bori','en',base).reply;
 for(const [lang,earlier] of [['en','Use a name from my favourite novel.'],['ko','이름은 전부 세 음절로 지어 줘.'],['zh','以后起名字都从唐诗里挑。']]){
  assert.equal(call('lumi',lang,[rider(earlier),soulLine('Okay.'),rider(queries[lang].name)]),null);
 }
 assert.equal(call('bori','en',[...base,soulLine(current),rider('Why do spoons rust?')]),null);
 assert.equal(call('bori','en',[...base,soulLine(current),rider(q.why+' And is the café open?')]),null);
 assert.equal(call('bori','en',base,{image:'some frame'}),null);
 assert.equal(call('bori','en',base,{event:{place:'x'}}),null);
 assert.equal(call('bori','en',[rider('Hello'),soulLine('How about using a French word for every name?'),rider('Okay'),soulLine('Good.'),...base]),null);
 assert.equal(call('bori','en',[rider('I want to go to Seoul Forest'),soulLine('Okay.'),...base]).reply,current);
});

test('saved device constraints take precedence in raw browser and validated server payloads, without double-counting recent history',()=>{
 const base=[rider(queries.en.name)],soul='mori';
 const old={soul,exchanges:[{user:'All the names should end in O.',reply:'I will keep that ending.'}]};
 assert.equal(call(soul,'en',base,{context:{deviceMemory:old}}),null);
 assert.equal(call(soul,'en',base,{deviceMemory:old}),null);
 const current=call(soul,'en',base).reply;
 const known={soul,exchanges:[{user:queries.en.name,reply:current}]};
 const recent=[...base,soulLine(current),rider(queries.en.why)];
 assert.equal(call(soul,'en',recent,{deviceMemory:known})?.kind,'reason');
 assert.equal(call(soul,'en',base,{deviceMemory:known}),null);
 assert.equal(call(soul,'en',base,{deviceMemory:{soul,exchanges:[{user:'I saw several ducks.',reply:'How lovely.'}]}})?.reply,current);
});
