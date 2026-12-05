
const $=id=>document.getElementById(id);
const fields=['school','schoolType','type','target','tone','date','place','info'];
const KEY='otayori-ai-history-v1';
const SETTINGS_KEY='otayori-ai-settings-v1';
let requiresTurnstile=false;
let turnstileToken='';
let turnstileWidget=null;
let turnstileReady=false;
let turnstileSiteKey='';let turnstileLoadStarted=false;
let aiRevisionRequested=false;

let draft='';
let undoDraft='';
let aiBusy=false;
function renderUndo(){ $('undo').disabled=!undoDraft; }
function updateCount(){
  const current=currentText();
  $('characterCount').textContent=current.length.toLocaleString('ja-JP')+'文字';
}
function reviewDraft(){
  const v=Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]));
  const notes=[];
  if(!currentText()){
    notes.push('文章がまだありません。まず下書きを作成してください。');
  }else{
    if(!v.school)notes.push('教室名を確認してください。');
    if(v.type==='event'){
      if(!v.date)notes.push('日時が明記されているか確認してください。');
      if(!v.place)notes.push('場所が必要な場合、明記されているか確認してください。');
      notes.push('参加費・申し込み期限がある場合、金額と期限を確認してください。');
    }
    if(v.type==='closed')notes.push('休講日と振替の扱い（未定なら未定）を確認してください。');
    if(v.target==='instagram')notes.push('公開投稿に生徒・保護者の個人情報が入っていないか確認してください。');
    notes.push('日付・費用・場所など、AIが入力内容にない事実を補っていないか照合してください。');
  }
  const ul=$('reviewHints');ul.replaceChildren();
  notes.forEach(n=>{const li=document.createElement('li');li.textContent=n;ul.appendChild(li)});
}

