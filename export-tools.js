/* Browser-local print/PDF and LINE image utilities. No AI credits or uploads. */
(()=>{
"use strict";
const editor=document.getElementById("topic-editor");
const output=editor?document.getElementById("topic-output"):document.getElementById("output");
const afterButton=editor?document.getElementById("topic-copy"):document.getElementById("copy");
if(!output||!afterButton)return;
const kind=editor?.dataset.topic||"home";
const getText=()=>editor?output.value.trim():output.classList.contains("muted")?"":output.innerText.trim();
const parent=afterButton.parentElement;
const notice=document.createElement("p");
notice.className="otayori-export-note";notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");
const printBtn=document.createElement("button"),imageBtn=document.createElement("button");
for(const btn of [printBtn,imageBtn]){btn.type="button";btn.className="otayori-export-button"}
printBtn.textContent="A4印刷・PDF保存";imageBtn.textContent="LINE用画像（PNG）";
printBtn.id="otayori-print";imageBtn.id="otayori-png";
parent.append(printBtn,imageBtn);parent.after(notice);
const status=text=>notice.textContent=text;
function sheet(text){
 let section=document.querySelector(".otayori-print-sheet");
 if(!section){
  section=document.createElement("section");section.className="otayori-print-sheet";
  const heading=document.createElement("h1"),body=document.createElement("div"),footer=document.createElement("p");
  heading.className="otayori-print-heading";body.className="otayori-print-body";footer.className="otayori-print-footer";
  footer.textContent="おたよりAIで作成 ｜ 日時・内容などを確認してご利用ください";
  section.append(heading,body,footer);document.body.append(section);
 }
 const heading=text.split("\n")[0].replace(/^【/,"").replace(/】$/,"").trim();
 section.querySelector(".otayori-print-heading").textContent=heading.slice(0,70)||"教室のお知らせ";
 section.querySelector(".otayori-print-body").textContent=text;
}
printBtn.addEventListener("click",()=>{
 const text=getText();if(!text){status("先に文章を作成してください。");return}
 sheet(text);
 status("印刷画面で「PDFとして保存」を選択できます。");
 window.otayoriTrack?.("export_pdf",kind);
 window.print();
});
function wrap(ctx,text,maxWidth){
 const output=[];
 for(const p of text.replace(/\r\n?/g,"\n").split("\n")){
  if(!p){output.push("");continue}
  let part="";
  for(const ch of [...p]){
   if(part&&ctx.measureText(part+ch).width>maxWidth){output.push(part);part=ch}
   else part+=ch;
  }
  output.push(part);
 }
 return output;
}
imageBtn.addEventListener("click",()=>{
 const text=getText();if(!text){status("先に文章を作成してください。");return}
 if(text.length>1100){status("長い文章は画像に収まらないため、PDF保存をお使いください。");return}
 try{
  const canvas=document.createElement("canvas");canvas.width=1080;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("canvas unavailable");
  ctx.font='42px system-ui, "Noto Sans JP", sans-serif';
  const lines=wrap(ctx,text,915),lh=62;
  if(lines.length>27){status("画像に収まらないため、文章を短くするかPDF保存をお使いください。");return}
  canvas.height=Math.max(780,350+lines.length*lh+90);
  ctx.fillStyle="#f4faf5";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#17684b";ctx.fillRect(0,0,canvas.width,130);
  ctx.fillStyle="#ffffff";ctx.font='bold 44px system-ui, "Noto Sans JP", sans-serif';ctx.fillText("教室からのお知らせ",65,86);
  ctx.fillStyle="#ffffff";ctx.fillRect(38,166,1004,canvas.height-224);
  ctx.fillStyle="#233b2c";ctx.font='42px system-ui, "Noto Sans JP", sans-serif';
  let y=250;
  for(const line of lines){if(line)ctx.fillText(line,80,y);y+=lh}
  ctx.fillStyle="#677e6d";ctx.font="25px system-ui, sans-serif";
  ctx.fillText("日時・内容などをご確認ください",67,canvas.height-25);
  const a=document.createElement("a");
  a.href=canvas.toDataURL("image/png");a.download="otayori-"+kind+".png";
  document.body.append(a);a.click();a.remove();
  window.otayoriTrack?.("export_image",kind);
  status("PNG画像を保存しました。LINEなどで共有できます。");
 }catch{status("画像作成に失敗しました。文章のコピーまたはPDF保存をご利用ください。")}
});
})();