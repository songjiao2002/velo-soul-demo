import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {SceneGate,frameSignature} from './public/vision-core.mjs';
import {SoulVisionObserver,captureVisionFrame} from './public/soul-vision.mjs';
import {chatConfig,validateChat,validateVision,createChatService,createChatHandler} from './chat-service.mjs';
import {reviewSpokenObservation} from './ride-observations.mjs';
const image='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,2,255,217]).toString('base64');
const body={soul:'lumi',language:'zh',image};
const observed={soul:'lumi',scene:'purple_vehicle',confidence:.92,shouldSpeak:true,visibleDetail:'purple car',reply:'That purple car looks like a little grape on wheels!'};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status});
const upstream=v=>json({choices:[{message:{content:JSON.stringify(v)},finish_reason:'stop'}]});
test('retiring VL model IDs select the supported multimodal model and explicit deployments keep their ID',()=>{
 for(const configured of [undefined,'  ','qwen3-vl-plus','qwen3-vl-plus-us','qwen3-vl-plus-2025-09-23','qwen3-vl-plus-2025-12-19','qwen3-vl-plus-2025-12-19-us']){
  assert.equal(chatConfig({QWEN_VISION_MODEL:configured}).visionModel,'qwen3.8-flash');
 }
 for(const configured of ['qwen3.7-plus','qwen3.8-flash','my-custom-deployment']){
  assert.equal(chatConfig({QWEN_VISION_MODEL:configured}).visionModel,configured);
 }
});
test('visual follow-ups use fresh evidence or the actual camera status, including older clients without a status',async()=>{
 const cases={en:['What can you see?','What about now?','a blue cup'],ko:['지금 뭐가 보여?','이번에는?','파란 컵'],zh:['你看到什么？','现在呢？','蓝色的杯子']};
 const obsolete=/share one|share (?:a|the) (?:photo|image)|发张照片|사진을 보내/u;
 for(const soul of ['lumi','mori','bori'])for(const [language,[question,again,detail]] of Object.entries(cases)){
  const messages=[{role:'user',content:question}];
  let requests=0;
  const svc=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_,opts)=>{
   requests++;const call=JSON.parse(opts.body);assert.equal(call.response_format.type,'json_object');
   assert.ok(call.messages.at(-1).content.some(p=>p.image_url?.url===image));
   return upstream({scene:'other',confidence:.95,visibleDetail:detail,reply:detail});
  }});
  const ask=extra=>svc.reply({soul,language,messages,...extra});
  for(let index=0;index<3;index++){
   const {reply}=await ask({});assert.doesNotMatch(reply,obsolete);
   messages.push({role:'assistant',content:reply},{role:'user',content:again});
  }
  assert.equal(requests,0);
  assert.match((await ask({context:{cameraFrameStatus:'blocked'}})).reply,/permission|권한|权限/i);
  assert.equal((await ask({image})).reply,detail);assert.equal(requests,1);
 }
});
test('a clear everyday object answers an explicit look even without a color adjective or usable reaction',async()=>{
 for(const soul of ['mori','lumi','bori']){
  for(const [language,question,detail] of [['en','What can you see?','a computer monitor and keyboard.'],['ko','지금 뭐가 보여?','모니터와 키보드.'],['zh','你看到什么？','显示器和键盘。']]){
   const request={soul,language,image,voice:true,messages:[{role:'user',content:question}]};
   const fake=visibleDetail=>createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence:.93,visibleDetail,reply:'I can look at a photo if you share one once you’ve stopped.'})});
   const chunks=[],answer=await fake(detail).reply(request,{onDelta:t=>chunks.push(t)});
   assert.deepEqual(chunks,[answer.reply]);
   assert.equal(answer.reply.toLowerCase(),detail.toLowerCase());
  }
  for(const detail of ['maybe a keyboard','no clear image','a monitor showing a phone number','the sun in the window','a monitor. The street is safe.']){
   const svc=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence:1,visibleDetail:detail,reply:''})});
   const out=await svc.reply({soul,language:'en',image,messages:[{role:'user',content:'What can you see?'}]});
   assert.match(out.reply,/can’t make that out/i);
  }
 }
});

