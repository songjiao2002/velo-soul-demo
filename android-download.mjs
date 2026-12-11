import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Readable, Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {androidDownloadPath, validateAppRelease} from './public/app-update.mjs';

const assetOrigin='https://release-assets.githubusercontent.com';
const contentType='application/vnd.android.package-archive';

function readRelease(){
  try{return JSON.parse(readFileSync(new URL('./public/app-release.json',import.meta.url),'utf8'));}
  catch{return null;}
}

function requestedRange(value,size){
  const match=/^bytes=(\d{1,16})?-(\d{1,16})?$/.exec(value);
  if(!match||!(match[1]||match[2]))return null;
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return null;
  return {start,end,value:`bytes=${start}-${end}`};
}

// Retain a single chunk so a failed full-file checksum cannot look complete.
function verifyDownload(expectedSize,expectedDigest){
  const hash=createHash('sha256');
  let bytes=0,last;
  return new Transform({
    transform(chunk,_encoding,done){
      bytes+=chunk.length;
      if(bytes>expectedSize)return done(new Error('Invalid APK length'));
      hash.update(chunk);
      const previous=last;
      last=chunk;
      done(null,previous);
    },
    flush(done){
      if(bytes!==expectedSize||hash.digest('hex')!==expectedDigest)return done(new Error('Invalid APK digest'));
      done(null,last);
    }
  });
}

async function openAsset(fetchImpl,url,options){
  const releaseResponse=await fetchImpl(url,options);
  const location=releaseResponse.headers.get('location');
  await releaseResponse.body?.cancel();
  if(![301,302,303,307,308].includes(releaseResponse.status)||!location)throw new Error('APK source unavailable');
  const asset=new URL(location);
  if(asset.origin!==assetOrigin||asset.username||asset.password)throw new Error('Invalid APK source');
  return fetchImpl(asset,options);
}

export function createAndroidDownloadHandler({release=readRelease(),fetchImpl=fetch}={}){
  const published=validateAppRelease(release);
  const downloadPath=published&&androidDownloadPath(published.versionName);
  return async function download(pathname,req,res){
    if(!pathname.startsWith('/downloads/android/'))return false;
    const respond=(status,message,headers={})=>{
      res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store',...headers});
      res.end(req.method==='HEAD'?undefined:message);
      return true;
    };
    if(pathname!==downloadPath)return respond(404,'Android version not found');

    const {url,size,sha256}=published.android;
    const etag='"'+sha256+'"';
    let range;
    if(req.method==='GET'&&req.headers.range&&(!req.headers['if-range']||req.headers['if-range']===etag)){
      range=requestedRange(req.headers.range,size);
      if(!range)return respond(416,'Invalid download range',{'Content-Range':'bytes */'+size});
    }
    const headers={'Accept-Encoding':'identity'};
    if(range)headers.Range=range.value;
    const cancel=new AbortController();
    const timer=setTimeout(()=>cancel.abort(),20000);
    const onClose=()=>cancel.abort();
    res.once('close',onClose);
    let source;
    try{
      source=await openAsset(fetchImpl,url,{method:req.method,headers,redirect:'manual',signal:cancel.signal});
      clearTimeout(timer);
      const expectedLength=range?range.end-range.start+1:size;
      const contentRange=range?`bytes ${range.start}-${range.end}/${size}`:null;
      const encoding=source.headers.get('content-encoding');
      if(source.status!==(range?206:200)||source.headers.get('content-length')!==String(expectedLength)
        ||source.headers.get('content-range')!==contentRange||(encoding&&encoding!=='identity')
        ||(!source.body&&req.method!=='HEAD')){
        await source.body?.cancel();
        return respond(502,'Android download temporarily unavailable');
      }
      res.writeHead(range?206:200,{
        'Accept-Ranges':'bytes',
        'Cache-Control':'public, max-age=300',
        'Content-Disposition':'attachment; filename="VELO-SOUL-Android.apk"',
        'Content-Length':expectedLength,
        'Content-Type':contentType,
        ...(contentRange?{'Content-Range':contentRange}:{}),
        ETag:etag
      });
      if(req.method==='HEAD')res.end();
      else {
        const input=Readable.fromWeb(source.body);
        if(range)await pipeline(input,res);
        else await pipeline(input,verifyDownload(size,sha256),res);
      }
      return true;
    }catch{
      if(res.destroyed)return true;
      if(res.headersSent){res.destroy();return true;}
      return respond(502,'Android download temporarily unavailable');
    }finally{
      clearTimeout(timer);
      res.off('close',onClose);
    }
  };
}
