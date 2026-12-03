import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HandsFreeConversation} from './public/hands-free.mjs';
import {createVoiceSentenceReader} from './public/chat-stream.mjs';
import {confirmedWords} from './public/turn-text.mjs';
import {soundNameReply} from './public/sound-names.mjs';
const flush=()=>new Promise(r=>setImmediate(r));
test('a confirmed sound-naming exchange can go straight to the selected voice, including a second why',async()=>{
 const initial='What name would you give a bell that sounds like a spoon tapping a mug?';
 for(const soul of ['lumi','mori','bori']){
  const a=setup(undefined,{getContext:()=>({})});a.session.start(soul,'en');
  for(const question of [initial,'Why did you choose that name?','Why?']){
   const history=a.session.histories[soul],expected=soundNameReply({soul,language:'en',messages:[...history,{role:'user',content:question}]});
   assert.ok(expected);
   a.recognizers.at(-1).hear(question);await flush();
   assert.equal(a.calls.length,0);assert.equal(a.voices.at(-1).text,expected.reply);
   assert.equal(a.voices.at(-1).lang,'en');assert.equal(a.session.histories[soul].at(-1).content,expected.reply);
   a.voices.at(-1).callback('ended');a.run(100);
  }
  assert.equal(new Set(a.voices.map(v=>v.text)).size,3);a.session.stop();
 }
});
test('a real naming follow-up can start during speech, stays silent and plays only for the matching final question',async()=>{
 const original='What name would you give the old basket on my bike?';
 const nickname='I’d call it Mug Chime.',reason='Mug names the cup and chime gives the tap a voice.';
 function stream(text){
  const frames=[{type:'first_voice',text},{type:'delta',text},{type:'complete',soul:'bori',reply:text},{type:'voice',done:true}];
  return new Response(frames.map(f=>JSON.stringify(f)).join('\n')+'\n',{headers:{'content-type':'application/x-ndjson'}});
 }
 for(const [question,hit] of [['Why that name?',true],['Why did you choose that name for my other bell?',false],['Why is the moon so bright?',false]]){
  const a=setup((url,options)=>{
   const prompt=JSON.parse(options.body).messages.at(-1).content;
   return stream(prompt===original?nickname:prompt==='Why did you choose that name?'?reason:'I heard your new question.');
  },{getContext:()=>({}),canPrepareFirstSpeech:()=>true});
  a.session.start('bori','en');a.recognizers.at(-1).hear(original);await flush();
  assert.equal(a.calls.length,1);assert.deepEqual(a.voices.map(v=>v.text),[nickname]);
  assert.equal(a.session.histories.bori.length,2);
  a.voices[0].callback('ended');a.run(100);
  const mic=a.recognizers.at(-1);
  mic.onresult({results:[{0:{transcript:'Why did you choose'},isFinal:false}]});
  mic.onturncandidate('Why that name?');
  assert.equal(a.calls.length,2);assert.equal(a.voices.length,1);
  mic.hear(question);await flush();
  assert.equal(a.calls[1].signal.aborted,!hit);assert.equal(a.calls.length,hit?2:3);
  assert.equal(a.voices.at(-1).text,hit?reason:'I heard your new question.');
  assert.equal(a.session.histories.bori.at(-2).content,question);a.session.stop();
 }
});
test('local drafts stay silent until confirmed and never answer the earlier version of a correction',async()=>{
 const text='Could you name my red bell';
 for(const changed of [false,true]){
  const turns=[],a=setup(undefined,{getContext:()=>({}),canPrepareFirstSpeech:()=>true,onTurn:t=>turns.push(t)});
  a.session.start('bori','en');const mic=a.recognizers[0];
  assert.ok(mic.onlocalcandidate(text));
  mic.onresult({results:[{0:{transcript:'Could you name'},isFinal:false}]});
  await flush();assert.equal(a.calls.length,1);assert.equal(a.calls[0].signal.aborted,false);assert.deepEqual(a.voices,[]);
  const final=changed?'Actually, name my blue scarf instead.':text+'?';
  if(changed)mic.onturncontinued();
  mic.hear(final);await flush();
  assert.equal(a.calls.length,changed?2:1);assert.equal(a.calls[0].signal.aborted,changed);
  assert.equal(turns.length,1);assert.equal(turns[0].user,final);assert.equal(a.voices.length,1);
  a.session.stop();
 }
 const a=setup(undefined,{canPrepareFirstSpeech:()=>true});
 a.session.start('mori','ko');assert.equal(a.recognizers.at(-1).onlocalcandidate,undefined);
 a.session.stop();
});
test('a complete routine request uses the recorded answer only after final recognition and remembers the exchange',()=>{
 const turns=[],audio=[],primed=[];
 const a=setup(undefined,{primeReplies:(...args)=>primed.push(args),onTurn:turn=>turns.push(turn),
   speak:(text,language,soul,onState,options)=>audio.push({text,language,soul,options})});
 a.session.start('bori','en');
 const mic=a.recognizers[0],text='Could we take a break?';
 mic.onresult({results:[{0:{transcript:text},isFinal:false}]});
 mic.ontranscribing({text});
 assert.equal(audio.length,0);assert.equal(a.calls.length,0);
 mic.hear(text);
 assert.equal(a.calls.length,0);assert.equal(turns.length,1);
 assert.equal(turns[0].reply,audio[0].text);
 assert.match(audio[0].options.quickReplySource,/bori-en-rest\.wav$/);
 assert.deepEqual(primed,[['bori','en']]);assert.equal(a.session.histories.bori.length,2);
 a.session.stop();
});
test('Popo answers a returning request in context and still replays a line when explicitly asked',async()=>{
 const audio=[],reply='My paws could use a stretch too. Let’s take a breather.';
 const a=setup(()=>Response.json({soul:'bori',reply}),{getContext:()=>({}),
  speak:(text,language,soul,callback,options)=>audio.push({text,callback,options})});
 a.session.start('bori','en');
 async function hear(text){
  a.recognizers.at(-1).hear(text);
  await flush();
  const spoken=audio.at(-1);
  spoken.callback('ended');
  a.run(100);
  return spoken;
 }
 const first=await hear('Can we take a break?');
 assert.match(first.options.quickReplySource,/bori-en-rest\.wav$/);
 const replay=await hear('Say that again.');
 assert.equal(replay.text,first.text);
 assert.equal(replay.options.quickReplySource,first.options.quickReplySource);
 const pace=await hear('Can we slow down?');
 assert.match(pace.options.quickReplySource,/bori-en-pace\.wav$/);
 assert.equal(a.calls.length,0);
 const next=await hear('Can we take a break?');
 assert.equal(a.calls.length,1);
 assert.deepEqual(a.calls[0].body.messages.map(message=>message.content),
  ['Can we take a break?',first.text,'Can we slow down?',pace.text,'Can we take a break?']);
 assert.equal(next.text,reply);
 assert.equal(next.options.quickReplySource,undefined);
 a.session.stop();
});
test('an endpoint draft stays silent and is shared only by the matching confirmed turn',async()=>{
 for(const [language,preview,ending,requests] of [
  ['en','I like orange','I like orange.',1],['en','I like orange','I like purple.',2],['en','I like orange','I like orange?',2],
  ['zh','还是叫月牙吧，你喜欢这个新名字吗？','还是叫月牙吧。你喜欢这个新名字吗？',1],
  ['zh','还是叫月牙吧，你喜欢这个新名字吗？','还是叫松果吧。你喜欢这个新名字吗？',2]
 ]){
  const turns=[];
  const a=setup(undefined,{getContext:()=>({}),onTurn:turn=>turns.push(turn)});
  a.session.start('bori',language);const mic=a.recognizers[0];
  mic.ontranscribing({text:preview});await flush();
  assert.equal(a.calls.length,1);assert.equal(a.voices.length,0);assert.equal(turns.length,0);
  mic.hear(ending);await flush();
  assert.equal(a.calls.length,requests);assert.equal(a.calls[0].signal.aborted,requests===2);
  assert.equal(turns.length,1);assert.equal(turns[0].user,ending);assert.equal(a.voices.length,1);
  a.session.stop();
 }
});
test('Lulu acknowledges a second quiet command on screen, resumes listening, and can read the current reply on explicit replay',async()=>{
 const caps=[];
 const a=setup(undefined,{getContext:()=>({}),onReply:text=>caps.push(text)});
 a.session.start('mori','en');a.recognizers.at(-1).hear('Please stop talking.');await flush();
 assert.equal(a.voices[0].text,'Okay.');a.voices[0].callback('ended');a.run(100);
 a.recognizers.at(-1).hear('Let’s ride in silence.');await flush();
 const second=caps.at(-1);assert.notEqual(second,'Okay.');assert.equal(a.voices.length,1);assert.equal(a.session.state,'listening');
 a.run(100);a.recognizers.at(-1).hear('Say that again.');await flush();
 assert.deepEqual(a.voices.map(v=>v.text),['Okay.',second]);assert.equal(a.calls.length,0);a.session.stop();
});
test('cancelled drafts never speak and visual questions never start from interim text',async()=>{
 const a=setup(undefined,{getContext:()=>({})});a.session.start('bori','en');
 const mic=a.recognizers[0];mic.ontranscribing({text:'What can you see?'});assert.equal(a.calls.length,0);
 mic.ontranscribing({text:'Tell me a story about trees'});assert.equal(a.calls.length,1);
 a.session.setLanguage('ko');await flush();
 assert.ok(a.calls[0].signal.aborted);assert.equal(a.voices.length,0);
 a.session.stop();
});
test('the ASR ticket can fetch an exact open response early, but a different confirmed turn never speaks it',async()=>{
 for(const changed of [false,true]){
  const id=crypto.randomUUID(),turns=[];
  const a=setup(undefined,{canPrepareFirstSpeech:()=>true,getContext:()=>({context:{weatherId:'one'}}),onTurn:t=>turns.push(t)});
  a.session.start('bori','en');const mic=a.recognizers[0];
  assert.deepEqual(mic.getReplyContext(),{soul:'bori',history:[],context:{weatherId:'one'}});
  const text='I gave my bell a nickname.';
  mic.onedgereply(text,id);await flush();
  assert.equal(a.calls[0].body.recognitionDraft,id);assert.equal(a.calls[0].body.voiceTurnId,id);
  assert.deepEqual(a.voices,[]);assert.deepEqual(turns,[]);
  const confirmed=changed?'I gave my bell a nickname but want a new one.':text;
  mic.hear(confirmed);await flush();
  assert.equal(a.calls.length,changed?2:1);assert.equal(a.calls[0].signal.aborted,changed);
  if(changed)assert.equal(a.calls[1].body.recognitionDraft,undefined);
  assert.equal(a.voices.length,1);assert.equal(turns[0].user,confirmed);a.session.stop();
 }
});
test('a confirmed why uses the current invitation and rider choice before releasing any buffered voice or captions',async()=>{
 const offer=(place,line)=>({nearbyId:'nearby-1',invitedPlaceId:place,playedInvitation:{form:'question',language:'en',line}});
 const cafe=offer('cafe','Could we visit the café?'),park=offer('park','Shall we visit the park?');
 const cases=[
  ['new invitation',cafe,park],
  ['first invitation',{},park],
  ['expired GPS',cafe,{}],
  ['expired quote',cafe,{nearbyId:cafe.nearbyId,invitedPlaceId:cafe.invitedPlaceId}],
  ['updated quote',cafe,offer('cafe','Want to stop for a drink?')],
  ['new nearby search',cafe,{...cafe,nearbyId:'nearby-2'}],
  ['new catalog landmark',{location:{placeId:'landmark-a'}},{location:{placeId:'landmark-b'}}],
  ['lost GPS fix',{location:{accuracyMeters:8}},{}],
  ['new destination',cafe,{...cafe,riderDestination:'Seoul Forest'}],
  ['direct route',cafe,{...cafe,directRide:true}],
  ['declined stop',cafe,{...cafe,declinedPlaceIds:['cafe']}],
  ['same invitation',{...cafe,location:{accuracyMeters:8},declinedPlaceIds:['gallery','shop']},
   {...cafe,location:{accuracyMeters:12},declinedPlaceIds:['shop','gallery']},true]
 ];
 function replyFor(context){
  if(context.directRide)return 'We’ll head straight there.';
  if(context.declinedPlaceIds?.includes(context.invitedPlaceId))return 'We can skip that stop.';
  if(context.riderDestination)return 'We’ll keep Seoul Forest as our destination.';
  return context.playedInvitation?.line||context.location?.placeId||'I have no current invitation.';
 }
 for(const [soul,language,text] of [['lumi','en','Why?'],['mori','ko','왜?'],['bori','zh','为什么？']]){
  for(const [label,before,after,same=false] of cases){
   for(const ticket of [false,true]){
    const context=structuredClone(before),captions=[],turns=[];
    function updateContext(){
     for(const key of Object.keys(context))delete context[key];
     Object.assign(context,structuredClone(after));
    }
    const a=setup((_url,options)=>{
     const request=JSON.parse(options.body);
     const reply=replyFor(request.context);
     const frames=[{type:'first_voice',text:reply},{type:'delta',text:reply},{type:'complete',soul,reply},{type:'voice',done:true}];
     return new Response(frames.map(frame=>JSON.stringify(frame)).join('\n')+'\n',{headers:{'content-type':'application/x-ndjson'}});
    },{canPrepareFirstSpeech:()=>true,getContext:()=>({context}),onReply:text=>captions.push(text),onTurn:turn=>turns.push(turn),
     onTranscript:(_,final)=>{if(final&&!ticket)updateContext();}});
    a.session.start(soul,language);
    a.session.histories[soul]=[{role:'user',content:'Seoul Forest'},{role:'assistant',content:'Let’s ride there.'}];
    const mic=a.recognizers[0],id=crypto.randomUUID(),scope=[soul,label,ticket?'server':'client'].join(' ');
    if(ticket){
     mic.getReplyContext();updateContext();mic.onedgereply(text,id);
    }else mic.onturncandidate(text);
    await flush();
    assert.equal(a.calls.length,1,scope);
    assert.deepEqual(a.calls[0].body.context,before,scope);
    assert.equal(a.calls[0].body.recognitionDraft,ticket?id:undefined,scope);
    assert.deepEqual([a.voices,captions,turns],[[],[],[]],scope);
    mic.hear(text);await flush();
    assert.equal(a.calls.length,same?1:2,scope);assert.equal(a.calls[0].signal.aborted,!same,scope);
    if(!same){
     assert.deepEqual(a.calls[1].body.context,after,scope);assert.equal(a.calls[1].body.recognitionDraft,undefined,scope);
     assert.notEqual(a.calls[1].body.voiceTurnId,a.calls[0].body.voiceTurnId,scope);
    }
    const expected=replyFor(after);
    assert.deepEqual(a.voices.map(v=>v.text),[expected],scope);
    assert.deepEqual([...new Set(captions)],[expected],scope);
    assert.deepEqual(turns,[{soul,user:text,reply:expected}],scope);a.session.stop();
   }
  }
 }
});
test('an expired ASR ticket retries the full confirmed transcript once with a fresh identity',async()=>{
 const a=setup(async(url,options)=>{
  const payload=JSON.parse(options.body);
  return payload.recognitionDraft?Response.json({error:'stale_recognition_draft'},{status:409}):Response.json({soul:payload.soul,reply:'I like it.'});
 },{canPrepareFirstSpeech:()=>true,getContext:()=>({})});
 a.session.start('lumi','en');const mic=a.recognizers[0];mic.getReplyContext();
 const text='I named my bicycle bell Toast.';
 mic.onedgereply(text,crypto.randomUUID());mic.hear(text);await flush();await flush();
 assert.equal(a.calls.length,2);assert.equal(a.calls[1].body.recognitionDraft,undefined);
 assert.notEqual(a.calls[1].body.voiceTurnId,a.calls[0].body.voiceTurnId);
 assert.equal(a.calls[1].body.messages.at(-1).content,text);assert.equal(a.voices.length,1);
 a.session.stop();
});
test('cloud why and a final letter Y refer only to the same current English place, while the rider sees and keeps the literal transcript',async()=>{
 const offer={nearbyId:'search',invitedPlaceId:'a',playedInvitation:{language:'en',form:'base0',line:'Shall we stop at the gallery?'}};
 for(const soul of ['lumi','mori','bori']){
  let context={...offer};
  const captions=[],turns=[];
  const a=setup((_url,options)=>{
   const body=JSON.parse(options.body);
   const answer=body.messages.length===1?'The gallery has a verified art collection.':'I was curious about its sculptures.';
   return Response.json({soul,reply:answer,model:'place-reason'});
  },{getContext:()=>({context}),onTranscript:(text,final)=>{if(final)captions.push(text);},onTurn:turn=>{
   turns.push(turn);context={nearbyId:offer.nearbyId,invitedPlaceId:offer.invitedPlaceId};
  }});
  a.session.start(soul,'en');
  for(const final of ['Y.','Y?']){
   const mic=a.recognizers.at(-1);mic.oncloudpartial('Why?');mic.hear(final);await flush();
   assert.equal(a.calls.at(-1).body.heardPlaceWhy,true);assert.equal(a.calls.at(-1).body.messages.at(-1).content,final);
   assert.equal(captions.at(-1),final);assert.equal(turns.at(-1).user,final);
   assert.equal(a.session.histories[soul].at(-2).content,final);
   a.voices.at(-1).callback('ended');a.run(100);
  }
  assert.equal(a.calls[1].body.messages[0].content,'Y.');assert.notEqual(a.voices[0].text,a.voices[1].text);a.session.stop();
 }
 for(const [scenario,lang,partial,final,start,after,clarifies] of [
  ['letter without a place','en','Why?','Y.',{},{}],
  ['wrong language','ko','Why?','Y.',offer,offer],
  ['real yes','en','Why?','Yes.',offer,offer],
  ['revised words','en','Why?','Why do you spell it Y?',offer,offer],
  ['no cloud why','en',null,'Y.',offer,offer,true],
  ['unrelated interim','en','Which letter?','Y.',offer,offer,true],
  ['different place','en','Why?','Y.',offer,{...offer,invitedPlaceId:'b'},true],
  ['declined while speaking','en','Why?','Y.',offer,{...offer,declinedPlaceIds:['a']},true],
  ['expired quote','en','Why?','Y.',offer,{nearbyId:'search',invitedPlaceId:'a'},true],
  ['stale place before speaking','en','Why?','Y.',{nearbyId:'search',invitedPlaceId:'a'},{nearbyId:'search',invitedPlaceId:'a'}]
 ]){
  let context=start;
  const a=setup(undefined,{getContext:()=>({context})});a.session.start('bori',lang);
  const mic=a.recognizers[0];if(partial)mic.oncloudpartial(partial);context=after;mic.hear(final);await flush();
  if(clarifies){assert.equal(a.calls.length,0,scenario);assert.match(a.voices[0].text,/letter Y/,scenario);}
  else{assert.equal(a.calls[0].body.heardPlaceWhy,undefined,scenario);assert.equal(a.calls[0].body.messages.at(-1).content,final,scenario);}
  a.session.stop();
 }
});
test('a candidate can prepare during a breath but a continued or revised thought never plays the old answer',async()=>{
 for(const language of ['en','ko','zh']){
  const [first,continued]={
   en:['I like orange.','I like orange, but today I want blue.'],
   ko:['그 소리가 좋아.','그 소리가 좋은데 오늘은 다른 걸 듣고 싶어.'],
   zh:['我喜欢橙色。','我喜欢橙色，但今天更喜欢蓝色。']
  }[language];
  const turns=[];
  const a=setup(undefined,{getContext:()=>({}),onTurn:turn=>turns.push(turn)});
  a.session.start('bori',language);const mic=a.recognizers[0];
  assert.equal(mic.onturncandidate(first),true);
  assert.equal(mic.onturncandidate(first),true);await flush();
  assert.equal(a.calls.length,1);assert.equal(a.voices.length,0);
  mic.onturncontinued();assert.equal(a.calls[0].signal.aborted,true);
  mic.ontranscribing({text:continued});mic.hear(continued);await flush();
  assert.equal(a.calls.length,2);assert.deepEqual(turns.map(t=>t.user),[continued]);
  assert.equal(a.voices.length,1);a.session.stop();
 }
});
test('candidate revisions and aborts share no reply, and never launch a request per interim token',async()=>{
 const a=setup(undefined,{getContext:()=>({})});a.session.start('bori','en');
 const mic=a.recognizers[0],c='I want blue.';
 mic.onturncandidate('I want red.');
 mic.onresult({results:[{0:{transcript:'I want green.'},isFinal:false}]});
 assert.equal(a.calls[0].signal.aborted,true);
 mic.onturncandidate('I want green.');mic.onturncandidate(c);
 assert.equal(a.calls.length,2);assert.ok(a.calls.every(entry=>entry.signal.aborted));
 mic.hear(c);await flush();assert.equal(a.calls.length,3);assert.equal(a.voices.length,1);
 assert.equal(a.session.histories.bori[0].content,c);a.session.stop();
});
function setup(fetchImpl,options={}){
 const recognizers=[],calls=[],voices=[],states=[],timers=new Map();let timerId=0,stops=0;
 class Recognition{constructor(){recognizers.push(this);}start(){this.active=true;this.onstart?.();}abort(){this.active=false;}stop(){this.active=false;this.onend?.();}hear(text){this.onspeechstart?.();this.onresult?.({results:[{0:{transcript:text},isFinal:true}]});}}
 const session=new HandsFreeConversation({Recognition,fetchImpl:async(url,options)=>{calls.push({url,body:JSON.parse(options.body),signal:options.signal});return fetchImpl?fetchImpl(url,options):new Response(JSON.stringify({soul:'bori',reply:'A little cafe break sounds lovely.'}));},getContext:()=>({context:{location:{placeId:'daelim-changgo'}},image:'synthetic-image-for-client-unit-test'}),speak:(text,lang,soul,callback)=>{assert.equal(recognizers.some(r=>r.active&&r!==session.interruptRecognizer),false);voices.push({text,lang,callback});},stopSpeech:()=>stops++,onState:s=>states.push(s),setTimer:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId;},clearTimer:id=>timers.delete(id),...options});
 const run=ms=>{const entry=[...timers.entries()].find(([,t])=>t.ms===ms);assert.ok(entry,'timer '+ms);timers.delete(entry[0]);entry[1].fn();};
 return {session,recognizers,calls,voices,states,timers,run,get stops(){return stops;}};
}
test('spoken input sends automatically with context, replies aloud, then resumes and preserves history',async()=>{
 const a=setup();a.session.start('bori','zh');assert.equal(a.recognizers[0].lang,'zh-CN');
 a.recognizers[0].hear('你看到什么？');await flush();assert.equal(a.calls.length,1);assert.equal(a.calls[0].url,'/api/chat/scene');assert.equal(a.calls[0].body.language,'zh');assert.equal(a.voices.length,1);
 assert.equal(a.recognizers[0].active,false);a.voices[0].callback('ended');a.run(100);assert.equal(a.recognizers.at(-1).active,true);
 a.recognizers.at(-1).hear('Tell me more');await flush();assert.equal(a.calls[1].body.messages.length,3);a.session.stop();assert.equal(a.timers.size,0);
});
test('changing languages in a ride cancels the old reply while preserving the companion and completed turns',async()=>{
 let finishOld;
 const a=setup((url,options)=>{
  const {soul,language,messages}=JSON.parse(options.body);
  if(messages.at(-1).content==='Wait a moment')return new Promise(resolve=>{finishOld=resolve;});
  return Response.json({soul,reply:language==='ko'?'기억해.':'记住了。'});
 });
 a.session.start('bori','zh');a.recognizers.at(-1).hear('我的头盔是蓝色的');await flush();
 a.voices[0].callback('ended');a.run(100);
 a.session.setLanguage('en');a.recognizers.at(-1).hear('Wait a moment');await flush();
 a.session.setLanguage('ko');assert.ok(a.calls[1].signal.aborted);
 finishOld(Response.json({soul:'bori',reply:'An obsolete English reply.'}));await flush();
 assert.equal(a.voices.length,1);assert.equal(a.session.state,'listening');
 assert.equal(a.recognizers.at(-1).lang,'ko-KR');
 a.recognizers.at(-1).hear('내 헬멧은 무슨 색이야?');await flush();
 assert.equal(a.calls[2].body.soul,'bori');assert.equal(a.calls[2].body.language,'ko');
 assert.deepEqual(a.calls[2].body.messages.map(m=>m.content),['我的头盔是蓝色的','记住了。','내 헬멧은 무슨 색이야?']);
 a.session.stop();a.session.setLanguage('zh');assert.equal(a.session.active,false);
});
test('reply-time monitoring accepts Chinese, English and Korean interruption without forwarding the command',async()=>{
 for(const [language,command] of [['zh','等一下'],['en','stop'],['ko','잠깐']]){
  const a=setup();a.session.start('bori',language);a.recognizers[0].hear('Hello');await flush();const old=a.voices[0];old.callback('playing');a.run(150);
  const monitor=a.recognizers.at(-1);assert.equal(monitor.interimResults,true);assert.equal(a.recognizers[0].active,false);
  monitor.hear(command);assert.equal(monitor.active,false);assert.equal(a.calls.length,1);assert.equal(a.session.state,'listening');
  old.callback('ended');a.run(150);assert.equal(a.recognizers.at(-1).interimResults,true);assert.equal(a.timers.size,1);a.session.stop();
 }
});
test('an interrupt may include a new question; late playback events cannot restart the old turn',async()=>{
 const a=setup();a.session.start('bori','zh');a.recognizers[0].hear('Hello');await flush();const old=a.voices[0];old.callback('playing');a.run(150);
 a.recognizers.at(-1).hear('等一下，我想喝咖啡');await flush();assert.equal(a.calls.at(-1).body.messages.at(-1).content,'我想喝咖啡');assert.equal(a.voices.length,2);
 old.callback('ended');assert.equal(a.session.state,'synthesizing');a.session.stop();assert.equal(a.timers.size,0);
});
test('normal and interrupted speech deliver the entire long turn to each companion',async()=>{
 for(const [soul,language,phrase] of [['lumi','ko','여기에서 잠깐 쉬고 싶어. '],['mori','en','I remember riding here. '],['bori','zh','我们沿着这条路绕一圈。']]){
  const a=setup(()=>Response.json({soul,reply:'Sure.'})),text=phrase.repeat(130).trim(),follow=(phrase+' ').repeat(111).trim();
  a.session.start(soul,language);a.recognizers[0].hear(text);await flush();
  assert.equal(a.calls[0].body.messages.at(-1).content,text);
  a.voices[0].callback('playing');a.run(150);a.recognizers.at(-1).hear(follow);await flush();
  assert.equal(a.calls.length,2);assert.equal(a.calls[1].body.messages.at(-1).content,follow);
  a.session.stop();
 }
});
test('speech beyond ten thousand characters reaches the server intact',async()=>{
 const a=setup(),text='说'.repeat(10001);
 a.session.start('lumi','zh');a.recognizers[0].hear(text);await flush();
 assert.equal(a.calls.length,1);assert.equal(a.calls[0].body.messages.at(-1).content,text);a.session.stop();
});
test('stopping aborts an in-flight answer and ignores its eventual response',async()=>{
 let resolve;const a=setup(()=>new Promise(r=>resolve=r));a.session.start('bori','en');a.recognizers[0].hear('Hello');a.session.stop();assert.ok(a.calls[0].signal.aborted);
 resolve(new Response(JSON.stringify({soul:'bori',reply:'Too late'})));await flush();assert.equal(a.voices.length,0);assert.equal(a.session.active,false);
});
test('voice stop and permission denial end the loop; playback failure preserves the conversation',async()=>{
 const a=setup();a.session.start('bori','zh');a.recognizers[0].hear('停止对话');assert.equal(a.session.active,false);assert.equal(a.calls.length,0);
 a.session.start('bori','en');a.recognizers.at(-1).onerror({error:'not-allowed'});assert.equal(a.states.at(-1),'denied');assert.equal(a.timers.size,0);
 a.session.start('bori','en');a.recognizers.at(-1).hear('Hello');await flush();a.voices.at(-1).callback('blocked');assert.equal(a.states.at(-1),'audio_retry');assert.equal(a.session.active,true);a.run(1500);assert.equal(a.recognizers.at(-1).active,true);a.session.stop();assert.equal(a.timers.size,0);
});
test('automatic scene speech waits while the rider is talking',()=>{
 const a=setup();a.session.start('bori','en');a.recognizers[0].onspeechstart();assert.equal(a.session.announce('A cafe!','en'),false);assert.equal(a.recognizers[0].active,true);a.session.stop();
});

