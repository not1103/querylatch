'use strict';
globalThis.QueryLatch = (() => {
  function fail(message) { throw new Error(message) }
  function split(text,sep) {
    const rows=[]
    let quoted=false, row=[], value=''
    for(let i=0;i<=text.length;i++){
      const c=text[i]
      if(quoted){
        if(c==='"'){
          if(text[i+1]==='"'){value+='"';i++}
          else quoted=false
        }else if(c===undefined)fail('Unclosed quote in report. Export the CSV again.')
        else value+=c
      }else if(c==='"'&&!value)quoted=true
      else if(c===sep||c==='\r'||c==='\n'||c===undefined){
        row.push(value.trim());value=''
        if(row.length>300)fail('Too many columns. Export a smaller report.')
        if(c!==sep){
          if(row.some(Boolean))rows.push(row)
          row=[]
          if(c==='\r'&&text[i+1]==='\n')i++
          if(rows.length>50100)fail('Split the report into files of up to 50,000 rows.')
        }
      }else value+=c
    }
    return rows
  }
  const lookup={
    term:['search term','search terms','query','search query','搜尋字詞','搜索字词','搜尋詞','搜索词'],
    conv:['conversions','conv.','轉換','轉換次數','转化次数','转化'],
    cost:['cost','spend','費用','费用','花費','成本'],
    value:['conv. value','conversion value','conversion value (total)','轉換價值','转化价值'],
    campaign:['campaign','campaign name','廣告活動','广告系列'],
    group:['ad group','ad group name','廣告群組','广告组'],
    currency:['currency code','currency','貨幣代碼','币种代码','货币代码']
  }
  const extraHeaders={"term": ["término de búsqueda", "términos de búsqueda", "termo de pesquisa", "termos de pesquisa", "検索語句", "検索クエリ", "suchbegriff", "terme de recherche", "termine di ricerca", "zoekterm", "wyszukiwane hasło", "검색어", "поисковый запрос", "arama terimi", "مصطلح البحث"], "conv": ["conversiones", "conversões", "コンバージョン", "コンバージョン数", "conversioni", "conversies", "konwersje", "전환수", "конверсии", "dönüşümler", "الإحالات الناجحة"], "cost": ["coste", "costo", "custo", "費用", "kosten", "coût", "koszt", "비용", "расходы", "maliyet", "التكلفة"], "value": ["valor de conv.", "valor de conversión", "valor de conversión total", "valor de conversão", "valor da conversão", "valor conv.", "コンバージョン値", "conv.-wert", "valeur de conv.", "valore conv.", "conv.waarde", "wartość konw.", "전환 가치", "ценность конв."], "campaign": ["campaña", "campanha", "キャンペーン", "kampagne", "campagne", "campagna", "kampania", "캠페인", "кампания", "kampanya", "الحملة"], "group": ["grupo de anuncios", "grupo de anúncios", "広告グループ", "anzeigengruppe", "groupe d'annonces", "gruppo di annunci", "advertentiegroep", "grupa reklam", "광고그룹", "группа объявлений", "reklam grubu", "المجموعة الإعلانية"], "currency": ["código de moneda", "código da moeda", "código de moeda", "通貨コード", "währungscode", "code de la devise", "codice valuta", "valutacode", "kod waluty", "통화 코드", "код валюты", "para birimi kodu", "رمز العملة"]}
  for(const [k,v] of Object.entries(extraHeaders))lookup[k].push(...v)
  function columns(row){
    const names=row.map(x=>x.toLowerCase().replace(/\s+/g,' '))
    return Object.fromEntries(Object.entries(lookup).map(([k,v])=>[k,names.findIndex(x=>v.includes(x))]))
  }
  // A shared symbol alone cannot tell USD from HKD or JPY from CNY.
  const currencyCode=new Map(Object.entries({
    '€':'EUR','₹':'INR','₽':'RUB','US$':'USD','HK$':'HKD','R$':'BRL','CA$':'CAD','C$':'CAD',
    'A$':'AUD','AU$':'AUD','NZ$':'NZD','S$':'SGD','SG$':'SGD','NT$':'TWD','TW$':'TWD',
    'MX$':'MXN','CN¥':'CNY','JP¥':'JPY','RMB':'CNY'
  }))
  const commonSymbols=new Map([
    ['$',new Set('USD HKD CAD AUD NZD SGD TWD MXN BRL ARS BBD BMD BND BSD BZD CLP COP CUP DOP FJD GYD JMD KYD LRD NAD NIO SBD SRD TTD UYU XCD'.split(' '))],
    ['¥',new Set(['JPY','CNY'])],['£',new Set(['GBP','GIP','FKP','SHP','EGP','LBP','SDG','SYP'])],['₩',new Set(['KRW','KPW'])]
  ])
  function reportCurrency(){
    let code='',symbol=''
    function add(raw){
      const mark=raw.trim().toUpperCase().replace('￥','¥')
      if(!mark||/^(-{1,2}|—)$/.test(mark))return
      const value=currencyCode.get(mark)||mark
      if(commonSymbols.has(value)){
        if(symbol&&symbol!==value)fail('Use one currency per report.')
        symbol=value
      }else{
        if(!/^[A-Z]{3}$/.test(value)||code&&code!==value)fail('Use one currency per report.')
        code=value
      }
      if(code&&symbol&&!commonSymbols.get(symbol).has(code))fail('Use one currency per report.')
    }
    return {add,label:()=>code||symbol}
  }
  function number(v,line,decimal,money){
    if(!v||/^(-{1,2}|—)$/.test(v))return 0
    const invalid=()=>fail('Check the number format at record '+line+' or switch the decimal separator.')
    let n=v
    if(money){
      const marker=/^(?:[A-Z]{0,3}[$€£¥￥₹₩₽]|[A-Z]{3})|(?:[A-Z]{0,3}[$€£¥￥₹₩₽]|[A-Z]{3})$/gi
      const negative=n.startsWith('-')
      if(negative)n=n.slice(1).trimStart()
      const parts=n.match(marker)
      if(parts){
        if(parts.length!==1)invalid()
        money.add(parts[0])
        n=n.replace(marker,'').trim()
      }
      if(negative)n='-'+n
    }
    if(/[\u00a0\u202f ]/.test(n)){
      // Spaces may group thousands, but "1 2" is never twelve.
      if(!/^-?\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:[.,]\d+)?$/.test(n))invalid()
      if(n.includes(decimal==='.'?',':'.'))invalid()
      n=n.replace(/[\u00a0\u202f ]/g,'')
    }
    if(/^-?\d{1,3}(?:,\d\d)+,\d{3}(?:\.\d+)?$/.test(n)&&decimal==='.')n=n.replaceAll(',','')
    if(decimal===',')n=n.replace(/[.,]/g,x=>x==='.'?',':'.')
    if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(n)||Math.abs(Number(n.replaceAll(',','')))>1e12)invalid()
    return Number(n.replaceAll(',',''))
  }
  function parse(text,decimal='.'){
    if(!text.trim())fail('Choose a report or paste a table first.')
    if(text.length>12000000)fail('Report exceeds 12 MB. Split it and try again.')
    text=text.replace(/^\uFEFF/,'')
    let rows,idx,cols
    for(const sep of ['\t',';',',']){
      const header=text.split(/\r\n?|\n/,25).find(line=>{
        if(!line.includes(sep))return false
        try{const c=columns(split(line,sep)[0]);return c.term>=0&&c.conv>=0}catch{return false}
      })
      if(header){
        rows=split(text.slice(text.indexOf(header)),sep)
        idx=0;cols=columns(rows[0]);break
      }
    }
    if(!cols)fail('Include Search term and Conversions as column headers. Use CSV or tab-separated text.')
    const names=rows[idx].map(x=>x.toLowerCase().replace(/\s+/g,' '))
    if(Object.values(lookup).some(aliases=>names.filter(n=>aliases.includes(n)).length>1)){
      fail('Duplicate report columns. Keep one column for each metric and dimension.')
    }
    const list=[], money=reportCurrency()
    let skipped=0,long=0,missing=0
    for(let i=idx+1;i<rows.length;i++){
      const row=rows[i],get=k=>row[cols[k]]||'',term=get('term')
      if(/^((?:total|totale|gesamt|totaal|suma|合計|總計|总计|합계|итого|toplam|الإجمالي)\s*[:：]|other search terms$)/i.test(term)||/^((?:total|totale|gesamt|totaal|suma|合計|總計|总计|합계|итого|toplam|الإجمالي)\s*[:：])/i.test(row[0])){skipped++;continue}
      if(row.length!==rows[idx].length||!term||term==='--'||term.length>1000)fail('Missing term or inconsistent columns at record '+(i+1)+'.')
      if(/^(-{0,2}|—)$/.test(get('conv')))fail('Missing conversions at record '+(i+1)+'. Enter zero only if confirmed.')
      money.add(get('currency'))
      if(['cost','value'].some(k=>cols[k]>=0&&/^(-{0,2}|—)$/.test(get(k))))missing++
      const words=tokens(term)
      if(words.length>16)long++
      list.push({term,words,campaign:get('campaign'),group:get('group'),conv:number(get('conv'),i+1,decimal),cost:number(get('cost'),i+1,decimal,money),value:number(get('value'),i+1,decimal,money)})
    }
    if(!list.length||list.length>50000)fail('Provide 1 to 50,000 search term records.')
    return {list,skipped,long,missing,currency:money.label(),hasCost:cols.cost>=0,hasValue:cols.value>=0}
  }
  const segmenters=new Map()
  function tokens(s){
    const normalized=s.normalize('NFC').toLowerCase().replaceAll('.','')
    if(/[\u3400-\u9fff\u3040-\u30ff\u0e00-\u0e7f]/.test(normalized)&&typeof Intl.Segmenter==='function'){
      const lang=/[\u3040-\u30ff]/.test(normalized)?'ja':/[\u0e00-\u0e7f]/.test(normalized)?'th':'zh'
      if(!segmenters.has(lang))segmenters.set(lang,new Intl.Segmenter(lang,{granularity:'word'}))
      return Array.from(segmenters.get(lang).segment(normalized)).filter(x=>x.isWordLike||x.segment==='&').map(x=>x.segment)
    }
    return normalized.split(/[^\p{L}\p{M}\p{N}&'+]+/u).filter(Boolean)}
  // A tab normally comes from a spreadsheet. Never tokenize extra columns
  // (especially a campaign, list or match type) as words in the exclusion.
  const formats=new Map([['negative broad',['','']],['negative phrase',['"','"']],['negative exact',['[',']']]])
  function pair(line,sep){
    // Keywords cannot contain the delimiters or literal quotation marks.
    // Accept quoted, single-line spreadsheet cells. Reject mixed formats.
    const fields=line.split(sep)
    if(fields.length!==2)return null
    for(let i=0;i<2;i++){
      let v=fields[i]
      if(/[\t;,\u0000-\u001f]/.test(v))return null
      v=v.trim()
      if(v.startsWith('"')&&v.endsWith('"')&&v.length>1)v=v.slice(1,-1).trim()
      if(!v||v.includes('"'))return null
      fields[i]=v
    }
    return fields
  }
  function negativeHeader(line){
    const sep=line?.match(/[\t,;]/)?.[0]
    if(!sep)return null
    const names=pair(line,sep)?.map(v=>v.toLowerCase().replace(/ +/g,' '))
    const k=names?.indexOf('keyword')??-1
    return k>=0&&['type','match type'].includes(names[1-k])?{sep,k}:null
  }
  function negativeLines(text){
    const lines=text.split(/\r\n?|\n/)
    if(!/[\t,;]/.test(text))return lines
    const rows=lines.map((s,i)=>[s,i+1]).filter(([s])=>s.trim()||s.includes('\t'))
    const head=negativeHeader(rows[0]?.[0])
    if(!head||rows.length<2)fail('Paste one negative per line or only Keyword and Type with headers. Do not combine targets.')
    if(rows.length>1001)fail('Use up to 1,000 negatives.')
    const {sep,k}=head
    return rows.slice(1).map(([line,number])=>{
      const pairValues=pair(line,sep)
      const word=pairValues?.[k],marks=formats.get(pairValues?.[1-k]?.toLowerCase().replace(/ +/g,' '))
      if(!word||!marks||/^[-－]/.test(word)||/[“”「」＂［］\[\]]/.test(word))
        fail('Use plain keyword text and Negative broad, Negative phrase or Negative exact. Check table row '+number+'.')
      return marks[0]+word+marks[1]
    })
  }
  function rules(text){
    const unique=new Map()
    if(text.length>150000)fail('Use up to 1,000 negatives.')
    for(let line of negativeLines(text)){
      line=line.trim().replace(/[“”「」＂]/g,'"').replaceAll('［','[').replaceAll('］',']')
      if(!line)continue
      let kind='Broad',body=line
      if(line.startsWith('[')&&line.endsWith(']'))kind='Exact'
      if(line.startsWith('"')&&line.endsWith('"')&&line.length>1)kind='Phrase'
      if(kind!=='Broad')body=line.slice(1,-1)
      const words=tokens(body)
      if(!words.length||words.length>16||line.length>150||/[\[\]"!,?@%\\^:;{}|~<>*=()`]/.test(body)||/(^|\s)-|\bOR\b/.test(body))fail('Check brackets, symbols or length on this negative: '+line.slice(0,55))
      const key=kind+' '+(kind==='Broad'?[...new Set(words)].sort():words).join(' ')
      if(!unique.has(key))unique.set(key,{line,kind,words})
    }
    if(!unique.size||unique.size>1000)fail('Enter 1 to 1,000 negative keywords, one per line.')
    return [...unique.values()]
  }
  function matches(words,r){
    const a=r.words
    if(r.kind==='Exact')return words.length===a.length&&a.every((v,i)=>words[i]===v)
    if(r.kind==='Broad')return a.every(v=>words.indexOf(v)>=0&&words.indexOf(v)<16)
    for(let i=0;i<=Math.min(16,words.length)-a.length;i++)if(a.every((v,j)=>words[i+j]===v))return true
    return false
  }
  function index(list,rs){
    const byWord=new Map(),freq=new Map()
    for(const r of rs)for(const token of new Set(r.words))freq.set(token,(freq.get(token)||0)+1)
    rs.forEach((r,i)=>{
      const token=r.words.reduce((a,b)=>freq.get(a)<=freq.get(b)?a:b)
      if(!byWord.has(token))byWord.set(token,[])
      byWord.get(token).push(i)
    })
    let n=0,matched=0
    return list.map(row=>{
      const ids=[]
      for(const w of new Set(row.words.slice(0,16)))for(const i of byWord.get(w)||[]){
        if(++n>5000000)fail('Too many overlapping candidates. Split this report into smaller batches.')
        if(matches(row.words,rs[i])){if(++matched>250000)fail('More than 250,000 matches. Use smaller batches.');ids.push(i)}
      }
      return {row,ids}
    })
  }
  function audit(indexed,rs,off=new Set()){
    const stats=rs.map(r=>({...r,hits:0,conv:0,unique:0})), hits=[]
    let conv=0,cost=0,value=0,zeroCost=0,total=0
    for(const {row,ids} of indexed){
      total+=row.conv
      const active=ids.filter(i=>!off.has(i))
      for(const id of ids){stats[id].hits++;stats[id].conv+=row.conv}
      if(!active.length)continue
      if(active.length===1)stats[active[0]].unique+=row.conv
      hits.push({...row,active})
      conv+=row.conv;cost+=row.cost;value+=row.value
      if(row.conv===0)zeroCost+=row.cost
    }
    hits.sort((a,b)=>b.conv-a.conv||b.cost-a.cost)
    return {stats,hits,conv,cost,value,zeroCost,total}
  }
  // Keep a literal query only if all its occurrences in scope had zero conversions.
  function narrow(scope,hits){
    const protectedKeys=new Set(scope.filter(r=>r.conv!==0).map(r=>r.words.join(' ')))
    const seen=new Set(), alternatives=[]
    let excluded=0
    for(const row of hits){
      if(row.conv!==0)continue
      const key=row.words.join(' ')
      if(seen.has(key))continue
      seen.add(key)
      if(protectedKeys.has(key)||row.words.length>10||row.term.length>80||/[^\p{L}\p{M}\p{N} &]/u.test(row.term)||/\bOR\b/.test(row.term)||!key){
        excluded++;continue
      }
      alternatives.push('['+row.term+']')
    }
    return {alternatives,excluded}
  }
  function csv(rows){
    return '\uFEFF'+rows.map(row=>row.map(x=>{
      let v=String(x??'')
      if(typeof x==='string'&&/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(v))v="'"+v
      return '"'+v.replaceAll('"','""')+'"'
    }).join(',')).join('\r\n')
  }
  return {parse,tokens,negativeHeader,rules,matches,index,audit,narrow,csv}
})()
