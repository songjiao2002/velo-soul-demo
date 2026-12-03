// Compare only the companion's spoken sentences. A rider is free to quote
// an earlier line or ask for it again, and another character has its own history.
const splitters=Object.fromEntries(['en','ko','zh'].map(language=>
  [language,new Intl.Segmenter(language,{granularity:'sentence'})]));
const keyOf=text=>text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');

export function luluLines(messages,language){
  const splitter=splitters[language],previous=new Set();
  for(const message of messages){
    if(message.role==='assistant')for(const {segment} of splitter.segment(message.content)){
      const key=keyOf(segment);
      if(key)previous.add(key);
    }
  }
  return function fresh(text,partial=false){
    const seen=new Set(previous);
    let output='',keptLast=false;
    for(const {segment,index} of splitter.segment(text)){
      keptLast=false;
      const key=keyOf(segment);
      if(!key||seen.has(key))continue;
      if(partial&&index+segment.length===text.length&&Array.from(seen).some(old=>old.startsWith(key)))break;
      seen.add(key);
      output+=segment;
      keptLast=true;
    }
    return partial&&keptLast?output.trimStart():output.trim();
  };
}

// Hold a partial sentence while it could be a replay. A distinct start can be
// spoken straight away and a repeated sentence later in the stream is dropped.
export function streamLuluLines(fresh,forward){
  let raw='',sent='';
  async function publish(text){
    if(text.length>sent.length){
      await forward(text.slice(sent.length));
      sent=text;
    }
  }
  return {
    async push(chunk){
      raw+=chunk;
      await publish(fresh(raw,true));
    },
    finish:publish
  };
}