test('temporary recognition failures reconnect automatically with a bounded retry count',()=>{
 const a=setup();a.session.start('bori','en');
 for(const delay of [1500,3000,4500]){a.recognizers.at(-1).onerror({error:'network'});assert.equal(a.session.active,true);assert.equal(a.session.state,'reconnecting');a.run(delay);assert.equal(a.recognizers.at(-1).active,true);}
 a.recognizers.at(-1).onerror({error:'network'});assert.equal(a.session.active,false);assert.equal(a.session.state,'network');assert.equal(a.timers.size,0);
});

test('introduction plays before any chat/GPS request, resumes listening and does not repeat on pause',async()=>{
 const shared=new Set(),a=setup(null,{introduced:shared,getOpening:()=>({text:'안녕, 나는 포포야.',language:'ko'})});
 a.session.start('bori','ko');assert.equal(a.calls.length,0);assert.equal(a.voices[0].text,'안녕, 나는 포포야.');assert.equal(a.session.state,'synthesizing');
 assert.equal(a.session.announce('Weather','ko'),false);a.voices[0].callback('playing');assert.ok(shared.has('bori'));a.voices[0].callback('ended');a.run(100);assert.equal(a.session.state,'listening');
 a.recognizers.at(-1).hear('안녕');await flush();assert.equal(a.calls.length,1);a.voices.at(-1).callback('ended');a.session.stop();a.session.start('bori','ko');assert.equal(a.session.state,'listening');assert.equal(a.voices.length,2);a.session.stop();
 const b=setup(null,{introduced:shared,getOpening:()=>({text:'No repeated introduction',language:'ko'})});b.session.start('bori','ko');assert.equal(b.voices.length,0);b.session.stop();
});
test('failed or cancelled introduction cannot restart after exit and is retryable',()=>{
 const a=setup(null,{getOpening:()=>({text:'Hello!',language:'en'})});a.session.start('bori','en');const callback=a.voices[0].callback;a.session.stop();callback('playing');callback('ended');assert.equal(a.session.active,false);assert.equal(a.timers.size,0);assert.equal(a.session.introduced.size,0);
 a.session.start('bori','en');assert.equal(a.voices.length,2);a.voices[1].callback('blocked');assert.equal(a.session.audioIssue,true);a.session.stop();
});

