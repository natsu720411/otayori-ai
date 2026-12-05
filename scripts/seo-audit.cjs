// SEO static audit for a Cloudflare Pages site (no external dependencies)
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),SITE="https://otayori-ai.pages.dev";
const errors=[];
const file=name=>fs.readFileSync(path.join(root,name),"utf8");
function test(ok,label){if(!ok){errors.push(label);console.error("FAIL "+label)}else console.log("OK   "+label)}
const sitemap=file("sitemap.xml"),urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
test(urls.length===16&&new Set(urls).size===16,"16 unique sitemap URLs");
test(urls.every(x=>x.startsWith(SITE+"/")&&!x.endsWith(".html")),"clean canonical URLs in sitemap");
test(!urls.some(x=>/\/(404|plans|share)$/.test(x)),"noindex pages excluded from sitemap");
for(const entry of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)){
 const d=entry[1];
 test(/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d)),"lastmod "+d);
}
test(file("robots.txt").includes("Sitemap: "+SITE+"/sitemap.xml"),"robots.txt sitemap reference");
const known=new Set(),slugs=["lesson-cancellation","lesson-reschedule","tuition-increase","trial-reply","piano-recital","parent-request","year-end-closure","absence-reply","monthly-newsletter","apology-notice","english-trial","monthly-examples","annual-schedule"];
const htmlFiles=["index.html","guide.html","privacy.html","plans.html","share.html","stats.html","404.html",...slugs.map(x=>x+".html")];
for(const url of urls){
 const pathname=new URL(url).pathname,filename=pathname==="/"?"index.html":pathname.slice(1)+".html";
 if(!fs.existsSync(path.join(root,filename))){test(false,"missing sitemap file "+filename);continue}
 const src=file(filename),title=src.match(/<title>([\s\S]*?)<\/title>/i)?.[1],description=src.match(/<meta name="description" content="([^"]+)"/i)?.[1],h1=src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1],canonical=src.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
 test(!!title&&title.length>=10,filename+" title");
 test(!!description&&description.length>=30,filename+" description");
 test(!!h1,filename+" h1");
 test(canonical===url,filename+" canonical");
 test(!known.has(canonical),filename+" unique canonical");known.add(canonical);
 test(!/<meta name="robots" content="[^"]*noindex/i.test(src),filename+" indexable");
}
for(const p of ["404.html","plans.html","share.html","stats.html"]){
 test(/<meta name="robots" content="[^"]*noindex/i.test(file(p)),p+" noindex");
}
test(fs.existsSync(path.join(root,"og-card.png")),"Open Graph PNG file exists");
for(const filename of htmlFiles){
 const src=file(filename);
 for(const m of src.matchAll(/<a\s+[^>]*href="([^"]+)"/g)){
  const href=m[1];if(href.startsWith("#")||/^(mailto:|tel:|https?:)/.test(href))continue;
  let target;
  try{target=new URL(href,filename==="index.html"?SITE+"/":SITE+"/"+filename.replace(/\.html$/,""))}
  catch{test(false,"invalid link "+filename+" -> "+href);continue}
  if(target.origin!==SITE)continue;
  const resource=target.pathname==="/"?"index.html":target.pathname.slice(1);
  const candidate=resource.includes(".")?resource:resource+".html";
  test(fs.existsSync(path.join(root,candidate)),filename+" link "+href);
 }
 for(const m of src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){
  try{if(m[0].includes("application/ld+json"))JSON.parse(m[1]);else new vm.Script(m[1],{filename})}
  catch(e){test(false,"bad inline script "+filename+" "+e.message)}
 }
}
for(const filename of ["topic-maker.js","usage-events.js","export-tools.js","feedback.js","home-app.js","home-search.js","annual-schedule.js","admin-stats.js"]){
 try{new vm.Script(file(filename),{filename});test(true,filename+" parses")}
 catch(e){test(false,filename+" syntax "+e.message)}
}
async function live(){
 for(const [route,expected] of [["/",200],["/guide",200],["/tuition-increase",200],["/__missing_seo_test_9450",404]]){
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);
  try{const r=await fetch(SITE+route,{redirect:"follow",signal:ac.signal});test(r.status===expected,"live "+route+" returns "+expected+" (got "+r.status+")")}
  catch(e){test(false,"live "+route+" error "+e.message)}
  finally{clearTimeout(timer)}
 }
}
function done(){
 console.log("SEO audit "+(errors.length?"FAILED":"PASSED")+"; errors="+errors.length);
 if(process.env.GITHUB_STEP_SUMMARY){
  const report=["## おたよりAI SEO監査",errors.length?"❌ 問題 "+errors.length+"件":"✅ 構文・リンク・メタ情報を確認","",...errors.map(x=>"- ❌ "+x)].join("\n");
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report+"\n");
 }
 if(errors.length)process.exitCode=1;
}
(async()=>{if(process.argv.includes("--live"))await live();done()})().catch(e=>{console.error(e);process.exitCode=1});
