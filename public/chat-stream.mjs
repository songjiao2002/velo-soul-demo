import {CHAT_REQUEST_BYTES,conversationServiceError} from './conversation-limits.mjs';
import {couldBeHesitationPrefix,isOnlyHesitation} from './spoken-hesitation.mjs';
// Shared bounded readers: provider SSE stays on the server; the client sees text only.
export async function readProviderChat(response,onDelta,providerError=()=>Error('invalid_stream')){
 if(!response.headers.get('content-type')?.includes('text/event-stream')||!response.body)throw Error('invalid_stream');
 const decoder=new TextDecoder();let pending='',text='',finished=false,reason;
 async function line(raw){
  if(!raw.startsWith('data:'))return;const data=raw.slice(5).trim();if(data==='[DONE]'){finished=true;return;}if(!data)return;
  const event=JSON.parse(data);if(event.error||event.code)throw providerError(event);const choice=event.choices?.[0];
  const delta=choice?.delta?.content;
  if(delta!==undefined&&delta!==null){if(typeof delta!=='string')throw Error('invalid_stream');text+=delta;if(delta)await onDelta(delta);}
  if(choice?.finish_reason){reason=choice.finish_reason;finished=true;}
 }
 for await(const chunk of response.body){pending+=decoder.decode(chunk,{stream:true});if(pending.length>CHAT_REQUEST_BYTES)throw Error('invalid_stream');let end;while((end=pending.indexOf('\n'))>=0){await line(pending.slice(0,end).trimEnd());pending=pending.slice(end+1);}if(finished)break;}
 if(!finished)throw Error('incomplete_stream');
 return {choices:[{message:{content:text},finish_reason:reason||'stop'}]};
}

