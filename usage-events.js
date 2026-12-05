/* Privacy-first event counts: only fixed action and known topic slug, never input text. */
(function(){
 "use strict";
 const kinds=new Set(["home","annual-schedule","lesson-cancellation","lesson-reschedule","tuition-increase","trial-reply","piano-recital","parent-request","year-end-closure","absence-reply","monthly-newsletter","apology-notice","english-trial"]);
 const events=new Set(["create","copy","search","open","share","export_pdf","export_image","feedback_yes","feedback_no"]);
 window.otayoriTrack=async function(event,topic){
   if(!events.has(event)||!kinds.has(topic))return false;
   if(navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1")return false;
   if(location.hostname.endsWith(".github.io"))return false;
   try{
     const response=await fetch("/api/usage",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",
       keepalive:true,body:JSON.stringify({event,topic})});
     return response.ok;
   }catch{return false}
 };
})();