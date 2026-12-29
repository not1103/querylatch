"""Fictional examples for localized reports. All amounts use USD."""
from html import escape
import csv,io,json
data={
 'zh':{
   'columns':['搜尋字詞','廣告活動','廣告群組','轉換次數','費用','轉換價值','貨幣代碼'],
   'scopes':['鞋履','跑步','日常','護理','配件'],
   'terms':['跑鞋 免費 送貨','免費 跑鞋','買鞋 免費 配送','修鞋 工具箱','平價 修鞋','二手 波鞋','免費 修鞋 指南','免費 送貨 波鞋','新款 跑鞋','皮革 護理霜'],
   'rules':['免費','"修鞋"','[二手 波鞋]','免費 送貨'],
   'title':'Google Ads 否定關鍵字點樣比對？',
   'desc':'用鞋店示例分清廣泛、詞組同完全比對，再睇兩條否定字點樣重複命中同一筆歷史轉換。',
   'intro':'一間鞋店想避開搵免費產品嘅人。但如果將「免費」設為廣泛比對，連想買鞋、搵免費送貨嘅客人都可能受影響。呢份虛構報表入面，「跑鞋 免費 送貨」曾經帶嚟 8 次轉換。',
   'demo':'試用鞋店示例','open':'檢查我嘅清單','download':'下載示例 CSV','types':'同一組字，三種比對結果',
   'matches':['廣泛比對。兩個詞齊就命中，次序不限。','詞組比對。兩個詞要相連，次序相同，前後可以有其他字。','完全比對。整句搜尋字詞都要相同。'],
   'overlap':'取消「免費」，點解只少咗 4 次？',
   'answer':'四條規則合共命中 18 次歷史轉換。「免費」單獨命中 15 次，其中 11 次同時命中其他規則。取消「免費」之後仍有 14 次命中。睇「獨有」一欄就知道只取消一條規則嘅影響。',
   'try':'重新啟用全部規則，再開完全比對草稿。示例會留下 3 個搜尋字詞，歷史費用合共 US$198.50，記錄到嘅轉換係 0。呢個數字唔代表將來可以慳到幾多錢。',
   'how':'匯入自己嘅搜尋字詞報表',
   'steps':['喺 Google Ads 下載同一帳戶、時段同貨幣嘅搜尋字詞報表。每項資料只保留一欄。轉換次數唔可以留空，確認冇轉換先填 0。','揀 CSV 或貼上表格。否定字每行一條。例子用小數點。檔案如果用 1.234,56，記得將小數符號改為逗號。','揀清單實際適用嘅活動同群組。逐條試開關，覆核原文、斷詞、購買意圖同轉換延遲，先決定會唔會改廣告。'],
   'limit':'工具按字面模擬搜尋廣告。廣泛同詞組只檢查頭 16 個詞。Google 嘅錯字處理、標點、無空格語言分詞同報表省略嘅搜尋，可能令真實結果唔同。每份報表最多 12 MB、50,000 行，同一份清單最多 1,000 條。重疊太多要分批。',
   'privacy':'私隱同資料處理','legal':'報表同否定字喺瀏覽器內處理，唔會上傳。清除資料或關閉分頁可以清走工作副本，已匯出嘅檔案需要另外刪除。網站會按日、介面語言同來源類別統計頁面顯示同每次載入首次開啟代理商表格嘅次數。統計唔儲存 IP 或個人識別碼，主機可能處理一般請求資料。',
   'lead':'提交查詢會儲存工作電郵、帳戶數量範圍、來源類別同時間。要取消查詢，可以直接回覆相關電郵。如果提供網上付款，Stripe 會處理賬單資料。網站會保留經雜湊處理嘅訂單識別碼、金額、時間、測試或正式狀態、撤銷狀態同下載請求次數。請保密訂單連結，切勿喺公開討論區貼出客戶資料。',
   'more':'完整私隱聲明及聯絡方法（英文）','links':'Google 官方比對說明','agency':'代理商報告示例（英文）','hl':'zh-HK'
 },
 'es':{
   'columns':['Término de búsqueda','Campaña','Grupo de anuncios','Conversiones','Coste','Valor de conv.','Código de moneda'],
   'scopes':['Calzado','Running','Diario','Cuidado','Accesorios'],
   'terms':['zapatillas con envío gratis','zapatillas gratis','mejores zapatos con entrega gratis','kit de reparación de calzado','reparación de calzado barata','zapatillas usadas','guía gratis de reparación de calzado','envío gratis de zapatillas','zapatillas nuevas','crema para cuero'],
   'rules':['gratis','"reparación de calzado"','[zapatillas usadas]','envío gratis'],
   'title':'Cómo comprobar palabras clave negativas en Google Ads',
   'desc':'Prueba las concordancias amplia, de frase y exacta con un informe de ejemplo. Comprueba cuántas conversiones coinciden con varias negativas.',
   'intro':'Una tienda quiere excluir a quienes buscan productos gratuitos. Al añadir gratis como negativa amplia, también alcanza la búsqueda «zapatillas con envío gratis». En este ejemplo ficticio, esa búsqueda generó ocho conversiones.',
   'demo':'Probar el ejemplo','open':'Revisar mi lista','download':'Descargar CSV de ejemplo','types':'Las mismas palabras en tres tipos de concordancia',
   'matches':['Amplia. Deben aparecer ambas palabras, en cualquier orden.','De frase. Las palabras van juntas y en orden. Puede haber otras antes o después.','Exacta. Toda la búsqueda debe coincidir con estas palabras.'],
   'overlap':'¿Por qué quitar gratis solo resta cuatro conversiones?',
   'answer':'Las cuatro negativas coinciden con 18 conversiones históricas. Gratis coincide con 15, pero otras reglas también cubren 11 de ellas. Al desactivar gratis, quedan 14. La cifra exclusiva indica qué cambia al desactivar solo esa regla.',
   'try':'Activa todas las reglas y abre el borrador de concordancia exacta. Quedan tres búsquedas con un coste histórico de 198,50 USD y cero conversiones registradas. El coste histórico no predice el ahorro futuro.',
   'how':'Cómo usar tu informe de términos de búsqueda',
   'steps':['Exporta una cuenta, un periodo y una moneda. Deja una columna por métrica. Si falta el dato de conversiones, compruébalo antes de escribir 0.','Elige el CSV o pega una tabla. Introduce una negativa por línea. Para números como 1.234,56, elige la coma decimal.','Selecciona la campaña y el grupo donde se aplicará la lista. Revisa la intención, las palabras y el retraso de las conversiones antes de cambiar la cuenta.'],
   'limit':'Es una simulación literal para campañas de búsqueda. La concordancia amplia y la de frase usan las primeras 16 palabras. La ortografía, la puntuación, la segmentación y las consultas omitidas pueden alterar los resultados reales. Máximo 12 MB, 50.000 filas y 1.000 negativas. Divide los archivos si hay demasiadas coincidencias.',
   'privacy':'Privacidad y datos','legal':'El informe y las negativas se procesan en tu navegador. Al borrar los datos o cerrar la pestaña se descarta la copia de trabajo. Los archivos exportados se eliminan por separado. El sitio cuenta las visitas visibles y la primera apertura del formulario de agencia por carga, agrupadas por día, idioma y origen. El contador no guarda direcciones IP ni identificadores personales. El proveedor de alojamiento puede procesar datos técnicos.',
   'lead':'La consulta guarda tu correo laboral, el rango de cuentas, la categoría de origen y la fecha. Puedes retirarla respondiendo al correo de seguimiento. Si hay pago en línea, Stripe procesa la facturación. Se guardan identificadores de pedido mediante hash, importe, fecha, modo de prueba o real, revocación y recuento de solicitudes de descarga. Mantén en privado el enlace del pedido y los datos de tus clientes.',
   'more':'Privacidad y contacto en inglés','links':'Guía oficial de Google','agency':'Ejemplo de agencia en inglés','hl':'es'
 },
 'pt':{
   'columns':['Termo de pesquisa','Campanha','Grupo de anúncios','Conversões','Custo','Valor de conversão','Código da moeda'],
   'scopes':['Calçados','Corrida','Dia a dia','Cuidados','Acessórios'],
   'terms':['tênis de corrida com frete grátis','tênis de corrida grátis','melhores sapatos com entrega grátis','kit de conserto de calçados','conserto de calçados barato','tênis usados','guia grátis de conserto de calçados','frete grátis para tênis','tênis de corrida novos','creme para couro'],
   'rules':['grátis','"conserto de calçados"','[tênis usados]','frete grátis'],
   'title':'Como conferir palavras-chave negativas no Google Ads',
   'desc':'Compare as correspondências ampla, de frase e exata e identifique conversões que aparecem em mais de uma regra.',
   'intro':'Uma loja quer excluir pesquisas por produtos gratuitos. Ao adicionar grátis como negativa ampla, ela também alcança a busca “tênis de corrida com frete grátis”. No exemplo fictício, essa busca gerou oito conversões.',
   'demo':'Testar o exemplo','open':'Conferir minha lista','download':'Baixar CSV de exemplo','types':'As mesmas palavras com três correspondências',
   'matches':['Ampla. As duas palavras precisam aparecer em qualquer ordem.','De frase. As palavras precisam estar juntas e na mesma ordem. Pode haver outras antes ou depois.','Exata. Toda a pesquisa precisa coincidir com essas palavras.'],
   'overlap':'Por que tirar grátis reduz o total em apenas quatro?',
   'answer':'As quatro negativas alcançam 18 conversões históricas. A palavra grátis alcança 15, mas outras regras também cobrem 11 delas. Ao desativar grátis, restam 14. A contagem exclusiva mostra o efeito de desativar apenas uma regra.',
   'try':'Ative todas as regras e abra o rascunho de correspondência exata. Restam três pesquisas com custo histórico de US$ 198,50 e zero conversões registradas. O custo histórico não prevê a economia futura.',
   'how':'Como importar seu relatório de termos de pesquisa',
   'steps':['Exporte uma conta, um período e uma moeda. Mantenha uma coluna por métrica. Se o número de conversões estiver ausente, confirme o valor antes de preencher com 0.','Escolha o CSV ou cole uma tabela. Insira uma negativa por linha. Se os números estiverem no formato 1.234,56, escolha a vírgula decimal.','Selecione a campanha e o grupo em que a lista será usada. Confira a intenção, as palavras e o atraso nas conversões antes de mudar a conta.'],
   'limit':'A simulação literal cobre campanhas de pesquisa. As correspondências ampla e de frase usam as 16 primeiras palavras. Grafia, pontuação, segmentação e consultas omitidas podem mudar o resultado real. Limite de 12 MB, 50 mil linhas e mil negativas. Divida os arquivos se houver muitas sobreposições.',
   'privacy':'Privacidade e dados','legal':'O navegador processa o relatório e as negativas localmente. Limpe os dados ou feche a aba para descartar a cópia de trabalho. Exclua arquivos exportados separadamente. O site conta páginas visíveis e a primeira abertura do formulário de agência por carregamento, agrupadas por dia, idioma e origem. O contador não guarda IP ou identificadores pessoais. A hospedagem pode processar dados técnicos.',
   'lead':'Ao enviar o formulário, são salvos o e-mail de trabalho, a faixa de contas, a categoria de origem e a data. Para retirar o pedido, responda ao e-mail de acompanhamento. Quando o pagamento está disponível, a Stripe processa os dados de cobrança. Guardamos identificadores de pedidos em hash, valor, data, modo real ou teste, revogação e contagem de solicitações de download. Guarde o link do pedido e os dados dos clientes em sigilo.',
   'more':'Privacidade e contato em inglês','links':'Ajuda oficial do Google','agency':'Exemplo de agência em inglês','hl':'pt-BR'
 },
 'ja':{
   'columns':['検索語句','キャンペーン','広告グループ','コンバージョン','費用','コンバージョン値','通貨コード'],
   'scopes':['シューズ','ランニング','普段使い','ケア','用品'],
   'terms':['ランニングシューズ 送料 無料','無料 ランニングシューズ','人気の靴 配送 無料','靴 修理 キット','格安 靴 修理','中古 スニーカー','無料 靴 修理 ガイド','スニーカー 送料 無料','新作 ランニングシューズ','革用 クリーム'],
   'rules':['無料','"靴 修理"','[中古 スニーカー]','送料 無料'],
   'title':'Google 広告の除外キーワードを確認する方法',
   'desc':'架空の検索語句レポートを使って、部分一致、フレーズ一致、完全一致と、複数の除外条件に該当するコンバージョンを確認します。',
   'intro':'靴店が無料の商品を探す人を除外しようとしています。「無料」を部分一致で除外すると「ランニングシューズ 送料 無料」も対象になります。架空の例ではこの検索で 8 件のコンバージョンが発生しました。',
   'demo':'サンプルを試す','open':'リストを確認する','download':'サンプル CSV をダウンロード','types':'同じ言葉でも変わる 3 種類の判定',
   'matches':['部分一致。語順を問わず両方の語を含む検索に該当します。','フレーズ一致。両方の語がこの順で連続している場合に該当します。前後に別の語があっても該当します。','完全一致。検索語句全体が一致する場合に限ります。'],
   'overlap':'「無料」を外しても 4 件しか減らない理由',
   'answer':'4 つの除外条件に該当する過去のコンバージョンは合計 18 件です。「無料」に該当する 15 件のうち 11 件は他の条件にも該当するため、「無料」を無効にしても 14 件が残ります。単独で該当する数を確認してください。',
   'try':'すべての条件を有効にして完全一致の候補を開くと、過去の費用が合計 198.50 米ドル、コンバージョンが 0 件の検索語句が 3 件残ります。将来の節約額は予測できません。',
   'how':'検索語句レポートの使い方',
   'steps':['1 つのアカウント、期間、通貨でエクスポートします。各指標は 1 列にまとめ、コンバージョンが空欄の場合はゼロかどうかを確認してください。','CSV を選択するか表を貼り付け、除外キーワードを 1 行に 1 件ずつ入力します。1.234,56 のような数値には小数点としてカンマを指定します。','適用先のキャンペーンと広告グループを選び、検索意図、単語の区切り、コンバージョンの計上遅延を確認してから広告を変更します。'],
   'limit':'検索広告向けの文字列シミュレーションです。部分一致とフレーズ一致では最初の 16 語を使います。表記ゆれ、記号、分かち書き、非表示の検索語句により実際の結果と異なることがあります。上限は 12 MB、5 万行、除外キーワード 1,000 件です。重複が多い場合は分割してください。',
   'privacy':'プライバシーとデータ','legal':'レポートと除外キーワードは端末のブラウザ内で処理されます。データ消去またはタブを閉じる操作で作業用のデータを破棄します。出力したファイルは別途削除してください。サイトでは表示回数とページごとの代理店フォームの初回表示を日付、言語、参照元の分類別に集計します。集計には IP アドレスや個人識別子を保存しません。ホスティング事業者は通信情報を処理する場合があります。',
   'lead':'お問い合わせ時には業務用メール、管理アカウント数の範囲、参照元の分類と時刻を保存します。取り下げる場合は返信メールでご連絡ください。決済が可能な場合、請求情報は Stripe が処理します。ハッシュ化した注文識別子、金額、時刻、テストまたは本番の区別、取消状況とダウンロード要求回数を保存します。注文リンクや顧客情報は公開しないでください。',
   'more':'プライバシーの詳細と連絡先（英語）','links':'Google 公式ヘルプ','agency':'代理店向けサンプル（英語）','hl':'ja'
 }
}