function getHistory(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'[]');
    return Array.isArray(saved)?saved.filter(h=>h&&typeof h.text==='string'&&typeof h.title==='string').slice(0,20):[];
  }catch{return []}
}
function renderHistory(){
 const all=getHistory(),query=$('historySearch').value.trim().toLowerCase(),kind=$('historyFilter').value;
 const rows=all.map((item,index)=>({item,index}))
  .filter(({item})=>(kind==='all'||(kind==='legacy'?!item.type:item.type===kind))&&(!query||((item.title||'')+'\n'+item.text).toLowerCase().includes(query)))
  .sort((a,b)=>Number(!!b.item.favorite)-Number(!!a.item.favorite));
 $('historyCounter').textContent=all.length+'件保存・'+rows.length+'件表示（最大20件）';
 $('historyList').classList.toggle('muted',rows.length===0);
 $('historyList').replaceChildren();
 if(!rows.length){$('historyList').textContent=query?'検索条件に該当する履歴はありません。':kind==='all'?'履歴はまだありません。':'この種類の履歴はありません。';return}
 for(const {item,index} of rows){
  const row=document.createElement('div');row.className='history-item';
  const title=document.createElement('span');
  title.textContent=(item.favorite?'★ ':'')+item.title+' · '+(item.date||'日付不明');
  const actions=document.createElement('div');actions.className='actions';
  const fav=document.createElement('button');fav.type='button';fav.className='secondary favorite-button';
  fav.textContent=item.favorite?'★ お気に入り':'☆ お気に入り';fav.setAttribute('aria-pressed',String(!!item.favorite));
  fav.addEventListener('click',()=>{
   const saved=getHistory();if(!saved[index])return;
   saved[index].favorite=!saved[index].favorite;
   try{localStorage.setItem(KEY,JSON.stringify(saved));renderHistory()}
   catch{$('status').textContent='お気に入りを保存できませんでした。'}
  });
  const view=document.createElement('button');view.type='button';view.className='secondary';view.textContent='表示';
  view.addEventListener('click',()=>{show(item.text);$('output').scrollIntoView({behavior:'smooth',block:'center'})});
  const del=document.createElement('button');del.type='button';del.className='secondary';del.textContent='削除';
  del.addEventListener('click',()=>{
   if(!confirm('この履歴を削除しますか？'))return;
   const saved=getHistory();saved.splice(index,1);
   try{localStorage.setItem(KEY,JSON.stringify(saved));renderHistory();$('status').textContent='履歴を削除しました。'}
   catch{$('status').textContent='履歴を削除できませんでした。'}
  });
  actions.append(fav,view,del);row.append(title,actions);$('historyList').append(row);
 }
}
function show(text,rememberPrevious=true){
 if(rememberPrevious){const previous=currentText();undoDraft=previous&&previous!==text?previous:'';renderUndo();}
 draft=text;$('output').textContent=text;$('output').classList.remove('muted');
 updateCount();reviewDraft();
}
function currentText(){return $('output').classList.contains('muted')?'':$('output').innerText.trim()}
function buildTemplate(v){
const greet=v.tone==='friendly'?'いつもありがとうございます！':'平素より教室の活動にご理解とご協力をいただき、誠にありがとうございます。';
const opener={event:'発表会・イベントのご案内',closed:'休講・振替のお知らせ',monthly:'今月のおたより',notice:'教室からのお知らせ'}[v.type];
const body={event:'下記のとおりイベントを予定しております。',closed:'教室の予定について、下記のとおりご案内いたします。',monthly:'今月の教室からのお知らせをお届けします。',notice:'教室からのご連絡です。'}[v.type];
const ending=v.tone==='friendly'?'ご確認よろしくお願いします！':'ご確認のほど、よろしくお願いいたします。';
let text;
if(v.target==='instagram'){text='【'+opener+'】\n\n'+(v.school||'教室')+'からのお知らせです！\n\n'+(v.date?'📅 '+v.date+'\n':'')+(v.place?'📍 '+v.place+'\n':'')+'\n'+v.info+'\n\n'+ending+'\n\n#習い事 #教室のお知らせ'}
else if(v.target==='line'){text='【'+opener+'】\n'+(v.school?v.school+'より\n':'')+'\n'+greet+'\n'+body+'\n'+(v.date?'\n日時：'+v.date:'')+(v.place?'\n場所：'+v.place:'')+'\n\n'+v.info+'\n\n'+ending}
else{text=(v.school?v.school+'\n':'')+'【'+opener+'】\n\n保護者の皆さま\n\n'+greet+'\n'+body+'\n'+(v.date?'\n日時：'+v.date:'')+(v.place?'\n場所：'+v.place:'')+'\n\n'+v.info+'\n\n'+ending+'\n\n'+(v.school||'教室')}
if(v.length==='short'){
 text=text.replace(/^平素より教室の活動にご理解とご協力をいただき、誠にありがとうございます。\n?/m,'')
          .replace(/^いつもありがとうございます！\n?/m,'')
          .replace(/下記のとおりイベントを予定しております。\n?|教室の予定について、下記のとおりご案内いたします。\n?|今月の教室からのお知らせをお届けします。\n?|教室からのご連絡です。\n?/g,'')
          .replace(/\n{3,}/g,'\n\n').trim();
}else if(v.length==='long'&&v.target!=='instagram'){
 text+='\n\nご不明な点がございましたら、教室までお問い合わせください。';
}
return text;
}
function formValues(){return {...Object.fromEntries(fields.map(id=>[id,$(id).value.trim()])),length:$('length').value};}
function scrollToResult(){if(window.matchMedia('(max-width:720px)').matches)$('output').scrollIntoView({behavior:'smooth',block:'center'});}
function generate(){
 const v=formValues();
 if(!v.info){$('info').focus();$('status').textContent='伝えたい内容を入力してください。';return}
 show(buildTemplate(v));window.otayoriTrack?.("create","home");scrollToResult();
 $('status').textContent='下書きができました。日時や費用を確認してご利用ください。';
}