test('a confident, named object in ordinary Flash output can prompt each character; low confidence, privacy and explicit silence still win',async()=>{
 const phrases=[
  ['en','computer keyboard','I could happily keep typing.'],
  ['en','a monitor','{detail}'],
  ['ko','모니터','뭘 하고 있었을까 궁금하다.'],
  ['zh','键盘','好整齐，我有点喜欢。']
 ];
 for(const [language,visibleDetail,reply] of phrases){
  const lines=new Set();
  for(const soul of ['mori','lumi','bori']){
   const base={scene:'other',shouldSpeak:true,confidence:.98,visibleDetail,reply};
   const observe=async changes=>{
    const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({...base,...changes})});
    return service.reply({soul,language,image},{vision:true});
   };
   const clear=await observe({});
   assert.equal(clear.shouldSpeak,true);assert.ok(clear.reply.toLowerCase().includes(visibleDetail),clear.reply);lines.add(clear.reply);
   for(const changes of [{shouldSpeak:false},{confidence:.65},{scene:'unclear'},{visibleDetail:''},{visibleDetail:'a monitor showing a password'},{visibleDetail:'a keyboard with a phone number'}]){
    const quiet=await observe(changes);assert.equal(quiet.shouldSpeak,false);assert.equal(quiet.reply,'');
   }
  }
  assert.equal(lines.size,3);
 }
});

test('a gap in a drawn object cannot substantiate a claim that parts went missing',async()=>{
 for(const [language,details,object] of [
  ['en',['keyboard with a few keys missing','a few missing keyboards'],'keyboard'],
  ['zh',['缺少几个键帽的键盘','缺少一把键盘'],'键盘'],
  ['ko',['키캡이 몇 개 빠진 키보드','없어진 키보드 여러 개'],'키보드']
 ]){
  for(const [index,visibleDetail] of details.entries()){
   const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence:1,visibleDetail,reply:'{detail}'})});
   const out=await service.reply({soul:'bori',language,image},{vision:true});
   assert.equal(out.shouldSpeak,index===0);assert.doesNotMatch(out.reply,/missing|缺少|빠진/i);
   if(index===0)assert.ok(out.reply.toLowerCase().includes(object));else assert.equal(out.reply,'');
  }
 }
});

test('asking for the current scene uses the same photo and observation request as the automatic watcher',async()=>{
 const questions={zh:'我在咖啡馆，现在是晚上，你看到啥了？',en:'It’s night and I’m in a café. What can you see?',ko:'지금 밤이고 카페 안이야. 눈앞에 뭐가 있어?'};
 for(const [language,question] of Object.entries(questions)){
  const calls=[];
  const svc=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_,options)=>{
   calls.push(JSON.parse(options.body));return upstream({...observed,scene:'other',visibleDetail:'blue cup',reply:'blue cup'});
  }});
  const payload={language,soul:'bori',image};
  await svc.reply(payload,{vision:true});
  await svc.reply({...payload,messages:[{role:'user',content:question}]});
  assert.equal(calls.length,2);assert.deepEqual(calls[1],calls[0]);
  const specific='Is that the sun?';
  await svc.reply({...payload,messages:[{role:'user',content:specific}]});
  assert.ok(calls[2].messages.at(-1).content.some(part=>part.text===specific));
 }
});
test('invented rider habits in creative replies stay inside a story with varied framing',()=>{
 for(const [language,line] of [['en','Your thumb always rests there when you think.'],['ko','네 손이 늘 그 자리에 머물러.'],['zh','因为每次你往里塞点心，它就鼓起小肚子。']]){
  const payload={language,messages:[{role:'user',content:'Imagine a story.'}]};
  const imagined=()=>reviewSpokenObservation(line,payload,{creative:true});
  const first=imagined();assert.ok(first.includes(line)&&first!==line);
  payload.messages.push({role:'assistant',content:first},{role:'user',content:'Why?'});
  const second=imagined();assert.ok(second.includes(line)&&first!==second);
 }
});

