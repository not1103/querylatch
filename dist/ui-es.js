const sample="Término de búsqueda;Campaña;Grupo de anuncios;Conversiones;Coste;Valor de conv.;Código de moneda\nzapatillas con envío gratis;Calzado;Running;8;146,50;920;USD\nzapatillas gratis;Calzado;Running;0;92,00;0;USD\nmejores zapatos con entrega gratis;Calzado;Diario;4;72,20;385;USD\nkit de reparación de calzado;Cuidado;Accesorios;3;55;168;USD\nreparación de calzado barata;Cuidado;Accesorios;0;38,50;0;USD\nzapatillas usadas;Calzado;Diario;0;68;0;USD\nguía gratis de reparación de calzado;Cuidado;Accesorios;1;21;37;USD\nenvío gratis de zapatillas;Calzado;Diario;2;50;220;USD\nzapatillas nuevas;Calzado;Running;21;284;2900;USD\ncrema para cuero;Cuidado;Accesorios;6;89;320;USD\n"
'use strict';
const $=id=>document.getElementById(id),Q=QueryLatch
const fmt=x=>x.toLocaleString('es',{maximumFractionDigits:4})
const home='https://querylatch.noblebag4.chatgpt.site/es'
let proposal=null
let sourceName='',report,rs,indexed,analysis,filtered,off=new Set(),page=0,scope=[],version=0
const perPage=25
const exampleNegatives="gratis\n\"reparación de calzado\"\n[zapatillas usadas]\nenvío gratis"
const $intro=document.querySelector('.intro')
function element(tag,text,cls){
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
function error(message=''){
  for(const [from,to] of Object.entries({"Choose a report or paste a table first.": "Elige un informe o pega una tabla.", "Include Search term and Conversions as column headers. Use CSV or tab-separated text.": "Incluye las columnas Término de búsqueda y Conversiones en CSV o TSV.", "Enter 1 to 1,000 negative keywords, one per line.": "Introduce de 1 a 1.000 negativas, una por línea.", "Check the number format at record": "Revisa el número del registro", "or switch the decimal separator.": "o cambia el separador decimal.", "Use one currency per report.": "Usa una sola moneda por informe.", "Missing term or inconsistent columns at record": "Falta el término o hay columnas inconsistentes en la fila", "Check brackets, symbols or length on this negative:": "Revisa corchetes, símbolos o longitud de la negativa:", "Missing conversions at record": "Faltan conversiones en el registro", ". Enter zero only if confirmed.": ". Indica cero solo si está confirmado.", "Duplicate report columns. Keep one column for each metric and dimension.": "Hay columnas duplicadas. Conserva una por métrica y dimensión.", "Paste one negative per line or only Keyword and Type with headers. Do not combine targets.": "Pega una negativa por línea o solo las columnas Keyword y Type con encabezados. Separa los ámbitos.", "Use plain keyword text and Negative broad, Negative phrase or Negative exact. Check table row": "Usa texto sin comillas ni corchetes y Negative broad, Negative phrase o Negative exact. Revisa la fila"}))message=message.replace(from,to)
  $('error').textContent=message
  $('error').hidden=!message
}
function count(){
  const rows=$('neg').value.split(/\r\n?|\n/).filter(s=>s.trim())
  const n=rows.length-(Q.negativeHeader?.(rows[0])?1:0)
  $('count').textContent=n+" palabras"
}
function mode(paste){
  $('report').hidden=!paste;$('drop').hidden=paste
  $('toggle').textContent=paste?"Usar archivo":"Pegar tabla"
  document.querySelector('label[for="file"],label[for="report"]').htmlFor=paste?'report':'file'
}
function reset(){
  version++
  sourceName=''
  $('filename').textContent="Elige o arrastra un CSV"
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
  $('filename').textContent="Leyendo…"
  try{
    if(!file.size||file.size>12000000)throw Error("Elige un CSV o TSV con datos de hasta 12 MB.")
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(v!==version)return
    const enc=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    $('report').value=new TextDecoder(enc,{fatal:true}).decode(bytes)
    sourceName=file.name;$('filename').textContent=file.name;mode(false)
  }catch(e){
    if(v===version){error(e instanceof TypeError?"Usa UTF-8 o UTF-16 con BOM.":e.message);$('filename').textContent="Elige otro archivo"}
  }finally{if(v===version){$('run').disabled=false;$('file').value=''}}
}
$('file').onchange=e=>readFile(e.target.files[0])
$('drop').onclick=()=>$('file').click()
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')}
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');readFile(e.dataTransfer.files[0])}
$('toggle').onclick=()=>{mode($('report').hidden);if(!$('report').hidden)$('report').focus()}
$('report').oninput=()=>{sourceName="Tabla pegada";$('filename').textContent="Tabla pegada · reemplazar"}
$('neg').oninput=count
$('clear').onclick=$('reset').onclick=reset
$('edit').onclick=edit
$('demo').onclick=()=>{
  if(($('report').value||$('neg').value)&&!confirm("¿Sustituir los datos por el ejemplo?"))return
  reset();$('report').value=sample;sourceName="Ejemplo";$('filename').textContent="Ejemplo · calzado"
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
    if(!Q.negativeHeader&&/[\t,;]/.test($('neg').value))throw Error("Recarga la página antes de revisar la tabla.")
    rs=Q.rules($('neg').value)
    off.clear();$('only').checked=false
    options('campaign',report.list,'campaign');options('group',report.list,'group');$('group').parentElement.hidden ||= !$('campaign').value && !$('campaign').parentElement.hidden
    reindex()
    $('title').textContent=sourceName==="Ejemplo"?"Resultados de ejemplo":"Resultados"
    $('source').textContent=[sourceName||"Tabla pegada",fmt(report.list.length)+" filas",report.currency,report.skipped?report.skipped+" filas de resumen excluidas":'',report.long?report.long+" búsquedas largas hasta la palabra 16":''].filter(Boolean).join(' · ')
    $('setup').hidden=$intro.hidden=true;$('results').hidden=false
    $('results').focus();$('results').scrollIntoView()
  }catch(e){error(e.message)}
}
$('run').onclick=run
function render(){
  analysis=Q.audit(indexed,rs,off)
  const {conv,hits,total,value,zeroCost,stats}=analysis
  $('metrics').replaceChildren(...[
    ["Conversiones afectadas",fmt(conv)],["Filas coincidentes",fmt(hits.length)+' / '+fmt(scope.length)],
    ["Valor de conversión",report.hasValue?fmt(value):'—'],["Coste sin conversiones",report.hasCost?fmt(zeroCost):'—']
  ].map(([label,v])=>{const el=element('div',label,'metric');el.append(element('b',v));return el}))
  $('note').textContent="Solo datos históricos. "+(report.missing?report.missing+" filas incompletas. Vacíos y guiones cuentan como cero. ":'')+fmt(total)+" conversiones en el ámbito. El coste sin conversiones suma las filas coincidentes con cero conversiones. No predice ahorros ni pérdidas. "+(report.hasCost&&report.hasValue?'':"Un guion indica una columna ausente.")+' '+(report.list.some(r=>/[\u3400-\u9fff\u3040-\u30ff]/.test(r.term))?"Comprueba la segmentación de palabras.":'')
  const previous=document.activeElement?.dataset?.rule
  const pos=$('rules').scrollTop
  $('rules').replaceChildren(...stats.map((r,i)=>{
    const l=element('label',undefined,'rule'),c=element('input')
    c.type='checkbox';c.checked=!off.has(i);c.dataset.rule=i
    c.onchange=()=>{if(c.checked)off.delete(i);else off.add(i);page=0;render()}
    l.append(c,element('b',r.line),element('span',{"Broad": "Amplia", "Exact": "Exacta", "Phrase": "Frase"}[r.kind]+' · '+r.hits+" filas"),element('span',fmt(r.conv)+" conv."),element('span',c.checked?fmt(r.unique)+" exclusivas":"Desactivada"))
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
    panel.append(element('p',alternatives.length?"Más de 1.000 candidatas. Reduce el ámbito.":"No hay negativas exactas aptas."))
    return
  }
  try{
    const text=alternatives.join('\n'),rules=Q.rules(text)
    const result=Q.audit(Q.index(scope,rules),rules)
    if(result.hits.some(r=>r.conv!==0))throw Error("El borrador afecta a conversiones. Revísalo.")
    panel.append(element('p',alternatives.length+" negativas exactas · "+excluded+" candidatas omitidas · "+result.hits.length+" filas coincidentes · "+fmt(result.conv)+" conversiones registradas"+(report.hasCost?' · '+fmt(result.zeroCost)+" coste histórico":'')),element('pre',alternatives.join('\n')))
    proposal=text;$('draft').hidden=false
  }catch(e){panel.append(element('p',e.message))}
}
$('narrow').ontoggle=()=>{if($('narrow').open)compare()}
$('draft').onclick=()=>{if(proposal)save('querylatch-draft-review-only.txt',proposal,'text/plain;charset=utf-8')}
function show(){
  filtered=analysis.hits.filter(r=>!$('only').checked||r.conv>0)
  const pages=Math.ceil(filtered.length/perPage)
  $('export').disabled=!filtered.length
  $('printscope').textContent='QueryLatch · '+($('campaign').value||"Todas las campañas")+' / '+($('group').value||"Todos los grupos")
  $('printnote').textContent="Mostrando "+Math.min(filtered.length-page*perPage,perPage)+" de "+filtered.length+" filas · página "+(page+1)+($('only').checked?' · converting rows only':'')+". Exporta el CSV para ver todas las filas."
  $('shown').textContent=fmt(filtered.length)+" filas"
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages
  $('page').textContent=(page+1)+" de "+pages
  $('hits').replaceChildren(...filtered.slice(page*perPage,(page+1)*perPage).map(r=>{
    const tr=element('tr'),cell=element('td',r.term)
    cell.append(element('small',[r.campaign,r.group].filter(Boolean).join(' · ')))
    tr.append(cell,element('td',r.active.map(i=>rs[i].line).join(' · ')),element('td',fmt(r.conv)),element('td',report.hasCost?fmt(r.cost):'—'),element('td',report.hasValue?fmt(r.value):'—'))
    return tr
  }))
  if(!filtered.length){
    const tr=element('tr'),cell=element('td',off.size===rs.length?"Activa una negativa para ver resultados.":"Sin coincidencias. Revisa el ámbito y los tipos.")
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
  const toggle=element('button',"¿Lista de dos columnas?",'link')
  const box=element('span'),button=element('button',"Descargar CSV de ejemplo",'link')
  toggle.id='list-help';box.id='list-format';button.id='list-template'
  toggle.type=button.type='button'
  box.hidden=true
  toggle.setAttribute('aria-controls',box.id)
  toggle.setAttribute('aria-expanded','false')
  toggle.onclick=()=>{
    box.hidden=!box.hidden
    toggle.setAttribute('aria-expanded',String(!box.hidden))
  }
  box.append(element('span',"Pega Keyword y Type con sus encabezados en inglés. Usa Negative broad, Negative phrase o Negative exact. Cada lista debe tener un solo ámbito."),button)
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
    $('lead').reset();$('lead').hidden=true;$('response').textContent="Solicitud recibida. Sin cargos."
  }catch{$('response').textContent="Comprueba el correo y la conexión e inténtalo de nuevo."}
  finally{btn.disabled=false}
}
$('share').onclick=async()=>{
  try{await navigator.clipboard.writeText(home+'?src=share');$('share').textContent="Enlace copiado"}catch{prompt("Copia el enlace",home+'?src=share')}
}
function hashAction(){
  if(location.hash==='#pilot'&&!$('pilot').open)$('agency').click()
}
hashAction()
window.addEventListener('hashchange',hashAction)
if(location.hash==='#demo')$('demo').click()
