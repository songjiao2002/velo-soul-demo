const preference='velo-soul-local-english';
export function localEnglishEnabled(storage,device=globalThis.navigator,platform=globalThis){
  try{
    const saved=(storage??globalThis.localStorage)?.getItem(preference);
    if(saved==='on'||saved==='off')return saved==='on';
    const network=device?.connection;
    return Number.isFinite(device?.deviceMemory)&&device.deviceMemory>=8&&
      typeof platform.Worker==='function'&&Boolean(platform.WebAssembly)&&network?.saveData!==true&&
      (network?.type==='wifi'||network?.type==='ethernet');
  }catch{return false;}
}
export function setLocalEnglishEnabled(enabled,storage){
  try{
    const preferences=storage??globalThis.localStorage;
    preferences.setItem(preference,enabled?'on':'off');
  }catch{/* Devices without persistent storage continue using cloud recognition. */}
}

// One background decoder per conversation. If the phone cannot keep up, the
// cloud recognizer keeps the complete recording and its normal turn timing.
export class LocalEnglish {
  constructor(WorkerClass=globalThis.Worker){
    this.sequence=0;
    this.worker=new WorkerClass('/vendor/local-english-v1/worker.js',{type:'module'});
    this.worker.onerror=()=>this.close();
    this.worker.onmessage=({data})=>{
      if(data.type==='unavailable')return this.close();
      if(data.type==='ready'){this.ready=true;return;}
      const current=this.turn;
      if(!current||current.id!==data.id)return;
      if(data.type==='consumed')current.pending=Math.max(0,current.pending-data.seconds);
      else if(data.type==='partial'||data.type==='final'){
        current.result(data.text,data.type==='final');
        if(data.type==='final'&&this.turn===current)this.turn=null;
      }
    };
  }
  begin(result){
    if(!this.ready||!this.worker)return;
    this.cancel(this.turn);
    const turn={id:++this.sequence,pending:0,result};
    this.turn=turn;
    this.worker.postMessage({type:'start',id:turn.id});
    return turn;
  }
  write(turn,chunks,rate){
    if(!turn||this.turn!==turn)return false;
    const count=chunks.reduce((n,s)=>n+s.length,0);
    turn.pending+=count/rate;
    if(turn.pending>2){this.cancel(turn);return false;}
    const samples=new Float32Array(count);
    let offset=0;
    for(const chunk of chunks){samples.set(chunk,offset);offset+=chunk.length;}
    this.worker.postMessage({type:'audio',id:turn.id,samples,rate},[samples.buffer]);
    return true;
  }
  finish(turn){if(turn&&this.turn===turn)this.worker.postMessage({type:'finish',id:turn.id});}
  cancel(turn){
    if(!turn||this.turn!==turn)return;
    this.worker?.postMessage({type:'discard',id:turn.id});this.turn=null;
  }
  close(){this.ready=false;this.turn=null;this.worker?.terminate();this.worker=null;}
}

export function englishWords(text){
  return text.trim().normalize('NFC').toLowerCase().replace(/[’]/gu,"'").replace(/[.!?]$/u,'').replace(/\s+/gu,' ').trim();
}
export function sameEnglishQuestion(local,cloud){
  const words=englishWords(local);
  // Commands, revisions, ambiguous statements and unfinished captions keep the
  // provider's normal final. Never discard internal punctuation or extra words.
  return words===englishWords(cloud)&&cloud.trim().endsWith('?')&&words.split(' ').length>=4&&
    /^(?:what|why|where|how|when|which|who|can you|could you|would you)\b/u.test(words)&&
    !/\b(?:not|never|no|actually|instead|wait|except|stop|cancel|turn|left|right|don't|cannot)\b|\d|n't\b/u.test(words);
}