async function invokeAI(payload,kind){
  if(aiBusy)return;
  if(location.hostname.endsWith('.github.io')){
    $('status').textContent='AIモードはCloudflare版で利用できます。テンプレートモードをお試しください。';
    return;
  }
  if(requiresTurnstile&&!turnstileToken){
    if(kind==='revise')aiRevisionRequested=true;
    updateModeUI();ensureTurnstile();
    const instruction=turnstileSiteKey
      ?'AIを使う前に「AI用の安全確認」を完了し、もう一度ボタンを押してください。'
      :'AI用の安全確認がまだ利用できません。設定や通信状態を確認してください。';
    if(kind==='revise')$('reviewStatus').textContent=instruction;
    else $('status').textContent=instruction;
    if(turnstileSiteKey)$('turnstilePanel').scrollIntoView({behavior:'smooth',block:'center'});
    return;
  }
  const generate=$('generate'),revise=$('revise');
  const action=kind==='revise'?'rewrite':'generate';
  aiBusy=true;generate.disabled=true;revise.disabled=true;
  if(kind==='revise')$('reviewStatus').textContent='AIが文章を書き直しています…';
  else $('status').textContent='AIで下書きを作成しています…';
  generate.textContent=kind==='generate'?'AIが作成中…':'③ 文章を作成する';
  revise.textContent=kind==='revise'?'AIが書き直し中…':'AIで書き直す';
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),30000);
  try{
    const response=await fetch('/api/generate',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...payload,action,turnstileToken}),signal:controller.signal
    });
    const result=await response.json().catch(()=>null);
    if(!response.ok)throw Error(result?.error||('サーバーエラー：'+response.status));
    if(typeof result?.text!=='string'||!result.text.trim())throw Error('生成した文章を取得できませんでした。');
    show(result.text.trim());
    window.otayoriTrack?.("create","home");
    scrollToResult();
    const message=kind==='revise'?'AIで文章を書き直しました。内容が変わっていないか確認してください。':'AIで下書きを作成しました。日時などを確認してください。';
    if(kind==='revise')$('reviewStatus').textContent=message;
    else $('status').textContent=message;
  }catch(error){
    const message=error.name==='AbortError'?'時間がかかりすぎたため停止しました。再度お試しください。':'AI生成に失敗しました：'+error.message;
    if(kind==='revise')$('reviewStatus').textContent=message;else $('status').textContent=message;
  }finally{
    clearTimeout(timeout);aiBusy=false;generate.disabled=false;revise.disabled=false;
    generate.textContent='③ 文章を作成する';revise.textContent='AIで書き直す';
    if(requiresTurnstile){
      turnstileToken='';
      if(turnstileReady&&window.turnstile&&turnstileWidget!==null){
        try{window.turnstile.reset(turnstileWidget)}catch{}
      }
    }
  }
}
async function createDocument(){
  if($('mode').value==='template'){generate();return}
  if(!$('info').value.trim()){
    $('status').textContent='伝えたい内容を入力してください。';$('info').focus();return;
  }
  const inputs={...Object.fromEntries(fields.map(k=>[k,$(k).value.trim()])),length:$('length').value};
  await invokeAI(inputs,'generate');
}
async function reviseDocument(){
  const original=currentText();
  if(!original){$('reviewStatus').textContent='書き直す文章を先に作成してください。';return}
  if(original.length>4000){$('reviewStatus').textContent='書き直しは4,000文字以内で利用できます。';return}
  const inputs={...Object.fromEntries(fields.map(k=>[k,$(k).value.trim()])),length:$('length').value,
    draft:original,revision:$('revision').value};
  await invokeAI(inputs,'revise');
}


