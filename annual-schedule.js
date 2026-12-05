(()=>{
"use strict";
const $=id=>document.getElementById(id),year=$("planner-year"),school=$("planner-school"),status=$("planner-status");
if(!year||!school)return;
const cells=Array.from(document.querySelectorAll("[data-month]"));
const KEY="otayori-annual-schedule-v1",TTL=60*86400000;
const msg=t=>status.textContent=t;
function validYear(){const n=Number(year.value);return Number.isInteger(n)&&n>=2020&&n<=2100?n:null}
function vals(){return cells.map(t=>t.value)}
function printable(){
 $("planner-title").textContent=(school.value.trim()?school.value.trim()+"｜":"")+(validYear()||"")+"年 年間予定表";
 cells.forEach((t,i)=>document.querySelector('[data-print-month="'+(i+1)+'"]').textContent=t.value);
}
function safeCSV(s){
 let v=String(s);
 if(/^[=+\-@\t\r]/.test(v))v="'"+v;
 return '"'+v.replace(/"/g,'""')+'"';
}
function csv(){
 const y=validYear();if(!y){msg("対象年は2020〜2100の間で入力してください。");return}
 const lines=[["年","月","教室名","予定"].map(safeCSV).join(",")];
 cells.forEach((c,i)=>lines.push([y,i+1,school.value.trim(),c.value].map(safeCSV).join(",")));
 const content="\ufeff"+lines.join("\r\n"),blob=new Blob([content],{type:"text/csv;charset=utf-8"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="otayori-annual-"+y+".csv";document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
 window.otayoriTrack?.("create","annual-schedule");
 msg("CSVファイルを保存しました。表計算ソフトで編集できます。");
}
$("planner-csv").addEventListener("click",csv);
$("planner-print").addEventListener("click",()=>{
 if(!validYear()){msg("対象年を確認してください。");return}
 printable();window.otayoriTrack?.("export_pdf","annual-schedule");window.print();
 msg("印刷画面からPDFとして保存できます。");
});
$("planner-save").addEventListener("click",()=>{
 if(!validYear()){msg("対象年を確認してください。");return}
 try{
  localStorage.setItem(KEY,JSON.stringify({savedAt:Date.now(),year:year.value,school:school.value,values:vals()}));
  msg("この端末内に保存しました（60日間復元可能）。");
 }catch{msg("保存できませんでした。ブラウザ設定をご確認ください。")}
});
$("planner-restore").addEventListener("click",()=>{
 try{
  const v=JSON.parse(localStorage.getItem(KEY)||"null");
  if(!v||typeof v.savedAt!=="number"||Date.now()-v.savedAt>TTL||!Array.isArray(v.values)||
    v.values.length!==12||v.values.some(x=>typeof x!=="string"||x.length>300)||typeof v.school!=="string"||v.school.length>80||!Number.isInteger(Number(v.year)))throw Error("no save");
  if((cells.some(c=>c.value.trim())||school.value.trim())&&!confirm("現在の予定を保存データで上書きしますか？"))return;
  year.value=v.year;school.value=v.school;cells.forEach((c,i)=>c.value=v.values[i]);
  printable();msg("保存した予定表を復元しました。日付や行事を再確認してください。");
 }catch{msg("復元できる保存データがありません。")}
});
$("planner-delete").addEventListener("click",()=>{
 try{localStorage.removeItem(KEY);msg("この端末の保存データを削除しました。")}
 catch{msg("削除できませんでした。")}
});
[year,school,...cells].forEach(el=>el.addEventListener("input",printable));
printable();
})();