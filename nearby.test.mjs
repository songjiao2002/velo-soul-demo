import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {freshPoint,rankPlaces,invitation,invitationCount,invitationSentenceKeys,rideInvitation,verifiedInvitationQuote,INTERESTS,SEOUL_FOREST_RESULT_LIMIT} from './public/nearby-core.mjs';
import {metersBetween} from './public/seoul-places.mjs';
import {createNearbyService,createNearbyHandler,parsePlaces,parseRoute} from './nearby-service.mjs';
import {NearbyCompanion,paintSuggestedRoute} from './public/nearby-ui.mjs';
import {createChatService} from './chat-service.mjs';
import {nearbyTiles,mapPlace,createMapPlaceLookup} from './map-places.mjs';
import {destinationIntent,rideDestinationKey,matchesRideDestination} from './public/destination-intent.mjs';
import {asksForNearbyPlace,groundedPlaceReply,unmappedRideIdea} from './grounded-place.mjs';

test('asking the character to choose a sound, or explain a choice, keeps the conversation off the map',()=>{
 for(const line of ['For a little bell in our imaginary exhibit, would you choose a soft double chime or a bright single ring?','Why did you pick that?','What made you choose the shorter verse?']){
  assert.equal(destinationIntent(line),null,line);
 }
 for(const line of ['You choose.','Surprise me!','You pick our next stop.','Where should we ride?'])assert.equal(destinationIntent(line),'explore',line);
});
test('a real request to choose a stop with no map results cannot stream an invented address',async()=>{
 for(const soul of ['lumi','mori','bori']){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},fetchImpl:()=>{throw Error('Missing map should be handled before generation');}});
  const messages=[{role:'user',content:'Where should we go?'}],chunks=[];
  const result=await service.reply({soul,language:'en',voice:true,messages},{onDelta:text=>chunks.push(text)});
  assert.equal(result.reply,unmappedRideIdea({soul,language:'en',messages}));
  assert.equal(chunks.join(''),result.reply);
 }
});
const time=1806500000000,point={lat:37.5443,lon:127.0396,accuracy:12,time};
const park={...point,id:'park',kind:'park',name:'서울숲',names:{en:'Seoul Forest',ko:'서울숲',zh:'首尔林'}};
const wing={...point,id:'wing',kind:'rest_area',name:'Seoul Forest Waterside Community Center',names:{en:'Seoul Forest Waterside Community Center',ko:'서울숲 수변휴게실 커뮤니티센터',zh:'首尔林水畔休息中心'}};
const skipped={...point,id:'skipped',kind:'garden',name:'Green Garden'};
const goals=['I want to go to Seoul Forest.','I wanna go to Seoul Forest.','서울숲에 가고 싶어.','오늘 서울숲 가고 싶어.','想去首尔森林','我想去首尔林。'];
test('destination aliases match the full POI across languages, including different places within the park',()=>{
 for(const goal of goals){
  assert.equal(destinationIntent(goal),'focus',goal);assert.ok(matchesRideDestination(park,rideDestinationKey(goal)),goal);
  assert.equal(matchesRideDestination(wing,rideDestinationKey(goal)),false);
 }
 for(const target of [wing.name,wing.names.ko+'에 가고 싶어','我想去'+wing.names.zh]){
  assert.equal(matchesRideDestination(wing,rideDestinationKey(target)),true,target);
  assert.equal(matchesRideDestination(park,rideDestinationKey(target)),false,target);
 }
});
test('legacy field clients receive specific stops while current clients can also use the park-wide map marker',async()=>{
 const service=createNearbyService({fieldPlaces:[wing],now:()=>time,fetchImpl:async()=>Response.json({elements:[
  {type:'node',id:556,lat:point.lat,lon:point.lon,tags:{leisure:'park',name:'서울숲','name:en':'Seoul Forest'}}
 ]})});
 const old=await service.search({point,soul:'mori'}),current=await service.search({point,soul:'mori',filtersDestination:true});
 assert.deepEqual(old.places.map(p=>p.id),['wing']);
 assert.deepEqual(new Set(current.places.map(p=>p.id)),new Set(['node/556','wing']));
});
test('three characters check the named destination and refused stops before any recommendation reaches the rider',async()=>{
 const id='00000000-0000-0000-0000-000000000002';
 for(const soul of ['lumi','mori','bori'])for(const goal of goals){
  let places=[park,skipped,wing];const lang=goal.includes('숲')?'ko':goal.includes('林')?'zh':'en';
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},getNearby:()=>({places}),
   fetchImpl:async()=>Response.json({choices:[{message:{content:'Seoul Forest is nearby. Fancy a quiet pause there first?'}}]})});
  const context={nearbyId:id,declinedPlaceIds:['skipped']};
  for(const messages of [[{role:'user',content:goal}],[{role:'user',content:goal},{role:'assistant',content:'Okay.'},{role:'user',content:'Where should we go?'}]]){
   const chunks=[];const reply=await service.reply({soul,language:lang,voice:true,context,messages},{onDelta:s=>chunks.push(s)});
   assert.ok(reply.reply.includes(wing.names[lang]),reply.reply);assert.equal(chunks.join(''),reply.reply);
   assert.ok(!reply.reply.includes(skipped.name));
  }
  places=[park,skipped];
  const result=await service.reply({soul,language:lang,voice:true,context,messages:[{role:'user',content:goal}]});
  assert.equal(result.model,'ride-facts');assert.ok(!result.reply.includes(park.names[lang]));assert.ok(!result.reply.includes(skipped.name));
 }
});
test('a rider asking before the map is ready hears that the lookup is pending',async()=>{
 const svc=createChatService({env:{DASHSCOPE_API_KEY:'test'},fetchImpl:()=>{throw Error('No invented stop while waiting');}});
 for(const soul of ['lumi','mori','bori']){
  const reply=await svc.reply({soul,language:'en',voice:true,context:{nearbyPending:true},messages:[{role:'user',content:'Where should we go?'}]});
  assert.match(reply.reply,/waiting for the nearby map results/);
 }
});
const fixture={elements:[
 {type:'node',id:1,lat:37.545,lon:127.040,tags:{name:'Test Museum','name:ko':'시험 박물관',tourism:'museum'}},
 {type:'way',id:2,center:{lat:37.546,lon:127.041},tags:{name:'Test Garden',leisure:'garden'}},
 {type:'node',id:3,lat:37.547,lon:127.042,tags:{name:'Test Cafe',amenity:'cafe',opening_hours:'Mo-Fr 09:00-17:00'}},
 {type:'node',id:4,lat:37.548,lon:127.043,tags:{name:'Private Garden',leisure:'garden',access:'private'}},
 {type:'node',id:5,lat:37.549,lon:127.044,tags:{amenity:'cafe'}}
]};
const routeFixture=(from=point,to={lat:37.547,lon:127.042})=>({features:[{type:'Feature',geometry:{type:'LineString',coordinates:[[from.lon,from.lat],[127.04,37.546],[to.lon,to.lat]]},properties:{'track-length':'900','total-time':'240'}}]});
const flush=()=>new Promise(r=>setImmediate(r));
test('personality ranking filters real POIs, localizes names, and enforces radius and GPS freshness',()=>{
 const places=parsePlaces(fixture);assert.equal(places.length,3);
 assert.equal(rankPlaces(places,point,'lumi','ko')[0].name,'시험 박물관');assert.equal(rankPlaces(places,point,'mori')[0].kind,'garden');assert.equal(rankPlaces(places,point,'bori')[0].kind,'cafe');
 assert.equal(rankPlaces(places,{lat:38,lon:127},'bori').length,0);assert.match(invitation(rankPlaces(places,point,'bori')[0],'bori'),/check whether it's open/);
 for(const p of [null,{...point,accuracy:61},{...point,time:time-31000},{...point,time:time+6000},{...point,lat:NaN}])assert.equal(freshPoint(p,time),false);
});
test('server coalesces area lookups across personalities and allows routes only to returned candidates',async()=>{
 let calls=0,request;const service=createNearbyService({fieldPlaces:[],now:()=>time,env:{},fetchImpl:async(url,options)=>{calls++;request={url:String(url),options};return Response.json(String(url).includes('brouter')?routeFixture():fixture);}});
 const [a,b]=await Promise.all(['bori','mori'].map(soul=>service.search({point,soul})));assert.equal(calls,1);assert.match(request.options.body,/127.04/);assert.doesNotMatch(request.options.body,/127.0396/);assert.equal(b.places[0].kind,'garden');assert.equal(service.resolve(a.id,'lumi'),null);
 assert.equal(service.resolve(a.id,'bori').places[0].name,'Test Cafe');
 await assert.rejects(service.route({point,searchId:a.id,placeId:'node/1'}),{code:'search_again'});
 const route=await service.route({point,searchId:a.id,placeId:'node/3'});assert.equal(route.distance,900);assert.equal(route.seconds,240);assert.equal(new URL(request.url).searchParams.get('profile'),'trekking');
 await assert.rejects(service.route({point,searchId:'forged',placeId:'node/3'}),{code:'search_again'});assert.equal(calls,2);
});
test('expired searches, provider errors and implausible routes cannot become fabricated recommendations',async()=>{
 let now=time;const service=createNearbyService({fieldPlaces:[],now:()=>now,fetchImpl:async()=>Response.json(fixture)});const a=await service.search({point,soul:'bori'});now+=1800001;assert.equal(service.resolve(a.id,'bori'),null);
 await assert.rejects(service.route({point:{...point,time:now},searchId:a.id,placeId:'node/3'}),{code:'search_again'});
 const busy=createNearbyService({fieldPlaces:[],now:()=>time,fetchImpl:async()=>new Response('private upstream error',{status:429})});await assert.rejects(busy.search({point,soul:'bori'}),{code:'places_busy'});
 const broken=createNearbyService({fieldPlaces:[],now:()=>time,fetchImpl:async()=>Response.json({remark:'timeout',elements:[]})});await assert.rejects(broken.search({point,soul:'bori'}),{code:'places_unavailable'});
 assert.throws(()=>parseRoute(routeFixture(),{lat:36,lon:126},{lat:37.547,lon:127.042}),{code:'route_unavailable'});assert.throws(()=>parseRoute({features:[]},point,point));
});
test('Seoul Forest searches merge mapped duplicates under a stable field ID, preserve branches and route to the selected coordinates',async()=>{
 const listing={id:'forest/test-cafe',kind:'cafe',name:'Test Café',names:{en:'Test Café',ko:'테스트카페'},aliases:['Test Cafe'],lat:37.547,lon:127.042,source:'https://example.org/test-cafe'};
 const branch={type:'node',id:6,lat:37.551,lon:127.042,tags:{name:'Test Cafe',amenity:'cafe'}};
 const other={type:'node',id:7,lat:37.545,lon:127.041,tags:{name:'Another Bakery',shop:'bakery'}};
 let finish,calls=0;
 const service=createNearbyService({fieldPlaces:[listing],fieldWaitMs:1,now:()=>time,fetchImpl:async url=>{
  if(String(url).includes('brouter'))return Response.json(routeFixture(point,listing));
  calls++;
  return new Promise(resolve=>{finish=()=>resolve(Response.json({elements:[...fixture.elements,branch,other]}));});
 }});
 const first=await service.search({point,soul:'bori',language:'ko'});
 assert.equal(first.provider,'Seoul Forest catalog');assert.equal(first.refreshLive,true);assert.deepEqual(first.places.map(p=>p.id),[listing.id]);
 finish();await flush();
 const second=await service.search({point,soul:'bori',language:'en'});
 assert.equal(calls,1);assert.equal(second.provider,'Overpass + Seoul Forest catalog');
 assert.deepEqual(new Set(second.places.map(p=>p.id)),new Set([listing.id,'node/6','node/7']));
 const same=second.places.find(p=>p.id===first.places[0].id);
 assert.equal(same.fieldCatalog,true);assert.equal(same.source,listing.source);assert.equal(same.name,'Test Café');
 assert.equal(service.resolve(second.id,'bori','ko').places.find(p=>p.id===listing.id).name,first.places[0].name);
 const route=await service.route({point,searchId:first.id,placeId:listing.id});
 assert.equal(route.destination.lat,listing.lat);assert.equal(route.destination.id,listing.id);
});
test('Seoul Forest results cover available interests, refresh distances per rider and survive provider failure without leaking elsewhere',async()=>{
 const fieldPlaces=Object.entries(INTERESTS).flatMap(([soul,kinds],soulIndex)=>Array.from({length:17},(_,i)=>({
  id:soul+i,name:soul+' '+i,kind:kinds[i<12?0:(i-11)%kinds.length],lat:point.lat+.0002*i,lon:point.lon+.0004*soulIndex,source:'https://example.org/'+soul+i
 })));
 const service=createNearbyService({fieldPlaces,now:()=>time,tileLookup:async()=>{throw Error('tiles unavailable');},fetchImpl:async()=>new Response(null,{status:429})});
 for(const origin of [point,{...point,lat:point.lat+.003,lon:point.lon+.002}]){
  for(const soul of Object.keys(INTERESTS)){
   const result=await service.search({point:origin,soul});
   assert.equal(result.provider,'Seoul Forest catalog');assert.equal(result.places.length,SEOUL_FOREST_RESULT_LIMIT);
   assert.deepEqual(new Set(result.places.map(p=>p.kind)),new Set(INTERESTS[soul]));
   for(const place of result.places){
    assert.equal(place.distance,Math.round(metersBetween(origin,place)));assert.ok(place.distance<=2000);
    assert.ok(invitation(place,soul).includes(place.name));
   }
  }
 }
 await assert.rejects(service.search({point:{...point,lat:35.1,lon:129.04},soul:'bori'}),{code:'places_unavailable'});
 await assert.rejects(service.search({point:{...point,time:time-31000},soul:'bori'}),{code:'invalid_location'});
});
test('local entries remain available when two live requests exhaust the lookup allowance',async()=>{
 const waiting=[];
 const service=createNearbyService({now:()=>time,fieldPlaces:[{...point,id:'field/park',name:'Field Park',kind:'park'}],fetchImpl:()=>new Promise(resolve=>waiting.push(resolve))});
 const first=service.search({point:{...point,lat:35.15,lon:129.04},soul:'mori'});
 const second=service.search({point:{...point,lat:35.16,lon:129.05},soul:'mori'});
 try{
  assert.equal(waiting.length,2);
  const nearby=await service.search({point,soul:'mori'});
  assert.equal(nearby.places[0].id,'field/park');assert.equal(nearby.refreshLive,true);
  await assert.rejects(service.search({point:{...point,lat:36.44,lon:127.41},soul:'mori'}),{code:'places_busy'});
 }finally{
  for(const finish of waiting)finish(Response.json({elements:[]}));
  await Promise.all([first,second]);
 }
});
test('nearby endpoints enforce origin, methods and bounded request bodies',async t=>{
 let calls=0;const handle=createNearbyHandler({search:async()=>{calls++;return {places:[]};}}),server=http.createServer(async(req,res)=>{await handle(req,res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));const base='http://127.0.0.1:'+server.address().port;
 const post=(body,origin=base)=>fetch(base+'/api/places/nearby',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
 assert.equal((await fetch(base+'/api/places/nearby')).status,405);assert.equal((await post({},'https://elsewhere.test')).status,403);assert.equal((await post({padding:'x'.repeat(2050)})).status,413);assert.equal(calls,0);assert.equal((await post({point,soul:'bori'})).status,200);assert.equal(calls,1);
});
function companion(fetchImpl,options={}){
 let soul='bori',now=time,gps=point,allow=false,calls=0;const spoken=[];
 const doc={hidden:false,addEventListener(){},removeEventListener(){},querySelector(){return {querySelector:()=>true};},querySelectorAll(){return [];}};
 const c=new NearbyCompanion({document:doc,now:()=>now,getPoint:()=>gps,getSoul:()=>soul,getSession:()=>soul,getLanguage:()=> 'en',ensureGPS(){},canSpeak:()=>allow,speak:(line,language,state)=>{spoken.push(line);state('playing');state('ended');},...options,fetchImpl:async(...args)=>{calls++;return fetchImpl(...args);}});
 return {c,spoken,get calls(){return calls;},soul:value=>soul=value,gps:value=>gps=value,allow:()=>allow=true,now:value=>now=value};
}
test('three companions filter cached places on a new goal, keep park subplaces and drop a matching queued clip',async t=>{
 for(const soul of ['lumi','mori','bori']){
  const spoken=[],stopped=[];let pending;
  const service=companion(async()=>Response.json({id:'cached',soul,places:[park,skipped,wing]}),{
   autoStart:true,showEntry:false,canSpeak:()=>true,getSoul:()=>soul,getSession:()=>soul,
   speak:(line,language,onState)=>{spoken.push(line);onState('loading');pending=onState;},stopUnheard:line=>stopped.push(line)
  });
  t.after(()=>service.c.destroy());await flush();service.c.tick();
  const first=spoken[0];assert.ok(first.includes(park.names.en));
  service.c.riderTurn('我想去首尔森林');pending('playing');
  assert.deepEqual(stopped,[first]);assert.equal(service.c.lastInvited,null);
  service.c.declinedPlaces.push(skipped);service.c.blockedPlace=skipped;
  service.c.tick();service.c.tick();assert.ok(spoken.at(-1).includes(wing.names.en));
  assert.equal(spoken.length,2);pending('playing');pending('ended');
  service.c.riderTurn('取消目的地');assert.equal(service.c.riderDestination,null);
 }
});
test('location is opt-in; losing permission or changing characters cancels late results',async t=>{
 let finish,signal;const a=companion((_,options)=>{signal=options.signal;return new Promise(r=>finish=r);});t.after(()=>a.c.destroy());a.c.tick();assert.equal(a.calls,0);a.gps(null);a.c.enable();assert.equal(a.calls,0);a.gps(point);a.c.tick();assert.equal(a.calls,1);a.soul('mori');a.c.tick();assert.equal(signal.aborted,true);finish(Response.json({id:'old',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}));await flush();assert.equal(a.c.result,null);assert.deepEqual(a.c.context(),{});
});
test('each soul varies automatic invitations with or without a destination, replays a stop and resumes on the next scan',async t=>{
 for(const soul of ['lumi','mori','bori'])for(const language of ['en','ko','zh'])for(const hasDestination of [true,false]){
  assert.ok(invitationCount(soul)>=5);
  const places=Array.from({length:invitationCount(soul)},(_,index)=>({
   name:'Place '+index,id:'node/'+index,kind:INTERESTS[soul][0],lat:point.lat+.005*index,lon:point.lon
  }));
  let current=0;
  const lookup=async()=>Response.json({id:'search'+current,soul,places:[places[current]]});
  const options={autoStart:true,showEntry:false,canSpeak:()=>true,getSoul:()=>soul,getSession:()=>soul,getLanguage:()=>language};
  const a=companion(lookup,options);t.after(()=>a.c.destroy());
  const storage=new Map();
  a.c.doc.defaultView={localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}};
  const destination={en:'I want to go to Seoul Forest.',ko:'서울숲에 가고 싶어.',zh:'想去首尔森林。'}[language];
  if(hasDestination)a.c.riderTurn(destination);
  await flush();a.c.tick();
  const lines=[a.spoken.at(-1)];
  a.c.listen(places[0].id);assert.equal(a.spoken.at(-1),lines[0]);
  const nextRide=companion(lookup,{...options,document:a.c.doc});t.after(()=>nextRide.c.destroy());
  if(hasDestination)nextRide.c.riderTurn(destination);
  await flush();nextRide.c.tick();
  assert.notEqual(nextRide.spoken[0],lines[0]);
  for(current=1;current<places.length;current++){
   const stamp=time+current*310000;
   a.now(stamp);a.gps({...point,lat:places[current].lat,time:stamp});
   a.c.tick();await flush();
   a.now(stamp+4000);a.gps({...point,lat:places[current].lat,time:stamp+4000});a.c.tick();
   assert.equal(a.spoken.length,current+2);
   lines.push(a.spoken.at(-1));
  }
  const wording=lines.map((line,i)=>{assert.ok(line.includes(places[i].name));return line.replace(places[i].name,'<place>');});
  assert.equal(new Set(wording).size,places.length);
  assert.equal(a.c.context().riderDestination,hasDestination?destination:undefined);
  assert.equal(a.c.route,null);
 }
});
test('Lulu rotates heard sentences across scans, stays quiet when the park is exhausted and can still replay on request',async t=>{
 const park={id:'node/123',name:'Test Park',kind:'park',lat:point.lat,lon:point.lon};
 const garden={...park,id:'node/124',name:'Test Garden',kind:'garden',lat:point.lat+.001};
 for(const language of ['en','ko','zh']){
  const saved=new Map(),heard=new Set();
  const start=async places=>{
   const a=companion(async()=>Response.json({id:'list',soul:'mori',places}),{getSoul:()=>'mori',getSession:()=>'lulu-ride',getLanguage:()=>language,canSpeak:()=>true});
   t.after(()=>a.c.destroy());a.c.doc.defaultView={localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}};
   a.c.enable();await flush();a.c.tick();return a;
  };
  for(let i=0;i<invitationCount('mori');i++){
   const a=await start([park]);const line=a.spoken[0];assert.ok(line?.includes(park.name),language+' scan '+i);
   for(const key of invitationSentenceKeys(line)){assert.ok(!heard.has(key),language+' repeated a sentence');heard.add(key);}
   assert.equal(a.c.say(park),null,'GPS cannot replay an already heard place');
   a.c.listen(park.id);assert.deepEqual(a.spoken,[line,line]);
  }
  const exhausted=await start([park,garden]);assert.deepEqual(exhausted.spoken,[]);
  exhausted.c.tick();assert.equal(exhausted.spoken.length,1);assert.ok(exhausted.spoken[0].includes(garden.name));
  exhausted.c.listen(garden.id);assert.equal(exhausted.spoken[1],exhausted.spoken[0]);
 }
});
test('a blocked Lulu invitation overtaken by a spoken chat choice or refusal cannot play itself later',async t=>{
 const park={id:'node/123',name:'Test Park',kind:'park',lat:point.lat,lon:point.lon};
 const a=companion(async()=>Response.json({id:'list',soul:'mori',places:[park]}),{getSoul:()=>'mori',canSpeak:()=>true});
 t.after(()=>a.c.destroy());a.c.enable();await flush();a.c.blockedPlace=park;
 const line='Shall we stop at Test Park?';
 a.c.recordConversation({soul:'mori',user:'Where should we go?',reply:line});a.c.tick();assert.deepEqual(a.spoken,[]);
 a.c.listen(park.id);assert.deepEqual(a.spoken,[line]);
 a.c.riderTurn('Let’s skip that stop.');a.c.blockedPlace=park;a.c.tick();a.c.tick();
 assert.equal(a.c.blockedPlace,null);assert.deepEqual(a.spoken,[line]);
});
test('Popo uses the verified food category and omits unknown distances in all interface languages',()=>{
 for(const language of ['en','ko','zh']){
  const types=['cafe','bakery','restaurant','ice_cream','food_court'];
  const lines=types.map(kind=>invitation({name:'Aster',kind},'bori',language));
  assert.equal(new Set(lines).size,types.length);
  for(const line of lines){assert.ok(line.includes('Aster'));assert.doesNotMatch(line,/NaN|undefined/);}
 }
});
test('GPS invitations use map evidence without assuming bicycle equipment or vegetation at a viewpoint',t=>{
 for(const language of ['en','ko','zh']){
  const a=companion(async()=>Response.json({places:[]}),{getLanguage:()=>language});t.after(()=>a.c.destroy());a.allow();
  assert.doesNotMatch(a.c.c.why.mori,/green place|초록 공간|绿地/iu);
  const unknown={id:'unknown',name:'Aster',kind:'viewpoint',lat:null,lon:point.lon};
  assert.equal(a.c.say(unknown,true),false);assert.equal(a.c.state,'expired');assert.deepEqual(a.spoken,[]);
  for(const [soul,kinds] of Object.entries(INTERESTS))for(const kind of kinds)for(const d of [undefined,120,1450]){
   const place={name:'Aster',kind,distance:d};
   for(let i=0;i<invitationCount(soul);i++)for(const detour of [false,true]){
    const line=invitation(place,soul,language,detour,i);assert.ok(line.includes(place.name));
    assert.doesNotMatch(line,/my basket|back here|바구니|车篮|already open|opens at|영업 중이야|正在营业|我闻到了/u);
    if(d===undefined)assert.doesNotMatch(line,/\d+\s*(?:km|m|米)/u);
   }
  }
 }
});
test('GPS recovery restores results and refresh keeps an explicitly selected route',async t=>{
 const data={id:'test-search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};const a=companion(async()=>Response.json(data));t.after(()=>a.c.destroy());a.c.enable();await flush();
 const route=parseRoute(routeFixture(),point,{lat:37.547,lon:127.042});a.c.route=route;a.c.selectedPlace=data.places[0];a.gps(null);a.c.tick();assert.equal(a.c.state,'waiting');a.gps(point);a.c.tick();assert.equal(a.c.state,'ready');assert.equal(a.calls,1);
 await a.c.search();assert.equal(a.c.route,route);assert.equal(a.c.selectedPlace.id,'node/3');
 a.now(time+1500001);a.gps({...point,time:time+1500001});a.c.tick();await flush();assert.equal(a.calls,3,'stationary sessions refresh before references expire');assert.equal(a.c.route,route);
});
test('paused or hidden sessions cancel search and resume interrupted work only once',async t=>{
 let finish,paused=false;const a=companion(()=>new Promise(r=>finish=r),{isPaused:()=>paused});t.after(()=>a.c.destroy());a.c.enable();paused=true;a.c.tick();assert.equal(a.c.state,'paused');finish(Response.json({id:'old',soul:'bori',places:[]}));await flush();assert.equal(a.c.result,null);
 paused=false;a.c.tick();assert.equal(a.calls,2);finish(Response.json({id:'new',soul:'bori',places:[]}));await flush();a.c.tick();assert.equal(a.calls,2);assert.equal(a.c.state,'empty');
 const job=a.c.search();a.c.doc.hidden=true;a.c.onVisibility();finish(Response.json({id:'hidden',soul:'bori',places:[]}));await job;a.c.doc.hidden=false;a.c.tick();assert.equal(a.calls,4);finish(Response.json({id:'restored',soul:'bori',places:[]}));await flush();
});
test('manual speech uses current distance, reports playback failures and defers busy conversations',async t=>{
 let state,paused=false;const lines=[];const a=companion(async()=>Response.json({id:'search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}),{isPaused:()=>paused,speak:(line,lang,callback)=>{lines.push(line);state=callback;}});t.after(()=>a.c.destroy());a.c.enable();await flush();
 a.c.listen('node/3');assert.equal(a.c.speechStatus,'voiceBusy');assert.equal(lines.length,0);a.allow();paused=true;a.c.listen('node/3');assert.equal(a.c.speechStatus,'voiceMuted');paused=false;
 a.gps({...point,lat:37.547,lon:127.042});a.c.listen('node/3');assert.match(lines[0],/about 0 m/);state('blocked');assert.equal(a.c.speechStatus,'voiceBlocked');assert.equal(a.c.pendingSpeech,null);
 a.c.listen('node/3');state('playing');assert.equal(a.c.speechStatus,'voicePlaying');state('ended');assert.equal(a.c.speechStatus,'');a.gps(null);a.c.listen('node/3');assert.equal(lines.length,2);assert.equal(a.c.state,'waiting');
});
test('duplicate map labels collapse without dropping separate branches or changing the selected route ID',async()=>{
 const cafe=parsePlaces(fixture).find(p=>p.kind==='cafe'),duplicate={...cafe,id:'duplicate',lat:cafe.lat+.0002},branch={...cafe,id:'other-branch',lat:cafe.lat+.004};
 const ranked=rankPlaces([cafe,duplicate,branch],point,'bori');assert.equal(ranked.length,2);assert.ok(ranked.some(p=>p.id==='other-branch'));
 const service=createNearbyService({fieldPlaces:[],now:()=>time,tileLookup:async()=>[cafe,duplicate,branch],fetchImpl:async url=>String(url).includes('brouter')?Response.json(routeFixture()):new Response('busy',{status:503})});
 const data=await service.search({point,soul:'bori',language:'ko'});assert.equal(service.resolve(data.id,'bori','en').places[0].id,data.places[0].id);assert.equal((await service.route({point,searchId:data.id,placeId:data.places[0].id})).distance,900);
});
test('a manual suggestion can play before an automatic greeting and a rejected automatic attempt stays pending',async t=>{
 let accepted=false;const data={id:'search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};
 const a=companion(async()=>Response.json(data),{canSpeakManual:()=>true});t.after(()=>a.c.destroy());a.c.enable();await flush();a.c.listen('node/3');assert.equal(a.spoken.length,1,'manual playback does not require automatic-greeting readiness');
 const b=companion(async()=>Response.json(data),{canSpeak:()=>true,speak:(line,lang,state)=>{if(accepted)state('playing');return accepted;}});t.after(()=>b.c.destroy());b.c.enable();await flush();b.c.tick();assert.ok(b.c.pendingSpeech);accepted=true;b.c.tick();assert.equal(b.c.pendingSpeech,null);assert.equal(b.c.seen.length,1);
});
test('a screen change retries an unheard offer once and ignores playback callbacks from the previous screen',async t=>{
 const calls=[],data={id:'search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};
 const a=companion(async()=>Response.json(data),{autoStart:true,showEntry:false,canSpeak:()=>true,speak:(line,lang,state)=>{calls.push({line,state});state('loading');}});
 t.after(()=>a.c.destroy());await flush();a.c.tick();a.c.tick();
 assert.equal(calls.length,1);assert.equal(a.c.seen.length,0);assert.equal(a.c.context().playedInvitation,undefined);
 a.c.cancelUnheardOffer();a.c.tick();assert.equal(calls.length,2);assert.equal(calls[0].line,calls[1].line);
 calls[0].state('playing');assert.equal(a.c.seen.length,0);
 calls[1].state('playing');calls[1].state('ended');a.c.tick();
 assert.equal(a.c.seen.length,1);assert.equal(a.c.context().playedInvitation.line,calls[1].line);assert.equal(calls.length,2);
});
test('search opt-in and manual replay prepare browser audio synchronously before playback',async t=>{
 const events=[],data={id:'search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};const a=companion(async()=>Response.json(data),{canSpeakManual:()=>true,prepareSpeech:()=>{events.push('prepare');return Promise.resolve(true);},speak:(line,language,callback)=>{events.push('speak');callback('playing');}});t.after(()=>a.c.destroy());a.c.enable();assert.deepEqual(events,['prepare']);await flush();a.c.listen('node/3');assert.deepEqual(events,['prepare','prepare','speak']);assert.equal(a.c.speechStatus,'voicePlaying');
});
test('moderate GPS gives each companion an optional area stop after a destination, without a distance or routing claim',async t=>{
 const gps={...point,accuracy:140};
 const service=createNearbyService({fieldPlaces:[],now:()=>time,fetchImpl:async()=>Response.json(fixture)});
 for(const [soul,kind] of [['lumi','museum'],['mori','garden'],['bori','cafe']]){
  let location=null;
  const a=companion(async(_,opts)=>Response.json(await service.search(JSON.parse(opts.body))),{
   autoStart:true,getSoul:()=>soul,getSession:()=>soul,getPoint:()=>location,getGPSState:()=>location?'weak':'waiting',
   canSpeak:()=>true,getRoutePoint:()=>null
  });t.after(()=>a.c.destroy());
  a.c.riderTurn('想去首尔森林');a.c.tick();assert.equal(a.calls,0);
  location=gps;a.c.tick();await flush();a.c.tick();
  assert.equal(a.spoken.length,1);assert.equal(a.c.lastInvited.kind,kind);
  assert.equal(a.c.lastInvited.distance,null);assert.doesNotMatch(a.spoken[0],/\d+\s*(?:m|km)\b/i);
  assert.equal(a.c.context().riderDestination,'想去首尔森林');
  const place=service.resolve(a.c.context().nearbyId,soul).places[0];assert.equal(place.distance,null);
  await a.c.plan(place.id);assert.equal(a.calls,1);
  await assert.rejects(service.route({point:gps,searchId:a.c.result.id,placeId:place.id}),{code:'search_again'});
  a.c.riderTurn('这次不去');assert.deepEqual(a.c.context().declinedPlaceIds,[place.id]);
  a.c.riderTurn('不要绕路');a.c.tick();assert.equal(a.spoken.length,1);
 }
 await assert.rejects(service.search({point:{...gps,accuracy:251},soul:'bori'}),{code:'invalid_location'});
 await assert.rejects(service.search({point:{...gps,time:time-31000},soul:'bori'}),{code:'invalid_location'});
});
test('a place request made before the first fix survives ordinary conversation and is fulfilled once the map is ready',async t=>{
 for(const [soul,request] of [['lumi','추천할 만한 곳 있어?'],['mori','推荐个地方'],['bori','Recommend a café']]){
  let location=null,finish;
  const a=companion(()=>new Promise(resolve=>finish=resolve),{autoStart:true,getSoul:()=>soul,getSession:()=>soul,getPoint:()=>location,
   getGPSState:()=>location?'connected':'waiting',canSpeak:()=>true});t.after(()=>a.c.destroy());
  a.c.riderTurn('想去首尔森林');a.c.riderTurn(request);
  assert.equal(a.c.context().nearbyPending,true,request);a.c.riderTurn('Thanks');
  location=point;a.c.tick();assert.equal(a.calls,1);assert.equal(a.spoken.length,0);
  finish(Response.json({id:'resolved',soul,places:rankPlaces(parsePlaces(fixture),point,soul)}));await flush();a.c.tick();a.c.tick();
  assert.equal(a.spoken.length,1);assert.equal(a.c.context().nearbyPending,undefined);
  assert.equal(a.c.requestedIdea,false);assert.equal(a.c.riderDestination,'想去首尔森林');
 }
});
test('automatic suggestions wait for quiet, deduplicate and stop with stale GPS',async t=>{
 const a=companion(async()=>Response.json({id:'test-search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}));t.after(()=>a.c.destroy());a.c.enable();await flush();a.c.tick();assert.equal(a.spoken.length,0);a.allow();a.c.tick();assert.equal(a.spoken.length,1);a.c.tick();assert.equal(a.spoken.length,1);assert.equal(a.c.context().nearbyId,'test-search');a.now(time+31000);a.c.tick();assert.deepEqual(a.c.context(),{});
});
test('small confirmed movement unlocks a nearby approaching stop from the same search; dwelling, a stray fix and refusals stay quiet',async t=>{
 const places=[
  {id:'a',name:'Coffee One',kind:'cafe',lat:point.lat,lon:point.lon},
  {id:'b',name:'Bread Two',kind:'bakery',lat:point.lat+.0013,lon:point.lon},
  {id:'c',name:'Dining Three',kind:'restaurant',lat:point.lat+.0027,lon:point.lon}
 ];
 const spoken=[];
 const a=companion(async()=>Response.json({id:'same',soul:'bori',places}),{autoStart:true,canSpeak:()=>true,speak:(line,lang,state)=>{spoken.push(line);state('playing');state('ended');}});
 t.after(()=>a.c.destroy());
 const fix=(seconds,north,accuracy=8)=>{const stamp=time+seconds*1000;a.now(stamp);a.gps({...point,lat:point.lat+north,time:stamp,accuracy});a.c.tick();};
 a.c.riderTurn('想去首尔森林');await flush();fix(2,0);
 for(const [sec,pos] of [[85,.00015],[90,-.00015],[95,.00075],[97,0],[101,.00012]])fix(sec,pos);
 assert.equal(spoken.length,1,'time, wander inside the accuracy envelope and an isolated GPS jump are insufficient');
 fix(106,.00072);fix(110,.00077);
 assert.equal(a.calls,1);assert.equal(spoken.length,2);assert.match(spoken[1],/Bread Two/);
 const original=spoken[1];
 fix(115,.00083);a.c.listen('b');assert.equal(spoken.at(-1),original,'a replay preserves the original spoken sentence after moving');
 a.c.riderTurn('No thanks.');
 fix(200,.00148);fix(205,.00160);assert.equal(spoken.length,3,'skipping the current offer gives the rider a quiet interval');
 a.c.riderTurn('No more detours.');
 fix(305,.00180);fix(310,.00190);assert.equal(spoken.length,3);
 a.c.riderTurn('Where should we go?');fix(311,.00191);assert.match(spoken.at(-1),/Dining Three/);
 assert.equal(a.c.context().riderDestination,'想去首尔森林');assert.equal(a.c.route,null);
  for(const quiet of ['Please be quiet.','请安静一会儿。','조용히 가자.','이번엔 들르지 말고 원래 목적지까지 조용히 같이 가자.']){
   a.c.riderTurn(quiet);assert.equal(a.c.context().directRide,true);
   assert.equal(a.c.context().riderDestination,'想去首尔森林');
   a.c.riderTurn('Where should we go?');assert.equal(a.c.directRide,false);
  }
});

test('automatic mode requests GPS once, waits for permission, and needs no nearby UI or start action',async t=>{
 let gps=null,permission='off',requests=0,active=false;
 const a=companion(async()=>Response.json({id:'auto',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}),{autoStart:true,showEntry:false,isActive:()=>active,getPoint:()=>gps,getGPSState:()=>permission,ensureGPS:()=>{requests++;permission='waiting';},canSpeak:()=>true});t.after(()=>a.c.destroy());
 a.c.tick();assert.equal(requests,0);active=true;a.c.tick();a.c.tick();assert.equal(requests,1);assert.equal(a.calls,0);
 permission='denied';a.c.tick();assert.equal(requests,1);assert.equal(a.calls,0);
 permission='connected';gps=point;a.c.tick();await flush();a.c.tick();assert.equal(a.calls,1);assert.equal(a.c.enabled,true);assert.equal(a.spoken.length,1);assert.equal(a.c.dialog,undefined);
 active=false;a.c.tick();assert.equal(a.spoken.length,1);
});

test('all three characters automatically select their own place category after GPS connects',async t=>{
 for(const [soul,kind] of [['lumi','museum'],['mori','garden'],['bori','cafe']]){
  const a=companion(async()=>Response.json({id:'auto',soul,places:rankPlaces(parsePlaces(fixture),point,soul)}),{autoStart:true,showEntry:false,getSoul:()=>soul,getSession:()=>soul,canSpeak:()=>true});t.after(()=>a.c.destroy());
  await flush();a.c.tick();assert.equal(a.spoken.length,1);assert.equal(a.c.seen[0].kind,kind);
 }
});

test('automatic playback blocked by the browser waits for an existing UI gesture before retrying',async t=>{
 let count=0;const a=companion(async()=>Response.json({id:'auto',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}),{autoStart:true,showEntry:false,canSpeak:()=>true,speak:(line,lang,state)=>{count++;state(count===1?'blocked':'playing');}});t.after(()=>a.c.destroy());
 await flush();a.c.tick();a.c.tick();assert.equal(count,1);a.c.onGesture();a.c.tick();assert.equal(count,2);assert.equal(a.c.lastInvited.id,'node/3');a.c.tick();assert.equal(count,2);
});
test('a why follow-up carries only the last played map sentence for a fresh matching rider session',async t=>{
 const place=rankPlaces(parsePlaces(fixture),point,'bori')[0];
 let places=[place],onState,line;
 const a=companion(async()=>Response.json({id:'search',soul:'bori',places}),{autoStart:true,canSpeak:()=>true,speak:(text,lang,cb)=>{line=text;onState=cb;}});
 t.after(()=>a.c.destroy());await flush();a.c.tick();onState('loading');
 assert.equal(a.c.context().playedInvitation,undefined);onState('blocked');assert.equal(a.c.context().playedInvitation,undefined);
 a.c.onGesture();a.c.tick();onState('playing');onState('ended');a.c.riderTurn('为什么推荐那里？');
 const heard=a.c.context();assert.equal(heard.invitedPlaceId,place.id);assert.equal(heard.playedInvitation.line,line);
 assert.equal(verifiedInvitationQuote(place,'bori',heard.playedInvitation),line);
 a.soul('mori');assert.deepEqual(a.c.context(),{});a.soul('bori');
 a.gps(null);assert.equal(a.c.context().playedInvitation,undefined);a.gps(point);
 a.now(time+300001);a.gps({...point,time:time+300001});assert.equal(a.c.context().playedInvitation,undefined);
 a.c.listen(place.id);onState('playing');assert.equal(a.c.context().playedInvitation.line,line);
 a.c.recordConversation({soul:'mori',user:'Name my basket.',reply:'Pip.'});
 a.c.recordConversation({soul:'bori',user:'Name my basket.',reply:''});
 assert.equal(a.c.context().playedInvitation.line,line,'an unrelated role or failed response does not clear what was heard');
 a.c.recordConversation({soul:'bori',user:'Name my basket.',reply:'Pocket Picnic.'});
 assert.equal(a.c.context().playedInvitation,undefined,'even a chat that mentions no place supersedes the invitation');
 a.c.listen(place.id);onState('playing');assert.equal(a.c.context().playedInvitation.line,line);
 a.c.recordConversation({soul:'bori',user:'Your pick?',reply:'How about Test Cafe?'});
 assert.equal(a.c.context().playedInvitation,undefined,'a chat invitation supersedes the auto-spoken one even for the same venue');
 a.c.listen(place.id);onState('playing');assert.equal(a.c.context().playedInvitation,undefined,'a free-form chat replay is not a verified template');
 places=[];await a.c.search();assert.equal(a.c.context().invitedPlaceId,undefined);
});
test('a historical invitation must reconstruct exactly with its verified place, persona, language and form',()=>{
 for(const soul of Object.keys(INTERESTS))for(const language of ['en','ko','zh']){
  const place={id:'field/one',kind:INTERESTS[soul][0],name:'Aster',names:{en:'Aster',ko:'별꽃',zh:'星花'},distance:1402};
  for(const distance of [0,179,855,1250])for(const detour of [true,false]){
   for(let index=0;index<invitationCount(soul);index++){
    const line=invitation({...place,distance},soul,language,detour,index);
    const played={form:'base'+index,language,line};
    assert.equal(verifiedInvitationQuote(place,soul,played),line);
    assert.equal(verifiedInvitationQuote(place,soul,{...played,line:line+' Open until midnight.'}),null);
   }
  }
  const previous={...place,kind:'different'},options={previous,approaching:true,recent:[]};
  for(const expected of ['approach','change','category']){
   const turn=rideInvitation({...place,distance:117},soul,language,true,0,options);
   assert.equal(turn.key,expected);options.recent.push(turn.key);
   const played={form:turn.key,line:turn.line,language};
   assert.equal(verifiedInvitationQuote(place,soul,played),turn.line);
   assert.equal(verifiedInvitationQuote({...place,name:'Elsewhere',names:{}},soul,played),null);
   assert.equal(verifiedInvitationQuote(place,soul,{...played,form:'__proto__'}),null);
   assert.equal(verifiedInvitationQuote(place,soul,{...played,line:'X'.repeat(481)}),null);
  }
 }
});

test('an automatic session retries a failed GPS watch with backoff and respects a later denial',async t=>{
 let point=null,gpsState='error',requests=0;
 const a=companion(async()=>Response.json({id:'auto',soul:'bori',places:[]}),{autoStart:true,showEntry:false,getPoint:()=>point,getGPSState:()=>gpsState,ensureGPS:()=>{requests++;}});t.after(()=>a.c.destroy());
 a.c.tick();assert.equal(requests,1);a.now(time+60001);a.c.tick();assert.equal(requests,2);
 gpsState='denied';a.now(time+120002);a.c.tick();assert.equal(requests,2);assert.equal(a.calls,0);
});

test('automatic lookup retries a provider outage with backoff and recovers without a button',async t=>{
 let n=0;const a=companion(async()=>++n===1?new Response('{}',{status:503}):Response.json({id:'auto',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}),{autoStart:true,showEntry:false});t.after(()=>a.c.destroy());
 await flush();a.c.tick();assert.equal(n,1);a.now(time+60001);a.gps({...point,time:time+60001});a.c.tick();await flush();assert.equal(n,2);assert.equal(a.c.state,'ready');
});

test('a named destination survives spontaneous detours, accepting or declining, and inviting another choice',async t=>{
 const data={id:'choice',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};
 const a=companion(async()=>Response.json(data),{autoStart:true,showEntry:false,canSpeak:()=>true});t.after(()=>a.c.destroy());await flush();
 a.c.riderTurn('I want to go to Seoul Forest.');a.c.tick();
 assert.equal(a.spoken.length,1);assert.match(a.spoken[0],/Test Cafe.*before we carry on/);
 for(const text of ['Take me there.','先去那里吧','我们去哪里？','어디로 갈까?','Suggest somewhere else.']){
  a.c.riderTurn(text);assert.equal(a.c.context().riderDestination,'I want to go to Seoul Forest.');
 }
 await a.c.search();a.c.tick();assert.equal(a.spoken.length,1);
 a.c.riderTurn('取消目的地');assert.equal(a.c.riderDestination,null);
});
test('a chat invitation, a pass, and a later request for ideas keep the rider in control',async t=>{
 const data={id:'choice',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')};
 const a=companion(async()=>Response.json(data),{autoStart:true,showEntry:false,canSpeak:()=>true});t.after(()=>a.c.destroy());await flush();
 a.c.riderTurn('我想去首尔森林');a.c.riderTurn('不要绕路');a.c.tick();assert.equal(a.spoken.length,0);
 a.c.recordConversation({user:'我们去哪儿？',reply:'我想去 Test Cafe，先去看看？'});
 assert.equal(a.c.directRide,false);assert.equal(a.c.context().invitedPlaceId,'node/3');
 a.c.recordConversation({user:'这次不去。',reply:'好，我们继续去首尔森林。'});
 assert.deepEqual(a.c.context().declinedPlaceIds,['node/3']);assert.equal(a.c.context().riderDestination,'我想去首尔森林');
 a.now(time+200000);a.gps({...point,time:time+200000});await a.c.search();a.c.tick();assert.equal(a.spoken.length,0);
});
test('a direct trip suppresses suggestions, while naming a goal or skipping one café keeps later invitations open',async t=>{
 const cafe=rankPlaces(parsePlaces(fixture),point,'bori')[0];
 const next={...cafe,id:'node/7',name:'Next Bakery',names:{},kind:'bakery'};
 const cases=[
  ['I want to go to Seoul Forest.','Let’s skip that café.','Let’s skip cafés today and stay on the way to Seoul Forest.','Where should we go?'],
  ['서울숲에 가고 싶어.','그 카페에는 들르지 말자.','오늘은 카페에 안 들르고 서울숲으로 쭉 갈래','우리 어디로 갈까?'],
  ['我想去首尔森林。','这家咖啡馆就不去了。','今天不去咖啡馆，咱们直奔首尔森林。','我们去哪儿？']
 ];
 for(const [goal,pass,direct,open] of cases){
  const a=companion(async()=>Response.json({id:'choice',soul:'bori',places:[cafe,next]}),{autoStart:true,showEntry:false,canSpeak:()=>true});
  t.after(()=>a.c.destroy());await flush();
  a.c.riderTurn(goal);assert.equal(a.c.directRide,false);a.c.tick();assert.equal(a.spoken.length,1);
  a.c.recordConversation({user:goal,reply:'Test Cafe?'});
  a.c.riderTurn(pass);assert.equal(a.c.directRide,false);assert.deepEqual(a.c.context().declinedPlaceIds,[cafe.id]);
  a.now(time+190000);a.gps({...point,time:time+190000});await a.c.search();
  a.c.riderTurn(direct);assert.equal(a.c.context().directRide,true);a.c.tick();assert.equal(a.spoken.length,1);
  assert.equal(destinationIntent(direct),'focus');
  a.c.riderTurn(open);a.c.tick();assert.equal(a.spoken.length,2);assert.match(a.spoken[1],/Next Bakery/);
 }
});
test('text and voice receive a free in-character pick from verified candidates even with an existing goal',async()=>{
 let prompt;const id='00000000-0000-0000-0000-000000000002';
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},getNearby:()=>({places:[{id:'known',name:'Test Cafe',kind:'cafe'},{id:'skipped',name:'Declined Cafe',kind:'cafe'}]}),fetchImpl:async(_,options)=>{prompt=JSON.parse(options.body).messages[0].content;return Response.json({choices:[{message:{content:'Test Cafe would be my pick.'}}]});}});
 for(const [language,user] of [['en','Where should we go?'],['zh','我们去哪里？'],['ko','우리 어디로 갈까?']])for(const voice of [false,true]){
  await service.reply({soul:'bori',voice,language,messages:[{role:'user',content:user}],context:{nearbyId:id,riderDestination:'Seoul Forest',invitedPlaceId:'unverified',declinedPlaceIds:['skipped']}});
  assert.match(prompt,/地图条目只有名字|지도에서 확인한 것은|The map supplies names/);assert.match(prompt,/YOUR pick now/);assert.match(prompt,/Test Cafe/);assert.match(prompt,/Seoul Forest/);assert.doesNotMatch(prompt,/Declined Cafe|Last verified invitation/);
 }
});
test('a mapped invitation is checked before any generated sensory claim reaches voice or chat',async()=>{
 const place=rankPlaces(parsePlaces(fixture),point,'bori')[0],frames=[];
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},getNearby:()=>({places:[place]}),fetchImpl:async()=>Response.json({choices:[{message:{content:'我刚路过 Test Cafe 时闻到了他们家的拿铁。我们去那里吧。'}}]})});
 const result=await service.reply({soul:'bori',language:'zh',voice:true,context:{nearbyId:'00000000-0000-0000-0000-000000000002',riderDestination:'首尔森林'},messages:[{role:'user',content:'我们去哪里？'}]},{onDelta:part=>frames.push(part)});
 assert.match(result.reply,/Test Cafe/);assert.match(result.reply,/要不要/);assert.doesNotMatch(result.reply,/闻到|拿铁/);assert.equal(frames.join(''),result.reply);
});
test('verified picks can keep a simple invitation, but never pass extra venues, hours or ratings to any character',()=>{
 const places=[
  {name:'First Map Entry',distance:30},
  {name:'Second Map Entry',names:{ko:'두 번째 장소',zh:'第二个地点'},distance:125}
 ];
 for(const soul of ['lumi','mori','bori'])for(const [language,name,extra] of [
  ['en','Second Map Entry','Or try Moonlight Castle: it has five stars and a peach pie until 22:00.'],
  ['ko','두 번째 장소','달빛성도 가자. 거기 평점 5점이고 밤 10시까지 복숭아 파이를 팔아.'],
  ['zh','第二个地点','还有月光城堡也不错，评分五星，蜜桃派卖到晚上十点。']
 ]){
  const messages=[{role:'user',content:'Where should we go?'}];
  const payload={soul,language,messages,riderDestination:'Seoul Forest'};
  const known={en:'How about '+name+'?',ko:name+' 어때?',zh:'要不要去「'+name+'」看看？'}[language];
  assert.equal(groundedPlaceReply(known,payload,places),known);
  for(const reply of [known+' '+extra,extra]){
   const safe=groundedPlaceReply(reply,payload,places);
   assert.ok(safe.includes(reply.startsWith(known)?name:places[0].name));
   assert.doesNotMatch(safe,/Moonlight|Castle|22:00|peach pie|달빛성|평점|복숭아|月光城堡|评分|蜜桃/iu);
  }
 }
});
test('nearby place requests distinguish an invitation from ordinary conversation and unsupported venue details',()=>{
 for(const ask of ['Is there a cafe nearby?','Any parks around here?','附近有什么咖啡店？','哪里有附近的公园？','근처에 카페 있어?','이 주변에 공원 추천해 줘.'])assert.ok(asksForNearbyPlace(ask),ask);
 for(const other of ['I like the cafe nearby.','Is the nearby cafe open?','附近有个咖啡店，我刚路过。','附近那家咖啡店几点关门？','근처에 카페가 있어서 좋아.','근처 카페 영업시간 알아?'])assert.equal(asksForNearbyPlace(other),false,other);
});
test('category and straight-line distance outrank persona, map ordering and the model’s venue choice',()=>{
 const sameName=[{id:'far',name:'Echo',kind:'cafe',distance:480},{id:'near',name:'Echo',kind:'cafe',distance:72}];
 const park={id:'park',name:'Echo Park',kind:'park',distance:5};
 const artMuseum={id:'art',name:'Hill Art Museum',kind:'museum',distance:320};
 const cases=[
  ['en','Where is the nearest café?','Where can we find the closest art museum?',/straight line/,/cycling routes/,/no verified distances/],
  ['ko','가장 가까운 카페는 어디야?','가장 가까운 미술관',/직선/,/자전거 경로/,/거리 정보가 없어/],
  ['zh','最近咖啡馆','最近的美术馆在哪里？',/直线/,/骑行路线/,/没有可核实的距离/]
 ];
 for(const soul of ['lumi','mori','bori'])for(const [language,ask,art,straight,route,unknown] of cases){
  const answer=(question,places)=>groundedPlaceReply('Definitely Echo Park, the fastest ride.',{soul,language,messages:[{role:'user',content:question}]},places);
  assert.ok(asksForNearbyPlace(ask),ask);assert.ok(asksForNearbyPlace(art),art);
  const mixed=[park,...sameName,{id:'missing',name:'Echo Garden',kind:'cafe'}];
  const nearest=answer(ask,mixed);
  assert.match(nearest,/Echo/);assert.match(nearest,/72/);assert.match(nearest,straight);assert.match(nearest,route);
  assert.doesNotMatch(nearest,/480|Echo Park|Echo Garden|fastest/);
  const missing=answer(ask,[park,artMuseum]);assert.doesNotMatch(missing,/Echo|Hill|fastest/);assert.match(missing,/café|카페|咖啡馆/);
  const noDistance=answer(ask,[park,{id:'c',name:'Echo East',kind:'cafe'}]);
  assert.match(noDistance,/Echo East/);assert.match(noDistance,unknown);assert.doesNotMatch(noDistance,/NaN|undefined|\d/);
  const artChoices=[park,{id:'generic',name:'History Museum',kind:'museum',distance:1},artMuseum];
  assert.match(answer(art,artChoices),/Hill Art Museum/);assert.doesNotMatch(answer(art,[park]),/Echo/);
  const otherOrigin={en:'Which café is closest to Seoul Forest?',ko:'서울숲에서 가장 가까운 카페?',zh:'离首尔森林最近的咖啡馆？'}[language];
  const differentOrigin=answer(otherOrigin,mixed);
  assert.match(differentOrigin,/other starting point|다른 지점|另一个地点/);assert.doesNotMatch(differentOrigin,/Echo|72|480/);
 }
 const payload={soul:'lumi',language:'en',messages:[{role:'user',content:'Where should we go?'}]};
 assert.equal(groundedPlaceReply('How about Echo West?',payload,[sameName[0],{...sameName[1],name:'Echo West'}]),'How about Echo West?');
});
test('once all matching places have been declined no other category is substituted or the rejected name repeated',async()=>{
 const cafe={name:'Rejected Café',id:'c',kind:'cafe',distance:10};
 const park={name:'Wrong Category',id:'p',kind:'park',distance:1};
 for(const soul of ['lumi','mori','bori']){
  const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},getNearby:()=>({places:[cafe,park]}),fetchImpl:async()=>Response.json({choices:[{message:{content:'Wrong Category?'}}]})});
  for(const declinedPlaceIds of [['c'],['c','p']]){
   const frames=[];
   const {reply}=await service.reply({soul,language:'en',messages:[{role:'user',content:'Where is the nearest café?'}],context:{nearbyId:'00000000-0000-0000-0000-000000000002',declinedPlaceIds}},{onDelta:delta=>frames.push(delta)});
   assert.match(reply,/verified match.*café/);assert.doesNotMatch(reply,/Rejected|Wrong Category/);assert.equal(frames.join(''),reply);
  }
 }
});
test('open choices without a verified place rotate character wishes without promoting unverified names from history',()=>{
 for(const language of ['en','ko','zh'])for(const soul of ['lumi','mori','bori']){
  const messages=[{role:'assistant',content:'Unverified Rose Pavilion'},{role:'user',content:'Your pick?'}];
  const ideas=[];
  for(let i=0;i<4;i++){
   const idea=unmappedRideIdea({soul,language,messages});
   assert.match(idea,{en:/don't have|haven't found|can't name/,ko:/아직|못 찾았/,zh:/还没|还说不出/}[language]);
   assert.doesNotMatch(idea,/Rose Pavilion/);
   ideas.push(idea);
   messages.push({role:'assistant',content:idea},{role:'user',content:'Another idea?'});
  }
  assert.equal(new Set(ideas.slice(0,3)).size,3);
  assert.equal(ideas[3],ideas[0]);
 }
});
test('route cancellation ignores late responses and clearing does not draw a fake line',async t=>{
 let finish;const a=companion(async url=>url.endsWith('/route')?new Promise(r=>finish=r):Response.json({id:'test-search',soul:'bori',places:rankPlaces(parsePlaces(fixture),point,'bori')}));t.after(()=>a.c.destroy());a.c.enable();await flush();const job=a.c.plan('node/3');a.c.reset();finish(Response.json(parseRoute(routeFixture(),point,{lat:37.547,lon:127.042})));await job;assert.equal(a.c.route,null);
 const handlers=[],sources=new Map();let fit=0;const map={getStyle:()=>({}),isStyleLoaded:()=>false,once:(_,fn)=>handlers.push(fn),getSource:id=>sources.get(id),addSource:(id,source)=>sources.set(id,{...source,setData(data){this.data=data;}}),addLayer(){},fitBounds(){fit++;}};
 paintSuggestedRoute(map,parseRoute(routeFixture(),point,{lat:37.547,lon:127.042}),{fit:true});paintSuggestedRoute(map,null);handlers.forEach(fn=>fn());assert.equal(sources.get('soul-suggested-route').data.features.length,0);assert.equal(fit,0);
});
test('chat receives only server-verified candidate data, including ordinary voice requests',async()=>{
 const nearby=createNearbyService({fieldPlaces:[],now:()=>time,fetchImpl:async()=>Response.json(fixture)}),result=await nearby.search({point,soul:'bori'});let prompt;
 const service=createChatService({env:{DASHSCOPE_API_KEY:'test-only'},now:()=>time,getNearby:(...args)=>nearby.resolve(...args),fetchImpl:async(_,options)=>{prompt=JSON.parse(options.body).messages[0].content;return Response.json({choices:[{message:{content:'We could try Test Cafe.'}}]});}});
 for(const voice of [false,true]){await service.reply({soul:'bori',language:'en',voice,messages:[{role:'user',content:'Is there a cafe nearby?'}],context:{nearbyId:result.id,places:[{name:'Forged Shop'}]}});assert.match(prompt,/SERVER-VERIFIED NEARBY PLACES/);assert.match(prompt,/Test Cafe/);assert.doesNotMatch(prompt,/Forged Shop/);}
});
test('real-map fallback is coalesced, remains personality-specific and does not block cycling routes',async()=>{
 let fallback=0,upstream=0;const service=createNearbyService({fieldPlaces:[],now:()=>time,tileLookup:async()=>{fallback++;return parsePlaces(fixture);},fetchImpl:async url=>{upstream++;return String(url).includes('brouter')?Response.json(routeFixture()):new Response('busy',{status:503});}});
 const [food,relaxed]=await Promise.all(['bori','mori'].map(soul=>service.search({point,soul})));assert.equal(fallback,1);assert.equal(upstream,1);assert.equal(food.provider,'OpenFreeMap');assert.equal(food.places[0].kind,'cafe');assert.equal(relaxed.places[0].kind,'garden');
 const route=await service.route({point,searchId:food.id,placeId:food.places[0].id});assert.equal(route.distance,900);assert.equal(upstream,2);
});
test('fallback map locations are bounded and unrelated or malformed POIs stay excluded',()=>{
 for(const lat of [-84,-37,0,37,84])for(const lon of [-179.999,0,179.999]){const tiles=nearbyTiles({lat,lon});assert.ok(tiles.length>0&&tiles.length<=25);assert.ok(tiles.every(t=>t.x>=0&&t.x<2**t.z&&t.y>=0&&t.y<2**t.z));}
 const feature={id:123,type:1,properties:{name:'Test Gallery',subclass:'art_gallery','name:ko':'시험 전시관'},toGeoJSON:()=>({geometry:{type:'Point',coordinates:[127.04,37.544]}})};
 assert.equal(mapPlace(feature,{z:14,x:1,y:1}).kind,'gallery');assert.equal(mapPlace({...feature,properties:{name:'Hospital',subclass:'clinic'}},{z:14,x:1,y:1}),null);assert.equal(mapPlace({...feature,type:3},{z:14,x:1,y:1}),null);
});
test('a London map search requests local POI detail for all three companions',async()=>{
 const london={...point,lat:51.5077,lon:-.1280};
 const lookup=createMapPlaceLookup({now:()=>time,fetchImpl:async url=>url.endsWith('/planet')?Response.json({tiles:['https://tiles.openfreemap.org/planet/test/{z}/{x}/{y}.pbf']}):new Response(new Uint8Array([0])),decode:(_,tile)=>tile.z===14?[
  {id:'m',name:'Museum',kind:'museum',lat:london.lat,lon:london.lon},
  {id:'g',name:'Garden',kind:'garden',lat:london.lat,lon:london.lon},
  {id:'c',name:'Cafe',kind:'cafe',lat:london.lat,lon:london.lon}
 ]:[]});
 const places=await lookup(london);
 for(const [soul,kind] of [['lumi','museum'],['mori','garden'],['bori','cafe']])assert.equal(rankPlaces(places,london,soul)[0]?.kind,kind);
});
test('map fallback caches decoded tiles and rejects metadata pointing outside its provider',async()=>{
 let count=0;const lookup=createMapPlaceLookup({now:()=>time,fetchImpl:async url=>{count++;return url.endsWith('/planet')?Response.json({tiles:['https://tiles.openfreemap.org/planet/test/{z}/{x}/{y}.pbf']}):new Response(new Uint8Array([0]));},decode:()=>parsePlaces(fixture)});
 assert.equal((await lookup(point)).length,3);const first=count;await lookup(point);assert.equal(count,first);
 const unsafe=createMapPlaceLookup({fetchImpl:async()=>Response.json({tiles:['https://untrusted.test/{z}/{x}/{y}.pbf']})});await assert.rejects(unsafe(point),/invalid_map_source/);
});
