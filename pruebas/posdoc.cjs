const h=require('./h.cjs');h({width:1366,height:768},async({p,clic,tool,at,ok})=>{
await p.click('[data-modo="2"]');await p.waitForTimeout(300);const b=p.locator('dialog button',{hasText:/blanco|Guía/i}).first();if(await b.isVisible().catch(()=>false))await b.click();await p.waitForTimeout(300);
const pr=p.locator('#dlg button.pri');if(await pr.isVisible().catch(()=>false))await pr.click();
await p.click('[data-cmd=iest1]');await p.waitForTimeout(300);await tool('Dibujo continuo');await p.waitForTimeout(400);for(const q of [[250,230],[278,214],[306,230]]){await clic(...q);}
ok('continuo en Documento',await p.evaluate(()=>Object.values(__ed.D.inf.cap||{}).map(c=>[Object.keys(c.a).length,Object.keys(c.b).length])),[[3,2]]);
await p.keyboard.press('Escape');await tool('Girar en 3D');await clic(278,214);await p.mouse.move(...await at(278,214));await p.mouse.down();await p.mouse.move(...await at(350,250),{steps:5});await p.screenshot({path:'c6.png'});await p.mouse.up();
ok('3D en Documento',await p.evaluate(()=>Object.values(Object.values(__ed.D.inf.cap)[0].a).some(a=>a.z)),true);
await p.keyboard.press('Escape');await tool('Ciclohex');{const a=await p.evaluate(()=>{const c=Object.values(__ed.P().a)[0];return [c.x,c.y]});await p.mouse.move(...await at(...a));ok('vista previa en Documento',await p.evaluate(()=>!!document.querySelector('#fan')),true)}
await p.click('#barra2 [data-cmd=ver3d]');await p.waitForSelector('#v3e',{state:'hidden',timeout:20000});await p.click('#v1');await p.waitForFunction(()=>Object.values(__ed.P().o).some(o=>o.t==='img'));ok('3D en Documento, como imagen',true,true);await p.screenshot({path:'c7.png'});
ok('barra completa',await p.evaluate(()=>{const b=document.querySelector('#barra2');return b.scrollWidth<=b.clientWidth+1}),true);
});
