const sample="搜尋字詞,廣告活動,廣告群組,轉換次數,費用,轉換價值,貨幣代碼\n跑鞋 免費 送貨,鞋履,跑步,8,146.50,920,USD\n免費 跑鞋,鞋履,跑步,0,92.00,0,USD\n買鞋 免費 配送,鞋履,日常,4,72.20,385,USD\n修鞋 工具箱,護理,配件,3,55,168,USD\n平價 修鞋,護理,配件,0,38.50,0,USD\n二手 波鞋,鞋履,日常,0,68,0,USD\n免費 修鞋 指南,護理,配件,1,21,37,USD\n免費 送貨 波鞋,鞋履,日常,2,50,220,USD\n新款 跑鞋,鞋履,跑步,21,284,2900,USD\n皮革 護理霜,護理,配件,6,89,320,USD\n"
'use strict';
const $=id=>document.getElementById(id),Q=QueryLatch
const fmt=x=>x.toLocaleString('zh-Hant',{maximumFractionDigits:4})
const home='https://querylatch.noblebag4.chatgpt.site/zh'
let proposal=null
let sourceName='',report,rs,indexed,analysis,filtered,off=new Set(),page=0,scope=[],version=0
const perPage=25
const exampleNegatives="免費\n\"修鞋\"\n[二手 波鞋]\n免費 送貨"
const $intro=document.querySelector('.intro')
function element(tag,text,cls){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
function error(message=''){
  for(const [from,to] of Object.entries({"Choose a report or paste a table first.": "請先揀選報表或貼上表格。", "Include Search term and Conversions as column headers. Use CSV or tab-separated text.": "請加入「搜尋字詞」同「轉換次數」欄名，用 CSV 或 TSV 格式。", "Enter 1 to 1,000 negative keywords, one per line.": "請輸入 1 至 1,000 個否定字，每行一個。", "Check the number format at record": "檢查數字格式，記錄", "or switch the decimal separator.": "或者切換小數分隔符號。", "Use one currency per report.": "每份報表只可以用一種貨幣。", "Missing term or inconsistent columns at record": "搜尋字詞缺失或欄數錯誤，記錄", "Check brackets, symbols or length on this negative:": "請檢查括號、符號同長度：", "Missing conversions at record": "以下記錄缺少轉換次數", ". Enter zero only if confirmed.": "。確認冇轉換先可以填 0。", "Duplicate report columns. Keep one column for each metric and dimension.": "報表有重複欄位。同一項指標或維度只可以保留一欄。", "Paste one negative per line or only Keyword and Type with headers. Do not combine targets.": "請每行填一個否定字，或者只貼 Keyword 同 Type 兩欄連表頭。唔同套用範圍要分開。", "Use plain keyword text and Negative broad, Negative phrase or Negative exact. Check table row": "關鍵字唔好加引號或括號。類型只可以填 Negative broad、Negative phrase 或 Negative exact。請檢查表格行號"}))message=message.replace(from,to)
  $('error').textContent=message
  $('error').hidden=!message
}
function count(){
  const rows=$('neg').value.split(/\r\n?|\n/).filter(s=>s.trim())
  const n=rows.length-(Q.negativeHeader?.(rows[0])?1:0)
  $('count').textContent=n+" 個關鍵字"
}
function mode(paste){
  $('report').hidden=!paste;$('drop').hidden=paste
  $('toggle').textContent=paste?"選擇檔案":"貼上表格"
  document.querySelector('label[for="file"],label[for="report"]').htmlFor=paste?'report':'file'
}
function reset(){
  version++
  sourceName=''
  $('filename').textContent="揀選或拖放 CSV 檔案"
  for(const id of ['file','report','neg'])$(id).value=''
  $('decimal').value=".";$('only').checked=false
  report=rs=indexed=analysis=filtered=proposal=null;$('narrow').open=false;scope=[];off.clear()
  for(const id of ['alternative','printscope','printnote','source','rules','hits','campaign','group','metrics','note'])$(id).replaceChildren()
  $('run').disabled=false;mode(false);error();count();edit()
}
function edit(){
  $('setup').hidden=$intro.hidden=false;$('results').hidden=true
  $('setup').scrollIntoView({block:'nearest'})
}
async function readFile(file){
  if(!file)return
  const v=++version
  $('run').disabled=true;error();$('report').value='';sourceName=''
  $('filename').textContent="讀取中…"
  try{
    if(!file.size||file.size>12000000)throw Error("請揀選非空白嘅 CSV 或 TSV，上限 12 MB。")
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(v!==version)return
    const enc=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    $('report').value=new TextDecoder(enc,{fatal:true}).decode(bytes)
    sourceName=file.name;$('filename').textContent=file.name;mode(false)
  }catch(e){
    if(v===version){error(e instanceof TypeError?"請用 UTF-8 或有 BOM 嘅 UTF-16 格式。":e.message);$('filename').textContent="選擇其他檔案"}
  }finally{if(v===version){$('run').disabled=false;$('file').value=''}}
}
$('file').onchange=e=>readFile(e.target.files[0])
$('drop').onclick=()=>$('file').click()
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')}
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');readFile(e.dataTransfer.files[0])}
$('toggle').onclick=()=>{mode($('report').hidden);if(!$('report').hidden)$('report').focus()}
$('report').oninput=()=>{sourceName="已貼上表格";$('filename').textContent="已貼上表格 · 可揀選檔案取代"}
$('neg').oninput=count
$('clear').onclick=$('reset').onclick=reset
$('edit').onclick=edit
$('demo').onclick=()=>{
  if(($('report').value||$('neg').value)&&!confirm("用示例取代目前輸入？"))return
  reset();$('report').value=sample;sourceName="示例資料";$('filename').textContent="示例 · 鞋店搜尋"
  $('neg').value=exampleNegatives
  count();run()
}
function options(id,records,field){
  const values=[...new Set(records.map(r=>r[field]).filter(Boolean))].sort()
  $(id).replaceChildren(new Option("全部",''),...values.map(v=>new Option(v,v)))
  $(id).parentElement.hidden=!values.length
}
function campaigns(){
  return report.list.filter(r=>!$('campaign').value||r.campaign===$('campaign').value)
}
function reindex(){
  scope=campaigns().filter(r=>!$('group').value||r.group===$('group').value)
  indexed=Q.index(scope,rs)
  page=0;render()
}
$('campaign').onchange=()=>{options('group',campaigns(),'group');$('group').parentElement.hidden ||= !$('campaign').value;reindex()}
$('group').onchange=reindex
function run(){
  error()
  try{
    report=Q.parse($('report').value,$('decimal').value)
    if(!Q.negativeHeader&&/[\t,;]/.test($('neg').value))throw Error("請重新載入頁面，再檢查表格。")
    rs=Q.rules($('neg').value)
    off.clear();$('only').checked=false
    options('campaign',report.list,'campaign');options('group',report.list,'group');$('group').parentElement.hidden ||= !$('campaign').value && !$('campaign').parentElement.hidden
    reindex()
    $('title').textContent=sourceName==="示例資料"?"示例結果":"檢查結果"
    $('source').textContent=[sourceName||"已貼上表格",fmt(report.list.length)+" 行",report.currency,report.skipped?report.skipped+" 行總計已排除":'',report.long?report.long+" 個長搜尋只檢查首 16 個詞":''].filter(Boolean).join(' · ')
    $('setup').hidden=$intro.hidden=true;$('results').hidden=false
    $('results').focus();$('results').scrollIntoView()
  }catch(e){error(e.message)}
}
$('run').onclick=run
function render(){
  analysis=Q.audit(indexed,rs,off)
  const {conv,hits,total,value,zeroCost,stats}=analysis
  $('metrics').replaceChildren(...[
    ["命中轉換",fmt(conv)],["命中行數",fmt(hits.length)+' / '+fmt(scope.length)],
    ["轉換價值",report.hasValue?fmt(value):'—'],["零轉換費用",report.hasCost?fmt(zeroCost):'—']
  ].map(([label,v])=>{const el=element('div',label,'metric');el.append(element('b',v));return el}))
  $('note').textContent="只反映過往數據。 "+(report.missing?report.missing+" 行數值缺失，空白同破折號當零。 ":'')+fmt(total)+" 個範圍內轉換。零轉換費用只計算命中但冇轉換嘅行，並非預測節省金額。 "+(report.hasCost&&report.hasValue?'':"破折號代表冇呢一欄。")+' '+(report.list.some(r=>/[\u3400-\u9fff\u3040-\u30ff]/.test(r.term))?"請人手核對中文或日文分詞。":'')
  const previous=document.activeElement?.dataset?.rule
  const pos=$('rules').scrollTop
  $('rules').replaceChildren(...stats.map((r,i)=>{
    const l=element('label',undefined,'rule'),c=element('input')
    c.type='checkbox';c.checked=!off.has(i);c.dataset.rule=i
    c.onchange=()=>{if(c.checked)off.delete(i);else off.add(i);page=0;render()}
    l.append(c,element('b',r.line),element('span',{"Broad": "廣泛", "Exact": "完全", "Phrase": "詞組"}[r.kind]+' · '+r.hits+" 行"),element('span',fmt(r.conv)+" 轉換"),element('span',c.checked?fmt(r.unique)+" 獨有":"已停用"))
    return l
  }))
  if(previous!==undefined)$('rules').querySelectorAll('input')[previous]?.focus({preventScroll:true})
  $('rules').scrollTop=pos
  $('save').disabled=off.size===rs.length;$('restore').disabled=!off.size
  if($('narrow').open)compare()
  show()
}
function compare(){
  if(!analysis)return
  const {alternatives,excluded}=Q.narrow(scope,analysis.hits)
  const panel=$('alternative')
  panel.replaceChildren()
  $('draft').hidden=true
  proposal=null
  if(!alternatives.length||alternatives.length>1000){
    panel.append(element('p',alternatives.length?"超過 1,000 個候選詞，請縮小範圍。":"冇合適嘅完全比對候選詞。"))
    return
  }
  try{
    const text=alternatives.join('\n'),rules=Q.rules(text)
    const result=Q.audit(Q.index(scope,rules),rules)
    if(result.hits.some(r=>r.conv!==0))throw Error("草稿命中有轉換嘅搜尋，請覆核。")
    panel.append(element('p',alternatives.length+" 完全比對否定字 · "+excluded+" 略過候選詞 · "+result.hits.length+" 命中行 · "+fmt(result.conv)+" 已記錄轉換"+(report.hasCost?' · '+fmt(result.zeroCost)+" 過往費用":'')),element('pre',alternatives.join('\n')))
    proposal=text;$('draft').hidden=false
  }catch(e){panel.append(element('p',e.message))}
}
$('narrow').ontoggle=()=>{if($('narrow').open)compare()}
$('draft').onclick=()=>{if(proposal)save('querylatch-draft-review-only.txt',proposal,'text/plain;charset=utf-8')}
function show(){
  filtered=analysis.hits.filter(r=>!$('only').checked||r.conv>0)
  const pages=Math.ceil(filtered.length/perPage)
  $('export').disabled=!filtered.length
  $('printscope').textContent='QueryLatch · '+($('campaign').value||"全部活動")+' / '+($('group').value||"全部廣告群組")
  $('printnote').textContent="顯示 "+Math.min(filtered.length-page*perPage,perPage)+" / "+filtered.length+" 行 · 頁 "+(page+1)+($('only').checked?' · converting rows only':'')+"。匯出 CSV 可睇全部已篩選結果。"
  $('shown').textContent=fmt(filtered.length)+" 行"
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages
  $('page').textContent=(page+1)+" / "+pages
  $('hits').replaceChildren(...filtered.slice(page*perPage,(page+1)*perPage).map(r=>{
    const tr=element('tr'),cell=element('td',r.term)
    cell.append(element('small',[r.campaign,r.group].filter(Boolean).join(' · ')))
    tr.append(cell,element('td',r.active.map(i=>rs[i].line).join(' · ')),element('td',fmt(r.conv)),element('td',report.hasCost?fmt(r.cost):'—'),element('td',report.hasValue?fmt(r.value):'—'))
    return tr
  }))
  if(!filtered.length){
    const tr=element('tr'),cell=element('td',off.size===rs.length?"啟用否定字先可以睇結果。":"冇命中，請覆核範圍同比對方式。")
    cell.colSpan=5;tr.append(cell);$('hits').append(tr)
  }
}
$('restore').onclick=()=>{off.clear();page=0;render()}
$('only').onchange=()=>{page=0;show()}
$('next').onclick=()=>{page++;show()}
$('prev').onclick=()=>{page--;show()}
function save(name,text,type){
  const a=element('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function installListHelp(){
  const hint=$('lineHelp')||$('neg').nextElementSibling
  const toggle=element('button',"有兩欄清單？",'link')
  const box=element('span'),button=element('button',"下載 CSV 範本",'link')
  toggle.id='list-help';box.id='list-format';button.id='list-template'
  toggle.type=button.type='button'
  box.hidden=true
  toggle.setAttribute('aria-controls',box.id)
  toggle.setAttribute('aria-expanded','false')
  toggle.onclick=()=>{
    box.hidden=!box.hidden
    toggle.setAttribute('aria-expanded',String(!box.hidden))
  }
  box.append(element('span',"連英文表頭 Keyword 同 Type 一齊貼上。類型填 Negative broad、Negative phrase 或 Negative exact。每張清單只用同一個套用範圍。"),button)
  button.onclick=()=>{
    const rows=Q.rules(exampleNegatives).map(r=>[r.kind==="Broad"?r.line:r.line.slice(1,-1),'Negative '+r.kind.toLowerCase()])
    save('querylatch-negatives.csv',Q.csv([['Keyword','Type'],...rows]),'text/csv;charset=utf-8')
  }
  hint.append(' ',toggle,box)
}
installListHelp()
$('save').onclick=()=>save('querylatch-enabled.txt',rs.filter((r,i)=>!off.has(i)).map(r=>r.line).join('\n'),'text/plain;charset=utf-8')
$('export').onclick=()=>save('querylatch-review.csv',Q.csv([['Search term','Campaign','Ad group','Matched negatives','Conversions','Cost','Conv. value','Currency code'],...filtered.map(r=>[r.term,r.campaign,r.group,r.active.map(i=>rs[i].line).join(' | '),r.conv,report.hasCost?r.cost:'',report.hasValue?r.value:'',report.currency])]),'text/csv;charset=utf-8')
$('print').onclick=()=>window.print()
$('agency').onclick=()=>{
  if(!$('checkout-slot')){window.open(home+'?src=github#pilot','_blank','noopener,noreferrer');return}
  $('pilot').showModal()
}
$('close').onclick=()=>$('pilot').close()
$('lead').onsubmit=async e=>{
  e.preventDefault()
  const btn=$('lead').querySelector('button');btn.disabled=true
  $('response').textContent="傳送中…"
  try{
    const res=await fetch('/pilot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('email').value,accounts:$('accounts').value,source:new URLSearchParams(location.search).get('src')||'direct',consent:$('consent').checked,website:$('lead').elements.website.value})})
    if(!res.ok||!(await res.json()).accepted)throw Error()
    $('lead').reset();$('lead').hidden=true;$('response').textContent="收到查詢，冇扣款。"
  }catch{$('response').textContent="未能確認收到查詢。請核對電郵格式同網絡再試。"}
  finally{btn.disabled=false}
}
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(home+'?src=share');$('share').textContent="已複製"}catch{prompt("複製連結",home+'?src=share')}
}
function hashAction(){
  if(location.hash==='#pilot'&&!$('pilot').open)$('agency').click()
}
hashAction()
window.addEventListener('hashchange',hashAction)
if(location.hash==='#demo')$('demo').click()
