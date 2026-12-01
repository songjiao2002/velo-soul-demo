import {VectorTile} from '@mapbox/vector-tile';
import {PbfReader} from 'pbf';
import {INTERESTS} from './public/nearby-core.mjs';
const kinds=new Set(Object.values(INTERESTS).flat());
const aliases={art_gallery:'gallery',monument:'historic',memorial:'historic',castle:'historic',archaeological_site:'historic'};
const clean=value=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,160):'';
const tileX=(lon,z)=>(lon+180)/360*2**z;
const tileY=(lat,z)=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*2**z;
export function nearbyTiles(point){
 const dy=2300/111000,dx=dy/Math.cos(point.lat*Math.PI/180);let z=14;
 while(z>10&&((dx*2/360*2**z)+2)*((tileY(Math.max(-85,point.lat-dy),z)-tileY(Math.min(85,point.lat+dy),z))+2)>25)z--;
 const tiles=[];for(let x=Math.floor(tileX(point.lon-dx,z));x<=Math.floor(tileX(point.lon+dx,z));x++)for(let y=Math.floor(tileY(Math.min(85,point.lat+dy),z));y<=Math.floor(tileY(Math.max(-85,point.lat-dy),z));y++)tiles.push({z,x:((x%2**z)+2**z)%2**z,y});
 if(tiles.length>25)throw Error('map_area_too_large');return tiles;
}
export function mapPlace(feature,tile){
 const p=feature.properties||{},name=clean(p.name||p['name:en']),raw=p.subclass||p.class,kind=aliases[raw]||raw;
 if(feature.type!==1||!name||!kinds.has(kind))return null;
 const geometry=feature.toGeoJSON(tile.x,tile.y,tile.z).geometry;if(geometry?.type!=='Point')return null;
 const [lon,lat]=geometry.coordinates;if(![lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>85)return null;
 return {id:`map/${tile.z}/${tile.x}/${tile.y}/${feature.id??name}`,name,names:{en:clean(p['name:en'])||name,ko:clean(p['name:ko'])||name,zh:clean(p['name:zh']||p['name:zh-Hans'])||name},kind,lat,lon,hours:'',source:`https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=18/${lat.toFixed(5)}/${lon.toFixed(5)}`};
}
export function parseMapPlaces(bytes,tile){
 const layer=new VectorTile(new PbfReader(bytes)).layers.poi,places=[];if(!layer)return places;
 if(layer.length>50000)throw Error('map_response_too_large');for(let i=0;i<layer.length;i++){const place=mapPlace(layer.feature(i),tile);if(place)places.push(place);}return places;
}
export function createMapPlaceLookup({fetchImpl=fetch,now=Date.now,decode=parseMapPlaces}={}){
 let metadata,metadataAt=0,metadataJob;const cache=new Map();
 async function bytes(url,signal,max){const r=await fetchImpl(url,{signal,redirect:'error'});if(!r.ok)throw Error('map_places_unavailable');let size=0;const chunks=[];for await(const c of r.body){size+=c.length;if(size>max)throw Error('map_response_too_large');chunks.push(c);}return Buffer.concat(chunks);}
 async function template(signal){
  if(metadata&&now()-metadataAt<3600000)return metadata;
  if(!metadataJob)metadataJob=(async()=>{const data=JSON.parse((await bytes('https://tiles.openfreemap.org/planet',signal,250000)).toString('utf8')),url=data.tiles?.[0];
   if(typeof url!=='string'||!/^https:\/\/tiles\.openfreemap\.org\/planet\/[a-zA-Z0-9_-]+\/\{z\}\/\{x\}\/\{y\}\.pbf$/.test(url))throw Error('invalid_map_source');metadata=url;metadataAt=now();return url;})().finally(()=>metadataJob=null);
  return metadataJob;
 }
 return async point=>{
  const signal=AbortSignal.timeout(18000),urlTemplate=await template(signal),places=[],seen=new Set();
  for(const tile of nearbyTiles(point)){
   const url=urlTemplate.replace('{z}',tile.z).replace('{x}',tile.x).replace('{y}',tile.y);let entry=cache.get(url);
   if(!entry||now()-entry.at>3600000){const raw=await bytes(url,signal,4000000);entry={at:now(),places:decode(raw,tile)};cache.set(url,entry);while(cache.size>64)cache.delete(cache.keys().next().value);}
   for(const p of entry.places){const key=p.name.toLowerCase()+':'+p.lat.toFixed(3)+':'+p.lon.toFixed(3);if(!seen.has(key)){seen.add(key);places.push(p);}}
  }
  return places;
 };
}