function compareTemplates(){
 const v=formValues();
 if(!v.info){$('status').textContent='比較する前に伝えたい内容を入力してください。';$('info').focus();return}
 $('compareFormal').value=buildTemplate({...v,target:'parent',tone:'polite',length:'normal'});
 $('compareLine').value=buildTemplate({...v,target:'line',tone:'friendly',length:'short'});
 $('comparePanel').hidden=false;$('comparePanel').scrollIntoView({behavior:'smooth',block:'nearest'});
}
$('compare').addEventListener('click',compareTemplates);
document.querySelectorAll('[data-adopt]').forEach(button=>button.addEventListener('click',()=>{
 const input=button.dataset.adopt==='line'?'compareLine':'compareFormal';
 if(!$(input).value)return;
 show($(input).value);$('comparePanel').hidden=true;
 $('status').textContent='比較した文章を採用しました。日時や費用を確認してください。';scrollToResult();
}));
function updateModeUI(){
 const ai=$('mode').value==='ai';
 $('modeGuide').textContent=ai
  ?'AIモードは入力内容をCloudflare Workers AIに送信します。同じ接続元から生成と書き直し合計12回／1時間まで。安全確認が必要です。'
  :'テンプレートは端末内で作成し、AIの回数制限を消費しません。';
 $('turnstilePanel').hidden=!((ai||aiRevisionRequested)&&requiresTurnstile);
}
function ensureTurnstile(){
 if(requiresTurnstile&&($('mode').value==='ai'||aiRevisionRequested)&&turnstileSiteKey&&!turnstileLoadStarted){
  turnstileLoadStarted=true;loadTurnstile(turnstileSiteKey);
 }
}
$('mode').addEventListener('change',()=>{if($('mode').value==='ai')aiRevisionRequested=false;updateModeUI();ensureTurnstile()});
const DRAFT_KEY='otayori-ai-unsent-v1',DRAFT_TTL=7*24*60*60*1000,draftFields=[...fields,'mode','length'];
function readUnsent(){
 try{
  const v=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');
  if(!v||typeof v.savedAt!=='number'||!v.values||typeof v.values!=='object')return null;
  if(v.savedAt>Date.now()+60000||Date.now()-v.savedAt>DRAFT_TTL){localStorage.removeItem(DRAFT_KEY);return null}
  return v;
 }catch{return null}
}
function displayUnsent(){ $('draftRestore').hidden=!readUnsent(); }
function saveUnsent(){
 if(!$('autoSaveDraft').checked)return;
 try{
  localStorage.setItem(DRAFT_KEY,JSON.stringify({savedAt:Date.now(),values:Object.fromEntries(draftFields.map(id=>[id,$(id).value]))}));
  $('draftStatus').textContent='入力途中をこの端末に自動保存しています（7日間）。';
 }catch{$('draftStatus').textContent='自動保存できませんでした。ブラウザ設定をご確認ください。'}
}
$('autoSaveDraft').addEventListener('change',()=>{
 if($('autoSaveDraft').checked){saveUnsent();$('draftRestore').hidden=true}
 else{
  try{localStorage.removeItem(DRAFT_KEY)}catch{}
  $('draftRestore').hidden=true;
  $('draftStatus').textContent='自動保存をOFFにし、途中入力の保存内容を削除しました。';
 }
});
$('restoreDraft').addEventListener('click',()=>{
 const data=readUnsent();
 if(!data){displayUnsent();$('draftStatus').textContent='復元する途中入力はありません。';return}
 for(const id of draftFields){
  const el=$(id),value=data.values[id];
  if(typeof value!=='string'||value.length>(el.maxLength>0?el.maxLength:5000))continue;
  if(el.tagName==='SELECT'&&!Array.from(el.options).some(o=>o.value===value))continue;
  el.value=value;
 }
 $('autoSaveDraft').checked=true;$('draftRestore').hidden=true;$('advancedFields').open=true;
 updateModeUI();ensureTurnstile();reviewDraft();
 $('draftStatus').textContent='途中入力を復元しました。日付・内容をご確認ください。';
});
$('discardDraft').addEventListener('click',()=>{
 try{localStorage.removeItem(DRAFT_KEY)}catch{}
 $('draftRestore').hidden=true;$('draftStatus').textContent='保存されていた途中入力を削除しました。';
});
draftFields.forEach(id=>['input','change'].forEach(eventType=>$(id).addEventListener(eventType,()=>{
 saveUnsent();$('comparePanel').hidden=true;
})));

