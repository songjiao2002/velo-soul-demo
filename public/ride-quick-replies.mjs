const lines={
  lumi:{
    en:{pace:"Let's slow down. I like having time to look around.",rest:"Let's find a safe spot to stop. I could use a minute to look around.",quiet:"Got it."},
    ko:{pace:'천천히 가자. 난 여유 있게 둘러보는 게 좋아.',rest:'안전한 데서 잠깐 쉬자. 나도 느긋하게 둘러보고 싶어.',quiet:'알겠어.'},
    zh:{pace:'慢点骑吧，我喜欢有空四处看看。',rest:'找个安全的地方歇会儿吧。我正想慢慢看看四周呢。',quiet:'好。'}
  },
  mori:{
    en:{pace:'Slow sounds good to me.',rest:"Rest somewhere safe? My specialty.",quiet:'Okay.'},
    ko:{pace:'천천히 가는 게 좋지.',rest:'안전한 데서 쉬자. 그건 자신 있어.',quiet:'응.'},
    zh:{pace:'慢慢骑，我喜欢。',rest:'找个安全的地方休息一下。这个我最会。',quiet:'好，听你的。'}
  },
  bori:{
    en:{pace:"Take it easy. I'm happy at your pace.",rest:"Let's take a break somewhere safe. I'm in.",quiet:'Okay.'},
    ko:{pace:'천천히 가자. 난 같이 맞춰 가는 게 좋아.',rest:'안전한 데서 잠깐 쉬자. 나도 찬성!',quiet:'응, 알겠어.'},
    zh:{pace:'慢慢来，跟着你的节奏就好。',rest:'找个安全的地方歇歇吧，我也想缓口气。',quiet:'好。'}
  }
};

export const RIDE_QUICK_REPLIES=Object.entries(lines).flatMap(([soul,languages])=>
  Object.entries(languages).flatMap(([language,replies])=>
    Object.entries(replies).map(([intent,text])=>({
      soul,language,intent,text,path:`/audio/ride-quick/${soul}-${language}-${intent}.wav`
    }))
  )
);

