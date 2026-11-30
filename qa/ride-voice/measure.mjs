import {execFileSync,spawn} from 'node:child_process';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {once} from 'node:events';
import {setTimeout as sleep} from 'node:timers/promises';
import {WebSocket} from 'ws';
import {installVoiceProbe} from './page-probe.mjs';
import {soulQRURL} from '../../public/qr-links.mjs';
import {BUILD} from '../../public/build-version.mjs';

const file=name=>new URL('./fixtures/'+name,import.meta.url);
const dir='voice-emulator-results';
await mkdir(dir,{recursive:true});
const fixtures=JSON.parse(await readFile(file('reference.json'),'utf8'));
const adb=(...args)=>execFileSync('adb',args,{encoding:'utf8'}).trim();
const app='com.velosoul.companion';
adb('shell','am','start','-n',app+'/.MainActivity');
let pages=[];
for(let i=0;i<90&&!pages.length;i++){
  await sleep(1000);
  try{
    const pid=adb('shell','pidof',app);
    if(!pid)continue;
    adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
    pages=(await (await fetch('http://127.0.0.1:9222/json/list')).json()).filter(p=>p.type==='page'&&p.url.startsWith('https://localhost'));
  }catch{/* Wait for the Android WebView to publish its inspector socket. */}
}
if(!pages.length)throw Error('Android WebView inspector unavailable');
const ws=new WebSocket(pages[0].webSocketDebuggerUrl);await once(ws,'open');
const pending=new Map();let seq=0;
ws.on('message',raw=>{
  const msg=JSON.parse(raw);
  if(!msg.id)return;
  const p=pending.get(msg.id);if(!p)return;
  pending.delete(msg.id);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result);
});
const cmd=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
});
async function evaluate(expression){
  const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,userGesture:true,awaitPromise:true,timeout:20000});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
}
async function until(expression,limit,label){
  const begin=Date.now();while(Date.now()-begin<limit){try{if(await evaluate(expression))return;}catch{}await sleep(180);}
  throw Error(label+' '+await evaluate("document.body.innerText.slice(-450)"));
}
await cmd('Page.enable');await cmd('Runtime.enable');
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'('+installVoiceProbe.toString()+')();'});
const plans=[];
for(const [idx,role] of ['lumi','mori','bori'].entries()){
  for(const [k,fixture] of ['bell','color'].entries()){
    const order=(idx+k)%2?['on','off']:['off','on'];
    for(const mode of order)plans.push({role,fixture,mode});
  }
}
plans.push({role:'lumi',fixture:'correction',mode:'on'},{role:'mori',fixture:'engine',mode:'on'},{role:'bori',fixture:'wind',mode:'on'});
if(process.argv.includes('--default')){
  plans.splice(0,plans.length,...[['lumi','bell'],['mori','color'],['bori','bell'],['lumi','correction'],['mori','engine'],['bori','wind']].map(([role,fixture])=>({role,fixture,mode:'off'})));
}
const rows=[];
try{
  for(const [index,plan] of plans.entries()){
    const id=String(index+1).padStart(2,'0')+'-'+[plan.role,plan.fixture,plan.mode].join('-');
    const row={id,...plan};rows.push(row);let recorder,closed;
    try{
      const url=new URL(soulQRURL(plan.role,'https://localhost'));url.searchParams.set('local',plan.mode);url.searchParams.set('trial',String(index));
      await cmd('Page.navigate',{url:url.href});
      await until('window.rideProbe?.trial==="'+index+'"&&!!document.querySelector("[data-action=encounter]")',25000,'encounter');
      if(!await evaluate('document.documentElement.innerHTML.includes('+JSON.stringify(BUILD)+')'))throw Error('Stale packaged UI');
      await evaluate('document.querySelector("[data-action=encounter]").click()');
      await until('!!document.querySelector("[data-action=companion-mic]")',15000,'ride');
      await evaluate('window.rideProbe.observeRide();const mic=document.querySelector("[data-action=companion-mic]");if(mic.getAttribute("aria-pressed")!=="true")mic.click()');
      await until('["listening","quiet"].includes(window.rideProbe?.state?.())&&!!window.rideProbe.context',45000,'listening');
      if(plan.mode==='on')await until('window.rideProbe.localReady',45000,'on-device recognizer');
      // Let the introduction drain on Android's output device before arming.
      await sleep(1000);
      const recording=dir+'/'+id+'.wav';
      recorder=spawn('scrcpy',['--no-video','--no-window','--no-playback','--no-control','--audio-source=output','--audio-codec=raw','--record='+recording],{stdio:['ignore','inherit','inherit']});
      closed=once(recorder,'close');
      const deadline=Date.now()+12000;
      // The recorder opens the file when the device-side mixer is ready.
      while(Date.now()<deadline&&recorder.exitCode===null&&!await stat(recording).catch(()=>null))await sleep(150);
      if(recorder.exitCode!==null||!await stat(recording).catch(()=>null))throw Error('Android output capture unavailable');
      await sleep(800);
      const pcm=(await readFile(file(plan.fixture+'.wav'))).toString('base64');
      await evaluate('window.rideProbe.play('+JSON.stringify(pcm)+','+fixtures[plan.fixture].reference+')');
      if(fixtures[plan.fixture].speech){
        await until('window.rideProbe.states.some(s=>/speaking|interrupt/i.test(s.value))',32000,'spoken reply');
        await sleep(3000);
      }else await sleep(10500);
    }catch(e){row.error=e.message;console.log(id,e.message);}
    finally{
      if(recorder){recorder.kill('SIGINT');await closed;}
      try{Object.assign(row,await evaluate('(()=>{const p=window.rideProbe;return {unexpectedLocal:!!p.unexpectedLocal,localReady:!!p.localReady,local:p.local,cloud:p.cloud,states:p.states,requests:p.requests,captions:p.transcripts,heard:p.heard||""}})()'));}catch{}
      await writeFile(dir+'/runs.json',JSON.stringify(rows,null,2));
    }
    console.log(id,'local='+row.local?.length,'cloud='+row.cloud?.length,'output='+row.states?.some(s=>/speaking|interrupt/i.test(s.value)));
    if(rows.length>=2&&rows.every(r=>/^(?:encounter|ride |listening|Android output capture unavailable)/u.test(r.error||'')))throw Error('Device setup failed');
  }
}finally{ws.close();}