test('a new spoken question interrupts the introduction; playback echoes and late events do not',async()=>{
 const transcripts=[],a=setup(null,{getOpening:()=>({text:'Hello, I am Popo. What can we discover today?',language:'en'}),onTranscript:(text,final)=>transcripts.push({text,final})});
 a.session.start('bori','en');const first=a.voices[0];first.callback('playing');a.run(150);const monitor=a.recognizers.at(-1);
 monitor.onresult({results:[{0:{transcript:'What can we discover today'},isFinal:true}]});await flush();assert.equal(a.calls.length,0);
 monitor.onresult({results:[{0:{transcript:'Can you hear'},isFinal:false}]});assert.deepEqual(transcripts.at(-1),{text:'Can you hear',final:false});assert.equal(a.calls.length,0);
 monitor.hear('Can you hear me clearly?');await flush();assert.equal(a.calls.length,1);assert.equal(a.calls[0].body.messages.at(-1).content,'Can you hear me clearly?');assert.equal(a.voices.length,2);
 first.callback('ended');assert.equal(a.session.state,'synthesizing');a.session.stop();assert.equal(a.timers.size,0);
});

test('microphone capture failures reacquire input with bounded retries, permissions do not loop',()=>{
 let releases=0;const a=setup(null,{releaseInput:()=>releases++});a.session.start('bori','en');const baseline=releases;
 for(const delay of [1500,3000,4500]){a.recognizers.at(-1).onerror({error:'audio-capture'});assert.equal(a.session.state,'audio_reconnecting');a.run(delay);}
 a.recognizers.at(-1).onerror({error:'audio-capture'});assert.equal(a.session.state,'audio-capture');assert.equal(a.session.active,false);assert.ok(releases>baseline);
 a.session.start('bori','en');a.recognizers.at(-1).onerror({error:'not-allowed'});assert.equal(a.session.state,'denied');assert.equal(a.timers.size,0);
});

