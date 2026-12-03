import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {SceneGate,frameSignature} from './public/vision-core.mjs';
import {SoulVisionObserver,captureVisionFrame} from './public/soul-vision.mjs';
import {validateVision,createChatService,createChatHandler} from './chat-service.mjs';
import {reviewSpokenObservation} from './ride-observations.mjs';
const image='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,2,255,217]).toString('base64');
const body={soul:'lumi',language:'zh',image};
const observed={soul:'lumi',scene:'purple_vehicle',confidence:.92,shouldSpeak:true,visibleDetail:'purple car',reply:'That purple car looks like a little grape on wheels!'};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status});
const upstream=v=>json({choices:[{message:{content:JSON.stringify(v)},finish_reason:'stop'}]});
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
test('vision uses Qwen VL with supplied frame and validated structured output',async()=>{
 let sent;const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async(_,options)=>{sent=JSON.parse(options.body);return upstream(observed);}});
 const result=await service.reply({...body,language:'en'},{vision:true});assert.equal(result.reply,observed.reply);assert.equal(result.scene,'purple_vehicle');assert.equal(sent.model,'qwen3-vl-plus');assert.equal(sent.response_format.type,'json_object');assert.equal(sent.messages[1].content[0].image_url.url,image);assert.match(sent.messages[0].content,/You are Mori/);assert.match(sent.messages[0].content,/English/);assert.doesNotMatch(JSON.stringify(result),/base64|test-only|visibleDetail/);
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