// Quick-start choices only configure form categories; they do not fabricate dates,
// overwrite existing text, contact AI, or store any visitor data.
const quickChoices={
 recital:{type:'event',schoolType:'piano',hint:'発表会の日付・開始時刻・会場・参加費・申込期限など、確定している情報を入力してください。'},
 closed:{type:'closed',hint:'休講する日時・クラス・振替の予定（未定なら未定）を入力してください。'},
 monthly:{type:'monthly',hint:'対象の月、今月の活動、保護者へのお願い、確定した予定を入力してください。'},
 trial:{type:'event',schoolType:'english',hint:'体験レッスンの対象学年・日時・場所・参加費・申し込み方法など、確定した情報を入力してください。'}
};
document.querySelectorAll('[data-quick]').forEach(button=>{
 button.addEventListener('click',()=>{
  const item=quickChoices[button.dataset.quick];
  if(!item)return;
  $('type').value=item.type;
  if(item.schoolType)$('schoolType').value=item.schoolType;
  if($('date').value.trim()||$('place').value.trim())$('advancedFields').open=true;
  $('comparePanel').hidden=true;
  saveUnsent();
  $('infoHint').textContent=item.hint;
  const hasExisting=$('info').value.trim().length>0;
  $('quickStatus').textContent=hasExisting
   ?'用途を切り替えました。以前に入力した文章が残っています。内容を確認してください。'
   :'用途を選択しました。次に伝えたい内容を入力してください。';
  $('create').scrollIntoView({behavior:'smooth',block:'start'});
  $('info').focus({preventScroll:true});
 });
});
$('shareSite').addEventListener('click',async()=>{
 const url='https://otayori-ai.pages.dev/';
 const shareText='習い事教室向けの無料文章作成ツール「おたよりAI」。発表会・休講・月のおたよりを、登録なしで下書きできます。テンプレートはAIの利用回数を消費しません。もし使ったら、使いやすかった点や困った点も教えてください。';
 try{
   if(typeof navigator.share==='function'){
     await navigator.share({title:'おたよりAI',text:shareText,url});
     $('shareStatus').textContent='サイトを共有しました。文章や個人情報は送信していません。';
   }else if(navigator.clipboard?.writeText){
     await navigator.clipboard.writeText(shareText+'\n'+url);
     $('shareStatus').textContent='紹介文とサイトURLをコピーしました。先生仲間に送れます。';
   }else{
     $('shareStatus').textContent='このURLを共有してください：'+url;
   }
 }catch(error){
   if(error?.name!=='AbortError')$('shareStatus').textContent='共有できませんでした。URLをコピーしてお使いください：'+url;
 }
});
$('historySearch').addEventListener('input',renderHistory);
$('historyFilter').addEventListener('change',renderHistory);
$('generate').addEventListener('click',createDocument);
$('revise').addEventListener('click',reviseDocument);
$('undo').addEventListener('click',()=>{
  if(!undoDraft)return;
  const old=undoDraft;undoDraft='';show(old,false);renderUndo();
  $('status').textContent='直前の文章に戻しました。';
});
$('download').addEventListener('click',()=>{
  const text=currentText();if(!text){$('status').textContent='先に文章を作成してください。';return}
  const file=new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');link.href=url;link.download='otayori-'+new Date().toISOString().slice(0,10)+'.txt';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  $('status').textContent='文章をテキストファイルに保存しました。';
});
$('output').addEventListener('input',()=>{updateCount();reviewDraft()});
fields.forEach(id=>$(id).addEventListener('change',reviewDraft));
$('reset').addEventListener('click',()=>{
 fields.forEach(id=>{if($(id).tagName==='SELECT')$(id).selectedIndex=0;else $(id).value=''});
 $('mode').selectedIndex=0;$('length').selectedIndex=0;$('comparePanel').hidden=true;
 try{localStorage.removeItem(DRAFT_KEY)}catch{}
 $('autoSaveDraft').checked=false;
 $('draftRestore').hidden=true;
 $('sampleNote').textContent='';
 $('advancedFields').open=false;
 aiRevisionRequested=false;
 updateModeUI();reviewDraft();
 $('draftStatus').textContent='入力欄と途中入力の保存内容をクリアし、自動保存をOFFにしました。';
 $('status').textContent='入力をクリアしました。';
});
async function copyGeneratedText(){
 const value=currentText();
 if(!value){$('status').textContent='先に文章を作成してください。';return}
 try{
  if(!navigator.clipboard?.writeText)throw Error('no clipboard');
  await navigator.clipboard.writeText(value);
  window.otayoriTrack?.('copy','home');
  $('status').textContent='文章をコピーしました。LINEなどに貼り付けできます。';
 }catch{
  const range=document.createRange();range.selectNodeContents($('output'));
  const selection=window.getSelection();
  if(selection){selection.removeAllRanges();selection.addRange(range)}
  $('status').textContent='文章を選択しました。コピー操作を行ってください。';
 }
}
$('copy').addEventListener('click',copyGeneratedText);
$('shareResult').addEventListener('click',async()=>{
 const text=currentText();
 if(!text){$('status').textContent='先に文章を作成してください。';return}
 if(typeof navigator.share!=='function'){await copyGeneratedText();return}
 try{await navigator.share({title:'教室のお知らせ文',text});window.otayoriTrack?.('share','home');$('status').textContent='共有先を選択しました。送信前に内容を確認してください。';}
 catch(e){if(e?.name!=='AbortError')$('status').textContent='共有できませんでした。コピー機能をご利用ください。';}
});
$('save').addEventListener('click',()=>{
 if(!currentText())return $('status').textContent='先に文章を作成してください。';
 try{
  const arr=getHistory(),kind=$('type').value;
  const names={event:'発表会・イベント',closed:'休講・振替',monthly:'月のおたより',notice:'一般のお知らせ'};
  const school=$('school').value.trim(),title=(names[kind]||'教室のお知らせ')+(school?'｜'+school:'');
  arr.unshift({title,date:new Date().toLocaleDateString('ja-JP'),text:currentText(),type:kind,favorite:false});
  const keep=arr.filter(x=>x.favorite).slice(0,20);
  keep.push(...arr.filter(x=>!x.favorite).slice(0,20-keep.length));
  localStorage.setItem(KEY,JSON.stringify(keep));
  renderHistory();$('status').textContent='種類付きの履歴として保存しました。';
 }catch{$('status').textContent='保存できませんでした。ブラウザの設定をご確認ください。'}
});
$('clearHistory').addEventListener('click',()=>{if(!confirm('保存した履歴をすべて削除しますか？'))return;localStorage.removeItem(KEY);renderHistory();$('status').textContent='履歴を削除しました。'});
renderHistory();

