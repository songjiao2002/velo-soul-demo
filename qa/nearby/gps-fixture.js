// Simulated public landmark coordinates; never requests device location.
(()=>{
 window.addEventListener('error',event=>console.error('QA page error: '+(event.error?.stack||event.message)));
 let denied=false,id=0;const watches=new Map();
 const position=()=>({timestamp:Date.now(),coords:{latitude:37.5443,longitude:127.0396,accuracy:12,speed:0,altitude:null,altitudeAccuracy:null,heading:null}});
 Object.defineProperty(navigator,'geolocation',{configurable:true,value:{
  watchPosition(ok,fail){const current=++id;watches.set(current,{ok,fail});setTimeout(()=>{if(watches.has(current)){if(denied)fail({code:1});else ok(position());}},20);return current;},
  clearWatch(current){watches.delete(current);},getCurrentPosition(ok,fail){denied?fail({code:1}):ok(position());}
 }});
 setInterval(()=>{if(!denied)for(const watch of watches.values())watch.ok(position());},2000);
 document.addEventListener('DOMContentLoaded',()=>{
  const bar=document.createElement('aside');bar.setAttribute('data-no-translate','');bar.style.cssText='position:fixed;left:8px;top:145px;z-index:500;background:#fff8d8;padding:8px;border:1px solid #996;border-radius:8px;font:12px sans-serif;max-width:190px;color:#342';
  bar.innerHTML='<b>QA · Fixed Seoul Forest GPS</b><br><button id="qa-deny">Simulate denied GPS</button><button id="qa-restore">Restore test GPS</button>';document.body.append(bar);
  bar.querySelector('#qa-deny').onclick=()=>{denied=true;for(const watch of [...watches.values()])watch.fail({code:1});};
  bar.querySelector('#qa-restore').onclick=()=>{denied=false;};
 });
})();
