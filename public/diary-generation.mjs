import {diaryFormat,diaryPerspective,LULU_DIARY_FORMAT} from './diary-format.mjs';
import {briefDiary,diarySpeechInference} from './diary-evidence.mjs';
import {appFetch} from './app-network.mjs';
export const DIARY_GENERATION_COPY={en:{writing:'Writing our little memory…',failed:'Your photos and a fallback afterword are saved. The personalised afterword could not be written yet.',retry:'Try writing again'},ko:{writing:'우리의 작은 추억을 쓰고 있어요…',failed:'사진과 기본 후기는 저장했어요. 이번 여정에 맞춘 후기는 아직 완성하지 못했어요.',retry:'다시 써 보기'},zh:{writing:'正在写下我们的小小回忆…',failed:'照片和备用后记已保存，这次旅程的专属后记暂时没有写好。',retry:'再写一次'}};
export function diaryPayload(record,language){
 const all=(record.photos||[]).filter(p=>typeof p==='string'&&p.length<=650000&&/^data:image\/jpeg;base64,/.test(p));
 const indexes=[0,Math.floor((all.length-1)/2),all.length-1];
 return {briefAfterword:true,...(record.soul==='mori'?{format:LULU_DIARY_FORMAT}:{}),rideId:record.id,soul:record.soul,language,photos:[...new Set(indexes)].filter(i=>i>=0&&i<all.length).map(i=>all[i]),conversation:(record.conversation||[]).slice(-8).map(x=>({user:x.user.slice(0,320),reply:x.reply.slice(0,320)})),observations:(record.visionEvents||[]).filter(x=>typeof x.scene==='string'&&typeof x.reply==='string'&&x.reply.trim()).slice(-6).map(x=>({scene:x.scene.slice(0,50),impression:x.reply.slice(0,400)}))};
}
export async function generateRideDiary(record,language,{signal,fetchImpl=appFetch,sourceDiary}={}){
 const payload=sourceDiary?{rideId:record.id,soul:record.soul,language,photos:[],conversation:[],observations:[],sourceDiary}:diaryPayload(record,language);
 const response=await fetchImpl('/api/diary',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify(payload)});
 if(!response.ok)throw Error('diary_failed');const result=await response.json();
 if(result.rideId!==record.id||result.soul!==record.soul||result.language!==language||typeof result.title!=='string'||!result.title.trim()||result.title.length>80||typeof result.body!=='string'||!result.body.trim()||result.body.length>2400)throw Error('invalid_diary');
 if([result,result.baseDiary].some(diary=>diary&&diarySpeechInference(diary.title+'\n'+diary.body)))throw Error('invalid_diary');
 if(!sourceDiary&&result.model==='brief-afterword'){
  const local=briefDiary(record.soul,language);
  if(result.provider!=='Local'||result.title!==local.title||result.body!==local.body)throw Error('invalid_diary');
  return {...local,language,source:'local',kind:'brief',createdAt:Date.now()};
 }
 if(!sourceDiary&&(!diaryFormat(result.body,language,payload.format).valid||!diaryPerspective(result.title+' '+result.body,language)))throw Error('invalid_diary');
 if(!sourceDiary&&language!=='en'&&(result.baseDiary?.language!=='en'||typeof result.baseDiary.body!=='string'||!diaryFormat(result.baseDiary.body,'en',payload.format).valid))throw Error('invalid_diary');
 return {title:result.title,body:result.body,language,source:result.provider==='Local'?'local':'qwen',createdAt:Date.now(),...(!sourceDiary&&result.baseDiary?{baseDiary:result.baseDiary}:{})};
}
