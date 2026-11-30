import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const dir=process.argv[2]||'voice-emulator-results';
const rows=JSON.parse(await readFile(path.join(dir,'runs.json'),'utf8'));
const fixtures=JSON.parse(await readFile(new URL('./fixtures/reference.json',import.meta.url),'utf8'));
const rate=48000,hop=240,period=hop*1000/rate;
const tones=[2340,3330].map(hz=>Array.from({length:hop},(_,i)=>{
  const angle=2*Math.PI*hz*i/rate;return [Math.cos(angle),Math.sin(angle)];
}));
function bands(data){
  const frames=[];
  for(let s=0;s+2*hop<=data.length;s+=2*hop){
    const re=[0,0],im=[0,0];let power=0;
    for(let i=0;i<hop;i++){
      const v=data.readInt16LE(s+i*2)/32768;power+=v*v;
      for(let k=0;k<2;k++){re[k]+=v*tones[k][i][0];im[k]+=v*tones[k][i][1];}
    }
    frames.push({rms:Math.sqrt(power/hop),tonal:re.map((r,k)=>2*(r*r+im[k]**2)/(hop*power||1))});
  }
  return frames;
}
function marker(frames,k,from,to){
  for(let i=Math.max(0,from);i<Math.min(frames.length-6,to);i++){
    if(frames.slice(i,i+6).every(b=>b.rms>.004&&b.tonal[k]>.78))return i;
  }
  return -1;
}
function monoPCM(wave){
  if(wave.toString('ascii',0,4)!=='RIFF')throw Error('Invalid Android capture');
  let channels;
  for(let i=12;i+8<=wave.length;){
    const key=wave.toString('ascii',i,i+4),n=wave.readUInt32LE(i+4),p=i+8;
    if(key==='fmt '){
      channels=wave.readUInt16LE(p+2);
      if(![1,2].includes(channels)||wave.readUInt32LE(p+4)!==rate||wave.readUInt16LE(p+14)!==16)throw Error('Unexpected Android capture format');
    }
    if(key==='data'&&channels){
      const size=Math.min(n,wave.length-p),length=Math.floor(size/(2*channels)),out=Buffer.alloc(2*length);
      for(let s=0;s<length;s++)out.writeInt16LE(wave.readInt16LE(p+2*s*channels),s*2);
      return out;
    }
    i=p+n+(n%2);
  }
  throw Error('No audio track in Android capture');
}
for(const row of rows){
  try{
    const ref=fixtures[row.fixture],frames=bands(monoPCM(await readFile(path.join(dir,row.id+'.wav'))));
    const start=marker(frames,0,0,frames.length);
    if(start<0)throw Error('Start tone missing');
    const expected=start+ref.reference*1000/period;
    const end=marker(frames,1,Math.floor(expected-40),Math.ceil(expected+40));
    if(end<0)throw Error('End-of-speech tone missing or clock drift exceeded 200 ms');
    let first=null;
    // Ambient input is injected only into the microphone. The measured output
    // must contain three successive non-silent bins outside either marker.
    for(let i=start+16;i<frames.length-3;i++){
      if(i>=end-2&&i<=end+16)continue;
      if(frames.slice(i,i+3).every(b=>b.rms>.002&&Math.max(...b.tonal)<.65)){first=i;break;}
    }
    row.speakerMs=first===null?null:Math.round((first-end)*period);
    row.markerSpacingMs=(end-start)*period;
    if(ref.speech&&first===null)row.acousticError='No voice on the Android speaker';
    if(!ref.speech&&first!==null)row.acousticError='Unexpected audio during noise-only recording';
  }catch(e){row.acousticError=e.message;}
  console.log(row.id,row.speakerMs??'silent',row.error||row.acousticError||'');
}
await writeFile(path.join(dir,'scored.json'),JSON.stringify(rows,null,2));
if(rows.length!==Number(process.argv[3]||15)||rows.some(r=>r.error||r.acousticError||r.unexpectedLocal))process.exitCode=1;
