import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {SceneGate,frameSignature} from './public/vision-core.mjs';
import {SoulVisionObserver,captureVisionFrame} from './public/soul-vision.mjs';
import {validateVision,createChatService,createChatHandler} from './chat-service.mjs';
import {reviewSpokenObservation} from './ride-observations.mjs';
const image='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,2,255,217]).toString('base64');
const body={soul:'lumi',language:'zh',image};
const observed={soul:'lumi',scene:'purple_vehicle',confidence:.92,shouldSpeak:true,reply:'That purple car looks like a little grape on wheels!'};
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
 const result=await service.reply(body,{vision:true});assert.equal(result.reply,observed.reply);assert.equal(result.scene,'purple_vehicle');assert.equal(sent.model,'qwen3-vl-plus');assert.equal(sent.response_format.type,'json_object');assert.equal(sent.messages[1].content[0].image_url.url,image);assert.match(sent.messages[0].content,/You are Mori/);assert.match(sent.messages[0].content,/English/);assert.doesNotMatch(JSON.stringify(result),/base64|test-only/);
});
test('unclear or low-confidence observations stay quiet and malformed output is rejected',async()=>{
 for(const result of [{...observed,confidence:.3},{...observed,scene:'unclear'},{...observed,shouldSpeak:false}]){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async()=>upstream(result)});const response=await service.reply(body,{vision:true});assert.equal(response.shouldSpeak,false);assert.equal(response.reply,'');
 }
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:async()=>upstream({...observed,scene:'invented-category'})});await assert.rejects(service.reply(body,{vision:true}),{code:'invalid_response'});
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
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:async()=>upstream({scene,reply,confidence:.99,shouldSpeak:true})});
  const result=await service.reply({soul,language,image},{vision:true});
  assert.equal(result.shouldSpeak,false);
  assert.equal(result.reply,'');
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
