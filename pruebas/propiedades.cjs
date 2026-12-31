const h=require('./h.cjs');h({width:1366,height:625},async({p,tool,txt,ok})=>{
await tool('Tabla per');await p.click('#tpm [data-el=P]');await p.click('[data-tpo=prop]');
const v=s=>p.locator(`#tpm [data-el="${s}"] small`).textContent(),col=s=>p.evaluate(s=>+document.querySelector(`#tpm [data-el="${s}"]`).style.background.match(/\d+/)[0],s);
const cabe=()=>p.evaluate(()=>{const d=document.querySelector('#dlg');return d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1});
ok('sin encimar',await p.evaluate(()=>[...document.querySelectorAll('#tpm button:not(.raro)')].filter(b=>{const r=document.createRange();r.selectNode(b.childNodes[1]);const a=b.querySelector('i').getBoundingClientRect(),c=r.getBoundingClientRect();return a.right>c.left+1&&a.bottom>c.top+4}).map(b=>b.dataset.el)),[]);
const E={rad:['111','Cs','F'],ion:['1012','He','Cs'],ele:['2,19','F','Cs'],afi:['72','Cl','Cs'],met:['','Cs','F'],nom:['','F','Cs']};
for(const k in E){await p.click(`[data-prop=${k}]`);ok(k+' valor de P',await v('P'),E[k][0]);ok(k+' color',await col(E[k][1])<await col(E[k][2]),true);ok(k+' cabe',await cabe(),true);await p.screenshot({path:`p-${k}.png`})}
await p.click('[data-prop=afi]');ok('N sin anión',await v('N'),'0');ok('sin dato',await v('Nd'),'');
await p.click('[data-prop=ion]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#tpi')]);ok('nombre imagen',d.suggestedFilename(),'Energía de ionización.png');await d.saveAs('prop-img.png');
for(const [w,x] of [[1366,768],[1280,720],[1280,580]]){await p.setViewportSize({width:w,height:x});ok(`cabe ${w}x${x}`,await cabe(),true)}await p.screenshot({path:'p-580.png'});
await p.fill('#tpb','cloro');ok('buscar',/1251/.test(await txt('.tpk.pc')),true);await p.fill('#tpb','');
await p.click('[data-tpo=el]');ok('vuelve',await p.locator('#tpcl').isVisible(),true);await p.click('[data-tpo=prop]');
await p.setViewportSize({width:390,height:844});await p.screenshot({path:'p-cel.png'});ok('celular',await p.evaluate(()=>{const d=document.querySelector('#dlg');return d.scrollWidth<=d.clientWidth+1}),true);
});
