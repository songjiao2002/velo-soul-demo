import {connect as connectTLS} from 'node:tls';

export const scribeHost='api.elevenlabs.io';

// A listening mic may prepare DNS, TCP and TLS. Only an actual utterance can
// send the authenticated WebSocket upgrade or the first byte of microphone data.
export function createScribeStandby({dial=connectTLS,now=Date.now,idleMs=8000}={}){
  let spare,nextDial=0;
  function remove(entry){
    if(spare===entry)spare=undefined;
    clearTimeout(entry.timer);
    entry.socket.off('error',entry.discard).off('close',entry.discard).off('end',entry.discard);
  }
  function warm(){
    if(spare||now()<nextDial)return;
    nextDial=now()+1500;
    let socket;
    try{socket=dial({host:scribeHost,port:443,servername:scribeHost,ALPNProtocols:['http/1.1']});}
    catch{return;}
    const entry={socket,ready:false};
    spare=entry;
    entry.discard=()=>{
      remove(entry);
      // An unfinished TLS handshake may still emit a reset when destroyed.
      socket.once('error',()=>{}).destroy();
    };
    entry.timer=setTimeout(entry.discard,idleMs).unref();
    socket.once('secureConnect',()=>{entry.ready=socket.authorized;});
    socket.once('error',entry.discard).once('end',entry.discard).once('close',entry.discard).unref();
  }
  function take(){
    const entry=spare;
    if(!entry?.ready||entry.socket.destroyed||entry.socket.readableEnded)return;
    remove(entry);
    return entry.socket.ref();
  }
  return {warm,take,close(){spare?.discard();}};
}
