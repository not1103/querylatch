from bs4 import BeautifulSoup
from pathlib import Path
import json,re
import sys
sys.dont_write_bytecode=True
from localcases import generate
root=Path(__file__).resolve().parent
d=root.parent/'dist'
langs={'en':'English','zh':'繁體中文','es':'Español','pt':'Português','ja':'日本語'}
locs=['en','zh-Hant','es','pt-BR','ja']
origin='https://querylatch.noblebag4.chatgpt.site/'
def language(x):return 'index.html' if x=='en' else x+'.html'
def load(name):
 out={}
 for line in (root/(name+'.txt')).read_text().splitlines():
  if not line:continue
  k,*values=line.split('|')
  assert len(values)==4,line
  out[k]=values
 return out
pages,ui=load('pages'),load('ui')
base=(d/'index.html').read_text()
base=re.sub('<!--lang-->.*?<!--endlang-->','',base)
def flags(body,lang):
 links=''.join(f'<link rel="alternate" hreflang="{code}" href="{origin}{"" if k=="en" else k}">' for k,code in zip(langs,locs))
 menu='<label class="locale"><select id="locale" aria-label="Language">'+''.join('<option value="'+language(k)+'"'+(' selected' if lang==k else '')+'>'+v+'</option>' for k,v in langs.items())+'</select></label>'
 return body.replace('</head>','<!--lang-->'+links+'<script src="language.js" defer></script><!--endlang--></head>').replace('<button class="outline" id="agency">','<!--lang-->'+menu+'<!--endlang--><button class="outline" id="agency">')
(d/'index.html').write_text(flags(base,'en'))
for n,k in enumerate(list(langs)[1:]):
 sample,rule_sample,dec,preview=generate(d,k,locs[n+1],origin)
 soup=BeautifulSoup(base,'html.parser')
 texts=soup.find_all(string=True)
 mapping={}
 for i,vals in pages.items():
  t=texts[int(i)]
  old=str(t).strip()
  assert old and '<' not in old, (i,old)
  text=vals[n]+(' | QueryLatch' if i=='5' else '')
  mapping[old]=text
  t.replace_with((' ' if str(t)[0].isspace() else '')+text+(' ' if str(t)[-1].isspace() else ''))
 mapping.update({key:v[n] for key,v in ui.items()})
 soup.html['lang']=locs[n+1]
 soup.find('link',rel='canonical')['href']=origin+k
 soup.find('meta',attrs={'name':'description'})['content']=pages['23'][n]
 soup.find('meta',property='og:title')['content']=pages['5'][n]
 soup.find('meta',property='og:description')['content']=pages['23'][n]
 soup.find(id='report')['aria-label']=pages['32'][n]
 soup.find(id='report')['placeholder']=preview
 soup.find(id='neg')['placeholder']=rule_sample
 for a in soup.find_all('a',href=True):
  a['href']={'index.html':k+'.html','guide.html':'guide-'+k+'.html','privacy.html':'guide-'+k+'.html#privacy','sample.csv':'sample-'+k+'.csv'}.get(a['href'],a['href'])
 if dec==',':
  soup.find(id='decimal').find('option',value=',')['selected']=''
 soup.find(id='close')['aria-label']=['關閉','Cerrar','Fechar','閉じる'][n]
 soup.find('script',src='ui.js')['src']='ui-'+k+'.js'
 body=str(soup).replace('<button class="outline" id="agency">','<button class="outline" id="agency">')
 assert '<button class="outline" id="agency">' in body
 (d/(k+'.html')).write_text(flags(body,k))
 js=(d/'ui.js').read_text()
 js=js.replace("n+' keyword'+(n===1?'':'s')","n+"+json.dumps(pages['46'][n][1:],ensure_ascii=False))
 js=js.replace("element('span',r.kind+","element('span',"+json.dumps({x:mapping[x] for x in ['Broad','Exact','Phrase']},ensure_ascii=False)+"[r.kind]+")
 js=js.replace("fmt=x=>x.toLocaleString('en-US'", "fmt=x=>x.toLocaleString('"+locs[n+1]+"'")
 js=js.replace("const home='"+origin+"'","const home='"+origin+k+"'")
 def trans(m):
  v=m[1]
  if v.strip() in mapping:
   return json.dumps(v.replace(v.strip(),mapping[v.strip()]),ensure_ascii=False)
  return m[0]
 # Keep export column headings stable across interface languages.
 js='\n'.join(l if 'Q.csv(' in l or l.startswith('const sample=') else re.sub(r"'([^'\n]*)'",trans,l) for l in js.splitlines())+'\n'
 js=js.replace("+' exact negatives · '","+"+json.dumps(" "+mapping['exact negatives']+" · ",ensure_ascii=False)).replace("+' distinct candidates omitted · '","+"+json.dumps(" "+mapping['distinct candidates omitted']+" · ",ensure_ascii=False)).replace("+' matching rows · '","+"+json.dumps(" "+mapping['matching rows']+" · ",ensure_ascii=False))
 js=js.replace("+' · converting rows only'","+"+json.dumps(" · "+mapping['converting rows only'],ensure_ascii=False))
 errors={key:val for key,val in mapping.items() if key in (d/'engine.js').read_text() and len(key)>14}
 js=js.replace("  $('error').textContent=message","  for(const [from,to] of Object.entries("+json.dumps(errors,ensure_ascii=False)+"))message=message.replace(from,to)\n  $('error').textContent=message")
 js='const sample='+json.dumps(sample,ensure_ascii=False)+'\n'+js.split('\n',1)[1]
 old="""const exampleNegatives='free\\n"shoe repair"\\n[used sneakers]\\nfree shipping'"""
 assert old in js
 js=js.replace(old,"const exampleNegatives="+json.dumps(rule_sample,ensure_ascii=False))
 js=js.replace("$('decimal').value='.'","$('decimal').value="+json.dumps(dec))
 (d/('ui-'+k+'.js')).write_text(js)
p=d/'sitemap.xml'
xml=p.read_text().split('</urlset>')[0]
for k in list(langs)[1:]:
 if '<loc>'+origin+k+'</loc>' not in xml:xml+='<url><loc>'+origin+k+'</loc></url>'
for k in list(langs)[1:]:
 if '<loc>'+origin+'guide-'+k+'</loc>' not in xml:xml+='<url><loc>'+origin+'guide-'+k+'</loc></url>'
p.write_text(xml+'</urlset>')
