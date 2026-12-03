export const VISION_SCENES=['purple_vehicle','colorful_vehicle','trees','river','cafe_sign','food_sign','building','other','unclear'];

// Average small patches across the whole view. A moving leaf or phone exposure
// adjustment should not make a stationary rider hear about the same tree again.
export function frameSignature(pixels,width,height){
 const grid=4,samples=6,signature=new Uint8Array(grid*grid*3);
 for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
  const channels=[0,0,0];
  for(let row=0;row<samples;row++)for(let col=0;col<samples;col++){
   const px=Math.floor((x+(col+.5)/samples)*width/grid),py=Math.floor((y+(row+.5)/samples)*height/grid);
   const i=(py*width+px)*4;
   for(let c=0;c<3;c++)channels[c]+=pixels[i+c];
  }
  signature.set(channels.map(n=>Math.round(n/(samples*samples))),(y*grid+x)*3);
 }
 return signature;
}
export function sameView(a,b){
 if(!a||!b||a.length!==b.length)return false;
 let changed=0;
 for(let i=0;i<a.length;i+=3){
  const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
  if(delta>24)changed++;
 }
 return changed<2;
}
// A different object in the same broad "other" category needs stronger visual
// evidence than the ordinary exposure-tolerant change used for frame uploads.
export function clearlyDifferentView(a,b){
 if(!a?.length||a.length!==b?.length||a.length%3!==0)return false;
 let changed=0;
 for(let i=0;i<a.length;i+=3){
  if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>48)changed++;
 }
 return changed>=Math.ceil(a.length/6);
}
// Model confidence is a heuristic, not a calibrated probability. Silence is preferable to a weak guess.
export class SceneGate {
 constructor({cooldownMs=45000,repeatMs=180000}={}){this.cooldownMs=cooldownMs;this.repeatMs=repeatMs;this.lastSpoken=-Infinity;this.seen=new Map();this.recentLines=[];this.otherViews=[];}
 unchanged(signature){return sameView(this.lastSignature,signature);}
 accept(result,now=Date.now(),signature){
  if(!result||result.shouldSpeak!==true||!VISION_SCENES.includes(result.scene)||result.scene==='unclear'||!Number.isFinite(result.confidence)||result.confidence<.7||typeof result.reply!=='string'||!result.reply.trim())return false;
  const line=result.reply.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
  if(!line||this.unchanged(signature)||this.recentLines.includes(line))return false;
  this.otherViews=this.otherViews.filter(view=>now-view.time<this.repeatMs);
  const distinctOther=result.scene==='other'&&this.otherViews.length>0&&result.confidence>=.88&&
    this.otherViews.every(view=>clearlyDifferentView(view.signature,signature));
  const clearChange=signature&&this.lastSignature&&result.confidence>=.88&&
    (this.lastScene!==result.scene&&result.scene!=='other'||distinctOther);
  const changeCooldown=clearlyDifferentView(this.lastSignature,signature)?12000:25000;
  if(now-this.lastSpoken<(clearChange?Math.min(changeCooldown,this.cooldownMs):this.cooldownMs)||(!distinctOther&&now-(this.seen.get(result.scene)??-Infinity)<this.repeatMs))return false;
  this.lastSpoken=now;this.lastScene=result.scene;this.lastSignature=signature;this.seen.set(result.scene,now);
  if(result.scene==='other')this.otherViews.push({signature,time:now});
  this.recentLines.push(line);if(this.recentLines.length>8)this.recentLines.shift();
  return true;
 }
}
