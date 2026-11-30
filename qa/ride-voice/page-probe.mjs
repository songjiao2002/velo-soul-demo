// Injected by the emulator runner into a debug WebView only.
export function installVoiceProbe(){
  const url=new URL(location.href),enabled=url.searchParams.get('local')==='on';
  if(enabled)localStorage.setItem('velo-soul-local-english','on');else localStorage.removeItem('velo-soul-local-english');
  for(const key of ['velo-soul-input-language','velo-soul-voice-language','velo-soul-ui-language-models14'])localStorage.setItem(key,'en');
  const probe=window.rideProbe={trial:url.searchParams.get('trial'),armed:false,local:[],cloud:[],states:[],transcripts:[],requests:[]};
  probe.observeRide=()=>{
    // The mobile mic button exposes its on/off state. The normal voice state
    // renderer also writes each transition to camera-conversation elements.
    const target=document.createElement('span');target.className='camera-conversation';
    target.hidden=true;document.body.append(target);
    probe.state=()=>target.dataset.voiceState||'';
  };
  const WorkerImpl=window.Worker;
  window.Worker=class extends WorkerImpl{
    constructor(url,options){
      const local=String(url).includes('local-english-v1/worker.js');
      if(local&&!enabled)probe.unexpectedLocal=true;
      super(url,options);
      if(local)this.addEventListener('message',({data})=>{
        if(data.type==='ready')probe.localReady=true;
        if(data.type==='unavailable')probe.localFailed=true;
        if(probe.armed&&['partial','final'].includes(data.type))probe.local.push({type:data.type,text:data.text,ms:performance.now()-probe.end});
      });
    }
  };
  const WS=window.WebSocket;
  window.WebSocket=class extends WS{
    constructor(...args){super(...args);if(String(args[0]).includes('/api/transcribe/')){
      this.addEventListener('message',e=>{
        if(!probe.armed)return;
        const m=JSON.parse(e.data);
        if(m.type==='final'||m.type==='partial')probe.cloud.push({type:m.type,text:m.text,ms:performance.now()-probe.end});
      });
    }}
  };
  const originalFetch=window.fetch.bind(window);
  window.fetch=(input,init)=>{
    if(probe.armed&&init?.method==='POST'&&/\/api\/chat(?:\?|$)/u.test(String(input))){
      const b=JSON.parse(init.body);probe.requests.push({role:b.soul,text:b.messages.at(-1).content,ms:performance.now()-probe.end});
    }
    return originalFetch(input,init);
  };
  navigator.mediaDevices.getUserMedia=async constraints=>{
    if(!constraints.audio)throw new DOMException('Voice-only test','NotAllowedError');
    if(!probe.context){probe.context=new AudioContext();probe.input=probe.context.createMediaStreamDestination();}
    await probe.context.resume();
    return probe.input.stream.clone();
  };
  new MutationObserver(()=>{
    if(!probe.armed)return;
    const state=probe.state?.();
    if(state&&probe.states.at(-1)?.value!==state)probe.states.push({value:state,ms:performance.now()-probe.end});
    const heard=document.querySelector('#heardText');
    if(heard?.dataset.transcriptState==='confirmed')probe.heard=heard.textContent.trim();
    const words=(document.querySelector('#rideQuote')?.textContent||document.querySelector('#cameraCaption')?.textContent)?.trim();
    if(words&&probe.transcripts.at(-1)!==words)probe.transcripts.push(words);
  }).observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-voice-state']});
  probe.play=async(base64,reference)=>{
    const context=probe.context;
    await context.resume();
    const wav=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const decoded=await context.decodeAudioData(wav.buffer);
    const clip=context.createBufferSource();clip.buffer=decoded;clip.connect(probe.input);
    const start=context.currentTime+.35;
    probe.end=performance.now()+(start+reference-context.currentTime)*1000;
    // The two tones go to the emulated loudspeaker, never to the test mic.
    // The second tone marks the clean rider's last syllable even under wind.
    for(const [offset,hz] of [[0,2340],[reference,3330]]){
      const oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.frequency.value=hz;gain.gain.value=.35;
      oscillator.connect(gain);gain.connect(context.destination);
      oscillator.start(start+offset);oscillator.stop(start+offset+.06);
    }
    probe.armed=true;clip.start(start);
  };
}
