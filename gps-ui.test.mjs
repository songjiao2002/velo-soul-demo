import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {validGPSPoint,gpsMarkup,GPS_COPY} from './public/gps-ui.mjs';
const now=100000,position={coords:{latitude:37.55,longitude:126.98,accuracy:12},timestamp:now};
test('the ride requests an initial area fix only after permission and resumes only its own active watch',async()=>{
 const adapter=(await readFile(new URL('./ui-reference/live-adapter.js',import.meta.url),'utf8')).split('nt=liveVisionCopy;')[0];
 const callbacks=[];
 const ctx=createContext({de:null,li:0,pe:'off',D:'ride',P:'bori',y:{id:'first'},cameraPaused:false,document:{hidden:false},
  allowed:false,H:()=>false,navigator:{permissions:{query:async()=>({state:ctx.allowed?'granted':'prompt'})}},
  Je:()=>({getCurrentPosition:(success,_,options)=>callbacks.push({success,options})}),Gs:pos=>validGPSPoint(pos,now)});
 runInContext('function It(){li++;de=de===null?li:null;pe=de===null?"paused":"waiting"} function Wo(){if(de!==null){de=null;li++;pe="paused"}} function Bo(){}\n'+adapter,ctx);
 const act=js=>runInContext(js,ctx),flush=()=>new Promise(resolve=>setImmediate(resolve));
 act('It()');await flush();assert.equal(callbacks.length,0);
 act('Wo();allowed=true;Bo()');await flush();assert.equal(callbacks.length,1);
 assert.equal(callbacks[0].options.enableHighAccuracy,false);
 callbacks[0].success(position);assert.equal(act('initialNearbyFix.point.lat'),37.55);
 act('Wo();Bo()');await flush();assert.equal(callbacks.length,2);
 callbacks[0].success(position);assert.equal(act('initialNearbyFix'),null);
 act('It();Wo();Bo()');assert.equal(ctx.de,null,'manual pause survives background');
 act('It();Wo();y={id:"next"};Bo()');assert.equal(ctx.de,null,'a different ride cannot resume this watch');
});
test('GPS accepts a current real position including zero coordinates',()=>{
 assert.deepEqual(validGPSPoint(position,now),{lat:37.55,lon:126.98,accuracy:12,time:now});
 assert.ok(validGPSPoint({...position,coords:{latitude:0,longitude:0,accuracy:0}},now));
});
test('GPS ignores malformed, stale and future positions instead of showing connected',()=>{
 for(const p of [null,{}, {...position,timestamp:now-31000},{...position,timestamp:now+6000},...[
  {latitude:91},{longitude:-181},{accuracy:-1},{latitude:NaN},{longitude:Infinity}
 ].map(change=>({...position,coords:{...position.coords,...change}}))])assert.equal(validGPSPoint(p,now),null);
});
test('GPS controls and permission guidance are available in all three UI languages',()=>{
 for(const lang of ['zh','en','ko']){const html=gpsMarkup(lang);assert.ok(html.includes(GPS_COPY[lang].connect));assert.ok(html.includes(GPS_COPY[lang].privacy));assert.match(html,/data-gps-toggle/);assert.match(html,/aria-pressed="false"/);assert.match(html,/data-no-translate/);for(const state of ['off','waiting','connected','weak','denied','error','paused','unsupported'])assert.ok(GPS_COPY[lang][state]);}
});
