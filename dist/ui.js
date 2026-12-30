const sample="Search term,Campaign,Ad group,Conversions,Cost,Conv. value,Currency code\nrunning shoes free shipping,Footwear,Running,8,146.50,920,USD\nfree running shoes,Footwear,Running,0,92.00,0,USD\nbest shoes with free delivery,Footwear,Everyday,4,72.20,385,USD\nshoe repair kit,Care,Accessories,3,55,168,USD\ncheap shoe repair,Care,Accessories,0,38.50,0,USD\nused sneakers,Footwear,Everyday,0,68,0,USD\nfree shoe repair guide,Care,Accessories,1,21,37,USD\nfree shipping sneakers,Footwear,Everyday,2,50,220,USD\nnew running shoes,Footwear,Running,21,284,2900,USD\nleather care cream,Care,Accessories,6,89,320,USD\n";
'use strict';
const $=id=>document.getElementById(id),Q=QueryLatch
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:4})
const home='https://querylatch.noblebag4.chatgpt.site/'
let proposal=null
let sourceName='',report,rs,indexed,analysis,filtered,off=new Set(),page=0,scope=[],version=0
const perPage=25
const exampleNegatives='free\n"shoe repair"\n[used sneakers]\nfree shipping'
const $intro=document.querySelector('.intro')
function element(tag,text,cls){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
function error(message=''){
  $('error').textContent=message
  $('error').hidden=!message
}
function count(){
  const rows=$('neg').value.split(/\r\n?|\n/).filter(s=>s.trim())
  const n=rows.length-(Q.negativeHeader?.(rows[0])?1:0)
  $('count').textContent=n+' keyword'+(n===1?'':'s')
}
function mode(paste){
  $('report').hidden=!paste;$('drop').hidden=paste
  $('toggle').textContent=paste?'Use file':'Paste table'
  document.querySelector('label[for="file"],label[for="report"]').htmlFor=paste?'report':'file'
}
function reset(){
  version++
  sourceName=''
  $('filename').textContent='Choose a CSV or drop it here'
  for(const id of ['file','report','neg'])$(id).value=''
  $('decimal').value='.';$('only').checked=false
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
  $('filename').textContent='Reading…'
  try{
    if(!file.size||file.size>12000000)throw Error('Choose a non-empty CSV or TSV under 12 MB.')
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(v!==version)return
    const enc=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    $('report').value=new TextDecoder(enc,{fatal:true}).decode(bytes)
    sourceName=file.name;$('filename').textContent=file.name;mode(false)
  }catch(e){
    if(v===version){error(e instanceof TypeError?'Save your CSV in UTF-8 or UTF-16 with a byte order mark.':e.message);$('filename').textContent='Choose a different file'}
  }finally{if(v===version){$('run').disabled=false;$('file').value=''}}
}
$('file').onchange=e=>readFile(e.target.files[0])
$('drop').onclick=()=>$('file').click()
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')}
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');readFile(e.dataTransfer.files[0])}
$('toggle').onclick=()=>{mode($('report').hidden);if(!$('report').hidden)$('report').focus()}
$('report').oninput=()=>{sourceName='Pasted table';$('filename').textContent='Pasted table · replace with file'}
$('neg').oninput=count
$('clear').onclick=$('reset').onclick=reset
$('edit').onclick=edit
$('demo').onclick=()=>{
  if(($('report').value||$('neg').value)&&!confirm('Replace current inputs with sample data?'))return
  reset();$('report').value=sample;sourceName='Sample data';$('filename').textContent='Sample · Footwear search terms'
  $('neg').value=exampleNegatives
  count();run()
}
function options(id,records,field){
  const values=[...new Set(records.map(r=>r[field]).filter(Boolean))].sort()
  $(id).replaceChildren(new Option('All',''),...values.map(v=>new Option(v,v)))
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
    if(!Q.negativeHeader&&/[\t,;]/.test($('neg').value))throw Error('Reload the page before reviewing a table.')
    rs=Q.rules($('neg').value)
    off.clear();$('only').checked=false
    options('campaign',report.list,'campaign');options('group',report.list,'group');$('group').parentElement.hidden ||= !$('campaign').value && !$('campaign').parentElement.hidden
    reindex()
    $('title').textContent=sourceName==='Sample data'?'Sample conflict review':'Conflict review'
    $('source').textContent=[sourceName||'Pasted table',fmt(report.list.length)+' rows',report.currency,report.skipped?report.skipped+' summary rows excluded':'',report.long?report.long+' long queries checked to word 16':''].filter(Boolean).join(' · ')
    $('setup').hidden=$intro.hidden=true;$('results').hidden=false
    $('results').focus();$('results').scrollIntoView()
  }catch(e){error(e.message)}
}
$('run').onclick=run
function render(){
  analysis=Q.audit(indexed,rs,off)
  const {conv,hits,total,value,zeroCost,stats}=analysis
  $('metrics').replaceChildren(...[
    ['Matched conversions',fmt(conv)],['Matched rows',fmt(hits.length)+' / '+fmt(scope.length)],
    ['Conversion value',report.hasValue?fmt(value):'—'],['Zero-conv. cost',report.hasCost?fmt(zeroCost):'—']
  ].map(([label,v])=>{const el=element('div',label,'metric');el.append(element('b',v));return el}))
  $('note').textContent='Historical matches only. '+(report.missing?report.missing+' rows have missing metrics. Blanks and dashes count as zero. ':'')+fmt(total)+' conversions in scope. Zero-conv. cost is spend on matched rows with zero conversions. No savings or losses are forecast. '+(report.hasCost&&report.hasValue?'':'A dash means the column was absent.')+' '+(report.list.some(r=>/[\u3400-\u9fff\u3040-\u30ff]/.test(r.term))?'Unspaced language detected. Check word boundaries manually.':'')
  const previous=document.activeElement?.dataset?.rule
  const pos=$('rules').scrollTop
  $('rules').replaceChildren(...stats.map((r,i)=>{
    const l=element('label',undefined,'rule'),c=element('input')
    c.type='checkbox';c.checked=!off.has(i);c.dataset.rule=i
    c.onchange=()=>{if(c.checked)off.delete(i);else off.add(i);page=0;render()}
    l.append(c,element('b',r.line),element('span',r.kind+' · '+r.hits+' rows'),element('span',fmt(r.conv)+' conv.'),element('span',c.checked?fmt(r.unique)+' exclusive':'Disabled'))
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
    panel.append(element('p',alternatives.length?'Over 1,000 exact candidates. Narrow your scope first.':'No eligible exact negatives here.'))
    return
  }
  try{
    const text=alternatives.join('\n'),rules=Q.rules(text)
    const result=Q.audit(Q.index(scope,rules),rules)
    if(result.hits.some(r=>r.conv!==0))throw Error('Draft overlaps converting searches. Check manually.')
    panel.append(element('p',alternatives.length+' exact negatives · '+excluded+' distinct candidates omitted · '+result.hits.length+' matching rows · '+fmt(result.conv)+' recorded conversions'+(report.hasCost?' · '+fmt(result.zeroCost)+' historical cost':'')),element('pre',alternatives.join('\n')))
    proposal=text;$('draft').hidden=false
  }catch(e){panel.append(element('p',e.message))}
}
$('narrow').ontoggle=()=>{if($('narrow').open)compare()}
$('draft').onclick=()=>{if(proposal)save('querylatch-draft-review-only.txt',proposal,'text/plain;charset=utf-8')}
function show(){
  filtered=analysis.hits.filter(r=>!$('only').checked||r.conv>0)
  const pages=Math.ceil(filtered.length/perPage)
  $('export').disabled=!filtered.length
  $('printscope').textContent='QueryLatch · '+($('campaign').value||'All campaigns')+' / '+($('group').value||'All ad groups')
  $('printnote').textContent='Showing '+Math.min(filtered.length-page*perPage,perPage)+' of '+filtered.length+' rows · page '+(page+1)+($('only').checked?' · converting rows only':'')+'. Export the CSV for all filtered rows.'
  $('shown').textContent=fmt(filtered.length)+' rows'
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages
  $('page').textContent=(page+1)+' of '+pages
  $('hits').replaceChildren(...filtered.slice(page*perPage,(page+1)*perPage).map(r=>{
    const tr=element('tr'),cell=element('td',r.term)
    cell.append(element('small',[r.campaign,r.group].filter(Boolean).join(' · ')))
    tr.append(cell,element('td',r.active.map(i=>rs[i].line).join(' · ')),element('td',fmt(r.conv)),element('td',report.hasCost?fmt(r.cost):'—'),element('td',report.hasValue?fmt(r.value):'—'))
    return tr
  }))
  if(!filtered.length){
    const tr=element('tr'),cell=element('td',off.size===rs.length?'Enable a negative to see matches.':'No matches in this view. Verify the scope and your match types.')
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
  const toggle=element('button','Two-column list?','link')
  const box=element('span'),button=element('button','Download example CSV','link')
  toggle.id='list-help';box.id='list-format';button.id='list-template'
  toggle.type=button.type='button'
  box.hidden=true
  toggle.setAttribute('aria-controls',box.id)
  toggle.setAttribute('aria-expanded','false')
  toggle.onclick=()=>{
    box.hidden=!box.hidden
    toggle.setAttribute('aria-expanded',String(!box.hidden))
  }
  box.append(element('span','Paste Keyword and Type with the English headers. Use Negative broad, Negative phrase or Negative exact. Keep one target per list.'),button)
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
  $('response').textContent='Sending request…'
  try{
    const res=await fetch('/pilot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('email').value,accounts:$('accounts').value,source:new URLSearchParams(location.search).get('src')||'direct',consent:$('consent').checked,website:$('lead').elements.website.value})})
    if(!res.ok||!(await res.json()).accepted)throw Error()
    $('lead').reset();$('lead').hidden=true;$('response').textContent='Request received. No payment was taken.'
  }catch{$('response').textContent='Could not confirm receipt. Check your email format and connection, then retry.'}
  finally{btn.disabled=false}
}
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(home+'?src=share');$('share').textContent='Link copied'}catch{prompt('Copy this link',home+'?src=share')}
}
function hashAction(){
  if(location.hash==='#pilot'&&!$('pilot').open)$('agency').click()
}
hashAction()
window.addEventListener('hashchange',hashAction)
if(location.hash==='#demo')$('demo').click()