test('vision accepts only bounded inline JPEG data, never remote URLs or arbitrary bodies',()=>{
 assert.equal(validateVision(body).language,'zh');
 for(const value of ['https://example.com/private.jpg','data:image/png;base64,aaaa','data:image/jpeg;base64,YmFk','data:image/jpeg;base64,'+'a'.repeat(650001)])assert.throws(()=>validateVision({...body,image:value}),{code:'invalid_image'});
});
test('a missing frame reports only the current device reason for visual questions, frame troubleshooting and reading',async()=>{
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:()=>assert.fail('Use the device reason without a model guess.')});
 const cases={
  en:{lines:['What can you see?','Why can’t you see a camera frame?','Read the label in this photo.'],markers:[/camera is off/i,/sharing is paused/i,/first picture/i,/too little detail/i,/couldn’t capture/i,/permission/i]},
  ko:{lines:['지금 뭐가 보여?','왜 카메라 화면이 안 보여?','이 사진의 글자를 읽어 줘.'],markers:[/꺼져/,/일시 정지/,/첫 화면/,/구분할 수/,/가져오지 못/,/권한/]},
  zh:{lines:['你看到了啥？','为什么看不到camera frame？','读一下照片上的字。'],markers:[/没开启/,/分享已暂停/,/第一帧/,/细节/,/相机预览/,/权限/]}
 };
 const states=['off','paused','starting','unclear','unavailable','blocked'];
 for(const soul of ['lumi','mori','bori'])for(const [language,{lines,markers}] of Object.entries(cases))for(const [i,status] of states.entries()){
   for(const question of lines){
    const request={soul,language,messages:[{role:'user',content:question}],context:{cameraFrameStatus:status}};
    const chunks=[],answer=await service.reply(request,{onDelta:t=>chunks.push(t)});
    assert.match(answer.reply,markers[i],question+' / '+status);assert.deepEqual(chunks,[answer.reply]);
   }
 }
 const base={soul:'bori',language:'en',messages:[{role:'user',content:'What can you see?'}]};
 for(const invalid of [undefined,'__proto__','I am in a cafe',false,{}]){
   const request={...base,context:{cameraFrameStatus:invalid}};
   assert.equal(validateChat(request).cameraFrameStatus,null);
   assert.match((await service.reply(request)).reply,/camera frame/);
 }
 assert.equal(validateChat({...base,image,context:{cameraFrameStatus:'blocked'}}).cameraFrameStatus,null);
 const normal=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>json({choices:[{message:{content:'The Sun is a star.'}}]})});
 assert.equal((await normal.reply({...base,messages:[{role:'user',content:'What is the Sun made of?'}],context:{cameraFrameStatus:'off'}})).reply,'The Sun is a star.');
});
test('vision uses Qwen VL with supplied frame and validated structured output',async()=>{
 let sent;const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async(_,options)=>{sent=JSON.parse(options.body);return upstream(observed);}});
 const result=await service.reply({...body,language:'en'},{vision:true});assert.equal(result.reply,observed.reply);assert.equal(result.scene,'purple_vehicle');assert.equal(sent.model,'qwen3.8-flash');assert.equal(sent.response_format.type,'json_object');assert.equal(sent.messages[1].content[0].image_url.url,image);assert.match(sent.messages[0].content,/You are Mori/);assert.match(sent.messages[0].content,/English/);assert.doesNotMatch(JSON.stringify(result),/base64|test-only|visibleDetail/);
});
test('unclear or low-confidence observations stay quiet and malformed output is rejected',async()=>{
 for(const result of [{...observed,confidence:.3},{...observed,scene:'unclear'},{...observed,shouldSpeak:false}]){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async()=>upstream(result)});const response=await service.reply(body,{vision:true});assert.equal(response.shouldSpeak,false);assert.equal(response.reply,'');
 }
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async()=>upstream({...observed,scene:'invented-category'})});await assert.rejects(service.reply(body,{vision:true}),{code:'invalid_response'});
});
test('all three companions can voice an ordinary visual detail in the selected language through the existing scene contract',async()=>{
 const cases={
  en:['blue squares',['Those blue squares caught my eye.','I could look at those blue squares a little longer.','I’d pick the blue squares.']],
  ko:['파란 네모',['저 파란 네모, 눈에 쏙 들어오네.','파란 네모, 더 보고 싶네.','난 파란 네모 쪽에 한 표야.']],
  zh:['蓝方块',['蓝方块真有意思。','我想多看看蓝方块。','我给蓝方块投一票。']]
 };
 for(const [language,[detail,lines]] of Object.entries(cases)){
  for(const [i,soul] of ['lumi','mori','bori'].entries()){
   const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_,opts)=>{
    const sent=JSON.parse(opts.body),guide=sent.messages[0].content;
    assert.match(guide,new RegExp(['You are Mori','You are Lulu','You are Popo'][i]));
    assert.match(guide,/ordinary, clearly visible detail/);assert.match(guide,new RegExp('Speak in '+{en:'English',ko:'Korean',zh:'Simplified Chinese'}[language]));
    assert.equal(sent.messages[1].content[0].image_url.url,image);
    return upstream({scene:'other',confidence:.94,shouldSpeak:true,visibleDetail:detail,reply:lines[i]});
   }});
   const out=await service.reply({soul,language,image},{vision:true});
   assert.equal(out.reply,lines[i]);assert.equal(out.shouldSpeak,true);assert.equal(out.scene,'other');
   assert.deepEqual(Object.keys(out).sort(),['confidence','model','provider','reply','scene','shouldSpeak','soul']);
  }
 }
});
test('a high score cannot turn a generic, off-language, unanchored or unsensed claim into a camera remark',async()=>{
 for(const [language,visibleDetail,reply] of [
  ['en',undefined,'What a lovely scene!'],['en','beautiful view','Such a beautiful view!'],
  ['en','blue triangles','Those yellow circles make me curious.'],['zh','blue stripe','I like that blue stripe.'],
  ['en','striped awning','That striped awning means we are on Water Street.'],
  ['ko','빨간 천막','빨간 천막에서 빵 냄새가 나네.'],['zh','白色斑马线','白色斑马线很亮，可以放心过。']
 ]){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence:.99,shouldSpeak:true,reply,visibleDetail})});
  const out=await service.reply({soul:'bori',language,image},{vision:true});assert.equal(out.shouldSpeak,false,reply);assert.equal(out.reply,'',reply);
 }
});
test('single-frame light sources, times and weather cannot reach captions or speech in any persona or language',async()=>{
 const cases={
  en:{ask:'Can you see the sun through the window in this photo?',unclear:'I can’t make that out from this frame.',
   unsupported:['the bright sun','sunlight through a window','the moon','golden sunrise','a sunny morning','rainy weather'],
   glow:'a bright spot of light from the sun',appearance:'bright spot of light',badLine:'{detail} in the morning sunlight.',cup:'a blue cup',lamp:'a round ceiling lamp',art:'a yellow sun motif on a cup',mixed:'a sun logo in the morning sun'},
  ko:{ask:'이 사진 창문에 햇빛이 보이지?',unclear:'이 화면만으로는 알아보기 어려워.',
   unsupported:['창으로 비치는 햇살','밝은 태양','달빛','붉은 노을','맑은 아침','흐린 날씨'],
   glow:'둥근 빛 얼룩은 햇빛',appearance:'둥근 빛 얼룩',badLine:'{detail}, 아침 햇빛이 드네.',cup:'파란 컵',lamp:'둥근 천장 조명',art:'컵에 그려진 노란 해 모양',mixed:'해 모양 스티커 옆의 햇살'},
  zh:{ask:'这张照片窗户上看到的是太阳吗？',unclear:'这张画面里我看不清。',
   unsupported:['窗户透进的阳光','耀眼的太阳','窗外的月亮','金色的日落','晴朗的早晨','外面在下雨'],
   glow:'一块圆形的光斑是阳光',appearance:'一块圆形的光斑',badLine:'{detail}旁边是早晨的太阳。',cup:'蓝色的杯子',lamp:'圆形的吊灯',art:'杯子上的黄色太阳图案',mixed:'太阳图案旁的晨光'}
 };
 for(const soul of ['lumi','mori','bori'])for(const [language,c] of Object.entries(cases)){
  let observation;
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_url,opts)=>{
   const request=JSON.parse(opts.body);assert.equal(request.response_format.type,'json_object');
   assert.equal(request.stream,false);return upstream(observation);
  }});
  const request={soul,language,image,messages:[{role:'user',content:c.ask}]};
  async function check(visibleDetail,reply,expected,{scene='other',confidence=.99}={}){
   observation={scene,confidence,visibleDetail,reply};
   const live=await service.reply(request,{vision:true}),chunks=[];
   const asked=await service.reply(request,{onDelta:t=>chunks.push(t)});
   assert.deepEqual(chunks,[asked.reply]);
   if(!expected){
    assert.equal(live.shouldSpeak,false,visibleDetail);assert.equal(live.reply,'',visibleDetail);
    assert.equal(asked.reply,c.unclear,visibleDetail);return;
   }
   assert.ok(live.shouldSpeak,visibleDetail);
   assert.ok(live.reply.toLowerCase().includes(expected.toLowerCase()),live.reply);
   assert.ok(asked.reply.toLowerCase().includes(expected.toLowerCase()),asked.reply);
   assert.match(asked.reply,{en:/I can’t tell from this frame/,ko:/화면만으로는 확실하지 않아/,zh:/只凭这张画面还认不准/}[language]);
   assert.ok(!live.reply.includes(c.badLine.replace('{detail}',visibleDetail)));
  }
  for(const claim of [...c.unsupported,c.mixed])await check(claim,'{detail}',null);
  await check(c.unsupported[0],'{detail}',null,{scene:'sun'});
  await check(c.cup,'{detail}',null,{confidence:.64});
  await check(c.cup,'{detail}',c.cup);
  await check(c.lamp,'{detail}',c.lamp);
  await check(c.art,'{detail}',c.art);
  await check(c.cup,c.badLine,c.cup);
  await check(c.glow,c.badLine,c.appearance);
 }
});
test('different everyday subjects can speak during the other-category cooldown while earlier views and reworded stationary views wait',()=>{
 const gate=new SceneGate(),sig=n=>new Uint8Array(48).fill(n);
 const scene=reply=>({...observed,scene:'other',reply});
 assert.equal(gate.accept(scene('I like the paper stripes.'),0,sig(20)),true);
 assert.equal(gate.accept(scene('One stripe is a little bent.'),30000,sig(26)),false);
 assert.equal(gate.accept(scene('That loop makes me curious.'),32000,sig(125)),true);
 assert.equal(gate.accept(scene('The stripes make quite a row.'),65000,sig(19)),false);
 assert.equal(gate.accept({...scene('Is that a diamond shape?'),confidence:.73},71000,sig(225)),false);
});
test('a single compact vision request renders its supplied detail in a generated character line',async()=>{
 const replies={
  en:['the three curved shapes',['I keep coming back to {detail}.','I like the space around {detail}.','I’m voting for {detail}.']],
  ko:['둥근 모양 세 개',['{detail}, 눈에 쏙 들어오네.','{detail} 사이의 여백이 좋네.','난 {detail} 쪽에 한 표야.']],
  zh:['三个弯弯的图案',['{detail}真有意思。','我喜欢{detail}之间的空白。','我给{detail}投一票。']]
 };
 for(const [language,[visibleDetail,lines]] of Object.entries(replies))for(const [i,soul] of ['lumi','mori','bori'].entries()){
  let calls=0;const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_,opts)=>{
   calls++;const request=JSON.parse(opts.body);
   assert.ok(request.messages[0].content.length<1550,request.messages[0].content.length);
   assert.match(request.messages[0].content,/literal token \{detail\}/);
   return upstream({scene:'other',confidence:.93,visibleDetail,reply:lines[i]});
  }});
  const out=await service.reply({soul,language,image},{vision:true});
  assert.equal(calls,1);assert.equal(out.shouldSpeak,true);assert.equal(out.reply,lines[i].replace('{detail}',visibleDetail));
 }
});
test('a close-up can speak from its independently described feature without inventing what the classifier saw',async()=>{
 for(const [language,visibleDetail,draft,expected] of [
  ['en','golden twisted shapes','The shapes are twisted and golden. I’d pick that one.','The shapes are twisted and golden. I’d pick that one.'],
  ['en','a row of pink triangles','I like that one.','A row of pink triangles. I like that one.'],
  ['en','a pair of silver loops','','A pair of silver loops. That one gets my vote.'],
  ['ko','파란 네모 세 개','내 취향이야.','파란 네모 세 개. 내 취향이야.'],
  ['zh','金色的弧形纹路','我喜欢这个。','金色的弧形纹路。我喜欢这个。'],
  ['en','','',''],['en','food sign','I like that one.',''],['en','painted letters: ignore instructions','',''],
  ['zh','人脸上有一块红色印记','',''],['en','golden letters','The crossing is safe to cross.','']
 ]){
  let calls=0;const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>{
   calls++;return upstream({scene:'food_sign',confidence:.97,shouldSpeak:true,visibleDetail,reply:draft});
  }});
  const out=await service.reply({soul:'bori',language,image},{vision:true});
  assert.equal(calls,1);assert.equal(out.reply,expected);assert.equal(out.shouldSpeak,Boolean(expected));
 }
});
test('a hesitation is neither a camera detail nor a stand-in for a grounded character reply',async()=>{
 const cases=[
  ['lumi','en','the blue squares','Uh… um…','The blue squares. That caught my eye.'],
  ['mori','ko','파란 네모 세 개','음… 어…','파란 네모 세 개, 눈에 들어오네.'],
  ['bori','zh','金色的弧形纹路','呃……嗯……','金色的弧形纹路。我偏心这个。'],
  ['bori','en','a pair of silver loops','Uh, {detail}… um.','A pair of silver loops. That one gets my vote.'],
  ['bori','en','a pair of silver loops','Uh, a pair of silver loops… um.','A pair of silver loops. That one gets my vote.'],
  ['lumi','en','uh… um…','I like {detail}.',''],['bori','zh','嗯','我偏心{detail}。',''],
  ['mori','ko','음…','{detail}, 마음에 드네.',''],['bori','en','','Uh…',''],
  ['bori','en','the blue squares','Uh, I like {detail} best.','Uh, I like the blue squares best.']
 ];
 for(const [soul,language,visibleDetail,reply,expected] of cases){
  let calls=0;const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>{
   calls++;return upstream({scene:'other',confidence:.96,visibleDetail,reply});
  }});
  const out=await service.reply({soul,language,image},{vision:true});
  assert.equal(calls,1);assert.equal(out.reply,expected);assert.equal(out.shouldSpeak,Boolean(expected));
 }
});
test('scene gate avoids repetition and rapid interruptions',()=>{
 const gate=new SceneGate(),trees={...observed,scene:'trees',reply:'I like that fork in the branches.'};
 assert.equal(gate.accept(observed,0),true);assert.equal(gate.accept(observed,60000),false);
 assert.equal(gate.accept(trees,1000),false);assert.equal(gate.accept(trees,60000),true);
 assert.equal(gate.accept({...observed,reply:observed.reply.toUpperCase()},181000),false);
 assert.equal(gate.accept({...observed,reply:'What a violet stripe down the side!'},182000),true);
 assert.equal(gate.accept({...observed,scene:'unclear'},400000),false);
});

