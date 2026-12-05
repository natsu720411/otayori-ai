(()=>{
"use strict";
const $=id=>document.getElementById(id);
const box=$("topic-editor");if(!box)return;
const kind=box.dataset.topic;
const fields={
"lesson-cancellation":{required:[1],title:"休講のお知らせ"},
"lesson-reschedule":{required:[1,2],title:"レッスン日程変更のお知らせ"},
"tuition-increase":{required:[1,2,3],title:"月謝・料金改定のお知らせ"},
"trial-reply":{required:[1,2],title:"体験レッスンのお問い合わせへの返信"},
"piano-recital":{required:[1],title:"ピアノ発表会のお知らせ"},
"parent-request":{required:[1],title:"保護者の皆さまへのお願い"},
"year-end-closure":{required:[1],title:"年末年始の休講のお知らせ"},
"absence-reply":{required:[1],title:"欠席連絡への返信"},
"monthly-newsletter":{required:[1,2],title:"今月のおたより"},
"apology-notice":{required:[1],title:"お詫びと訂正のご案内"},
"english-trial":{required:[1,2],title:"英会話体験レッスンのご案内"}
}[kind];
if(!fields)return;
if(kind==="monthly-newsletter"){
 const month=new URLSearchParams(location.search).get("month");
 if(/^(?:[1-9]|1[0-2])$/.test(month)&&!$("topic-f1").value)$("topic-f1").value=month+"月";
}
const value=n=>$("topic-f"+n).value.trim();
const message=t=>$("topic-status").textContent=t;
const optional=(label,text)=>text?label+text:"";
function buildLineText(a,b,c){
 const opt=(label,txt)=>txt?label+txt:"";
 let lines=[];
 switch(kind){
  case "lesson-cancellation":lines=[a+"のレッスンは休講です。",opt("対象：",b),opt("振替・ご案内：",c)];break;
  case "lesson-reschedule":lines=["レッスンの日程が変わります。","変更前："+a,"変更後："+b,opt("対象・補足：",c)];break;
  case "tuition-increase":lines=["月謝・料金を改定します。","開始："+a,"新料金："+b,"詳細・理由："+c];break;
  case "trial-reply":lines=["体験レッスンのお問い合わせありがとうございます。","ご希望："+a,"現在の状況："+b,opt("今後のご案内：",c)];break;
  case "piano-recital":lines=["発表会のご案内です。","日時："+a,opt("会場・集合：",b),opt("参加費・申込・持ち物：",c)];break;
  case "parent-request":lines=["ご協力のお願いです。",a,opt("期限・対象：",b),opt("詳細：",c)];break;
  case "year-end-closure":lines=["年末年始のレッスンのお知らせです。","休講期間："+a,opt("再開日：",b),opt("ご連絡・振替：",c)];break;
  case "absence-reply":lines=["欠席のご連絡ありがとうございます。","確認内容："+a,opt("ご案内：",b),opt("次回・振替：",c)];break;
  case "monthly-newsletter":lines=[a+"のお知らせです。","今月の活動："+b,opt("お願い・予定：",c)];break;
  case "apology-notice":lines=["ご案内に誤りがあり、申し訳ありません。","訂正内容："+a,opt("正しい情報：",b),opt("今後の対応：",c)];break;
  case "english-trial":lines=["英会話体験レッスンのお知らせです。","日時："+a,"対象："+b,opt("会場・参加費・申込：",c)];break;
 }
 return lines.filter(Boolean);
}
function compose(){
 const a=value(1),b=value(2),c=value(3),style=$("topic-tone").value;
 const greeting=style==="line"?"いつもありがとうございます。":"保護者の皆さま\n\nいつも教室の活動にご協力いただき、ありがとうございます。";
 const end=style==="line"?"ご確認をお願いします。":"お手数をおかけしますが、どうぞよろしくお願いいたします。";
 let lines=[];
 switch(kind){
  case "lesson-cancellation":
   lines=[a+"のレッスンは休講となります。",optional("対象：",b),optional("振替・今後のご案内：",c)];break;
  case "lesson-reschedule":
   lines=["下記レッスンの日程を変更いたします。","変更前："+a,"変更後："+b,optional("対象・補足：",c)];break;
  case "tuition-increase":
   lines=["月謝・料金を下記のとおり改定いたします。","適用開始："+a,"改定後の料金："+b,"変更内容・理由："+c];break;
  case "trial-reply":
   lines=["体験レッスンについてご連絡いただき、ありがとうございます。","お問い合わせ内容："+a,"現在のご案内："+b,optional("次のご連絡・確認事項：",c)];break;
  case "piano-recital":
   lines=["ピアノ発表会についてご案内いたします。","開催日時："+a,optional("会場・集合：",b),optional("参加費・申込・持ち物：",c)];break;
  case "parent-request":
   lines=["次の件についてご協力をお願いいたします。","お願いしたいこと："+a,optional("期限・対象：",b),optional("理由・対応方法：",c)];break;
  case "year-end-closure":
   lines=["年末年始のレッスンについてお知らせします。","休講期間："+a,optional("再開日：",b),optional("休業中のご連絡・振替：",c)];break;
  case "absence-reply":
   lines=["欠席のご連絡をありがとうございます。","承知した内容："+a,optional("教室からのお伝え事項：",b),optional("次回・振替について：",c)];break;
  case "monthly-newsletter":
   lines=[a+"のおたよりをお届けします。","今月の活動："+b,optional("ご家庭へのお願い・今後の予定：",c)];break;
  case "apology-notice":
   lines=["ご案内に関して、お詫びと訂正を申し上げます。","訂正・お詫びする内容："+a,optional("正しい内容：",b),optional("お願い・今後の対応：",c)];break;
  case "english-trial":
   lines=["英会話体験レッスンについてご案内します。","日時："+a,"対象・条件："+b,optional("場所・参加費・申込方法：",c)];break;
 }
 lines=lines.filter(Boolean);
 if(style==="line"){
   const sign=$("topic-school").value.trim();
   return "【"+fields.title+"】\n"+buildLineText(a,b,c).join("\n")+(sign?"\n"+sign:"");
 }
 const sign=$("topic-school").value.trim();
 return "【"+fields.title+"】\n"+greeting+"\n\n"+lines.join("\n")+
   "\n\n"+end+(sign?"\n"+sign:"");
}
const SAVE_PREFIX="otayori-topic-draft-v2:";
const SAVE_TTL=30*86400000;
const live=document.getElementById("topic-live");
let edited=false;
function ready(){return fields.required.every(n=>value(n))}
function preview(){
 if(!live?.checked||edited)return;
 if(!ready()){$("topic-output").value="";message("必須項目が揃うと文章をプレビューします。");return}
 $("topic-output").value=compose();
 message("入力内容からプレビューを更新しました。文章は直接編集できます。");
}
["topic-school","topic-f1","topic-f2","topic-f3","topic-tone"].forEach(id=>{
 $(id).addEventListener("input",preview);$(id).addEventListener("change",preview);
});
live?.addEventListener("change",()=>{if(live.checked){edited=false;preview()}});
$("topic-output").addEventListener("input",()=>{edited=true;if(live)live.checked=false;message("直接編集した文章を保持しています。自動プレビューをONにすると更新できます。")});
function savedData(){
 try{
  const v=JSON.parse(localStorage.getItem(SAVE_PREFIX+kind)||"null");
  if(!v||!Array.isArray(v.values)||v.values.length!==4||v.values.some(x=>typeof x!=="string"||x.length>300)||
   typeof v.text!=="string"||v.text.length>4000||typeof v.savedAt!=="number"||
   Date.now()-v.savedAt>SAVE_TTL||v.savedAt>Date.now()+60000)return null;
  return v;
 }catch{return null}
}
$("topic-save").addEventListener("click",()=>{
 const content=$("topic-output").value.trim();if(!content){message("保存する文章がありません。");return}
 try{
  localStorage.setItem(SAVE_PREFIX+kind,JSON.stringify({
   savedAt:Date.now(),text:content,tone:$("topic-tone").value,
   values:["topic-school","topic-f1","topic-f2","topic-f3"].map(id=>$(id).value)
  }));
  message("このブラウザ内に保存しました（30日間の復元に対応）。共用端末では保存しないでください。");
 }catch{message("保存できませんでした。ブラウザの設定をご確認ください。")}
});
$("topic-restore").addEventListener("click",()=>{
 const data=savedData();if(!data){message("復元できる保存文章がありません（30日間で期限切れ）。");return}
 if($("topic-output").value.trim()&&!confirm("現在の入力内容を保存文で上書きしますか？"))return;
 ["topic-school","topic-f1","topic-f2","topic-f3"].forEach((id,i)=>$(id).value=data.values[i]);
 $("topic-tone").value=data.tone==="line"?"line":"polite";
 $("topic-output").value=data.text;edited=true;if(live)live.checked=false;
 message("保存文章を復元しました。日時・料金を再確認してください。");
});
$("topic-delete-saved").addEventListener("click",()=>{
 try{localStorage.removeItem(SAVE_PREFIX+kind);message("このページの保存文章を削除しました。")}
 catch{message("削除に失敗しました。ブラウザの設定をご確認ください。")}
});
$("topic-make").addEventListener("click",()=>{
 for(const n of fields.required){if(!value(n)){message("必須項目を入力してください。");$("topic-f"+n).focus();return}}
 $("topic-output").value=compose();edited=false;if(live)live.checked=true;
 window.otayoriTrack?.("create",kind);
 message("文章を作成しました。日時・金額・実施内容などを確認してから利用してください。");
 if(window.matchMedia("(max-width:700px)").matches)$("topic-output").scrollIntoView({behavior:"smooth",block:"center"});
});
$("topic-copy").addEventListener("click",async()=>{
 if(!$("topic-output").value.trim()){message("文章を作成してからコピーしてください。");return}
 try{await navigator.clipboard.writeText($("topic-output").value);window.otayoriTrack?.("copy",kind);message("文章をコピーしました。LINEやメールに貼り付けできます。")}
 catch{$("topic-output").focus();$("topic-output").select();message("文章を選択しました。コピー操作を行ってください。")}
});
$("topic-share").addEventListener("click",async()=>{
 if(!$("topic-output").value.trim()){message("文章を作成してください。");return}
 if(typeof navigator.share!=="function"){ $("topic-copy").click();return}
 try{await navigator.share({title:fields.title,text:$("topic-output").value});window.otayoriTrack?.("share",kind);message("共有画面を開きました。送信前に内容をご確認ください。")}
 catch(e){if(e?.name!=="AbortError")message("共有できませんでした。コピー機能をご利用ください。")}
});
$("topic-clear").addEventListener("click",()=>{
 if($("topic-output").value.trim()&&!confirm("入力と作成した文章をクリアしますか？"))return;
 ["topic-school","topic-f1","topic-f2","topic-f3","topic-output"].forEach(id=>$(id).value="");
 $("topic-tone").value="polite";edited=false;if(live)live.checked=true;message("入力をクリアしました。");
});
})();