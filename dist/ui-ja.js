const sample="検索語句,キャンペーン,広告グループ,コンバージョン,費用,コンバージョン値,通貨コード\nランニングシューズ 送料 無料,シューズ,ランニング,8,146.50,920,USD\n無料 ランニングシューズ,シューズ,ランニング,0,92.00,0,USD\n人気の靴 配送 無料,シューズ,普段使い,4,72.20,385,USD\n靴 修理 キット,ケア,用品,3,55,168,USD\n格安 靴 修理,ケア,用品,0,38.50,0,USD\n中古 スニーカー,シューズ,普段使い,0,68,0,USD\n無料 靴 修理 ガイド,ケア,用品,1,21,37,USD\nスニーカー 送料 無料,シューズ,普段使い,2,50,220,USD\n新作 ランニングシューズ,シューズ,ランニング,21,284,2900,USD\n革用 クリーム,ケア,用品,6,89,320,USD\n"
'use strict';
const $=id=>document.getElementById(id),Q=QueryLatch
const fmt=x=>x.toLocaleString('ja',{maximumFractionDigits:4})
const home='https://querylatch.noblebag4.chatgpt.site/ja'
let proposal=null
let sourceName='',report,rs,indexed,analysis,filtered,off=new Set(),page=0,scope=[],version=0
const perPage=25
const exampleNegatives="無料\n\"靴 修理\"\n[中古 スニーカー]\n送料 無料"
const $intro=document.querySelector('.intro')
function element(tag,text,cls){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
function error(message=''){
  for(const [from,to] of Object.entries({"Choose a report or paste a table first.": "レポートまたは表を入力してください。", "Include Search term and Conversions as column headers. Use CSV or tab-separated text.": "CSV または TSV に検索語句とコンバージョンの列を含めてください。", "Enter 1 to 1,000 negative keywords, one per line.": "1～1,000 件の除外語を 1 行ずつ入力してください。", "Check the number format at record": "数値の形式を確認してください。行", "or switch the decimal separator.": "または小数点を変更してください。", "Use one currency per report.": "通貨を統一してください。", "Missing term or inconsistent columns at record": "語句または列数を確認してください。行", "Check brackets, symbols or length on this negative:": "記号や長さを確認してください：", "Missing conversions at record": "コンバージョン数がありません。行", ". Enter zero only if confirmed.": "。ゼロと確認できた場合のみ 0 を入力してください。", "Duplicate report columns. Keep one column for each metric and dimension.": "列が重複しています。各指標とディメンションには 1 列ずつ使用してください。", "Paste one negative per line or only Keyword and Type with headers. Do not combine targets.": "除外キーワードを 1 行に 1 件ずつ入力するか、見出し付きで Keyword と Type の 2 列だけ貼り付けてください。適用範囲ごとに分けてください。", "Use plain keyword text and Negative broad, Negative phrase or Negative exact. Check table row": "キーワードに引用符や括弧を付けず、種類は Negative broad、Negative phrase、Negative exact を指定してください。確認する行番号"}))message=message.replace(from,to)
  $('error').textContent=message
  $('error').hidden=!message
}
function count(){
  const rows=$('neg').value.split(/\r\n?|\n/).filter(s=>s.trim())
  const n=rows.length-(Q.negativeHeader?.(rows[0])?1:0)
  $('count').textContent=n+" 件"
}
function mode(paste){
  $('report').hidden=!paste;$('drop').hidden=paste
  $('toggle').textContent=paste?"ファイルを使用":"表を貼り付け"
  document.querySelector('label[for="file"],label[for="report"]').htmlFor=paste?'report':'file'
}
function reset(){
  version++
  sourceName=''
  $('filename').textContent="CSV を選択またはドロップ"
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
  $('filename').textContent="読み込み中…"
  try{
    if(!file.size||file.size>12000000)throw Error("12 MB 以下の空でない CSV または TSV を選択してください。")
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(v!==version)return
    const enc=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    $('report').value=new TextDecoder(enc,{fatal:true}).decode(bytes)
    sourceName=file.name;$('filename').textContent=file.name;mode(false)
  }catch(e){
    if(v===version){error(e instanceof TypeError?"UTF-8 または BOM 付き UTF-16 で保存してください。":e.message);$('filename').textContent="別のファイルを選択"}
  }finally{if(v===version){$('run').disabled=false;$('file').value=''}}
}
$('file').onchange=e=>readFile(e.target.files[0])
$('drop').onclick=()=>$('file').click()
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')}
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');readFile(e.dataTransfer.files[0])}
$('toggle').onclick=()=>{mode($('report').hidden);if(!$('report').hidden)$('report').focus()}
$('report').oninput=()=>{sourceName="貼り付けた表";$('filename').textContent="貼り付け済み・ファイルで置換"}
$('neg').oninput=count
$('clear').onclick=$('reset').onclick=reset
$('edit').onclick=edit
$('demo').onclick=()=>{
  if(($('report').value||$('neg').value)&&!confirm("入力内容をサンプルに置き換えますか？"))return
  reset();$('report').value=sample;sourceName="サンプル";$('filename').textContent="サンプル・靴店"
  $('neg').value=exampleNegatives
  count();run()
}
function options(id,records,field){
  const values=[...new Set(records.map(r=>r[field]).filter(Boolean))].sort()
  $(id).replaceChildren(new Option("すべて",''),...values.map(v=>new Option(v,v)))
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
    if(!Q.negativeHeader&&/[\t,;]/.test($('neg').value))throw Error("ページを再読み込みしてから表を確認してください。")
    rs=Q.rules($('neg').value)
    off.clear();$('only').checked=false
    options('campaign',report.list,'campaign');options('group',report.list,'group');$('group').parentElement.hidden ||= !$('campaign').value && !$('campaign').parentElement.hidden
    reindex()
    $('title').textContent=sourceName==="サンプル"?"サンプル結果":"チェック結果"
    $('source').textContent=[sourceName||"貼り付けた表",fmt(report.list.length)+" 行",report.currency,report.skipped?report.skipped+" 集計行を除外":'',report.long?report.long+" 件の長い検索は 16 語まで確認":''].filter(Boolean).join(' · ')
    $('setup').hidden=$intro.hidden=true;$('results').hidden=false
    $('results').focus();$('results').scrollIntoView()
  }catch(e){error(e.message)}
}
$('run').onclick=run
function render(){
  analysis=Q.audit(indexed,rs,off)
  const {conv,hits,total,value,zeroCost,stats}=analysis
  $('metrics').replaceChildren(...[
    ["該当する CV",fmt(conv)],["該当行",fmt(hits.length)+' / '+fmt(scope.length)],
    ["CV 値",report.hasValue?fmt(value):'—'],["CV ゼロの費用",report.hasCost?fmt(zeroCost):'—']
  ].map(([label,v])=>{const el=element('div',label,'metric');el.append(element('b',v));return el}))
  $('note').textContent="過去のデータのみ。 "+(report.missing?report.missing+" 行で数値が不足。空欄とダッシュはゼロです。 ":'')+fmt(total)+" 件が対象の合計 CV。CV ゼロの費用は該当行のうち CV がない行の費用です。損益の予測は行いません。 "+(report.hasCost&&report.hasValue?'':"ダッシュは該当列なし。")+' '+(report.list.some(r=>/[\u3400-\u9fff\u3040-\u30ff]/.test(r.term))?"単語の区切りを手動で確認してください。":'')
  const previous=document.activeElement?.dataset?.rule
  const pos=$('rules').scrollTop
  $('rules').replaceChildren(...stats.map((r,i)=>{
    const l=element('label',undefined,'rule'),c=element('input')
    c.type='checkbox';c.checked=!off.has(i);c.dataset.rule=i
    c.onchange=()=>{if(c.checked)off.delete(i);else off.add(i);page=0;render()}
    l.append(c,element('b',r.line),element('span',{"Broad": "部分一致", "Exact": "完全一致", "Phrase": "フレーズ"}[r.kind]+' · '+r.hits+" 行"),element('span',fmt(r.conv)+" CV"),element('span',c.checked?fmt(r.unique)+" 単独":"無効"))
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
    panel.append(element('p',alternatives.length?"1,000 件を超えています。範囲を絞ってください。":"完全一致の候補はありません。"))
    return
  }
  try{
    const text=alternatives.join('\n'),rules=Q.rules(text)
    const result=Q.audit(Q.index(scope,rules),rules)
    if(result.hits.some(r=>r.conv!==0))throw Error("候補が CV のある検索に該当します。確認してください。")
    panel.append(element('p',alternatives.length+" 完全一致の除外語 · "+excluded+" 除外した候補 · "+result.hits.length+" 該当行 · "+fmt(result.conv)+" 記録済み CV"+(report.hasCost?' · '+fmt(result.zeroCost)+" 過去の費用":'')),element('pre',alternatives.join('\n')))
    proposal=text;$('draft').hidden=false
  }catch(e){panel.append(element('p',e.message))}
}
$('narrow').ontoggle=()=>{if($('narrow').open)compare()}
$('draft').onclick=()=>{if(proposal)save('querylatch-draft-review-only.txt',proposal,'text/plain;charset=utf-8')}
function show(){
  filtered=analysis.hits.filter(r=>!$('only').checked||r.conv>0)
  const pages=Math.ceil(filtered.length/perPage)
  $('export').disabled=!filtered.length
  $('printscope').textContent='QueryLatch · '+($('campaign').value||"全キャンペーン")+' / '+($('group').value||"全広告グループ")
  $('printnote').textContent="表示 "+Math.min(filtered.length-page*perPage,perPage)+" / "+filtered.length+" 行・ページ "+(page+1)+($('only').checked?' · converting rows only':'')+"。すべての行は CSV で確認できます。"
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
    const tr=element('tr'),cell=element('td',off.size===rs.length?"除外語を有効にしてください。":"該当なし。範囲と一致方式を確認してください。")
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
  const toggle=element('button',"2 列のリストを使う",'link')
  const box=element('span'),button=element('button',"サンプル CSV をダウンロード",'link')
  toggle.id='list-help';box.id='list-format';button.id='list-template'
  toggle.type=button.type='button'
  box.hidden=true
  toggle.setAttribute('aria-controls',box.id)
  toggle.setAttribute('aria-expanded','false')
  toggle.onclick=()=>{
    box.hidden=!box.hidden
    toggle.setAttribute('aria-expanded',String(!box.hidden))
  }
  box.append(element('span',"英語の見出し Keyword と Type を含めて貼り付けます。種類は Negative broad、Negative phrase、Negative exact のいずれかを指定し、適用範囲ごとに分けてください。"),button)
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
  $('response').textContent="送信中…"
  try{
    const res=await fetch('/pilot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('email').value,accounts:$('accounts').value,source:new URLSearchParams(location.search).get('src')||'direct',consent:$('consent').checked,website:$('lead').elements.website.value})})
    if(!res.ok||!(await res.json()).accepted)throw Error()
    $('lead').reset();$('lead').hidden=true;$('response').textContent="受け付けました。請求はありません。"
  }catch{$('response').textContent="メールと接続を確認し、再度お試しください。"}
  finally{btn.disabled=false}
}
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(home+'?src=share');$('share').textContent="コピーしました"}catch{prompt("リンクをコピー",home+'?src=share')}
}
function hashAction(){
  if(location.hash==='#pilot'&&!$('pilot').open)$('agency').click()
}
hashAction()
window.addEventListener('hashchange',hashAction)
if(location.hash==='#demo')$('demo').click()