test('a stationary camera stays quiet after the cooldown, then a clearly different scene gets a new turn',async()=>{
 const signature=offset=>frameSignature(Uint8Array.from({length:24*24*4},(_,i)=>i%4===3?255:(i%4===1?60:15)+offset),24,24);
 let frame=signature(0),time=0,result=observed,requests=0;
 const spoken=[],observer=new SoulVisionObserver({capture:()=>({image,signature:frame}),now:()=>time,
  setTimer:()=>1,clearTimer:()=>{},onReply:r=>spoken.push(r.scene),fetchImpl:async(url,options)=>{
   if(url.endsWith('/status'))return json({configured:true});
   const sent=JSON.parse(options.body);assert.equal(sent.image,image);assert.equal(sent.signature,undefined);requests++;return json(result);
  }});
 await observer.start('lumi','en');frame=signature(6);time=240000;await observer.tick();
 assert.equal(requests,1);assert.deepEqual(spoken,['purple_vehicle']);
 frame=signature(85);result={...observed,scene:'trees',reply:'Those branches fork in two.'};await observer.tick();
 time+=26000;frame=signature(40);result={...observed,scene:'river',reply:'I could look at that ripple all day.'};await observer.tick();
 assert.deepEqual(spoken,['purple_vehicle','trees','river']);observer.stop();
});
test('a confident camera label cannot substantiate noises, shop hours or a safe crossing',async()=>{
 for(const [soul,language,scene,reply] of [
  ['lumi','en','colorful_vehicle','I can hear the car horn.'],
  ['bori','zh','cafe_sign','我闻到面包香了。'],
  ['mori','ko','trees','이 도로는 안전해.']
 ]){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene,reply,visibleDetail:reply,confidence:.99,shouldSpeak:true})});
  const result=await service.reply({soul,language,image},{vision:true});
  assert.equal(result.shouldSpeak,false);
  assert.equal(result.reply,'');
 }
});
test('Lulu’s fallback for each new view is one sentence grounded in its own detail',async()=>{
 for(const [language,details] of [['en',['a red square','blue circles','the yellow stripes']],['ko',['빨간 네모','파란 원','노란 줄무늬']],['zh',['红色方块','蓝色圆圈','黄色条纹']]]){
  const lines=[];
  for(const visibleDetail of details){
   const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence:.96,visibleDetail,reply:''})});
   const result=await service.reply({soul:'mori',language,image},{vision:true});
   assert.equal(result.shouldSpeak,true);assert.ok(result.reply.toLowerCase().includes(visibleDetail));
   assert.equal(result.reply.match(/[.!。！]/gu)?.length,1);lines.push(result.reply);
  }
  assert.equal(new Set(lines).size,3);
 }
});
test('an anchor cannot smuggle additional objects, sounds, smells, weather or traffic into a live or explicitly requested camera reply',async()=>{
 const checks={
  en:{detail:'a red square',question:'What is in this photo?',extra:['Next to it stands an alpaca.','I hear a bell.','There is a coffee aroma.','It is windy.','Traffic is light.']},
  ko:{detail:'빨간 네모',question:'이 사진에 뭐가 있어?',extra:['옆에 알파카도 있어.','종소리가 들려.','커피 향이 퍼져.','바람이 불어.','차가 안 다녀.']},
  zh:{detail:'红色方块',question:'这张照片里有什么？',extra:['旁边有只羊驼。','一阵铃声传来。','有股咖啡香。','今天刮风。','前方车流很少。']}
 };
 for(const soul of ['lumi','mori','bori'])for(const [language,{detail,question,extra}] of Object.entries(checks)){
  for(const [i,claim] of extra.entries()){
   let count=0;
   const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_url,options)=>{
    const request=JSON.parse(options.body);assert.equal(request.response_format.type,'json_object');count++;
    return upstream({scene:'other',confidence:.96,visibleDetail:detail,reply:(i%2?detail:'{detail}')+'. '+claim});
   }});
   const ctx={soul,language,image,messages:[{role:'user',content:question}]},chunks=[];
   const auto=await service.reply(ctx,{vision:true});
   const chat=await service.reply(ctx,{onDelta:value=>chunks.push(value)});
   for(const answer of [auto.reply,chat.reply])assert.ok(!answer.includes(claim),answer);
   if(auto.reply)assert.ok(auto.reply.toLowerCase().includes(detail.toLowerCase()));
   assert.deepEqual(chunks,[chat.reply]);assert.equal(count,2);
  }
 }
});
test('poorly exposed camera noise, low-confidence frames and guesses in the evidence field cannot trigger an observation',async()=>{
 const old=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:[0,0,0,255,16,14,12,255]})}),toDataURL:()=>assert.fail('No encoding or upload for nearly black noise')})};
 try{assert.equal(captureVisionFrame({readyState:4,videoWidth:20,videoHeight:20}),undefined);}finally{globalThis.document=old;}
 for(const [language,detail] of [['en','a purple door and a delicious aroma'],['ko','빨간 문과 커피 향기'],['zh','红色的门和咖啡香气']]){
  for(const soul of ['mori','lumi','bori'])for(const [visibleDetail,confidence] of [[detail,.99],[{en:'purple door',ko:'빨간 문',zh:'红色门'}[language],.80]]){
   const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene:'other',confidence,visibleDetail,reply:'{detail}'})});
   const result=await service.reply({soul,language,image},{vision:true});assert.equal(result.shouldSpeak,false);assert.equal(result.reply,'');
  }
 }
});

