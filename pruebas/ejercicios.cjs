require('./h.cjs')({width:1366,height:768},async({p,clic,tool,txt,ok})=>{
await p.click('[data-tab=ejer]');await p.click('#t-ejer [data-cmd=encabezado]');for(const t of ['nombrar','dibujar','formula','grupo']){await p.selectOption('#et',t);await p.click('[data-cmd=generar]')}
const n=await p.evaluate(()=>__ed.D.pags.length);console.log('hojas',n);await p.screenshot({path:'b1.png'});
const dentro=()=>p.evaluate(()=>[...document.querySelectorAll('#print svg')].map(s=>s.querySelectorAll('[fill="#c22f1c"],[stroke="#c22f1c"]').length));
await p.pdf({path:'profe.pdf',preferCSSPageSize:true,printBackground:true});console.log('rojos profe',await dentro());
await p.click('[data-vista=alumno]');await p.evaluate(()=>__ed.prepararImpresion());ok('alumno sin respuestas',(await dentro()).every(x=>x===0),true);await p.pdf({path:'alumno.pdf',preferCSSPageSize:true,printBackground:true});
await p.click('[data-cmd=acerca]');await p.screenshot({path:'b2.png'});
await p.keyboard.press('Escape');await p.setViewportSize({width:1366,height:768});await p.evaluate(()=>{if(document.body.classList.contains('sinpanel'))document.querySelector('[data-cmd=opanel]').click()});await p.click('[data-tab=ejer]');await p.waitForTimeout(200);await p.screenshot({path:'x-abierto.png'});await p.locator('#panel button:has-text("Agregar a la hoja")').first().click();await p.waitForTimeout(300);await p.click('.cierra');console.log((await p.locator('#panel').isVisible())?'FALLA panel sigue abierto':'ok   el panel se cierra con la X');await p.screenshot({path:'x-cerrado.png'});await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);await p.screenshot({path:'x-cel.png'});
})