// The entire utterance must be a self-contained request. Extra clauses, safety
// concerns and requests about the app or its voice go through normal dialogue.
const english={
  pace:[
    /^(?:(?:can|could|should|shall) we|let's) (?:slow down(?: a (?:bit|little))?|(?:ride|pedal|cycle) (?:a (?:bit|little) )?(?:slower|more slowly))(?: (?:here|on (?:this|the) hill|uphill))?$/u,
    /^i(?:'d like| want) to (?:ride|pedal|cycle) (?:a (?:bit|little) )?(?:slower|more slowly)$/u
  ],
  rest:[
    /^(?:(?:can|could|should|shall) we|let's|i (?:need|want) to|i'd like to) (?:take a (?:(?:short|little|quick) )?(?:break|rest|breather)|(?:stop|pull over) for (?:a (?:break|rest|breather)|a minute))$/u,
    /^i (?:need|could use) a (?:break|breather|short rest)$/u
  ],
  quiet:[
    /^(?:(?:can|could|would) you )?(?:be quiet|stay quiet|stop talking)(?: for (?:now|a (?:bit|while|minute)))?$/u,
    /^(?:(?:can|could) we|let's) ride (?:in silence|quietly)(?: for a (?:bit|while))?$/u,
    /^don't (?:talk|speak) (?:for (?:now|a (?:bit|while|minute))|to me right now)$/u,
    /^(?:(?:let's )?(?:go|ride|head) (?:straight|directly) to (?:our|the) (?:original )?destination|no (?:more )?detours|(?:let's )?skip the detour)(?:,? and |, )(?:let's )?(?:ride (?:quietly|in silence)|stay quiet)$/u,
    /^(?:let's )?ride (?:quietly|in silence) (?:straight )?to (?:our|the) (?:original )?destination$/u,
    /^(?:let's )?(?:go|ride|head) (?:straight|directly) to (?:our|the) (?:original )?destination (?:quietly|in silence)$/u
  ]
};
const chinese={
  pace:[
    /^(?:(?:这段|这个|这条)(?:上坡路|上坡|坡)(?:上)?[,，]?)?(?:我们|咱们)?(?:可以|要不要|能不能|不如|还是)?(?:稍微)?(?:骑(?:得)?慢(?:一些|一点点|一点儿|一点|点儿|点)?|慢(?:一些|一点儿|一点|点儿|点)?骑|慢慢骑)(?:好吗|好不好|怎么样|吧|吗|呀)?$/u,
    /^我想(?:骑慢(?:一点儿|一点|点儿|点)|慢慢骑)$/u
  ],
  rest:[
    /^(?:我们|咱们)?(?:可以|要不要|能不能|不如)?(?:停下来|停下|停一停)?(?:休息|歇)(?:一下|一会儿|一会|会儿|会|口气)(?:好吗|好不好|吧|吗|呀)?$/u,
    /^(?:我们|咱们)(?:要不要|不如)?(?:休息|歇歇)(?:吧|呀)?$/u,
    /^我想(?:休息|歇)(?:一下|一会儿|一会|会儿|会|口气)$/u
  ],
  quiet:[
    /^(?:请|麻烦你)?(?:先|暂时)?(?:别说话|不要说话|不要讲话|别讲话|不用说话了)(?:了|好吗|好不好)?$/u,
    /^(?:我们|咱们)(?:先)?安静地骑(?:一会儿|一会|会儿|会)(?:吧|好吗)?$/u,
    /^(?:这次)?(?:(?:别|不要|不再|不)绕路(?:了)?|直接(?:去|骑到)(?:原|(?:原来|原定|原本)的?)?目的地),?(?:我们|咱们)?(?:就)?安静(?:地)?骑(?:过去)?(?:吧)?$/u,
    /^(?:(?:这次)?(?:别|不要|不再|不)绕路(?:了)?,?)?(?:我们|咱们)?(?:就)?安静(?:地)?骑到(?:原|(?:原来|原定|原本)的?)目的地(?:吧)?$/u
  ]
};
// Korean ASR may join or separate the words in the same ending. Spaces are
// removed for these anchored Korean patterns only, never across Latin words.
const korean={
  pace:[
    /^(?:이(?:오르막(?:길)?|언덕)(?:에서는|에서|은)?[,，]?)?(?:우리)?(?:조금|좀)?(?:더)?천천히(?:가자|가요|갈까|갈까요|갈래|갈래요|가볼까|가고싶어|가고싶어요|가도될까|가도될까요|가도돼|가도돼요|달리자|달릴까|달릴까요|타자|탈까|탈까요)$/u,
    /^(?:우리)?(?:조금|좀)?속도(?:를)?(?:조금|좀)?(?:줄이자|줄일까|줄일까요|줄여볼까|늦추자|늦출까|늦출까요)$/u
  ],
  rest:[
    /^(?:우리)?(?:잠깐|잠시|조금|좀)?(?:쉬자|쉬어갈까|쉬어갈까요|쉬고갈까|쉬고갈까요|쉴까|쉴까요|쉴래|쉴래요|쉬어도될까|쉬어도될까요|쉬고싶어|쉬고싶어요)$/u
  ],
  quiet:[
    /^(?:잠깐|잠시|지금은|이제)?(?:조용히해줘|조용히해줄래|조용히해줄래요|말하지마|말하지말아줘|말걸지마|말걸지말아줘)(?:요)?$/u,
    /^(?:우리)?(?:잠깐|잠시)?조용히(?:타자|달리자|탈까|달릴까)$/u,
    /^(?:우리)?(?:이번엔|이번에는)?(?:(?:다른(?:데|곳)에?)?들르지말고,?(?:(?:원래)?목적지까지)?|(?:원래)?목적지까지)(?:그냥)?조용히(?:같이)?(?:가자|가요|타자|달리자)$/u
  ]
};
export function rideIntent(transcript){
  if(typeof transcript!=='string'||transcript.length>140)return;
  let text=transcript.normalize('NFKC').replace(/[’‘]/gu,"'").trim().toLowerCase()
    .replace(/[.!?。！？]+$/u,'').trim().replace(/\s+/gu,' ');
  let phrases;
  if(/^[a-z]/u.test(text)){
    text=text.replace(/^please[, ]+|[, ]+please$/gu,'');
    phrases=english;
  }else if(/\p{Script=Hangul}/u.test(text)){
    text=text.replaceAll(' ','');
    phrases=korean;
  }else if(/\p{Script=Han}/u.test(text)){
    text=text.replaceAll(' ','');
    phrases=chinese;
  }else return;
  return Object.keys(phrases).find(intent=>phrases[intent].some(pattern=>pattern.test(text)));
}

export function getRideQuickReply(transcript,{soul,language}={}){
  const intent=rideIntent(transcript);
  if(intent)return RIDE_QUICK_REPLIES.find(reply=>reply.intent===intent&&reply.soul===soul&&reply.language===language);
}

const luluQuietReplies={
  en:["I'll be quiet.",'Understood.',"I'll leave the talking to you.",'All right.'],
  ko:['조용히 갈게.','알겠어.','먼저 말 걸어 줘.','그럴게.'],
  zh:['我安静陪你。','知道了。','等你开口。','好，安静骑。']
};

// Once the rider has shared something personal, let the next answer reflect
// that exchange. Purely practical turns and requests for quiet can stay local.
export function contextualRideQuickReply(transcript,options,history=[]){
  const clip=getRideQuickReply(transcript,options);
  if(!clip)return;
  const recent=Array.isArray(history)?history:[history];
  if(clip.intent==='quiet'){
    if(clip.soul!=='mori')return clip;
    const choices=[clip.text,...luluQuietReplies[clip.language]];
    const said=recent.filter(turn=>turn?.role==='assistant').map(turn=>turn.content);
    const text=choices.sort((a,b)=>said.lastIndexOf(a)-said.lastIndexOf(b))[0];
    const previousRequest=recent.at(-2);
    const silent=previousRequest?.role==='user'&&rideIntent(previousRequest.content)==='quiet'&&choices.includes(recent.at(-1)?.content);
    if(text===clip.text&&!silent)return clip;
    return {...clip,text,path:text===clip.text?clip.path:undefined,silent:Boolean(silent)};
  }
  if(recent.some(turn=>turn?.role==='assistant'&&turn.content===clip.text))return;
  const previous=recent.at(-1);
  if(!previous)return clip;
  if(previous.role==='assistant'&&previous.content!==clip.text&&RIDE_QUICK_REPLIES.some(
    other=>other.soul===options.soul&&other.text===previous.content))return clip;
}

// A last resort if the live model twice echoes a practical answer. These are
// new spoken lines, not transcripts for the pre-recorded WAV assets.
const practicalFollowups={
  en:{
    rest:['Would stopping somewhere safe work now, or do you need a moment to find a spot?','Take the time you need. We can pick this up whenever you feel ready.'],
    pace:['You set the pace. Does going a bit easier feel manageable?','We can take more time. If that pace still feels like too much, a safe stop is an option.']
  },
  ko:{
    rest:['지금 안전하게 쉴 만한 곳이 있어, 아니면 조금 더 찾아봐야 할까?','필요한 만큼 쉬어도 돼. 다시 가고 싶을 때 얘기하자.'],
    pace:['속도는 네가 정해. 조금 더 천천히 가면 괜찮겠어?','서두를 일은 없어. 천천히 가도 힘들면 안전한 데서 쉬어도 돼.']
  },
  zh:{
    rest:['现在方便找个安全的地方歇脚吗，还是得再找一会儿？','你可以慢慢缓，想继续的时候再说。'],
    pace:['速度你来定。再放慢一点，会舒服些吗？','咱们有时间。慢下来还是费劲的话，也可以找个安全的地方停。']
  }
};
export function repeatedPracticalReply(transcript,language,history){
  const fatigue=/^(?:i(?:['’]m| am) (?:still |really |a little |so )?(?:tired|worn out|exhausted)|(?:我|我还是|我有点|我好|我很|还是)(?:好|有点|很)?累(?:了)?|(?:아직|나|좀|너무|많이|여전히|진짜| )*(?:피곤해|힘들어)(?:요)?)[.!。！\s]*$/iu;
  const intent=rideIntent(transcript)||(fatigue.test(transcript)?'rest':null);
  const lines=practicalFollowups[language]?.[intent];
  if(!lines)return null;
  const said=history.filter(m=>m.role==='assistant').map(m=>m.content);
  return [...lines].sort((a,b)=>said.lastIndexOf(a)-said.lastIndexOf(b))[0];
}
