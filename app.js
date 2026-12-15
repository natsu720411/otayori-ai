(()=>{
"use strict";
const $=id=>document.getElementById(id),mode=document.body.dataset.tool;
if(!mode||!$("make"))return;
const root=$("preview"),note=$("status"),lib={
 lines(s,n=80){const a=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!a.length||a.length>n)throw Error("1〜"+n+"件入力してください。");if(a.some(v=>v.length>120))throw Error("1項目は120文字以内にしてください。");return a},
 roster(names,count){if(!Number.isInteger(count)||count<1||count>60)throw Error("回数は1〜60回にしてください。");if(new Set(names).size!==names.length)throw Error("名前が重複しています。");return Array.from({length:count},(_,i)=>[i+1,names[i%names.length]])},
 dates(y,m){if(!Number.isInteger(y)||y<2000||y>2100||!Number.isInteger(m)||m<1||m>12)throw Error("年月を確認してください。");const days=new Date(y,m,0).getDate(),offset=(new Date(y,m-1,1).getDay()+6)%7;return Array.from({length:Math.ceil((days+offset)/7)},(_,r)=>Array.from({length:7},(_,c)=>{const d=r*7+c-offset+1;return d>0&&d<=days?d:0}))},
 csv(v){let s=String(v??"");if(/^\s*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
};window.MainichiSheet=lib;
const makeNode=(tag,value)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n};
const table=(headers,rows)=>{const t=makeNode("table"),h=makeNode("thead"),tr=makeNode("tr"),b=makeNode("tbody");headers.forEach(s=>tr.append(makeNode("th",s)));h.append(tr);t.append(h,b);rows.forEach(cells=>{const r=makeNode("tr");cells.forEach(s=>r.append(makeNode("td",s)));b.append(r)});return t};
const presets={travel:["財布","スマートフォン","充電器","身分証明書","予約情報","着替え","洗面用品","タオル","常備薬"],day:["財布","スマートフォン","鍵","飲み物","ハンカチ","雨具","必要なチケット"],emergency:["飲料水","保存食","懐中電灯","乾電池","携帯ラジオ","モバイルバッテリー","救急用品","衛生用品","身分証明書の控え"]};
let rowsFn=null;const status=t=>note.textContent=t;
function ready(title,body,fn){root.replaceChildren(makeNode("h3",title),body);rowsFn=fn;status("完成しました。内容を確認してから保存・印刷してください。");if(window.matchMedia("(max-width:700px)").matches)root.scrollIntoView({behavior:"smooth",block:"start"})}
if(mode==="packing"){$("items").value=presets.travel.join("\n");$("preset").addEventListener("change",()=>{if($("items").value.trim()&&!confirm("持ち物をひな形で置き換えますか？"))return;$("items").value=presets[$("preset").value].join("\n");rowsFn=null;root.replaceChildren(makeNode("div","ひな形を選びました。表を作成してください。"))})}
function checklist(items){const list=makeNode("div"),arr=[];items.forEach(s=>{const label=makeNode("label"),cb=makeNode("input");label.className="checkrow";cb.type="checkbox";cb.setAttribute("aria-label",s);label.append(cb,makeNode("span",s));list.append(label);arr.push([s,cb])});return{list,exportRows:()=>[["項目","確認"],...arr.map(([s,cb])=>[s,cb.checked?"確認済":"未確認"])]}}
function generate(){
 try{
  if(mode==="toban"){
   const members=lib.lines($("members").value,60),count=Number($("count").value),duty=$("duty").value.trim()||"当番";const r=lib.roster(members,count);
   ready(duty+"（"+count+"回）",table(["回","担当"],r),()=>[["回","当番","担当"],...r.map(([i,n])=>[i,duty,n])]);
  }else if(mode==="packing"||mode==="submission"){
   const items=lib.lines($("items").value,120),c=checklist(items);
   const title=mode==="packing"?"持ち物チェックリスト":($("purpose").value.trim()||"提出物チェック表")+($("deadline").value.trim()?"　期限："+$("deadline").value.trim():"");
   ready(title,c.list,c.exportRows);
  }else if(mode==="attendance"){
   const names=lib.lines($("attendees").value,120),title=$("event").value.trim()||"出欠確認表",t=makeNode("table"),thead=makeNode("thead"),head=makeNode("tr"),tbody=makeNode("tbody"),rs=[];
   ["No.","参加者","出欠"].forEach(s=>head.append(makeNode("th",s)));thead.append(head);t.append(thead,tbody);
   names.forEach((name,i)=>{const tr=makeNode("tr"),cell=makeNode("td"),sel=makeNode("select");sel.setAttribute("aria-label",name+"の出欠");for(const st of ["未回答","出席","欠席"]){const o=makeNode("option",st);o.value=st;sel.append(o)}cell.append(sel);tr.append(makeNode("td",i+1),makeNode("td",name),cell);tbody.append(tr);rs.push({name,sel})});
   ready(title,t,()=>[["No.","行事","参加者","出欠"],...rs.map((x,i)=>[i+1,title,x.name,x.sel.value])]);
  }else if(mode==="calendar"){
   const y=Number($("year").value),m=Number($("month").value),weeks=lib.dates(y,m),max=new Date(y,m,0).getDate(),events=new Map();
   $("plans").value.split(/\r?\n/).forEach((s,i)=>{if(!s.trim())return;const match=s.match(/^\s*(\d{1,2})\s*[:：]\s*(.+)\s*$/);if(!match)throw Error((i+1)+"行目は「15: 予定」で入力してください。");const day=Number(match[1]);if(day<1||day>max)throw Error((i+1)+"行目の日付が対象月にありません。");const vals=events.get(day)||[];vals.push(match[2]);events.set(day,vals)});
   const t=makeNode("table"),thead=makeNode("thead"),hdr=makeNode("tr"),tbody=makeNode("tbody");["月","火","水","木","金","土","日"].forEach(w=>hdr.append(makeNode("th",w)));thead.append(hdr);t.append(thead,tbody);
   for(const days of weeks){const tr=makeNode("tr");for(const d of days){const td=makeNode("td");if(d){td.append(makeNode("strong",d));for(const e of events.get(d)||[])td.append(makeNode("div",e))}tr.append(td)}tbody.append(tr)}
   const exportRows=()=>[["日付","予定"],...Array.from({length:max},(_,i)=>[y+"-"+String(m).padStart(2,"0")+"-"+String(i+1).padStart(2,"0"),(events.get(i+1)||[]).join(" / ")])];
   ready(y+"年"+m+"月の予定表",t,exportRows);
  }
 }catch(e){rowsFn=null;status(e.message||"入力を確認してください。")}
}
$("make").addEventListener("click",generate);
$("print").addEventListener("click",()=>{if(!rowsFn){status("先に表を作成してください。");return}window.print()});
$("csv").addEventListener("click",()=>{if(!rowsFn){status("先に表を作成してください。");return}const data="\ufeff"+rowsFn().map(r=>r.map(lib.csv).join(",")).join("\r\n"),blob=new Blob([data],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=makeNode("a");a.href=url;a.download=mode+"-mainichi-sheet.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status("CSVを保存しました。")});
$("reset").addEventListener("click",()=>{if(!confirm("入力を初期化しますか？"))return;document.querySelectorAll(".tool-form input,.tool-form textarea,.tool-form select").forEach(n=>{if(n.tagName==="SELECT")n.selectedIndex=0;else if(n.type==="number")n.value=n.id==="count"?"12":n.id==="year"?String(new Date().getFullYear()):"";else n.value=""});if(mode==="packing")$("items").value=presets.travel.join("\n");rowsFn=null;root.replaceChildren(makeNode("div","表を作成してください。"));status("初期化しました。")});
})();