'use strict'
const selector=document.getElementById('locale')
if(selector){
  const initial=selector.value
  selector.onchange=()=>{
    const hasInput=document.getElementById('report').value||document.getElementById('neg').value
    const promptText={en:'Switching language clears this report. Continue?',zh:'轉換語言會清除報表。繼續？',es:'Cambiar de idioma borrará el informe. ¿Continuar?',pt:'Mudar o idioma apaga o relatório. Continuar?',ja:'言語を変更するとレポートが消去されます。続けますか？'}
    if(hasInput&&!confirm(promptText[document.documentElement.lang.slice(0,2)])){selector.value=initial;return}
    const next=selector.value
    selector.value=initial
    const href=!document.getElementById('checkout-slot')?next:next==='index.html'?'./':next.replace('.html','')
    location.assign(href+location.search+(location.hash==='#demo'?'#demo':''))
  }
}
