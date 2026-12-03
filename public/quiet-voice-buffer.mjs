import {readVoiceReply} from './chat-stream.mjs';

const QUIET_BYTES=96*1024;
const BLOCK_BYTES=16*1024;
const MAX_PHRASES=16;
const noop=()=>{};

// Begin consuming an existing candidate. Speech, captions and sentences only
// leave this object once its owner matches the rider's final transcript.
export function prepareQuietVoice(responsePromise,{soul,allowLiteralHesitation=false,joinReactions=false,signal}={}){
 let target,claimed=false,aborted=false,settled=false,cancelInput;
 let caption='',first;
 const phrases=[];
 let release,stop;
 const gate=new Promise(resolve=>{release=resolve;});
 const discarded=new Promise((_,reject)=>{stop=reject;});
 discarded.catch(noop);
 const abortReason=()=>signal?.reason??new DOMException('Candidate discarded','AbortError');
 const disposeVoice=voice=>voice?.audio.then(response=>response?.body?.cancel()).catch(noop);
 function clear(){
   disposeVoice(first);
   first=undefined;caption='';phrases.length=0;
 }
 function abort(){
   aborted=true;stop(abortReason());release();cancelInput?.();clear();target=undefined;
 }
 if(signal?.aborted)abort();
 else signal?.addEventListener('abort',abort,{once:true});

 function openReader(body){
   let upstream,byob=true,consumed=0;
   try{upstream=body.getReader({mode:'byob'});}
   catch{byob=false;upstream=body.getReader();}
   let cancellation;
   const cancel=()=>cancellation??=upstream.cancel().catch(noop).finally(()=>upstream.releaseLock());
   cancelInput=cancel;
   return {
     async read(){
       if(!claimed&&(consumed>=QUIET_BYTES||phrases.length>=MAX_PHRASES))await gate;
       if(aborted)throw abortReason();
       const size=claimed?BLOCK_BYTES:Math.min(BLOCK_BYTES,QUIET_BYTES-consumed);
       const chunk=byob?await upstream.read(new Uint8Array(size)):await upstream.read();
       if(aborted)throw abortReason();
       if(!claimed&&!chunk.done){
         // An ordinary (non-byte) stream supplies indivisible chunks. Hold
         // at most one such chunk and don't decode it beyond the private budget.
         if(chunk.value.byteLength>QUIET_BYTES-consumed)await gate;
         if(aborted)throw abortReason();
         consumed+=chunk.value.byteLength;
       }
       return chunk;
     },cancel
   };
 }
 const result=Promise.resolve(responsePromise).then(response=>{
   if(aborted){
     response.body?.cancel().catch(noop);
     throw abortReason();
   }
   if(!response.ok||!response.headers.get('content-type')?.includes('application/x-ndjson')||!response.body)return response;
   return readVoiceReply(response,{soul,allowLiteralHesitation,joinReactions,openReader,
     beforeFrame(frame){
       if(aborted)throw abortReason();
       if(claimed||frame.type!=='delta'&&frame.type!=='complete')return;
       // One provider delta can hold many complete sentences. Leave room for
       // its punctuation, a previous unfinished phrase and its trailing phrase.
       const stops=typeof frame.text==='string'?(frame.text.match(/[.!?。！？]+/gu)||[]).length:0;
       if(phrases.length+stops+2>MAX_PHRASES)return gate.then(()=>{if(aborted)throw abortReason();});
     },
     onFirstSpeech(voice){if(!claimed)first=voice;else if(target?.onFirstSpeech)target.onFirstSpeech(voice);else disposeVoice(voice);},
     onText(text){if(claimed)target?.onText?.(text);else caption=text;},
     onSentence(text){
       if(claimed){target?.onSentence?.(text);return;}
       phrases.push(text);
     }
   });
 }).catch(error=>{clear();throw error;}).finally(()=>{
   settled=true;cancelInput=undefined;
   if(claimed)signal?.removeEventListener('abort',abort);
 });
 result.catch(noop); // A candidate can fail before anyone claims it.
 return {async claim(callbacks={}){
   if(aborted)throw abortReason();
   if(claimed)throw Error('voice_candidate_already_claimed');
   claimed=true;target=callbacks;
   try{
     if(first){if(callbacks.onFirstSpeech)callbacks.onFirstSpeech(first);else disposeVoice(first);}
     if(!aborted&&caption)callbacks.onText?.(caption);
     for(const phrase of phrases){if(aborted)break;callbacks.onSentence?.(phrase);}
   }catch(error){abort();throw error;}
   finally{
     first=undefined;caption='';phrases.length=0;release();
     if(settled)signal?.removeEventListener('abort',abort);
   }
   try{return await Promise.race([result,discarded]);}
   finally{target=undefined;}
 }};
}
