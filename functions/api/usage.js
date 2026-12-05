// Cloudflare Pages: anonymous, aggregate-only usage event collector.
// No search phrases, form text, names, cookies, user IDs or IP addresses are saved.
const topics=new Set(["home","annual-schedule","lesson-cancellation","lesson-reschedule","tuition-increase","trial-reply","piano-recital","parent-request","year-end-closure","absence-reply","monthly-newsletter","apology-notice","english-trial"]);
const events=new Set(["create","copy","search","open","share","export_pdf","export_image","feedback_yes","feedback_no"]);
const reply=(status,body={})=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
let schemaReady=false;
async function ensureTable(db){
 if(schemaReady)return;
 await db.exec("CREATE TABLE IF NOT EXISTS site_usage_daily (day TEXT NOT NULL, topic TEXT NOT NULL, event TEXT NOT NULL, total INTEGER NOT NULL DEFAULT 0 CHECK(total>=0), PRIMARY KEY(day,topic,event));");
 schemaReady=true;
}
async function rateLimit(request,env){
 const ip=request.headers.get("CF-Connecting-IP");
 if(!ip||ip.length>100||typeof env.AI_RATE_SALT!=="string"||env.AI_RATE_SALT.length<24)throw Error("Rate limit missing");
 const hour=Math.floor(Date.now()/3600000);
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.AI_RATE_SALT),
  {name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signed=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode("usage:"+hour+":"+ip));
 const hash=Array.from(new Uint8Array(signed),v=>v.toString(16).padStart(2,"0")).join("");
 const result=await env.AI_RATE_DB.prepare("INSERT INTO ai_rate_limits (bucket,used,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET used=used+1 WHERE used<30")
  .bind("usage:"+hour+":"+hash,(hour+1)*3600000).run();
 if(result?.success!==true)throw Error("rate limit query");
 return result.meta?.changes===1;
}
export async function onRequestPost({request,env}){
 if(!env?.AI_RATE_DB?.prepare)return reply(503,{error:"計測の準備中"});
 const origin=request.headers.get("Origin");
 if(origin!==new URL(request.url).origin)return reply(403,{error:"同じサイトからのみ送信できます"});
 if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return reply(415,{error:"JSONのみ受付"});
 if(Number(request.headers.get("content-length")||0)>150)return reply(413,{error:"サイズが大きすぎます"});
 let item;
 try{const raw=await request.text();if(raw.length>150)return reply(413,{error:"サイズが大きすぎます"});item=JSON.parse(raw)}
 catch{return reply(400,{error:"不正なデータ"})}
 if(!item||typeof item!=="object"||Array.isArray(item)||Object.keys(item).length!==2||!topics.has(item.topic)||!events.has(item.event))
   return reply(400,{error:"許可されないイベント"});
 try{
  const allowed=await rateLimit(request,env);
  if(!allowed)return reply(429,{error:"イベント送信が多すぎます"});
  await ensureTable(env.AI_RATE_DB);
  const day=new Date().toISOString().slice(0,10);
  const result=await env.AI_RATE_DB.prepare("INSERT INTO site_usage_daily (day,topic,event,total) VALUES (?,?,?,1) ON CONFLICT(day,topic,event) DO UPDATE SET total=total+1")
   .bind(day,item.topic,item.event).run();
  if(result?.success!==true)throw Error("count failed");
  if(Math.random()<0.01){
   try{
    await env.AI_RATE_DB.prepare("DELETE FROM site_usage_daily WHERE day < ?").bind(new Date(Date.now()-90*86400000).toISOString().slice(0,10)).run();
    await env.AI_RATE_DB.prepare("DELETE FROM ai_rate_limits WHERE expires_at < ?").bind(Date.now()-86400000).run();
   }catch{}
  }
  return new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
 }catch(e){
  console.error("usage event error",String(e?.message||e).slice(0,100));
  return reply(503,{error:"計測できませんでした"});
 }
}
