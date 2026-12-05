(()=>{
"use strict";
const $=id=>document.getElementById(id),load=$("admin-load"),status=$("admin-status"),tbody=$("admin-rows");
if(!load)return;
load.addEventListener("click",async()=>{
 const token=$("admin-token").value;
 if(token.length<32){status.textContent="32文字以上の管理用の秘密値を入力してください。";return}
 load.disabled=true;status.textContent="集計を取得しています…";$("admin-results").hidden=true;
 try{
  const resp=await fetch("/api/usage-summary",{headers:{"Authorization":"Bearer "+token},cache:"no-store",credentials:"omit"});
  const data=await resp.json();
  if(!resp.ok)throw Error(data.error||"集計できません");
  tbody.replaceChildren();
  const groups=new Map();
  for(const row of data.rows||[]){
   if(typeof row.topic!=="string"||!Number.isFinite(Number(row.total)))continue;
   if(!groups.has(row.topic))groups.set(row.topic,{create:0,copy:0,output:0,feedback:0});
   const dst=groups.get(row.topic),v=Number(row.total);
   if(row.event==="create")dst.create+=v;
   if(row.event==="copy")dst.copy+=v;
   if(row.event==="export_pdf"||row.event==="export_image")dst.output+=v;
   if(row.event==="feedback_yes"||row.event==="feedback_no")dst.feedback+=v;
  }
  const sorted=[...groups.entries()].sort((a,b)=>(b[1].create+b[1].copy+b[1].output)-(a[1].create+a[1].copy+a[1].output));
  for(const [topic,v] of sorted){
   const tr=document.createElement("tr");
   for(const value of [topic,v.create,v.copy,v.output,v.feedback]){
    const td=document.createElement("td");td.textContent=String(value);tr.append(td);
   }
   tbody.append(tr);
  }
  $("admin-results").hidden=false;
  status.textContent="過去30日間の集計を表示しています。Google検索の実績ではありません。";
 }catch(e){status.textContent=String(e.message||"集計できませんでした。")}
 finally{load.disabled=false;$("admin-token").value=""}
});
})();