const remembered=['school','schoolType','target','tone','mode','length'];
function restorePrefs(){
 try{
  const saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null');
  if(!saved||typeof saved!=='object')return;
  remembered.forEach(id=>{
    const input=$(id), value=saved[id];
    if(typeof value!=='string')return;
    if(input.tagName==='SELECT'){
      if(Array.from(input.options).some(option=>option.value===value))input.value=value;
    }else if(value.length<=80){input.value=value}
  });
  $('presetStatus').textContent='保存した教室の設定を読み込みました。この端末だけで利用できます。';
 }catch{$('presetStatus').textContent='保存した設定は読み込めませんでした。'}
}
$('savePrefs').addEventListener('click',()=>{
 const data=Object.fromEntries(remembered.map(id=>[id,$(id).value]));
 try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(data));$('presetStatus').textContent='教室の設定を保存しました。次回から自動入力されます。'}
 catch{$('presetStatus').textContent='保存できませんでした。ブラウザの設定をご確認ください。'}
});
$('clearPrefs').addEventListener('click',()=>{
 try{localStorage.removeItem(SETTINGS_KEY);$('presetStatus').textContent='保存した設定を削除しました（現在の入力欄はそのままです）。'}
 catch{$('presetStatus').textContent='保存した設定を削除できませんでした。'}
});
const examples={
 event:{type:'event',date:'11月15日 13:00から',place:'市民ホール',info:'発表会を開催します。参加費は2,000円。お申し込みは11月1日までです。'},
 closed:{type:'closed',date:'11月3日',place:'',info:'祝日のため通常レッスンはお休みです。振替日については後日ご案内します。'},
 monthly:{type:'monthly',date:'11月',place:'',info:'今月は基本練習を大切にします。ご家庭でも無理のない範囲で練習をお願いします。'}
};
document.querySelectorAll('[data-example]').forEach(button=>{
 button.addEventListener('click',()=>{
  const sample=examples[button.dataset.example];
  if(!sample)return;
  ['type','date','place','info'].forEach(id=>$(id).value=sample[id]);
  $('advancedFields').open=true;
  $('sampleNote').textContent='この入力例の日時・場所・料金は架空です。詳細設定と文章を確認してください。';
  $('comparePanel').hidden=true;
  saveUnsent();
  $('status').textContent='架空の入力例を設定しました。「文章を作成する」を押してください。';
 });
});
restorePrefs();
// Topic pages use an explicit, allowlisted sample id. No visitor-supplied free text is inserted.
const samplePresets={
 'english-trial':{
  schoolType:'english',type:'event',target:'parent',tone:'polite',length:'normal',
  date:'11月8日 10:00〜10:40',place:'教室',
  info:'小学生向けの英会話体験レッスンを開催します。参加希望の場合は11月1日までに教室へご連絡ください。参加費は無料です。筆記用具を持参してください。'
 },
 'english-line':{
  schoolType:'english',type:'event',target:'line',tone:'friendly',length:'short',
  date:'11月8日 10:00〜10:40',place:'教室',
  info:'小学生向け英会話体験レッスンを開催します。参加費は無料。参加希望は11月1日までに教室へご連絡ください。'
 },
 'monthly-parent':{
  schoolType:'general',type:'monthly',target:'parent',tone:'polite',length:'normal',
  date:'11月',place:'',
  info:'11月は基礎練習を丁寧に進めます。ご家庭では練習の進捗をあたたかく見守ってください。お休みの予定は教室から別途ご案内します。'
 },
 'monthly-line':{
  schoolType:'general',type:'monthly',target:'line',tone:'friendly',length:'short',
  date:'11月',place:'',
  info:'11月は基礎練習を大切に進めます。ご家庭での見守りをお願いします。連絡事項は決まり次第お送りします。'
 },
 'piano-recital':{
  schoolType:'piano',type:'event',target:'parent',tone:'polite',length:'normal',
  date:'11月15日 13:00から',place:'市民ホール',
  info:'ピアノ発表会を開催します。参加費は2,000円、申込期限は11月1日です。開演10分前までに集合し、当日は楽譜を持参してください。'
 },
 'piano-line':{
  schoolType:'piano',type:'event',target:'line',tone:'friendly',length:'short',
  date:'11月15日 13:00から',place:'市民ホール',
  info:'ピアノ発表会のご案内です。参加費は2,000円、申込期限は11月1日です。詳しい案内は別途お送りします。'
 },
 'lesson-closed':{
  schoolType:'general',type:'closed',target:'parent',tone:'polite',length:'normal',
  date:'11月3日',place:'',
  info:'講師の都合により11月3日のレッスンを休講します。振替については日程が決まり次第ご案内します。'
 },
 'lesson-line':{
  schoolType:'general',type:'closed',target:'line',tone:'polite',length:'short',
  date:'11月3日',place:'',
  info:'11月3日のレッスンは休講です。振替の日程が決まり次第ご案内します。'
 }
};
const sampleKey=new URLSearchParams(location.search).get('sample');
if(Object.prototype.hasOwnProperty.call(samplePresets,sampleKey)){
 const sample=samplePresets[sampleKey];
 Object.entries(sample).forEach(([id,value])=>{if($(id))$(id).value=value});
 $('advancedFields').open=true;
 $('sampleNote').textContent='例文の入力例をセットしました。架空の日時・金額・会場を実際の情報に変更してから作成してください。';
 $('status').textContent='入力例をセットしました。内容を確認して「文章を作成する」を押してください。';
}
updateModeUI();displayUnsent();reviewDraft();

