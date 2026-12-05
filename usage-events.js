/* Privacy-first event counts: only fixed action and known topic slug, never input text. */
(function(){
 "use strict";
 const kinds=new Set(["home","lesson-cancellation","lesson-reschedule","tuition-increase","trial-reply","piano-recital","parent-request","year-end-closure","absence-reply","monthly-newsletter","apology-notice","english-trial"]);
 const events=new Set(["create","copy","search","open","share"]);
 window.otayoriTrack=function(event,topic){
   if(!events.has(event)||!kinds.has(topic))return;
   if(navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1")return;
   if(location.hostname.endsWith(".github.io"))return;
   try{
     fetch("/api/usage",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",
       keepalive:true,body:JSON.stringify({event,topic})}).catch(()=>{});
   }catch{}
 };
})();