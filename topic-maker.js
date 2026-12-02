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
const value=n=>$("topic-f"+n).value.trim();
const message=t=>$("topic-status").textContent=t;
const optional=(label,text)=>text?label+text:"";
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
 const sign=$("topic-school").value.trim();
 return "【"+fields.title+"】\n"+greeting+"\n\n"+lines.join("\n")+
   "\n\n"+end+(sign?"\n"+sign:"");
}
$("topic-make").addEventListener("click",()=>{
 for(const n of fields.required){if(!value(n)){message("必須項目を入力してください。");$("topic-f"+n).focus();return}}
 $("topic-output").value=compose();
 message("文章を作成しました。日時・金額・実施内容などを確認してから利用してください。");
 if(window.matchMedia("(max-width:700px)").matches)$("topic-output").scrollIntoView({behavior:"smooth",block:"center"});
});
$("topic-copy").addEventListener("click",async()=>{
 if(!$("topic-output").value.trim()){message("文章を作成してからコピーしてください。");return}
 try{await navigator.clipboard.writeText($("topic-output").value);message("文章をコピーしました。LINEやメールに貼り付けできます。")}
 catch{$("topic-output").focus();$("topic-output").select();message("文章を選択しました。コピー操作を行ってください。")}
});
$("topic-share").addEventListener("click",async()=>{
 if(!$("topic-output").value.trim()){message("文章を作成してください。");return}
 if(typeof navigator.share!=="function"){ $("topic-copy").click();return}
 try{await navigator.share({title:fields.title,text:$("topic-output").value});message("共有画面を開きました。送信前に内容をご確認ください。")}
 catch(e){if(e?.name!=="AbortError")message("共有できませんでした。コピー機能をご利用ください。")}
});
$("topic-clear").addEventListener("click",()=>{
 if($("topic-output").value.trim()&&!confirm("入力と作成した文章をクリアしますか？"))return;
 ["topic-school","topic-f1","topic-f2","topic-f3","topic-output"].forEach(id=>$(id).value="");
 $("topic-tone").value="polite";message("入力をクリアしました。");
});
})();