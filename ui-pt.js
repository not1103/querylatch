const sample="Termo de pesquisa;Campanha;Grupo de anúncios;Conversões;Custo;Valor de conversão;Código da moeda\ntênis de corrida com frete grátis;Calçados;Corrida;8;146,50;920;USD\ntênis de corrida grátis;Calçados;Corrida;0;92,00;0;USD\nmelhores sapatos com entrega grátis;Calçados;Dia a dia;4;72,20;385;USD\nkit de conserto de calçados;Cuidados;Acessórios;3;55;168;USD\nconserto de calçados barato;Cuidados;Acessórios;0;38,50;0;USD\ntênis usados;Calçados;Dia a dia;0;68;0;USD\nguia grátis de conserto de calçados;Cuidados;Acessórios;1;21;37;USD\nfrete grátis para tênis;Calçados;Dia a dia;2;50;220;USD\ntênis de corrida novos;Calçados;Corrida;21;284;2900;USD\ncreme para couro;Cuidados;Acessórios;6;89;320;USD\n"
'use strict';
const $=id=>document.getElementById(id),Q=QueryLatch
const fmt=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:4})
const home='https://querylatch.noblebag4.chatgpt.site/pt'
let proposal=null
let sourceName='',report,rs,indexed,analysis,filtered,off=new Set(),page=0,scope=[],version=0
const perPage=25
const exampleNegatives="grátis\n\"conserto de calçados\"\n[tênis usados]\nfrete grátis"
const $intro=document.querySelector('.intro')
function element(tag,text,cls){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
function error(message=''){
  for(const [from,to] of Object.entries({"Choose a report or paste a table first.": "Escolha um relatório ou cole uma tabela.", "Include Search term and Conversions as column headers. Use CSV or tab-separated text.": "Inclua Termo de pesquisa e Conversões em CSV ou TSV.", "Enter 1 to 1,000 negative keywords, one per line.": "Digite de 1 a 1.000 negativas, uma por linha.", "Check the number format at record": "Confira o número no registro", "or switch the decimal separator.": "ou altere o separador decimal.", "Use one currency per report.": "Use apenas uma moeda por relatório.", "Missing term or inconsistent columns at record": "Termo ausente ou colunas inconsistentes na linha", "Check brackets, symbols or length on this negative:": "Confira colchetes, símbolos ou tamanho da negativa:", "Missing conversions at record": "Faltam conversões no registro", ". Enter zero only if confirmed.": ". Insira zero somente se confirmado.", "Duplicate report columns. Keep one column for each metric and dimension.": "Há colunas duplicadas. Mantenha uma por métrica e dimensão.", "Paste one negative per line or only Keyword and Type with headers. Do not combine targets.": "Cole uma negativa por linha ou apenas Keyword e Type com cabeçalhos. Separe os escopos.", "Use plain keyword text and Negative broad, Negative phrase or Negative exact. Check table row": "Use o termo sem aspas ou colchetes e Negative broad, Negative phrase ou Negative exact. Confira a linha"}))message=message.replace(from,to)
  $('error').textContent=message
  $('error').hidden=!message
}
function count(){
  const rows=$('neg').value.split(/\r\n?|\n/).filter(s=>s.trim())
  const n=rows.length-(Q.negativeHeader?.(rows[0])?1:0)
  $('count').textContent=n+" palavras"
}
function mode(paste){
  $('report').hidden=!paste;$('drop').hidden=paste
  $('toggle').textContent=paste?"Usar arquivo":"Colar tabela"
  document.querySelector('label[for="file"],label[for="report"]').htmlFor=paste?'report':'file'
}
function reset(){
  version++
  sourceName=''
  $('filename').textContent="Selecione ou arraste um CSV"
  for(const id of ['file','report','neg'])$(id).value=''
  $('decimal').value=",";$('only').checked=false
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
  $('filename').textContent="Lendo…"
  try{
    if(!file.size||file.size>12000000)throw Error("Escolha um CSV ou TSV com dados de até 12 MB.")
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(v!==version)return
    const enc=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    $('report').value=new TextDecoder(enc,{fatal:true}).decode(bytes)
    sourceName=file.name;$('filename').textContent=file.name;mode(false)
  }catch(e){
    if(v===version){error(e instanceof TypeError?"Use UTF-8 ou UTF-16 com BOM.":e.message);$('filename').textContent="Escolha outro arquivo"}
  }finally{if(v===version){$('run').disabled=false;$('file').value=''}}
}
$('file').onchange=e=>readFile(e.target.files[0])
$('drop').onclick=()=>$('file').click()
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')}
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');readFile(e.dataTransfer.files[0])}
$('toggle').onclick=()=>{mode($('report').hidden);if(!$('report').hidden)$('report').focus()}
$('report').oninput=()=>{sourceName="Tabela colada";$('filename').textContent="Tabela colada · substituir"}
$('neg').oninput=count
$('clear').onclick=$('reset').onclick=reset
$('edit').onclick=edit
$('demo').onclick=()=>{
  if(($('report').value||$('neg').value)&&!confirm("Substituir os dados pelo exemplo?"))return
  reset();$('report').value=sample;sourceName="Exemplo";$('filename').textContent="Exemplo · calçados"
  $('neg').value=exampleNegatives
  count();run()
}
function options(id,records,field){
  const values=[...new Set(records.map(r=>r[field]).filter(Boolean))].sort()
  $(id).replaceChildren(new Option("Todas",''),...values.map(v=>new Option(v,v)))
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
    if(!Q.negativeHeader&&/[\t,;]/.test($('neg').value))throw Error("Recarregue a página antes de verificar a tabela.")
    rs=Q.rules($('neg').value)
    off.clear();$('only').checked=false
    options('campaign',report.list,'campaign');options('group',report.list,'group');$('group').parentElement.hidden ||= !$('campaign').value && !$('campaign').parentElement.hidden
    reindex()
    $('title').textContent=sourceName==="Exemplo"?"Resultados do exemplo":"Resultados"
    $('source').textContent=[sourceName||"Tabela colada",fmt(report.list.length)+" linhas",report.currency,report.skipped?report.skipped+" linhas de resumo excluídas":'',report.long?report.long+" consultas longas até a palavra 16":''].filter(Boolean).join(' · ')
    $('setup').hidden=$intro.hidden=true;$('results').hidden=false
    $('results').focus();$('results').scrollIntoView()
  }catch(e){error(e.message)}
}
$('run').onclick=run
function render(){
  analysis=Q.audit(indexed,rs,off)
  const {conv,hits,total,value,zeroCost,stats}=analysis
  $('metrics').replaceChildren(...[
    ["Conversões afetadas",fmt(conv)],["Linhas encontradas",fmt(hits.length)+' / '+fmt(scope.length)],
    ["Valor de conversão",report.hasValue?fmt(value):'—'],["Custo sem conversões",report.hasCost?fmt(zeroCost):'—']
  ].map(([label,v])=>{const el=element('div',label,'metric');el.append(element('b',v));return el}))
  $('note').textContent="Apenas dados históricos. "+(report.missing?report.missing+" linhas incompletas. Campos vazios e traços contam como zero. ":'')+fmt(total)+" conversões no escopo. O custo sem conversões soma as linhas correspondentes sem conversões. Não prevê economia nem perdas. "+(report.hasCost&&report.hasValue?'':"Um traço indica coluna ausente.")+' '+(report.list.some(r=>/[\u3400-\u9fff\u3040-\u30ff]/.test(r.term))?"Confira a segmentação das palavras.":'')
  const previous=document.activeElement?.dataset?.rule
  const pos=$('rules').scrollTop
  $('rules').replaceChildren(...stats.map((r,i)=>{
    const l=element('label',undefined,'rule'),c=element('input')
    c.type='checkbox';c.checked=!off.has(i);c.dataset.rule=i
    c.onchange=()=>{if(c.checked)off.delete(i);else off.add(i);page=0;render()}
    l.append(c,element('b',r.line),element('span',{"Broad": "Ampla", "Exact": "Exata", "Phrase": "Frase"}[r.kind]+' · '+r.hits+" linhas"),element('span',fmt(r.conv)+" conv."),element('span',c.checked?fmt(r.unique)+" exclusivas":"Desativada"))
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
    panel.append(element('p',alternatives.length?"Mais de 1.000 opções. Reduza o escopo.":"Nenhuma negativa exata disponível."))
    return
  }
  try{
    const text=alternatives.join('\n'),rules=Q.rules(text)
    const result=Q.audit(Q.index(scope,rules),rules)
    if(result.hits.some(r=>r.conv!==0))throw Error("O rascunho afeta conversões. Revise.")
    panel.append(element('p',alternatives.length+" negativas exatas · "+excluded+" opções omitidas · "+result.hits.length+" linhas encontradas · "+fmt(result.conv)+" conversões registradas"+(report.hasCost?' · '+fmt(result.zeroCost)+" custo histórico":'')),element('pre',alternatives.join('\n')))
    proposal=text;$('draft').hidden=false
  }catch(e){panel.append(element('p',e.message))}
}
$('narrow').ontoggle=()=>{if($('narrow').open)compare()}
$('draft').onclick=()=>{if(proposal)save('querylatch-draft-review-only.txt',proposal,'text/plain;charset=utf-8')}
function show(){
  filtered=analysis.hits.filter(r=>!$('only').checked||r.conv>0)
  const pages=Math.ceil(filtered.length/perPage)
  $('export').disabled=!filtered.length
  $('printscope').textContent='QueryLatch · '+($('campaign').value||"Todas as campanhas")+' / '+($('group').value||"Todos os grupos")
  $('printnote').textContent="Mostrando "+Math.min(filtered.length-page*perPage,perPage)+" de "+filtered.length+" linhas · página "+(page+1)+($('only').checked?' · converting rows only':'')+". Exporte o CSV para ver todas as linhas."
  $('shown').textContent=fmt(filtered.length)+" linhas"
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages
  $('page').textContent=(page+1)+" de "+pages
  $('hits').replaceChildren(...filtered.slice(page*perPage,(page+1)*perPage).map(r=>{
    const tr=element('tr'),cell=element('td',r.term)
    cell.append(element('small',[r.campaign,r.group].filter(Boolean).join(' · ')))
    tr.append(cell,element('td',r.active.map(i=>rs[i].line).join(' · ')),element('td',fmt(r.conv)),element('td',report.hasCost?fmt(r.cost):'—'),element('td',report.hasValue?fmt(r.value):'—'))
    return tr
  }))
  if(!filtered.length){
    const tr=element('tr'),cell=element('td',off.size===rs.length?"Ative uma negativa para ver resultados.":"Nenhum resultado. Confira o escopo e os tipos.")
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
  const toggle=element('button',"Lista de duas colunas?",'link')
  const box=element('span'),button=element('button',"Baixar CSV de exemplo",'link')
  toggle.id='list-help';box.id='list-format';button.id='list-template'
  toggle.type=button.type='button'
  box.hidden=true
  toggle.setAttribute('aria-controls',box.id)
  toggle.setAttribute('aria-expanded','false')
  toggle.onclick=()=>{
    box.hidden=!box.hidden
    toggle.setAttribute('aria-expanded',String(!box.hidden))
  }
  box.append(element('span',"Cole Keyword e Type com os cabeçalhos em inglês. Use Negative broad, Negative phrase ou Negative exact. Cada lista deve ter um único escopo."),button)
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
  $('response').textContent="Enviando…"
  try{
    const res=await fetch('/pilot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('email').value,accounts:$('accounts').value,source:new URLSearchParams(location.search).get('src')||'direct',consent:$('consent').checked,website:$('lead').elements.website.value})})
    if(!res.ok||!(await res.json()).accepted)throw Error()
    $('lead').reset();$('lead').hidden=true;$('response').textContent="Solicitação recebida. Nada foi cobrado."
  }catch{$('response').textContent="Confira o e-mail e a conexão e tente novamente."}
  finally{btn.disabled=false}
}
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(home+'?src=share');$('share').textContent="Link copiado"}catch{prompt("Copie o link",home+'?src=share')}
}
function hashAction(){
  if(location.hash==='#pilot'&&!$('pilot').open)$('agency').click()
}
hashAction()
window.addEventListener('hashchange',hashAction)
if(location.hash==='#demo')$('demo').click()