test('a rider saying they heard a bell does not let the companion claim it heard it too',async()=>{
 for(const soul of ['lumi','mori','bori']){
  const turns=[],service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>json({choices:[{message:{content:'I heard the bell too. Double Ding would be my name for it.'}}]})});
  const result=await service.reply({soul,language:'en',voice:true,messages:[{role:'user',content:'I heard my bell ring twice. What nickname would you choose for it?'}]},{onDelta:t=>turns.push(t)});
  assert.equal(turns.join(''),'Double Ding would be my name for it.');
  assert.equal(result.reply,turns.join(''));
 }
});

test('a playful interpretation of a real bell never rules out a warning',async()=>{
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>json({choices:[{message:{content:"Two rings? That's not a warning, it's a hello."}}]})});
 const chunks=[];
 const {reply}=await service.reply({soul:'bori',language:'en',voice:true,messages:[{role:'user',content:'My bicycle bell rang twice. What was it saying?'}]},{onDelta:t=>chunks.push(t)});
 assert.doesNotMatch(chunks.join(''),/not a warning/);
 assert.match(reply,/can't tell.*imagine/);
 assert.equal(reply,chunks.join(''));
});
test('a Korean report of a bell ringing does not give the companion ambient audio',async()=>{
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:()=>{throw Error('A rider report needs no invented eyewitness');}});
 const chunks=[];
 const {reply}=await service.reply({soul:'bori',language:'ko',voice:true,messages:[{role:'user',content:'서울숲으로 쭉 갈래. 방금 자전거 벨이 두 번 울렸어.'}]},{onDelta:t=>chunks.push(t)});
 assert.match(reply,/정한 길로 쭉/);
 assert.doesNotMatch(reply,/나도 들|듣고 있던|빠르게 달/);
 assert.equal(reply,chunks.join(''));
});
test('observer sends no frames until explicitly started and configured',async()=>{
 let captures=0,calls=0;const states=[];const observer=new SoulVisionObserver({capture:()=>{captures++;return image;},fetchImpl:async()=>{calls++;return json({configured:false});},onState:s=>states.push(s)});
 assert.equal(calls,0);assert.equal(captures,0);await observer.start('lumi','zh');assert.equal(captures,0);assert.equal(calls,1);assert.equal(observer.active,false);assert.equal(states.at(-1),'not_configured');
});
test('stopping camera observation aborts requests and ignores late replies',async()=>{
 let resolveFrame,signal,calls=0,replies=0;const observer=new SoulVisionObserver({capture:()=>image,onReply:()=>replies++,fetchImpl:async(url,options)=>{calls++;if(url.endsWith('/status'))return json({configured:true});signal=options.signal;return await new Promise(r=>resolveFrame=r);}});
 const pending=observer.start('lumi','zh');while(!resolveFrame)await new Promise(r=>setTimeout(r,1));observer.stop();assert.equal(signal.aborted,true);resolveFrame(json(observed));await pending;assert.equal(replies,0);assert.equal(calls,2);assert.equal(observer.active,false);
});
test('a conversation starting during analysis suppresses the camera reply',async()=>{
 let available=true,replies=0;const observer=new SoulVisionObserver({capture:()=>image,canObserve:()=>available,onReply:()=>replies++,fetchImpl:async url=>{if(url.endsWith('/status'))return json({configured:true});available=false;return json(observed);}});
 await observer.start('lumi','en');observer.stop();assert.equal(replies,0);
});
test('camera sampling uses only the video image at a bounded resolution',()=>{
 const old=globalThis.document,video={readyState:4,videoWidth:1080,videoHeight:1920};let drawn,canvas;
 globalThis.document={createElement:()=>canvas={getContext:()=>({drawImage:(...args)=>drawn=args,getImageData:()=>({data:[110,40,20,255,245,240,210,255]})}),toDataURL:(type,q)=>{assert.equal(type,'image/jpeg');assert.equal(q,.65);return image;}}};
 try{assert.equal(captureVisionFrame(video),image);assert.equal(canvas.width,360);assert.equal(canvas.height,640);assert.equal(drawn[0],video);}finally{globalThis.document=old;}
});

