(()=>{
"use strict";
const box=document.querySelector(".otayori-feedback");if(!box)return;
const topic=box.dataset.topic;
const yes=document.getElementById("feedback-yes"),no=document.getElementById("feedback-no"),status=document.getElementById("feedback-status");
for(const [button,event] of [[yes,"feedback_yes"],[no,"feedback_no"]]){
 if(!button)continue;
 button.addEventListener("click",async()=>{
  yes.disabled=no.disabled=true;status.textContent="ご意見を送信しています…";
  const ok=await window.otayoriTrack?.(event,topic);
  if(ok===true)status.textContent="ご協力ありがとうございます。今後の改善に役立てます。";
  else{yes.disabled=no.disabled=false;status.textContent="送信できませんでした。時間をおいてからお試しください。"}
 });
}
})();