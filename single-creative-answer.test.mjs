import test from 'node:test';
import assert from 'node:assert/strict';
import {requestsSingleCreativeAnswer,singleCreativeAnswer} from './single-creative-answer.mjs';

const history=(...lines)=>({messages:lines.map((content,index)=>({role:index%2?'assistant':'user',content}))});
const flag='I’m making a tiny paper flag for my bike. Would you put one big dot on it or a crooked stripe?';
const captain='我给车篮做了块纸名牌，上面写着“临时队长”。你愿意当它的副手吗？';
const excuse='副手今天只有一个任务：替我忘带的那双手套写一句请假理由。';

test('scope includes a single writing or design choice, and a continuation of an actual creative exchange',()=>{
  for(const turns of [
    [flag],[flag,'A stripe.','I tried two dots instead. How would you finish it?'],
    ['Give our bell a nickname.'],['I painted our mascot. Would you like to be its sidekick?'],
    [captain],[captain,'愿意。',excuse],[excuse],['给车铃起个小名。'],
    ['바구니에 별명 하나만 지어 줘.'],['공룡 만화를 그렸어. 다음 칸은 어떻게 그릴까?'],
    ['상상 속 우리 팀이 생겼어. 내 조수 할래?']
  ])assert.equal(requestsSingleCreativeAnswer(history(...turns)),true,turns.at(-1));
});

test('real decisions, explanations, plural requests and media stay outside the spoken edit',()=>{
  for(const turns of [
    ['How would you finish it?'],['Would you like to be my deputy at the shop?'],
    [flag,'A stripe.','Would you prefer the train or the bus for work?'],
    ['I’m designing a poster. Would you choose the route past the school or the river?'],
    ['I was going to ask for a nickname. Just stay quiet.'],['先别给车铃起个外号，我们安静一会儿。'],
    ['Give me a nickname and another as a backup.'],['Give me one caption plus a second ending.'],
    ['Give me four different names for the badge. Choose one afterward.'],
    ['Give me 4 names for my logo, then pick one.'],
    ['给漫画写一句台词，再给五种结尾。'],['给海报想一个标题，再给四条理由。'],
    ['만화 제목 하나랑 후보 두 개도 써 줘.'],
    ['Pick one emoji as a nickname for my bell.'],['Give my drawing a caption and explain why you picked it.'],
    ['Give me a sentence about the brakes.'],['写一句正确的过马路安全提示。'],
    ['안전한 길인지 한 줄로 써 줘.'],['Give my bell a nickname.','Pip.','Why that one?'],
    ['我在应聘经理，你愿意来当我的副手吗？'],['오늘 쓸 계좌를 하나만 정해 줘.']
  ])assert.equal(requestsSingleCreativeAnswer(history(...turns)),false,turns.at(-1));
  assert.equal(requestsSingleCreativeAnswer({...history(flag),image:'present'}),false);
  assert.equal(requestsSingleCreativeAnswer({...history(flag),event:{source:'gps'}}),false);
});

test('the full first creative answer and its payoff remain audible before an independent second offer',()=>{
  for(const [text,expected] of [
    ['With a wink. Or maybe a tiny bicycle riding off the edge of the paper.','With a wink.'],
    ['A crooked stripe. It wins by a wobble! Or perhaps two perfectly straight dots.','A crooked stripe. It wins by a wobble!'],
    ['“Let’s go sideways!” — Or maybe a flag with tiny wings.','“Let’s go sideways!”'],
    ['我就负责守住那块牌子。\n——不过你要是真想当队长，我倒可以再演个副手。','我就负责守住那块牌子。'],
    ['手套今天请病假，要在家取暖。\n——不过我猜它其实想赖在口袋里过冬。','手套今天请病假，要在家取暖。'],
    ['도장은 별 하나로 할래. 찍으면 밤이 된 기분이잖아. 아니면 달도 괜찮아.','도장은 별 하나로 할래. 찍으면 밤이 된 기분이잖아.'],
    ['I’d pick a **crooked** line. It *wobbles* like a wheel. 🚲','I’d pick a crooked line. It wobbles like a wheel.']
  ])assert.equal(singleCreativeAnswer(text),expected);
});

test('a punchline within a quote, an actual clarification, safety qualifications and partial clauses stay intact',()=>{
  for(const text of [
    'What if the dot is a button? It would finally have a flag for a coat.',
    '“Tomorrow. Or maybe never.” That’s the whole slogan.',
    "I'd write 'Tomorrow. Or maybe never.' on the badge.",
    'Sure. Or maybe you meant the other drawing?',
    'A crooked stripe, or maybe a loose thread', '나는 별이 좋아, 아니면 달도 좋고.',
    '我写“今天缺勤”。因为它把指尖的工作留给了明天。',
    'Stop riding. Or maybe the brakes need repair. Get them checked before continuing.',
    '정말 두 가지를 원해? 먼저 어떤 걸 말하는지 알려 줘.'
  ])assert.equal(singleCreativeAnswer(text),text);
});