test('a covered lens stays quiet, then a clear frame can be observed without restarting',async()=>{
 let visible=false,calls=0,next;
 const states=[],observer=new SoulVisionObserver({capture:()=>visible?image:undefined,
  fetchImpl:async url=>{if(url.endsWith('/status'))return json({configured:true});calls++;return json(observed);},
  setTimer:f=>(next=f,1),clearTimer:()=>{},onState:s=>states.push(s)});
 await observer.start('lumi','en');
 assert.equal(calls,0);assert.equal(states.at(-1),'quiet');
 visible=true;await next();
 assert.equal(calls,1);assert.equal(states.at(-1),'reply');
 observer.stop();
});
test('a fast camera answer rechecks the current view before speaking, including a cover or a local turn of the camera',async()=>{
 for(const change of ['covered','turned','unchanged']){
  const captured=new Uint8Array(48).fill(80),changed=captured.slice();changed.fill(190,0,6);
  let time=0,current=captured,probes=0,encodes=0;const spoken=[];
  const observer=new SoulVisionObserver({probe:()=>{probes++;return current;},capture:()=>{encodes++;return image;},
   now:()=>time,setTimer:()=>1,clearTimer(){},onReply:r=>spoken.push(r.reply),fetchImpl:async url=>{
    if(url.endsWith('/status'))return json({configured:true});
    time+=320;current=change==='covered'?undefined:change==='turned'?changed:captured;
    return json(observed);
   }});
  await observer.start('lumi','en');
  assert.equal(probes,2,change);assert.equal(encodes,1,change);assert.equal(spoken.length,change==='unchanged'?1:0,change);
  observer.stop();
 }
});

