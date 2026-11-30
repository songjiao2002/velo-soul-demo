import {createOnlineRecognizer,initASRModule} from './index.js';

// The mic owner only sends speech already accepted by the ride's noise gate.
// Each utterance has its own decoder state. The model is shared while chatting.
let recognizer,stream,turn,sampleRate,lastText='';
function discard(){
  stream?.free();
  stream=null;
  lastText='';
}
async function initialize(){
  const files=['encoder.onnx','decoder.onnx','joiner.onnx','tokens.txt'];
  const [runtime,buffers]=await Promise.all([initASRModule(),Promise.all(files.map(async name=>{
    const response=await fetch(new URL(name,import.meta.url));
    if(!response.ok)throw Error('Local model unavailable');
    return new Uint8Array(await response.arrayBuffer());
  }))]);
  files.forEach((name,i)=>runtime.FS_createDataFile('/',name,buffers[i],true,false,true));
  recognizer=createOnlineRecognizer(runtime,{modelConfig:{debug:0},enableEndpoint:0,
    decodingMethod:'modified_beam_search',maxActivePaths:4});
  if(!recognizer.handle)throw Error('Local model unavailable');
  files.forEach(name=>runtime.FS_unlink('/'+name));
  self.postMessage({type:'ready'});
}
function decode(final){
  while(recognizer.isReady(stream))recognizer.decode(stream);
  const text=recognizer.getResult(stream).text.trim().toLowerCase();
  if(final||text!==lastText){
    lastText=text;
    self.postMessage({id:turn,type:final?'final':'partial',text});
  }
}
self.onmessage=({data})=>{
  try{
    if(data.type==='start'){
      discard();turn=data.id;stream=recognizer.createStream();return;
    }
    if(!stream||data.id!==turn)return;
    if(data.type==='audio'){
      sampleRate=data.rate;
      stream.acceptWaveform(data.rate,data.samples);
      decode(false);
      self.postMessage({id:turn,type:'consumed',seconds:data.samples.length/data.rate});
    }else if(data.type==='finish'){
      // Flush the model's right context only after this utterance was sealed.
      stream.acceptWaveform(sampleRate,new Float32Array(Math.ceil(sampleRate*.6)));stream.inputFinished();
      decode(true);discard();
    }else if(data.type==='discard')discard();
  }catch{self.postMessage({type:'unavailable'});self.close();}
};
initialize().catch(()=>{self.postMessage({type:'unavailable'});self.close();});
