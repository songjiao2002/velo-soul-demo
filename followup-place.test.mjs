import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPlaceReason} from './followup-place.mjs';

const assistant=content=>({role:'assistant',content});
function plan(soul,language,name='Aster',distance=155,precedingAnswer='Would you like to stop?'){
 return {soul,language,kind:'place',place:{name,kind:'park',distance},history:[assistant(precedingAnswer)],precedingAnswer,followupOfReason:false};
}

test('untrusted route effort, observations, opening and facilities cannot reach the rider',()=>{
 const examples={
  en:['Aster is just one breath away.','Aster is a short walk away.','Aster will take under two minutes.','Aster is a couple of easy pedal strokes from here.','Aster is on our route.','Aster has wheelchair access.','I’ve been to Aster and the benches are lovely.','Aster has already opened.','Aster is just downhill.','I suggested Aster because I like taking my time. There’s a shady terrace at Aster.'],
  ko:['Aster, 한두 번만 페달을 밟으면 도착할 수 있어.','Aster까지 걸어서 금방이야.','Aster, 한 호흡이면 닿을 거리야.','Aster, 자전거로 2분이면 가.','Aster, 어제 가 봤는데 자리도 많고 영업 중이야.','Aster 가는 길엔 신호등이 없어.'],
  zh:['Aster 离我们只有 155 米，走过去就到了。','Aster 踩一两下就到。','Aster 一口气就能到。','Aster 骑车不到三分钟。','Aster 在去首尔森林的路上。','我上次路过 Aster，看见里面有沙发。','Aster 的地下室有洗手间。','我选Aster，因为我喜欢慢慢挑。Aster现在营业。']
 };
 for(const soul of ['lumi','mori','bori'])for(const [language,lines] of Object.entries(examples)){
  const p=plan(soul,language);
  for(const unsupported of lines){
   const spoken=reviewPlaceReason(p,unsupported);
   assert.notEqual(spoken,unsupported,unsupported);assert.ok(spoken.includes('Aster'));
   assert.ok(!/\d/u.test(spoken));
  }
 }
});
test('only an explicitly qualified verified metre fact alongside a separate motive can pass',()=>{
 const examples={
  en:['Aster is about 155 m away in a straight line. I like sharing a pause.','Aster is 155 m away. I like sharing a pause.'],
  ko:['Aster까지 직선으로 약 155m야. 난 천천히 고르는 게 좋아.','Aster까지 약 155m야. 난 천천히 고르는 게 좋아.'],
  zh:['到Aster直线约155米。我喜欢把选择留给你。','到Aster约155米。我喜欢把选择留给你。']
 };
 for(const [lang,[qualified,unqualified]] of Object.entries(examples)){
  const p=plan('mori',lang);
  assert.equal(reviewPlaceReason(p,qualified),qualified);assert.notEqual(reviewPlaceReason(p,unqualified),unqualified);
  for(const proposal of [qualified.replace('155','153'),qualified.split(/[.。]/u)[0]+'.',qualified+' Free food today.']){
   assert.notEqual(reviewPlaceReason(p,proposal),proposal);
  }
  assert.notEqual(reviewPlaceReason({...p,place:{...p.place,distance:null}},qualified),qualified);
  p.history.unshift(assistant('Last time it was 150 m in a straight line.'));
  assert.notEqual(reviewPlaceReason(p,qualified),qualified);
 }
});

test('a missing name is restored with a distinct character motive, then consecutive whys develop the same motive',()=>{
 for(const lang of ['en','ko','zh']){
  const voices=new Set();
  for(const soul of ['lumi','mori','bori']){
   const p=plan(soul,lang,'숲숲 155',155,'The map marks it about 155 m away. Shall we stop?');
   const first=reviewPlaceReason(p,'I wanted to explain that.');
   assert.ok(first.includes(p.place.name));
   assert.equal(first.replace(p.place.name,'').includes('155'),false);
   voices.add(first);
   assert.equal(reviewPlaceReason(p,first),first);
   const sequence=[first];
   for(let i=0;i<2;i++){
    p.followupOfReason=true;p.precedingAnswer=sequence.at(-1);p.history.push(assistant(p.precedingAnswer));
    const next=reviewPlaceReason(p,'It would take just one breath.');sequence.push(next);
   }
   assert.equal(new Set(sequence).size,3);
   // For this name the deterministic motives are guessing, keeping quiet and
   // listening to the rider's snack choice, respectively. The second and
   // third answers explain those motives without depending on a new venue fact.
   if(lang==='en'){
    if(first.includes('guess'))assert.match(sequence[1],/guess/);
    if(first.includes('pause without'))assert.match(sequence[1],/silence/);
    if(first.includes('your own choice')||first.includes('my own choice'))assert.match(sequence[1],/say mine first/);
   }
  }
  assert.equal(voices.size,3);
 }
});
test('a reviewed personal reason can survive unchanged; ordinary choices are untouched',()=>{
 const line='Bell Café gives you a stop to consider while keeping your destination in mind.';
 const p=plan('bori','en','Bell Café');
 assert.equal(reviewPlaceReason(p,line),line);
 for(const other of [null,{...p,kind:'name'}, {...p,place:null}, {...p,kind:'choice'}])assert.equal(reviewPlaceReason(other,'I walked three hundred miles in my poem.'),'I walked three hundred miles in my poem.');
});
