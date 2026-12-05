(function(){
 const input=document.getElementById("topicSearch"),clear=document.getElementById("clearTopicSearch");
 const cards=Array.from(document.querySelectorAll("[data-topic-card]"));
 const chips=Array.from(document.querySelectorAll("[data-topic-filter]"));
 const status=document.getElementById("topicSearchStatus"),notFound=document.getElementById("topicNotFound");
 let current="all";
 function normalize(v){return v.normalize("NFKC").toLocaleLowerCase("ja-JP").replace(/\s+/g," ").trim()}
 function filter(){
  const term=normalize(input.value);let visible=0;
  cards.forEach(card=>{
   const matchingGroup=current==="all"||card.dataset.group===current;
   const words=term.split(/\s+/).filter(Boolean);
   const synonyms={
 "振り替え":["振替"],"ふりかえ":["振替"],"振替":["振替","振り替え"],
 "返事":["返信"],"お返事":["返信"],"返答":["返信"],"お礼":["返信"],
 "値上げ":["値上げ","料金改定","月謝"],"値上":["値上げ","改定"],"お金":["月謝","料金"],
 "料金変更":["月謝","料金改定"],"月謝変更":["月謝","改定"],
 "キャンセル":["休講","欠席"],"おやすみ":["休講","休み"],"お休み":["休講","休み"],
 "冬休み":["年末年始","休み"],"新年":["年末年始"],"休業":["休講","休み"],
 "生徒募集":["体験","募集"],"入会":["体験","募集"],"お知らせ":["連絡","案内","お知らせ"],
 "欠席の返事":["欠席","返信"],"欠席":["欠席","休み"],
 "訂正":["訂正","お詫び"],"間違い":["訂正","お詫び"],
 "楽譜":["ピアノ","持ち物"]
};
function variants(word){
 const all=[word,...(synonyms[word]||[])];
 return [...new Set(all.map(normalize))];
}
const matchingText=words.every(word=>variants(word).some(v=>normalize(card.dataset.keywords||"").includes(v)));
   card.hidden=!(matchingGroup&&matchingText);
   if(!card.hidden)visible++;
  });
  status.textContent=visible+"件の例文を表示しています。";
  notFound.hidden=visible!==0;
 }
 input.addEventListener("input",filter);
 input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();if(input.value.trim())window.otayoriTrack?.("search","home");document.getElementById("topics").scrollIntoView({behavior:"smooth",block:"start"})}});
 document.querySelectorAll("[data-search-hint]").forEach(button=>button.addEventListener("click",()=>{
  input.value=button.dataset.searchHint||"";current="all";
  chips.forEach(x=>{const active=x.dataset.topicFilter==="all";x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});
  filter();window.otayoriTrack?.("search","home");input.focus();
 }));
 cards.forEach(card=>card.addEventListener("click",()=>{
   const slug=card.getAttribute("href")?.slice(2);
   if(slug)window.otayoriTrack?.("open",slug);
 }));
 clear.addEventListener("click",()=>{input.value="";filter();input.focus()});
 chips.forEach(chip=>chip.addEventListener("click",()=>{
  current=chip.dataset.topicFilter||"all";
  chips.forEach(x=>{let active=x===chip;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});
  filter();
 }));
 filter();
})();