test('a short negative response can interrupt playback even when the Soul said "noticed"',async()=>{
 const a=setup(null,{getOpening:()=>({text:'I noticed your blue badge.',language:'en'})});
 a.session.start('bori','en');a.voices[0].callback('playing');a.run(150);
 const mic=a.recognizers.at(-1);
 mic.hear('your blue');await flush();assert.equal(a.calls.length,0);
 mic.hear('blue.');await flush();assert.equal(a.calls.length,0);
 mic.hear('No.');await flush();
 assert.equal(a.calls.length,1);assert.equal(a.calls[0].body.messages.at(-1).content,'No.');a.session.stop();
});

test('a meaningful interim yields the floor in three languages while revisable words stay on the same microphone',async()=>{
 for(const [language,partial,final] of [
  ['en','Stop at the','Stop at the café for a minute.'],['ko','어디로 가면','어디로 가면 한강이 나와요?'],['zh','我想去','我想去前面的公园。']
 ]){
  const captions=[],a=setup(null,{getOpening:()=>({language,text:'It is a bright afternoon.'}),onTranscript:(text,confirmed)=>captions.push({text,confirmed})});
  a.session.start('mori',language);const old=a.voices[0];old.callback('playing');a.run(150);
  const mic=a.recognizers.at(-1),before=a.stops,preview=text=>mic.onresult({results:[{0:{transcript:text},isFinal:false}]});
  for(const sound of ['mmm','thank you','bright afternoon'])preview(sound);
  assert.equal(a.stops,before);assert.equal(a.calls.length,0);
  preview(partial);assert.equal(a.stops,before+1);assert.equal(a.session.state,'hearing');assert.equal(mic.active,true);
  old.callback('ended');assert.equal(a.calls.length,0);
  mic.hear(final);await flush();assert.equal(a.calls.length,1);assert.equal(a.calls[0].body.messages.at(-1).content,final);
  assert.deepEqual(captions.at(-1),{text:final,confirmed:true});a.session.stop();
 }
});