async function loadTurnstile(sitekey){
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;
  script.onload=()=>{
    try{
      if(!window.turnstile)throw Error('Turnstileの読み込みに失敗');
      turnstileWidget=window.turnstile.render('#turnstileWidget',{
        sitekey, action:'generate', theme:'light', size:'flexible',
        callback:(token)=>{turnstileToken=token;$('verificationNote').textContent='安全確認が完了しました。AI文章生成を実行できます。';},
        'expired-callback':()=>{turnstileToken='';$('verificationNote').textContent='認証の期限が切れました。もう一度確認してください。';},
        'error-callback':()=>{turnstileToken='';$('verificationNote').textContent='安全確認ができませんでした。ページを更新してください。';}
      });
      turnstileReady=true;
    }catch{$('verificationNote').textContent='安全確認を読み込めませんでした。ページを更新してください。';}
  };
  script.onerror=()=>{$('verificationNote').textContent='認証サービスに接続できませんでした。通信状態をご確認ください。';};
  document.head.appendChild(script);
}
async function initializeVerification(){
  if(location.hostname.endsWith('.github.io'))return;
  try{
    const response=await fetch('/api/config',{cache:'no-store'});
    if(!response.ok)throw Error('設定情報を取得できません');
    const config=await response.json();
    if(config.rateLimitMisconfigured){$('limitStatus').textContent='AI利用回数制限の設定が未完了です。管理者が確認しています。';}
    else if(config.rateLimitEnabled){$('limitStatus').textContent='AI文章生成と書き直しは同一接続元あたり最大12回/1時間です。';}
    else{$('limitStatus').textContent='AIの回数制限は準備中です。';}
    if(config.misconfigured){
      requiresTurnstile=true;
      $('verificationNote').textContent='安全確認の設定が未完了です。管理者がCloudflareの環境変数を確認してください。';
    }else if(config.turnstileEnabled&&typeof config.sitekey==='string'){
      requiresTurnstile=true;
      turnstileSiteKey=config.sitekey;
      $('verificationNote').textContent='AI生成には安全確認が必要です。';
      updateModeUI();ensureTurnstile();
    }else{
      $('verificationNote').textContent='現在は試用版です。アクセス制限を準備中です。';
    }
  }catch{
    $('verificationNote').textContent='アクセス制限の設定を確認できませんでした。AI生成できない場合は後でもう一度お試しください。';
  }
  updateModeUI();
}
initializeVerification();

