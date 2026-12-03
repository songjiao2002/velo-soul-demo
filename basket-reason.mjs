// Popo's comparison has a literal part (carrying food) and a personal one
// (why save a treat for the ride). Keep those distinct when a rider probes it.
const container=/饭盒|餐盒|便当|点心盒|零食(?:盒|袋)|饼干(?:盒|罐)|lunch\s*box|bento|(?:snack|biscuit|cookie) (?:box|tin|bag)|도시락|간식\s*(?:통|주머니)/iu;
const food=/点心|零食|吃的|饼干|面包|snacks?|treats?|biscuits?|cookies?|sandwich(?:es)?|간식|과자|빵/iu;
const carry=/装(?:进|在|着|点心|零食|吃的)|放进|带着走|留着路上|pack(?:ed|ing)?|carry|take .{0,24}along|담아|담을|넣어|챙겨/iu;
const interpretation=/留个盼头|值得期待|盼着|自己决定|期待的是|借口|安全感|心意|安心|something to look forward to|an excuse|choose when|a promise|기대할|기다려지|핑계|안심/iu;
const anotherAspect=/不喜欢|不该|不能|不要|难听|发音|声调|颜色|讨厌|actually (?:have|carry)|pronounc|rhym|colou?r|dislike|발음|색깔|싫|실제로/iu;
const links={
  zh:[
    '我喜欢的是“留一口给待会儿”这个念头。还没出门，我就已经有点期待半路歇的那一会儿了。',
    '因为一想到中途也有值得停的地方，我就不用非得骑到终点才觉得这趟有意思。',
    '要是只有到了才算数，我大概会一路想着还差多远。我更喜欢骑到一半就能说，刚刚那一段我挺开心。'
  ],
  en:[
    'I like the idea of saving one bite for later. Having a little stop to look forward to makes me want to set off.',
    'With something to look forward to halfway, I don’t have to reach the finish before the ride feels worth it.',
    'If only the finish counted, I’d spend the ride wondering how far was left. I like being halfway there and already glad I came.'
  ],
  ko:[
    '나중에 먹을 한 입을 남겨 둔다는 생각이 좋아. 중간에 기다려지는 일이 하나 있으면 나도 슬슬 출발하고 싶어져.',
    '기다려지는 게 중간에도 있으면, 꼭 도착해야만 오늘 나온 보람이 있는 건 아니잖아.',
    '도착해야만 보람이 있다면 얼마나 남았나만 생각할 것 같아. 난 가다가 문득 나오길 잘했다는 생각이 드는 게 좋거든.'
  ]
};
export function basketReason(plan){
  if(plan?.soul!=='bori'||plan.kind!=='name'||!container.test(plan.choice)||anotherAspect.test(plan.question))return null;
  const lines=links[plan.language],last=plan.precedingAnswer;
  const previousLink=lines.indexOf(last);
  if(previousLink>=0)return lines[previousLink+1]||null;
  // A nickname can also be about *addressing* the basket. If that was the
  // last reason, unpack the greeting instead of jumping back to snacks.
  const greeting=/打招呼|say(?:ing)? hello|말을 걸|인사/iu;
  if(plan.followupOfReason&&greeting.test(last)){
    const companionship={zh:'喊它一声，我就会留意到它也跟我一起出门。哪怕篮子今天空着，我也愿意带上这个小伙伴。',en:'Calling its name makes me notice its company. I’d want it along even on a day when the basket was empty.',ko:'이름을 부르면 빈 바구니도 같이 나가는 친구처럼 느껴져. 담을 게 없는 날에도 데리고 가고 싶거든.'}[plan.language];
    if(!plan.history?.some(turn=>turn.role==='assistant'&&turn.content===companionship))return companionship;
  }
  if(plan.followupOfReason||!food.test(last)||!carry.test(last)||interpretation.test(last))return null;
  return lines[0];
}