test('a rider speaking across two audio segments retains the entire utterance through final-only recognition',async()=>{
 let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
 a.session.start('bori','en');a.recognizers[0].hear('Hello');await flush();
 const frame=value=>stream.enqueue(new TextEncoder().encode(JSON.stringify(value)+'\n'));
 frame({type:'delta',text:'Look at that tree! '});frame({type:'delta',text:'Lovely shade!'});
 frame({type:'complete',soul:'bori',reply:'Look at that tree! Lovely shade!'});await flush();
 a.voices[0].callback('playing');a.run(150);const mic=a.recognizers.at(-1);
 mic.onspeechstart();a.voices[0].callback('ended');a.voices[1].callback('playing');
 assert.equal(a.session.interruptRecognizer,mic);const before=a.stops;
 mic.onresult({results:[{0:{transcript:'that tree lovely shade'},isFinal:false}]});
 assert.equal(a.stops,before);a.voices[1].callback('ended');assert.equal(mic.active,true);assert.equal(a.calls.length,1);
 mic.hear('Where does this path end?');await flush();
 assert.equal(a.calls.length,2);assert.equal(a.calls[1].body.messages.at(-1).content,'Where does this path end?');a.session.stop();stream.close();
});

test('temporary chat limits retry the same utterance once, respect delays and cancel cleanly',async()=>{
 for(const [code,seconds] of [['service_busy',1],['provider_rate_limited',9],['minute_limit',27],['rate_limited',3]]){
  let contexts=0;const a=setup(()=>new Response(JSON.stringify({error:code}),{status:429,headers:code==='service_busy'?{}:{'Retry-After':String(seconds)}}),{getContext:()=>({context:{capture:++contexts}})});
  a.session.start('lumi','ko');a.recognizers[0].hear('다시 물어봐도 돼?');await flush();
  assert.equal(a.session.state,code);assert.equal(a.session.active,true);assert.equal(a.session.announce('A café','en'),false);
  a.run(seconds*1000);await flush();assert.equal(a.calls.length,2);
  const [{voiceTurnId:firstId,...first},{voiceTurnId:retryId,...retry}]=a.calls.map(call=>call.body);
  assert.deepEqual(first,retry);assert.notEqual(firstId,retryId);assert.equal(contexts,1);
  a.run(seconds*1000);assert.equal(a.session.state,'listening');assert.equal(a.calls.length,2);a.session.stop();
 }
 const b=setup(()=>new Response(JSON.stringify({error:'service_busy'}),{status:429}));
 b.session.start('mori','en');b.recognizers[0].hear('Hello');await flush();const stale=[...b.timers.values()].find(x=>x.ms===1000).fn;
 b.session.stop();stale();await flush();assert.equal(b.calls.length,1);assert.equal(b.timers.size,0);
});

