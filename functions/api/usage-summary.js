// Authenticated read-only admin usage summary; never exposes a secret to the public.
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function constantTime(a,b){
 if(a.length!==b.length)return false;
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
export async function onRequestGet({request,env}){
 const token=env?.USAGE_ADMIN_TOKEN;
 if(typeof token!=="string"||token.length<32)return json({error:"管理画面用の秘密値が未設定です。"},503);
 const auth=request.headers.get("authorization")||"";
 if(!constantTime(auth,"Bearer "+token))return json({error:"認証できませんでした。"},401);
 if(!env?.AI_RATE_DB?.prepare)return json({error:"集計データベースを確認できません。"},503);
 const lookback=new Date(Date.now()-29*86400000).toISOString().slice(0,10);
 try{
  const result=await env.AI_RATE_DB.prepare("SELECT day,topic,event,total FROM site_usage_daily WHERE day>=? ORDER BY day DESC,topic,event LIMIT 2500").bind(lookback).all();
  return json({days:30,rows:Array.isArray(result?.results)?result.results:[]});
 }catch{return json({error:"集計がまだありません。"},503)}
}