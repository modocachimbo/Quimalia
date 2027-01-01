require('./h.cjs')({width:1366,height:768},async({p,clic,arr,tool,txt,ok})=>{
const smi=()=>p.evaluate(()=>{const e=__ed,g=e.P(),i=Object.keys(g.a);return i.length?e.aOCL(g,i).mol.toIsomericSmiles():''});const nuevo=()=>p.evaluate(()=>{const d=JSON.parse(JSON.stringify(__ed.D));d.pags=[{a:{},b:{},o:{}}];__ed.cargar(__ed.sanear(d))});
await tool('Benceno');await clic(300,300);ok('benceno',await smi(),'c1ccccc1');await tool('Dibujo normal');await clic(300,268);await tool('Átomo de oxí');await clic(300,236);ok('fenol',await smi(),'Oc1ccccc1');
await tool('Seleccionar');await clic(300,332);ok('nombre',await txt('#nom'),'fenol');ok('formula',await txt('#fml'),'C6H6O');ok('masa',await txt('#msa'),'94,11 g/mol');
await p.click('[data-cmd=rotular]');await p.click('[data-cmd=deshacer]');
await nuevo();await tool('Benceno');await clic(300,300);await clic(327.7,300);ok('naftaleno',await smi(),'c1cc2ccccc2cc1');await clic(355,332+16*0-0).catch(()=>{});
await nuevo();await tool('Cadena');await arr(200,300,310,300);const s=await smi();ok('cadena',s,'CCCCCC');await tool('Dibujo normal');await clic(213.8,292);ok('doble',(await smi()).replace(/[\/\\]/g,''),'CCCCC=C');
await nuevo();await tool('Dibujo normal');await arr(286.2,308,313.8,292);await tool('Grupo COOH');await clic(313.8,292);await tool('Seleccionar');await clic(286,308);ok('grupo COOH se une a la punta',await txt('#nom'),'ácido propanoico');await p.click('#t-sel [data-cmd=hs]');await p.screenshot({path:'a0.png'});ok('fórmula con H',await txt('#fml'),'C3H6O2');
await nuevo();await p.click('[data-tab=banco]');for(const n of ['etanol','L-alanina','cafeína','β-D','ácido nítrico','agua']){await p.fill('#bq',n);await p.locator('#bl button').first().click()}
await tool('Flecha de reac');await arr(520,120,640,121);await p.fill('#ft','H2SO4');await p.fill('#fb','Δ');await p.press('#fb','Tab');
await tool('Texto o');await clic(500,400);await p.fill('#tx','2H2 + O2 -> 2H2O   SO4^2-');await p.click('#tx1');await tool('Par de');await tool('Movimiento de un par');await arr(500,480,580,480);await p.click('#barra2 [data-fly=fle] button');await p.click('#volante [title^=\"Equilibrio\"]');await arr(500,560,640,560);await p.click('#barra2 [data-fly=fle] button');await p.click('#volante [title^=\"Resonancia\"]');await arr(500,600,640,600);await p.click('#barra2 [data-fly=fle] button');await p.click('#volante [title^="Retro"]');await arr(500,640,640,640);await p.keyboard.press('Escape');await p.screenshot({path:'a1.png',fullPage:true});
const n0=await p.evaluate(()=>Object.keys(__ed.P().a).length);await p.keyboard.press('Control+a');await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');ok('pegar',await p.evaluate(()=>Object.keys(__ed.P().a).length),2*n0);await p.keyboard.press('Control+z');ok('deshacer',await p.evaluate(()=>Object.keys(__ed.P().a).length),n0);
await p.keyboard.press('Escape');await p.click('[data-tab=sel]');await p.selectOption('#pc','todo');await p.check('#pa');await p.screenshot({path:'a2.png'});
await p.reload();await p.waitForFunction('window.__ed');ok('autoguardado',await p.evaluate(()=>Object.keys(__ed.P().a).length),n0);
const orig=await p.evaluate(()=>JSON.stringify(__ed.D));ok('archivo ida y vuelta',await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(__ed.D)),s=__ed.sanear(o),n=Object.keys(s.pags[0].a).length;return n>0&&n===Object.keys(o.pags[0].a).length&&Object.keys(s.pags[0].o).length===Object.keys(o.pags[0].o).length}),true);
await p.click('[data-m1="0"]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-cmd=png]')]);await d.saveAs('exp.png');
await p.click('[data-cmd=copiarimg]');await p.waitForTimeout(1500);console.log('copiar:',await txt('#estado'));
await p.keyboard.press('Escape');await clic(500,408);
})
