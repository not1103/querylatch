const test = require('node:test')
const eq = require('node:assert/strict')
require('./dist/engine.js')
const Q=globalThis.QueryLatch
const example=require('node:fs').readFileSync(__dirname+'/dist/sample.csv','utf8')
const rule=s=>Q.rules(s)[0]
const match=(s,k)=>Q.matches(Q.tokens(s),rule(k))
test('Google Search negative examples',()=>{
 for(const [q,b,p,e] of [['blue tennis shoes',false,false,false],['running shoe',false,false,false],['blue running shoes',true,true,false],['shoes running',true,false,false],['running shoes',true,true,true]]){
  eq.equal(match(q,'running shoes'),b)
  eq.equal(match(q,'"running shoes"'),p)
  eq.equal(match(q,'[running shoes]'),e)
 }
})
test('plumber can keep a repair search and exclude two job searches',()=>{
 const terms=['plumber for small jobs near me','plumber jobs near me','apply for a plumbing job']
 const blocked=(...negatives)=>terms.map(term=>negatives.some(negative=>match(term,negative)))
 for(const negative of ['jobs','"jobs"'])eq.deepEqual(blocked(negative),[true,true,false])
 for(const negative of ['job','"job"'])eq.deepEqual(blocked(negative),[false,false,true])
 for(const negative of ['[job]','[jobs]'])eq.deepEqual(blocked(negative),[false,false,false])
 eq.deepEqual(blocked('[plumber jobs near me]','[apply for a plumbing job]'),[false,true,true])
 eq.deepEqual(blocked('[jobs]','"small jobs"'),[true,false,false])
})
test('accent, case and word limits',()=>{
 eq(match('CAFÉ','café'));eq(!match('café','cafe'));eq(!match('sugarfree','free'))
 eq(!match('shoe '.repeat(16)+'free','free'))
 eq(match('shoe '.repeat(15)+'free','free'))
 eq(!match('shoe '.repeat(15)+'free shipping','"free shipping"'))
})
test('parses report titles, quotes, totals and embedded line breaks',()=>{
 const a=Q.parse('Search terms report\nJuly 1, 2026\nSearch term,Conversions,Cost\n"blue, new ""shoes""",2.5,"$1,200.01"\n"red\nshoe",1,12\nTotal: Search terms,3.5,1212.01')
 eq.equal(a.list.length,2);eq.equal(a.list[0].cost,1200.01);eq.equal(a.skipped,1)
 eq.equal(a.list[0].term,'blue, new "shoes"')
})
test('decimal comma, UTF BOM and localized headers',()=>{
 const a=Q.parse('\ufeff搜尋字詞;轉換次數;費用\r\n鞋;0,5;1.000,05',',')
 eq.equal(a.list[0].conv,0.5);eq.equal(a.list[0].cost,1000.05)
 eq.equal(Q.parse('Search term\tConv.\tCost\nblue\t2\t--').missing,1)
})
test('invalid report or conflicting currency raises an error',()=>{
 for(const s of ['','foo,bar\nx,y','Search term,Conversions\nx,h','Search term,Conversions\nx,1,000','Search term,Conversions,Currency code\nx,1,USD\ny,2,HKD','Search term,Conversions\n"x,2'])eq.throws(()=>Q.parse(s))
})
test('rules reject malformed input and deduplicate equivalents',()=>{
 eq.equal(Q.rules('A b\nb A\n[a b]\n“a b”').length,3)
 for(const s of ['','[foo','"','bar"','x OR y','[ ]','-word','one\ntwo\n'.repeat(20000)])eq.throws(()=>Q.rules(s))
})
test('sample de-duplicates rule overlap and counts newly exclusive conversions',()=>{
 const rs=Q.rules('free\n"shoe repair"\n[used sneakers]\nfree shipping')
 const idx=Q.index(Q.parse(example).list,rs)
 const a=Q.audit(idx,rs)
 eq.deepEqual([a.total,a.conv,a.hits.length,a.value,a.zeroCost],[45,18,8,1730,198.5])
 eq.equal(a.stats[0].unique,4)
 eq.equal(Q.audit(idx,rs,new Set([0])).conv,14)
 eq.equal(Q.audit(idx,rs,new Set([0,3])).conv,4)
 eq.equal(Q.audit(idx,rs,new Set([0,1,2,3])).hits.length,0)
})
test('narrow exact list keeps the sample zero-conversion spend',()=>{
 const rs=Q.rules('[free running shoes]\n[cheap shoe repair]\n[used sneakers]')
 const a=Q.audit(Q.index(Q.parse(example).list,rs),rs)
 eq.deepEqual([a.conv,a.hits.length,a.zeroCost],[0,3,198.5])
})
test('quote escape, spreadsheet formulas and signed numeric cells',()=>{
 eq.equal(Q.csv([[' =X','@x','"ok"',-2]]),'\ufeff"\' =X","\'@x","""ok""","-2"')
})
test('50,000 rows × 1,000 negatives',()=>{
 const data=Q.parse('Search term,Conversions\n'+Array.from({length:50000},(_,i)=>'term '+i%1000+',1').join('\n'))
 const rs=Q.rules(Array.from({length:1000},(_,i)=>'[term '+i+']').join('\n'))
 eq.equal(Q.audit(Q.index(data.list,rs),rs).hits.length,50000)
})
test('exact draft suppresses conflicting history and punctuation',()=>{
 const data=Q.parse('Search term,Conversions\nblue shoes,1\nBlue SHOES,0\nfree shoes,0\nfree shoes,0\nshoe-repair,0')
 const result=Q.narrow(data.list,data.list)
 eq.deepEqual(result.alternatives,['[free shoes]'])
 eq.equal(result.excluded,2)
})
test('sample exact draft replays the retained cost',()=>{
 const rs=Q.rules('free\n"shoe repair"\n[used sneakers]\nfree shipping'),rows=Q.parse(example).list
 const a=Q.audit(Q.index(rows,rs),rs)
 const exact=Q.rules(Q.narrow(rows,a.hits).alternatives.join('\n'))
 const b=Q.audit(Q.index(rows,exact),exact)
 eq.deepEqual([exact.length,b.conv,b.zeroCost],[3,0,198.5])
})
test('international exports with accented headers, decimal commas and totals',()=>{
 const es=Q.parse('Término de búsqueda;Conversiones;Coste;Campaña;Grupo de anuncios\nviaje;3,4;5.001,20 €;Madrid;Sur\nTotal: Búsquedas;3,4;5.001,20 €;;',',')
 eq.deepEqual([es.list[0].campaign,es.list[0].group,es.list[0].cost,es.skipped],['Madrid','Sur',5001.2,1])
 const pt=Q.parse('Termo de pesquisa;Conversões;Custo\nsão paulo;2;R$ 120,70',',')
 eq.equal(pt.list[0].cost,120.7)
 const fr=Q.parse('Terme de recherche;Conversions;Coût\nété;2;1\u202f000,22 €',',')
 eq.equal(fr.list[0].cost,1000.22)
 eq.equal(Q.parse('Suchbegriff,Conversions,Kosten\nschuh,1,10').list[0].cost,10)
 eq.equal(Q.parse('Search term,Conversions,Cost\ncoffee,3,"₹1,25,000.20"').list[0].cost,125000.2)
})
test('CJK segmentation, full-width notation and localized summaries',()=>{
 const jp=Q.parse('検索語句,コンバージョン,費用\n東京の靴修理,3,￥800\n合計: 検索語句,3,￥800')
 eq.equal(jp.skipped,1);eq.equal(jp.list[0].cost,800)
 eq(match('東京の靴修理','「靴修理」'));eq(match('香港免費送貨','免費'));eq(!match('香港免費送貨','［免費］'))
})
test('a missing conversion count cannot turn into an exclusion',()=>{
 for(const cell of ['','--','—','-',' ']){
   eq.throws(()=>Q.parse('Search term,Conversions,Cost\nfree shoes,'+cell+',99'),/Missing conversions at record 2/)
 }
 const a=Q.parse('Search term,Conversions,Cost\nfree shoes,0,—')
 eq.equal(a.missing,1)
 eq.deepEqual(Q.narrow(a.list,a.list).alternatives,['[free shoes]'])
})
test('ambiguous aliases, conflicting explicit currency amounts and invalid symbols',()=>{
 for(const head of ['Search term,Conversions,Conv.','Search term,Conversions,Conversiones','Query,Search term,Conversions']){
   eq.throws(()=>Q.parse(head+'\nfoo,1,2'),/Duplicate report columns/)
 }
 eq.throws(()=>Q.parse('Search term,Conversions,Cost,Conv. value\nfoo,1,EUR 42,310 USD'),/one currency/)
 eq.equal(Q.parse('Search term,Conversions,Cost\nfoo,1,USD 42').currency,'USD')
 for(const line of ['free (shipping)','cheap`sale','abc)'])eq.throws(()=>Q.rules(line))
})
test('localized reports, rule sets and downloadable CSV files agree',()=>{
 const fs=require('node:fs')
 for(const lang of ['zh','es','pt','ja']){
  const js=fs.readFileSync(__dirname+'/dist/ui-'+lang+'.js','utf8')
  const sample=JSON.parse(js.split('\n')[0].slice('const sample='.length))
  eq.equal(sample,fs.readFileSync(__dirname+'/dist/sample-'+lang+'.csv','utf8').replace(/^\uFEFF/,''))
  const rs=Q.rules(JSON.parse(js.split('\n').find(s=>s.startsWith('const exampleNegatives=')).slice('const exampleNegatives='.length)))
  const rows=Q.parse(sample,['es','pt'].includes(lang)?',':'.').list,idx=Q.index(rows,rs)
  const original=Q.audit(idx,rs),changed=Q.audit(idx,rs,new Set([0]))
  eq.deepEqual([original.total,original.conv,original.stats[0].conv,original.stats[0].unique,changed.conv],[45,18,15,4,14],lang)
  const draft=Q.rules(Q.narrow(rows,original.hits).alternatives.join('\n'))
  const narrow=Q.audit(Q.index(rows,draft),draft)
  eq.deepEqual([draft.length,narrow.hits.length,narrow.conv,narrow.zeroCost],[3,3,0,198.5])
 }
})
test('mixed currencies cannot be silently added across rows, columns or markers',()=>{
  const csv=(a,b,c='')=>'Search term;Conversions;Cost;Conv. value;Currency code\na;1;'+a+';'+b+';'+c
  for(const pair of [['€12','US$90'],['HK$5','EUR 9'],['HK$5','US$90'],['£3','$9'],['₹4','CAD 9'],['€3','9','USD'],['HK$3','9','USD'],['¥900','€12'],['R$10','10','HKD'],['$12','USD 3','CAD'],['$3','4','EUR']]){
    eq.throws(()=>Q.parse(csv(...pair)),/one currency/,JSON.stringify(pair))
  }
  eq.throws(()=>Q.parse('Search term,Conversions,Cost\na,1,HK$99\nb,1,US$12'),/one currency/)
  eq.throws(()=>Q.parse('Search term,Conversions,Cost\na,1,190 €\nb,1,30 £'),/one currency/)
})
test('unambiguous currencies use a code, shared glyphs stay ambiguous without a code',()=>{
  const csv=(a,b,c='')=>'Search term;Conversions;Cost;Conv. value;Currency code\na;1;'+a+';'+b+';'+c
  for(const [a,b,c,label] of [['HK$90','HKD 12','hkd','HKD'],['€30','42 EUR','','EUR'],['R$20','12','','BRL'],['US$30','90 USD','','USD'],['$12','96','CAD','CAD'],['¥15','￥90','JPY','JPY'],['￥15','¥70','CNY','CNY'],['$12','$36','','$'],['¥10','¥10','','¥'],['£12','£13','GBP','GBP'],['12','42','','']]){
    eq.equal(Q.parse(csv(a,b,c)).currency,label)
  }
})
test('bad digit groupings and currency-marked conversion counts fail before review',()=>{
  for(const cell of ['1 2','4 95','2 4 3','€8','USD 7','2 USD']){
    eq.throws(()=>Q.parse('Search term;Conversions;Cost\na;'+cell+';20'),/number format/,cell)
  }
  for(const cell of ['1 2','1 23','1,00,45','USD 1 EUR','US$ 5 €']){
    eq.throws(()=>Q.parse('Search term;Conversions;Cost\na;1;'+cell),/number format|one currency/,cell)
  }
  eq.equal(Q.parse('Search term;Conversions;Cost\na;1 200;1 234 567,12 €',',').list[0].cost,1234567.12)
})
test('an Editor two-column paste matches the same conversions as explicit negatives',()=>{
 const report=Q.parse('Search term,Conversions\nrunning shoes free shipping,8\nshipping free,2\nfree,3\nfree shipping,4')
 for(const sep of ['\t',',',';']){
  const raw='\uFEFFKeyword'+sep+'Type\r\nfree'+sep+'Negative broad'
  const rs=Q.rules(raw)
  eq.deepEqual(rs,Q.rules('free'))
  eq.equal(Q.audit(Q.index(report.list.slice(0,1),rs),rs).conv,8)
  for(const [type,plain,total] of [['negative broad','free shipping',14],['Negative Phrase','"free shipping"',12],['NEGATIVE EXACT','[free shipping]',4]]){
   const rules=Q.rules('"Match type"'+sep+'"Keyword"\n"'+type+'"'+sep+'"free shipping"')
   eq.deepEqual(rules,Q.rules(plain))
   eq.equal(Q.audit(Q.index(report.list,rules),rules).conv,total)
  }
 }
})
test('negative template round trip, punctuation and international text',()=>{
 const t=Q.csv([['Keyword','Type'],['café','Negative broad'],['café','Negative broad'],['免費 送貨','Negative phrase'],['ランニング','Negative exact']])
 eq.deepEqual(Q.rules(t),Q.rules('café\n"免費 送貨"\n[ランニング]'))
 eq.deepEqual(Q.rules('Keyword,Type\nfree,Negative broad\n\n'),Q.rules('free'))
 eq.equal(Q.rules('Keyword,Type\n'+Array.from({length:1000},(_,i)=>'item '+i+',negative broad').join('\n')).length,1000)
 eq.throws(()=>Q.rules('Keyword,Type\n'+'free,Negative broad\n'.repeat(1001)))
})
test('never flatten another scope, positive type or corrupt table into a negative',()=>{
 for(const raw of ['free\tNegative broad','free\t','\tfree','Keyword\tType','Keyword\tType\nfree\tBroad','Keyword,Match type\nfree,Exact','Keyword\tType\tCampaign\nfree\tNegative broad\tFootwear','Keyword\tType\nfree\tNegative exact\tFootwear','Keyword,Type\nfree,Negative broad\nshoes,Positive exact','Keyword,Type\nfree,Negative exact\nfree\tNegative phrase','Keyword,Type\nfree,Negative broad,','Keyword,Type\nfree,','Keyword,Type\n,Negative exact','Keyword,Type\n[free],Negative broad','Keyword,Type\n"""free""",Negative broad','Keyword,Type\n"free"today,Negative phrase','Keyword,Type\n"free\nshipping",Negative phrase','Keyword,Type\nfree\tshipping,Negative broad','Keyword,Type\n－free,Negative broad','Keyword,Type\nfree;shipping,Negative broad','Keyword,Type\nfree,negative broad\nfree shipping','Keyword;Type\nfree;Negative phrase\n;','Keyword,Keyword\nfree,Negative broad','Campaign,Type\nfree,Negative broad','[foo\tbar]'])eq.throws(()=>Q.rules(raw),undefined,JSON.stringify(raw))
})