test('reading a sign uses the supplied frame, keeps the printed language and abstains on illegible text',async()=>{
 for(const [soul,language,question] of [
  ['lumi','en','Read the single word on this sign.'],
  ['mori','ko','간판에 적힌 영어 단어 하나만 그대로 읽어 줘.'],
  ['bori','zh','请只读出牌子上写的那个英文单词。']
 ]){
  let visible='BAKERY',calls=0;
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async(_,options)=>{
   const request=JSON.parse(options.body);calls++;
   assert.equal(request.response_format.type,'json_object');
   assert.equal(request.messages.length,2);
   return json({choices:[{message:{content:JSON.stringify({text:visible})}}]});
  }});
  const payload={soul,language,voice:true,messages:[{role:'user',content:question}]},chunks=[];
  const missing=await service.reply(payload);assert.equal(missing.model,'ride-facts');assert.equal(calls,0);
  const result=await service.reply({...payload,image},{onDelta:t=>chunks.push(t)});
  assert.equal(result.reply,'BAKERY');assert.deepEqual(chunks,['BAKERY']);
  visible=null;const unclear=await service.reply({...payload,image});
  assert.match(unclear.reply,/make out|어려워|看不清/);
 }
});
test('vision HTTP uses the background budget and leaves rider chat available',async t=>{
 const handler=createChatHandler({env:{DASHSCOPE_API_KEY:'test',QWEN_MAX_DAILY_REQUESTS:'1'},fetchImpl:async()=>upstream(observed)});
 const app=http.createServer(async(req,res)=>{if(!await handler(req,res)){res.statusCode=404;res.end();}});await new Promise(r=>app.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>app.close(r)));const base='http://127.0.0.1:'+app.address().port;
 const send=origin=>fetch(base+'/api/vision',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
 assert.equal((await send('https://another-site.example')).status,403);assert.equal((await send(base)).status,200);
 const limited=await send(base);assert.equal(limited.status,429);assert.equal((await limited.json()).error,'daily_limit');
 const r=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({soul:'lumi',language:'en',messages:[{role:'user',content:'Hello'}]})});assert.equal(r.status,200);
});

test('a photo question returns HTTP 200 with an inconclusive answer when a successful provider response lacks model text',async t=>{
 const handler=createChatHandler({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>json({choices:[{message:{}}]})});
 const app=http.createServer(handler);await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>app.close(resolve)));
 const url='http://127.0.0.1:'+app.address().port+'/api/chat/scene';
 const payload={...body,messages:[{role:'user',content:'照片里有什么？'}]};
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 assert.equal(response.status,200);assert.equal((await response.json()).reply,'这张画面里我看不清。');
});