test('a rate limit after the first reply fragment never repeats the rider request',async()=>{
 const frames=[{type:'delta',text:'Sure! '},{error:'provider_rate_limited',retryAfter:8}].map(x=>JSON.stringify(x)).join('\n')+'\n';
 const a=setup(()=>new Response(frames,{headers:{'Content-Type':'application/x-ndjson'}}));
 a.session.start('mori','en');a.recognizers[0].hear('Are you there?');await flush();assert.equal(a.voices.length,1);assert.equal(a.session.state,'provider_rate_limited');
 a.voices[0].callback('ended');a.run(8000);assert.equal(a.session.state,'listening');assert.equal(a.calls.length,1);a.session.stop();
});

test('recognition respects retry timing and both voice paths expose the exact exhausted allowance',async()=>{
 const b=setup();b.session.start('mori','ko');b.recognizers[0].onerror({error:'minute_limit',retryAfter:12});
 assert.equal(b.session.state,'minute_limit');b.run(12000);assert.equal(b.session.state,'listening');b.session.stop();
 for(const code of ['daily_limit','provider_quota']){
  const a=setup(()=>new Response(JSON.stringify({error:code}),{status:429}));a.session.start('mori','en');a.recognizers[0].hear('Hi');await flush();
  assert.equal(a.session.state,code);assert.equal(a.session.active,false);assert.equal(a.timers.size,0);
  a.session.start('bori','en');a.recognizers.at(-1).onerror({error:code});assert.equal(a.session.state,code);assert.equal(a.timers.size,0);
 }
});

test('speech throttling retries a silent clip once, keeps generated text and never replays audible words',async()=>{
 for(const audible of [false,true]){
  const a=setup();a.session.start('bori','en');a.recognizers[0].hear('Any cafés?');await flush();
  const clip=a.voices[0];if(audible)clip.callback('playing');
  clip.callback('provider_rate_limited',{retryAfter:4});clip.callback('ended');
  assert.equal(a.session.active,true);assert.equal(a.session.state,'provider_rate_limited');assert.equal(a.session.histories.bori.length,2);
  a.run(4000);assert.equal(a.calls.length,1);
  if(audible){a.run(100);assert.equal(a.voices.length,1);}
  else{
   assert.equal(a.voices.length,2);assert.equal(a.voices[1].text,clip.text);
   a.voices[1].callback('service_busy');a.run(1000);a.run(100);assert.equal(a.voices.length,2);
  }
  assert.equal(a.session.state,'listening');a.session.stop();
 }
 const b=setup();b.session.start('bori','en');b.recognizers[0].hear('Hello');await flush();b.voices[0].callback('provider_quota');assert.equal(b.session.state,'provider_quota');assert.equal(b.session.active,false);
 const c=setup();c.session.start('bori','en');c.recognizers[0].hear('Hello');await flush();c.voices[0].callback('minute_limit',{retryAfter:5});const late=[...c.timers.values()].find(x=>x.ms===5000).fn;
 c.session.stop();late();assert.equal(c.voices.length,1);assert.equal(c.timers.size,0);
});

test('permission startup honors the recorder deadline and still cancels late callbacks',()=>{
 let r;class SlowPermission{constructor(){r=this;this.startTimeoutMs=50000;}start(){}abort(){}}
 const a=setup(null,{Recognition:SlowPermission});a.session.start('bori','en');assert.ok([...a.timers.values()].some(t=>t.ms===50000));assert.ok(![...a.timers.values()].some(t=>t.ms===12000));
 r.onstart();assert.equal(a.session.state,'listening');const late=r.onresult;a.session.stop();late({results:[{0:{transcript:'late'},isFinal:true}]});assert.equal(a.calls.length,0);assert.equal(a.timers.size,0);
});


test('streamed answer speaks its first sentence before completion and queues later speech without overlap',async()=>{
 let stream;const replies=[];const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}),{onReply:text=>replies.push(text)});
 a.session.start('bori','en');a.recognizers[0].hear('Hello');await flush();
 const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
 emit({type:'delta',text:'Hello there. '});await flush();assert.equal(a.voices.length,1);assert.equal(a.voices[0].text,'Hello there.');assert.equal(a.session.histories.bori.length,0);
 emit({type:'delta',text:'Let us ride.'});await flush();assert.equal(a.voices.length,1);assert.equal(replies.at(-1),'Hello there. Let us ride.');
 emit({type:'complete',soul:'bori',reply:'Hello there. Let us ride.'});await flush();assert.equal(a.session.histories.bori.length,2);assert.equal(a.voices.length,1);
 a.voices[0].callback('ended');assert.equal(a.voices.length,2);assert.equal(a.voices[1].text,'Let us ride.');a.voices[1].callback('ended');a.run(100);assert.equal(a.recognizers.at(-1).active,true);a.session.stop();
});

test('only the first spoken phrase claims each eligible voice turn, and a retry uses a fresh ID',async()=>{
 const voices=[];
 const reply='Easy! Keep pedaling.';
 const frames=[{type:'delta',text:reply},{type:'complete',soul:'bori',reply}].map(x=>JSON.stringify(x)+'\n').join('');
 let attempts=0;
 const a=setup(()=>++attempts===1?new Response(JSON.stringify({error:'service_busy'}),{status:429}):new Response(frames,{headers:{'Content-Type':'application/x-ndjson'}}),{
  getContext:()=>({}),canPrepareFirstSpeech:()=>true,speak:(text,language,soul,done,options)=>voices.push({text,language,soul,done,options})
 });
 a.session.start('bori','en');a.recognizers[0].hear('How do I pace a long hill?');await flush();
 a.run(1000);await flush();
 const ids=a.calls.map(call=>call.body.firstSpeechId);
 assert.match(ids[0],/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i);
 assert.notEqual(ids[1],ids[0]);
 assert.deepEqual(voices[0].options,{voiceTurnId:ids[1],firstSpeechId:ids[1],firstReplySegment:true});
 assert.equal(voices[0].language,'en');assert.equal(voices[0].soul,'bori');
 voices[0].done('ended');assert.deepEqual(voices[1].options,{voiceTurnId:ids[1]});a.session.stop();
});
test('voice turns without usable streaming output and camera queries omit early speech IDs',async()=>{
 for(const [canStream,question,image] of [[false,'How do I pace a long hill?',false],[true,'What do you see?',false],[true,'What do you see?',true]]){
  const a=setup(null,{canPrepareFirstSpeech:()=>canStream,getContext:()=>image?{image:'frame'}:{}});
  a.session.start('bori','en');a.recognizers[0].hear(question);await flush();
  assert.equal(Object.hasOwn(a.calls[0].body,'firstSpeechId'),false);a.session.stop();
 }
});
test('spoken requests to read a sign attach the current frame in each interface language',async()=>{
 for(const [soul,language,question] of [
  ['lumi','en','Read the single word on this sign.'],
  ['mori','ko','간판에 적힌 영어 단어 하나만 그대로 읽어 줘.'],
  ['bori','zh','请只读出牌子上写的那个英文单词。']
 ]){
  const a=setup(null,{getContext:wantsFrame=>wantsFrame?{image:'current-frame'}:{}});
  a.session.start(soul,language);a.recognizers[0].hear(question);await flush();
  assert.equal(a.calls[0].body.image,'current-frame');
  assert.equal(a.calls[0].url,'/api/chat/scene');
  a.session.stop();
 }
});
test('a camera follow-up captures the current view after confirmation in each companion',async()=>{
 for(const [soul,language,question,again] of [['lumi','en','What can you see?','What about now?'],['mori','ko','지금 뭐가 보여?','다시 봐줘'],['bori','zh','你看到什么？','现在呢？']]){
  const a=setup(null,{getContext:wantsFrame=>wantsFrame?{image:'new-view'}:{}});
  a.session.histories[soul].push({role:'user',content:question},{role:'assistant',content:'…'});
  a.session.start(soul,language);const mic=a.recognizers[0];
  mic.ontranscribing({text:again});assert.equal(a.calls.length,0);
  mic.hear(again);await flush();
  assert.equal(a.calls[0].url,'/api/chat/scene');assert.equal(a.calls[0].body.image,'new-view');a.session.stop();
 }
});
test('English and Korean first clauses start TTS before the rest arrives without repeating text',async()=>{
 for(const [language,prefix,complement,rest] of [['en','I am feeling ','cozy,',' let us ride!'],['ko','오늘은 기분이 ','좋아,',' 같이 달리자!']]){
  let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
  a.session.start('mori',language);a.recognizers[0].hear(language==='ko'?'오늘 기분 어때?':'How are you?');await flush();
  const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
  emit({type:'delta',text:prefix});await flush();assert.equal(a.voices.length,0);
  const first=prefix+complement;
  emit({type:'delta',text:complement});await flush();assert.equal(a.voices[0].text,first);assert.equal(a.session.histories.mori.length,0);
  emit({type:'delta',text:rest});await flush();assert.equal(a.voices.length,1);
  a.voices[0].callback('ended');assert.equal(a.voices[1].text,rest.trim());
  emit({type:'complete',soul:'mori',reply:first+rest});await flush();assert.equal(a.voices.length,2);
  a.voices[1].callback('ended');a.session.stop();
 }
});