const acknowledgement=/^(?:hm+|m{2,}|oh|ah|hi|hey|ok(?:ay)?|sure|well|yeah|yes|yep|no|nope|음+|응+|어|아|네|그래|좋아|좋지|맞아|잠깐|嗯+|哦|好|好呀|好啊|行|行呀|对|对呀)$/iu;
const shortPhrase=/^(?:I see|on it|go on|got it|all set|go ahead|let['’]s go|thank you|thanks|go|가요|좋아요|그래요|괜찮아요|같이 가요|가자|好呀|好啊|走吧|可以)$/iu;
// A final period from one delta may still be the middle of a title, an
// initial, a decimal or a domain. Require lookahead unless the phrase is known.
const abbreviation=/(?:\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|no|fig|e\.g|i\.e)|\b(?:[a-z]\.)*[a-z])\.$/iu;
function sentenceDot(text,end){
 const prefix=text.slice(0,end);
 if(abbreviation.test(prefix)||text[end]&&!/\s/u.test(text[end]))return false;
 if(end<text.length)return true;
 const phrase=prefix.slice(0,-1).trim();
 return shortPhrase.test(phrase)||acknowledgement.test(phrase);
}
function chineseLead(input){
 const text=input.trimStart(),start=input.length-text.length;
 const pause=/^\p{Script=Han}+[，、；：…～—]+/u.exec(text);
 if(pause)return start+pause[0].length;
 const finalParticle=/^\p{Script=Han}{1,9}[吧呀啦呢嘛啊哦](?:[，、…～]+|$)/u.exec(text);
 if(finalParticle)return start+finalParticle[0].length;
 // A word boundary alone can leave a modifier hanging ("我们一起", "前面的").
 // Recognize complete short invitations without separating 看看 or dropping a particle.
 const action=/^(?:(?:我们|咱们|你|我)?(?:一起|先|再)?(?:慢慢来|慢点骑|歇一歇|歇会儿|试试看|看看|等等我|缓一缓|歇歇脚|放松点|停一下)|别着急|不用急|我陪你)(?=\p{Script=Han})/u.exec(text);
 return action?start+action[0].length:0;
}

const englishPhrase=/^(?:slow down|easy does it|take it easy|hold on|hang on|ride on|let['’]s (?:ride|rest|stop)|sounds (?:good|great)|that sounds (?:good|great|lovely|fun)|i(?:'m|’m| am) here|i know|keep going|good idea|half an hour)$/iu;
const koreanEnding=/(?:요|죠|하네|좋네|있네|같네|구나|잖아|할게|갈게|볼게|같아|좋아|괜찮아|하자|가자|보자|쉬자|천천히 가|알겠어|좋겠다|싶다)$/u;
const clauseJoin=/^\s*(?:(?:but|because|while|although|so that|and then)\b|(?:그런데|하지만|그러니까|그러면)\s)/iu;
function firstPhraseEnd(text,soul){
 const han=/^\s*\p{Script=Han}/u.test(text);
 const chinese=han?chineseLead(text):0;
 if(chinese)return chinese;
 // Prefer the speaker's punctuation when more than one boundary arrived together.
 let early=0;
 for(const match of text.matchAll(/[\s,，、;；:：…~～—]+/gu)){
  const prefix=text.slice(0,match.index).trim();
  const letters=prefix.match(/[\p{L}\p{N}]/gu)?.length||0;
  const pause=/\S/u.test(match[0]),end=match.index+match[0].length;
  if(!letters||abbreviation.test(prefix))continue;
  if(/\d$/u.test(prefix)&&/^[,:]/u.test(match[0]))continue;
  if(/^(?:https?|ftp)$/iu.test(prefix)&&match[0][0]===':')continue;
  if(pause&&(letters>=2||acknowledgement.test(prefix)))return end;
  if(pause)continue;
  if(shortPhrase.test(prefix)||englishPhrase.test(prefix)||soul==='mori'&&/^[a-z]/iu.test(prefix)&&acknowledgement.test(prefix)){early=end;continue;}
  if(/^\p{Script=Hangul}/u.test(prefix)&&koreanEnding.test(prefix)){early=end;continue;}
  if(letters>=8&&clauseJoin.test(text.slice(end)))early=end;
 }
 return early;
}

// Give a surprised question its natural lift, then speak the actual thought
// in the same clip. A standalone question still plays at the end of the turn.
const reactionQuestion=/^\s*(?:really|is that so|真的吗|真的|是吗|是嘛|정말(?:로)?(?:요)?|진짜(?:로)?(?:요)?|그래요)[?？][?!！？]*\s*/iu;
export function createVoiceSentenceReader(soul,onSentence,{joinReactions=false,allowLiteralHesitation=false}={}){
 let spoken=0;
 return (text,final=false)=>{
  const remaining=text.slice(spoken);
  const reactionEnd=joinReactions&&spoken===0?(reactionQuestion.exec(remaining)?.[0].length||0):0;
  let consumed=0;
  for(const match of remaining.matchAll(/[。！？!?]+|\.+/gu)){
   const end=match.index+match[0].length;
   if(reactionEnd&&end<=reactionEnd)continue;
   if(match[0][0]==='.'&&(match[0].length!==1||!sentenceDot(remaining,end)))continue;
   const phrase=remaining.slice(consumed,end).trim();
   if(isOnlyHesitation(phrase))continue;
   if(/[\p{L}\p{N}]/u.test(phrase))onSentence(phrase);
   consumed=end;
  }
  spoken+=consumed;
  // Queue a pronounceable first phrase while the rest is still arriving.
  if(!final&&spoken===0){
   let start=reactionEnd;
   for(const match of text.slice(reactionEnd).matchAll(/[\p{L}\p{M}\p{N}]+[^\p{L}\p{M}\p{N}]*/gu)){
    if(!isOnlyHesitation(match[0]))break;
    start=reactionEnd+match.index+match[0].length;
   }
   const next=firstPhraseEnd(text.slice(start),soul),end=next?start+next:0;
   if(end&&!isOnlyHesitation(text.slice(0,end))){onSentence(text.slice(0,end).trim());spoken=end;}
  }
  if(final&&text.slice(spoken).trim()){
   const tail=text.slice(spoken).trim();
   if(/[\p{L}\p{N}]/u.test(tail)&&(!isOnlyHesitation(tail)||allowLiteralHesitation&&!spoken))onSentence(tail);
   spoken=text.length;
  }
 };
}

// Audio is not exposed for playback until the first PCM packet arrives. A
// synthesis failure before that point lets the ordinary speech request retry.
function inlineVoice(text,onFirstSpeech){
 let writer,resolve,started=false,finished=false,bytes=0;
 const audio=new Promise(done=>{resolve=done;});
 const stream=new ReadableStream({
  start(controller){writer=controller;},
  cancel(){writer=null;}
 });
 const encoder=new TextEncoder();
 function close(){
  if(finished)return;
  finished=true;
  if(!started)resolve(null);
  writer?.close();writer=null;
 }
 onFirstSpeech({text,audio});
 return {
  get finished(){return finished;},
  push(frame){
   if(finished)throw Error('invalid_audio');
   if(frame.failed){
    if(!started&&frame.failure?.error&&Number.isInteger(frame.failure.status)&&frame.failure.status>=400&&frame.failure.status<=599){
     resolve(new Response(JSON.stringify({error:frame.failure.error}),{status:frame.failure.status,headers:{'content-type':'application/json',...(frame.failure.retryAfter?{'retry-after':String(frame.failure.retryAfter)}:{})}}));
    }
    close();return;
   }
   if(frame.done){
    if(started)writer?.enqueue(encoder.encode('{"done":true}\n'));
    close();return;
   }
   if(frame.rate!==24000||typeof frame.audio!=='string'||!frame.audio.length||frame.audio.length>32768||!/^([A-Za-z0-9+/]+)={0,2}$/.test(frame.audio))throw Error('invalid_audio');
   bytes+=frame.audio.length;if(bytes>5500000)throw Error('invalid_audio');
   if(!started){
    started=true;
    resolve(new Response(stream,{headers:{'content-type':'application/x-ndjson'}}));
   }
   writer?.enqueue(encoder.encode(JSON.stringify({audio:frame.audio,rate:24000})+'\n'));
  },
  close
 };
}

export async function readVoiceReply(response,{soul,onText,onSentence,onFirstSpeech,joinReactions=false,allowLiteralHesitation=false,openReader=body=>body.getReader(),beforeFrame}){
 const reader=openReader(response.body),decoder=new TextDecoder();let pending='',text='',result;
 let voice,captionStarted=false;
 const sentences=createVoiceSentenceReader(soul,onSentence,{joinReactions,allowLiteralHesitation});
 const line=frame=>{
  if(frame.error)throw conversationServiceError(frame,response.headers);
  if(frame.type==='voice'&&voice){voice.push(frame);return;}
  if(result)throw Error('invalid_response');
  if(frame.type==='first_voice'&&!voice&&onFirstSpeech&&typeof frame.text==='string'&&frame.text.trim()&&frame.text.length<=540){voice=inlineVoice(frame.text,onFirstSpeech);return;}
  if(frame.type==='delta'&&typeof frame.text==='string'){
   text+=frame.text;
   if(captionStarted||!couldBeHesitationPrefix(text)){captionStarted=true;onText(text);sentences(text);}
  }
  else if(frame.type==='complete'&&frame.soul===soul&&typeof frame.reply==='string'&&frame.reply.trim()===text.trim()){
   if(isOnlyHesitation(text)&&!allowLiteralHesitation)throw Error('invalid_response');
   if(!captionStarted&&text.trim())onText(text);
   result=frame;sentences(text,true);
  }
  else throw Error('invalid_response');
 };
 try{
  while(!result||(voice&&!voice.finished)){
   const chunk=await reader.read();if(chunk.done)break;
   pending+=decoder.decode(chunk.value,{stream:true});
   let end;while((end=pending.indexOf('\n'))>=0){
    if(end>CHAT_REQUEST_BYTES)throw Error('invalid_response');
    const raw=pending.slice(0,end);pending=pending.slice(end+1);
    if(!raw.trim())continue;
    const frame=JSON.parse(raw),pause=beforeFrame?.(frame);
    if(pause)await pause;
    line(frame);
   }
   if(pending.length>CHAT_REQUEST_BYTES)throw Error('invalid_response');
  }
  if(!result)throw Error('incomplete_response');return result;
 }finally{voice?.close();await reader.cancel().catch(()=>{});}
}