def generate(d,lang,html_lang,origin):
    m=data[lang]
    decimal=',' if lang in ['es','pt'] else '.'
    fields=['Footwear','Running','Everyday','Care','Accessories']
    source=list(csv.reader((d/'sample.csv').read_text(encoding='utf-8-sig').splitlines()))[1:]
    assert len(source)==len(m['terms'])
    rows=[m['columns']]
    for term,row in zip(m['terms'],source):
        rows.append([term,m['scopes'][fields.index(row[1])],m['scopes'][fields.index(row[2])],*[v.replace('.',decimal) for v in row[3:]]])
    delimiter=';' if decimal==',' else ','
    buf=io.StringIO()
    writer=csv.writer(buf,delimiter=delimiter,lineterminator='\n')
    writer.writerows(rows)
    text=buf.getvalue()
    (d/f'sample-{lang}.csv').write_text(text,encoding='utf-8-sig')
    links=''.join(f'<link rel="alternate" hreflang="{code}" href="{origin}guide{suffix}">' for code,suffix in [('en',''),('zh-Hant','-zh'),('es','-es'),('pt-BR','-pt'),('ja','-ja')])
    kw=m['rules'][-1]
    examples=[kw,'"'+kw+'"','['+kw+']']
    matches=''.join('<p><code>'+escape(v)+'</code> · '+escape(desc)+'</p>' for v,desc in zip(examples,m['matches']))
    steps=''.join('<li>'+escape(v)+'</li>' for v in m['steps'])
    body=f"""<!doctype html>
<html lang="{html_lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<title>{m['title']} | QueryLatch</title><meta name="description" content="{m['desc']}">
<link rel="canonical" href="{origin}guide-{lang}">{links}
<link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"></head><body>
<header><nav><a class="logo" href="{lang}.html"><img src="mark.svg" alt="" width="34" height="34">QueryLatch</a><a href="#privacy">{m['privacy']}</a><a class="outline" href="{lang}.html?src=guide#demo">{m['demo']}</a></nav></header>
<main><article><div class="eyebrow">GOOGLE ADS · QUERYLATCH</div><h1>{m['title']}</h1>
<p>{m['intro']}</p><a class="primary" href="{lang}.html?src=guide#demo">{m['demo']}</a>
<h2>{m['types']}</h2>{matches}
<h2>{m['overlap']}</h2><p>{m['answer']}</p><p>{m['try']}</p>
<h2>{m['how']}</h2><ol>{steps}</ol>
<p><a download href="sample-{lang}.csv">{m['download']}</a> · <a href="https://support.google.com/google-ads/answer/2453972?hl={m['hl']}">{m['links']}</a></p>
<p>{m['limit']}</p><a class="primary" href="{lang}.html?src=guide">{m['open']}</a>
<p><a href="agency.html">{m['agency']}</a></p>
<h2 id="privacy">{m['privacy']}</h2><p>{m['legal']}</p><p>{m['lead']}</p>
<p><a href="privacy.html">{m['more']}</a></p>
</article></main><footer><span>QueryLatch</span><a href="{lang}.html">{m['open']}</a><a href="guide.html">English</a></footer></body></html>
"""
    (d/f'guide-{lang}.html').write_text(body)
    sample_hint=delimiter.join([rows[0][0],rows[0][3],rows[0][4]])+'\n'+delimiter.join([rows[1][0],rows[1][3],rows[1][4]])
    return text,'\n'.join(m['rules']),decimal,sample_hint