test('a talkative character preloads just the next clip and groups the remaining sentences',async()=>{
 const prepared=[];
 const reply='Look here! Over by the bridge! The birds are back. Two of them!';
 const frames=[{type:'delta',text:reply},{type:'complete',soul:'bori',reply}];
 const a=setup(()=>new Response(frames.map(frame=>JSON.stringify(frame)+'\n').join(''),{headers:{'Content-Type':'application/x-ndjson'}}),{prefetchSpeech:text=>prepared.push(text)});
 a.session.start('bori','en');a.recognizers[0].hear('What do you see?');await flush();
 assert.deepEqual(prepared,['Over by the bridge!']);
 assert.equal(a.voices[0].text,'Look here!');
 a.voices[0].callback('ended');
 assert.deepEqual(prepared,['Over by the bridge!','The birds are back. Two of them!']);
 a.voices[1].callback('ended');
 assert.equal(a.voices.map(voice=>voice.text).join(' '),reply);
 a.voices[2].callback('ended');a.session.stop();
});

test('a broken streamed answer stops already started speech and does not save a partial turn',async()=>{
 let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
 a.session.start('bori','en');a.recognizers[0].hear('Hello');await flush();stream.enqueue(new TextEncoder().encode(JSON.stringify({type:'delta',text:'Hello there. '})+'\n'));await flush();assert.equal(a.voices.length,1);const before=a.stops;stream.close();await flush();assert.ok(a.stops>before);assert.equal(a.session.histories.bori.length,0);a.session.stop();
});


test('Lulu holds the Mandarin modifier until its short action is complete, keeping 看看 together',async()=>{
 let stream;const prepared=[];const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}),{prefetchSpeech:(...args)=>prepared.push(args)});
 a.session.start('mori','zh');a.recognizers[0].hear('你看到了什么');await flush();
 const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
 emit({type:'delta',text:'我们一起'});await flush();assert.equal(a.voices.length,0);
 emit({type:'delta',text:'看'});await flush();assert.equal(a.voices.length,0);assert.equal(a.session.histories.mori.length,0);
 emit({type:'delta',text:'看河'});await flush();assert.equal(a.voices[0].text,'我们一起看看');
 emit({type:'delta',text:'边的风景吧。'});await flush();assert.equal(a.voices.length,1);assert.equal(prepared[0][0],'河边的风景吧。');
 emit({type:'complete',soul:'mori',reply:'我们一起看看河边的风景吧。'});await flush();a.voices[0].callback('ended');assert.equal(a.voices[1].text,'河边的风景吧。');
 assert.equal(a.voices.map(v=>v.text).join(''),'我们一起看看河边的风景吧。');a.session.stop();
});

test('Lulu queues complete short openings immediately in each language without guessing unfinished words',async()=>{
 for(const [language,opening,separator,rest] of [
  ['en','Sure',' ','let’s rest.'],['ko','응',',',' 천천히 가자.'],['zh','好','，','我们慢慢骑。']
 ]){
  let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
  a.session.start('mori',language);a.recognizers[0].hear('Hello');await flush();
  const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
  emit({type:'delta',text:opening});await flush();assert.equal(a.voices.length,0);
  emit({type:'delta',text:separator});await flush();assert.equal(a.voices[0].text,(opening+separator).trim());
  emit({type:'delta',text:rest});emit({type:'complete',soul:'mori',reply:opening+separator+rest});await flush();
  a.voices[0].callback('ended');assert.equal(a.voices[1].text,rest.trim());
  a.voices[1].callback('ended');a.session.stop();
 }
});

test('without a word segmenter, an early Mandarin pause ends the first phrase cleanly',async t=>{
 const descriptor=Object.getOwnPropertyDescriptor(Intl,'Segmenter');
 Object.defineProperty(Intl,'Segmenter',{...descriptor,value:undefined});
 t.after(()=>Object.defineProperty(Intl,'Segmenter',descriptor));
 let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
 a.session.start('mori','zh');a.recognizers[0].hear('想去哪里');await flush();
 const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
 emit({type:'delta',text:'  我们一起'});await flush();assert.equal(a.voices.length,0);
 emit({type:'delta',text:'看'});await flush();assert.equal(a.voices.length,0);
 emit({type:'delta',text:'看，'});await flush();assert.equal(a.voices[0].text,'我们一起看看，');
 emit({type:'delta',text:'河边很美。'});emit({type:'complete',soul:'mori',reply:'我们一起看看，河边很美。'});await flush();
 a.voices[0].callback('ended');assert.equal(a.voices[1].text,'河边很美。');
 a.voices[1].callback('ended');a.session.stop();
});

test('older WebViews start a complete short action early and retain every character in longer phrases',async t=>{
 const descriptor=Object.getOwnPropertyDescriptor(Intl,'Segmenter');
 Object.defineProperty(Intl,'Segmenter',{...descriptor,value:undefined});
 t.after(()=>Object.defineProperty(Intl,'Segmenter',descriptor));
 for(const [prefix,more,rest,first] of [
  ['我们先','慢点骑，','前面下坡。','我们先慢点骑，'],
  ['我们一起看','看河','边。','我们一起看看'],
  ['𠮷田一起看','看','河边。',null]
 ]){
  let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
  a.session.start('mori','zh');a.recognizers[0].hear('出发吗');await flush();
  const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
  emit({type:'delta',text:prefix});await flush();assert.equal(a.voices.length,0);
  emit({type:'delta',text:more});await flush();assert.deepEqual(a.voices.map(v=>v.text),first?[first]:[]);
  emit({type:'delta',text:rest});emit({type:'complete',soul:'mori',reply:prefix+more+rest});await flush();
  a.voices[0].callback('ended');assert.equal(a.voices.map(v=>v.text).join(''),prefix+more+rest);a.session.stop();
 }
});

