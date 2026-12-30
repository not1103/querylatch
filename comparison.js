'use strict'
;(()=>{
  const steps=Array.from(document.querySelectorAll('[data-case]'))
  const copy={
    flat:'The first pass treats every negative as account-wide. Choose Actual targets to see the effect of ad group boundaries.',
    scoped:'Four conversions came from “best shoes with free delivery” in Everyday. The negative “free” only targets Running, so those four are outside this review.',
    changed:'The Shipping list matches ten conversions. Eight still match another rule in Running. Switching off this list removes only two from the total.'
  }
  for(const button of steps){
    button.addEventListener('click',()=>{
      for(const item of steps){
        item.setAttribute('aria-pressed',String(item===button))
        document.getElementById('case-'+item.dataset.case).hidden=item!==button
      }
      const title=document.createElement('strong')
      title.textContent=button.querySelector('span').textContent
      document.getElementById('case-caption').replaceChildren(title,' · '+copy[button.dataset.case])
    })
  }
  document.getElementById('print-example').addEventListener('click',()=>window.print())
})()