test('a short prefix cannot cut Yesterday in half, and other characters keep their speech timing',async()=>{
 for(const soul of ['mori','lumi','bori']){
  let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
  a.session.start(soul,'en');a.recognizers[0].hear('Hello');await flush();
  const delta=text=>stream.enqueue(new TextEncoder().encode(JSON.stringify({type:'delta',text})+'\n'));
  if(soul==='mori'){
   delta('Yes');await flush();assert.equal(a.voices.length,0);
   delta('terday ');await flush();assert.equal(a.voices.length,0);
   delta('felt warmer,');await flush();assert.equal(a.voices[0].text,'Yesterday felt warmer,');
  }else{
   delta('Sure ');await flush();assert.equal(a.voices.length,0);
   delta('thing!');await flush();assert.equal(a.voices[0].text,'Sure thing!');
  }
  a.session.stop();stream.close();
 }
});

test('short Chinese clauses start earlier, and a stopped turn cannot speak late text',async()=>{
 let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
 a.session.start('mori','zh');a.recognizers[0].hear('一起走吧');await flush();const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
 emit({type:'delta',text:'好呀，'});await flush();assert.equal(a.voices[0].text,'好呀，');a.session.stop();
 emit({type:'delta',text:'我们走吧。'});emit({type:'complete',soul:'mori',reply:'好呀，我们走吧。'});await flush();assert.equal(a.voices.length,1);
});


test('punctuation after an exact five-character reply does not create an empty speech request',async()=>{
 let stream;const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));a.session.start('mori','zh');a.recognizers[0].hear('出发了吗');await flush();
 const emit=frame=>stream.enqueue(new TextEncoder().encode(JSON.stringify(frame)+'\n'));
 emit({type:'delta',text:'我们出发吧'});await flush();assert.equal(a.voices.length,1);
 emit({type:'delta',text:'。'});emit({type:'complete',soul:'mori',reply:'我们出发吧。'});await flush();a.voices[0].callback('ended');assert.equal(a.voices.length,1);assert.equal(a.session.state,'listening');a.session.stop();
});

test('all companions request real speech for a complete short phrase in the first delta, before more text arrives',async()=>{
 for(const soul of ['lumi','mori','bori']){
  for(const [language,word,boundary,tail] of [
   ['en','On it',' ','I can see the river.'],
   ['en','Go','.',' Then take a break.'],
   ['ko','가요',',',' 강이 보여요.']
  ]){
   let stream;
   const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
   const frame=value=>stream.enqueue(new TextEncoder().encode(JSON.stringify(value)+'\n'));
   a.session.start(soul,language);a.recognizers[0].hear(language==='ko'?'들려요?':'Are you there?');await flush();
   frame({type:'delta',text:word});await flush();assert.equal(a.voices.length,0,'incomplete words are held');
   frame({type:'delta',text:boundary});await flush();
   assert.deepEqual(a.voices.map(v=>v.text),[(word+boundary).trim()],soul);
   assert.equal(a.session.histories[soul].length,0);
   frame({type:'delta',text:tail});frame({type:'complete',soul,reply:word+boundary+tail});await flush();
   a.voices[0].callback('ended');assert.equal(a.voices[1].text,tail.trim());
   a.voices[1].callback('ended');a.session.stop();
  }
 }
});

test('each companion holds incomplete subjects, modifiers and complements across individual deltas',()=>{
 const examples=[
  ['Should we ','slow down here?'],['That sounds ','lovely,'],['I would ','take the shady path.'],
  ['The bend near the ','river looks steep.'],['We are looking at ','the same bridge.'],
  ['오늘은 바람이 ','잔잔하네요.'],['저기 보이는 ','자전거 예쁘다.'],['이 동네 ','길이 좁네.'],
  ['我觉得这个','路口好安静。'],['那只戴着','红围巾的小狗好可爱。'],['你说的那','座桥在前面。']
 ];
 for(const soul of ['lumi','mori','bori']){
  for(const [opening,end] of examples){
   const spoken=[],read=createVoiceSentenceReader(soul,phrase=>spoken.push(phrase));
   let text='';for(const char of opening){text+=char;read(text);}
   assert.deepEqual(spoken,[],opening);read(opening+end,true);
   assert.equal(spoken.join(' '),opening+end,opening);
  }
  for(const early of ['Slow down ','That sounds lovely ','잠깐 쉬자 ','出发吧','先慢点骑，']){
   const spoken=[],read=createVoiceSentenceReader(soul,phrase=>spoken.push(phrase));read(early);
   assert.deepEqual(spoken,[early.trim()],early);
  }
 }
});
test('streamed initials, abbreviations and decimal points stay in the spoken text even across deltas',async()=>{
 for(const [start,tail] of [
  ['Dr. ','Lee rides here!'],['U.S. ','routes are long!'],['e.g. ','an elm!'],['3.','50 km ahead!']
 ]){
  let stream;
  const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
  const frame=value=>stream.enqueue(new TextEncoder().encode(JSON.stringify(value)+'\n'));
  a.session.start('bori','en');a.recognizers[0].hear('What is that?');await flush();
  frame({type:'delta',text:start});await flush();assert.equal(a.voices.length,0,start);
  frame({type:'delta',text:tail});await flush();assert.deepEqual(a.voices.map(v=>v.text),[start+tail]);
  frame({type:'complete',soul:'bori',reply:start+tail});await flush();
  a.voices[0].callback('ended');assert.equal(a.voices.length,1);a.session.stop();
 }
});

test('the first spoken English phrase keeps an article with its noun',async()=>{
 let stream;
 const a=setup(()=>new Response(new ReadableStream({start(c){stream=c;}}),{headers:{'Content-Type':'application/x-ndjson'}}));
 const frame=value=>stream.enqueue(new TextEncoder().encode(JSON.stringify(value)+'\n'));
 a.session.start('bori','en');a.recognizers[0].hear('How long?');await flush();
 frame({type:'delta',text:'Half an '});await flush();assert.equal(a.voices.length,0);
 frame({type:'delta',text:'hour '});await flush();assert.equal(a.voices[0].text,'Half an hour');
 frame({type:'delta',text:'sounds good.'});frame({type:'complete',soul:'bori',reply:'Half an hour sounds good.'});await flush();
 a.voices[0].callback('ended');assert.equal(a.voices[1].text,'sounds good.');a.session.stop();
});
test('recognition draft identity preserves meaning while ignoring an explicit request’s punctuation and a redundant change-of-degree ending',()=>{
 for(const [draft,final] of [
   ['今天我终于能走快一些。','今天我终于能走快一些了。'],
   ['我过弯以前总怕，今天竟然敢放松一点。','我过弯以前总怕，今天竟然敢放松一点了。'],
   ['我准备把车铃叫松果，不对，还是叫月牙吧，你喜欢这个新名字吗？','我准备把车铃叫松果，不对，还是叫月牙吧。你喜欢这个新名字吗？'],
   ["Could you give it a name","Could you give it a name, please?"],
   ['이 이름이 어떤가요','이 이름이 어떤가요?']
 ])assert.equal(confirmedWords(draft),confirmedWords(final));
 for(const [draft,final] of [
   ['我付钱','我付钱了'],['我还没下坡','我下坡了'],['现在不敢再走快一点','现在不敢再走快一点了'],
   ['今天能买一个','今天能买两个'],['I should leave','Should I leave?'],['괜찮아요','괜찮지 않아요'],
   ['如果叫它月牙吧，你喜欢吗？','如果叫它月牙吧。你喜欢吗？'],
   ['他说叫月牙吧，你喜欢吗？','他说叫月牙吧。你喜欢吗？'],
   ['还是叫月牙吧，你喜欢吗？','还是叫月牙吧。你不喜欢吗？'],
   ['还是叫月牙吧，你喜欢吗？','还是叫松果吧。你喜欢吗？']
 ])assert.notEqual(confirmedWords(draft),confirmedWords(final));
});
