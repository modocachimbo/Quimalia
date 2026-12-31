const h=require('./h.cjs');h({width:1366,height:768},async({p,clic,tool,txt,ok,at})=>{
const A=()=>p.evaluate(()=>Object.values(__ed.P().a)),B=()=>p.evaluate(()=>Object.values(__ed.P().b)),fly=async(k,t)=>{await p.click(`#atomos [data-fly="${k}"]`);await p.click(`#volante [title^="${t}"]`)};
const M='#dlg';await p.evaluate(()=>{__ed.cargar(__ed.sanear({sig:900,carbono:'todo',pags:[{a:Object.fromEntries([0,1,2,3].flatMap(r=>[0,1,2,3,4,5].map(i=>[r*10+i+1,{x:110+r*170+32*Math.sin(i*Math.PI/3),y:220-32*Math.cos(i*Math.PI/3),el:'C'}]).concat([[r*10+8,{x:110+r*170,y:110,el:'C'}]]))),b:Object.fromEntries([0,1,2,3].flatMap(r=>[0,1,2,3,4,5].map(i=>[100+r*10+i,{a:r*10+i+1,b:r*10+(i+1)%6+1,o:i%2?1:2}]))),o:{}}]}))});
const top=r=>[110+r*170,188],der=r=>[110+r*170+27.7,220];
await fly('A','Cualquier átomo');await clic(...top(0));await fly('A','Cualquier átomo menos');await clic(...top(1));await fly('A','Átomo sin');await clic(...top(2));
await fly('A','Ninguno de');await clic(...top(3));await p.fill('#li','n, o');await p.click('#ls');ok('NL',(await A()).filter(a=>a.el==='L').map(a=>[a.lis,a.no]),[['N,O',1]]);
await fly('A','Uno de una');await clic(110,110);await p.fill('#li','N O H');await p.click('#ls');ok('avisa H',await p.isVisible('#le'),true);await p.fill('#li','N;O;S');await p.keyboard.press('Enter');
ok('A Q H0',[(await A())[0].el,(await A()).filter(a=>a.el==='Q').length,(await A()).filter(a=>a.h0).length],['A',1,1]);
let r=0;for(const t of ['Cualquier enlace','Enlace arom','Enlace simple','Enlace de anillo'])
{await fly('Cq',t);await clic(...der(r++))}ok('enlaces',(await B()).map(b=>b.cq).filter(Boolean),['any','ar','sd','rn']);
await fly('q','Ion radical pos');await clic(280,110);await fly('q','Ion radical neg');await clic(450,110);await fly('q','Electrón');await clic(620,110);
ok('iones',(await A()).filter(a=>a.rad).map(a=>[a.q||0,a.rad]),[[1,1],[-1,1],[0,1]]);
ok('hidrógenos de los iones',await p.evaluate(()=>['8','18','28'].map(i=>{const P=__ed.P(),k=Object.keys(P.a).filter(j=>P.a[j].rad);return k}).flat().length>0&&Object.keys(__ed.P().a).filter(j=>__ed.P().a[j].rad).map(j=>__ed.formulaDe(__ed.P(),[j]).txt)),['CH4^{+}','CH4^{-}','CH3']);await p.click('#atomos [data-cmd=numerar]');await p.fill('#na','C');await p.screenshot({path:'a-num.png'});await p.click('#ny');for(const i of [1,2,3])await clic(110+32*Math.sin(i*Math.PI/3),220-32*Math.cos(i*Math.PI/3));
ok('numeración C1',(await A()).filter(a=>a.n).map(a=>a.np+a.n),['C1','C2','C3']);
await p.click('#atomos [data-cmd=numerar]');await p.fill('#na','');await p.selectOption('#nf','5');await p.fill('#ne','1');await p.click('#ny');await clic(280+27.7,204);
await fly('etq','Etiqueta');await clic(330,330);await p.fill('#ei','ot');await p.screenshot({path:'a-etq.png'});await p.click('#el [data-e=OTs]');await p.click('#es');
await fly('etq','Etiqueta');await clic(430,330);await p.fill('#ei','(CH2)3Ph');await p.click('#eg');await p.click('#es');await fly('etq','Radical');await clic(530,330);await clic(580,330);
ok('etiquetas',(await A()).slice(-4).map(a=>a.et||a.el+(a.rn||'')),['OTs','(CH2)3Ph','R1','R2']);
await tool('Átomo de carbono');await clic(110,330);await tool('Propiedades del');await clic(110,330);await p.selectOption('#pi','13');await p.fill('#pm','α');await p.screenshot({path:'a-prop.png'});await p.click('#pn1');
ok('carbono 13',(await A()).filter(a=>a.iso).map(a=>[a.iso,a.nt]),[[13,'α']]);await tool('Seleccionar');await clic(110,330);const s=(await txt('#estado'));ok('masa ¹³CH4',s,'1 átomo · 13CH4 · 17,04 g/mol');
await p.keyboard.press('Escape');await tool('Átomo de nitr');await p.mouse.move(700,20);await p.screenshot({path:'a-hoja.png'});
await p.click('#atomos .mas');await p.screenshot({path:'a-mas.png'});await p.click('#volante [title^="Átomo de boro"]');await clic(200,330);ok('boro',(await A()).some(a=>a.el==='B'),true);ok('» marcado',await p.evaluate(()=>document.querySelector('#atomos .mas').classList.contains('on')),true);
await p.click('#atomos .mas');await p.click('[data-cmd=botonesat]');await p.uncheck('.ebot [value=K]');await p.check('.ebot [value="+I"]');await p.screenshot({path:'a-bot.png'});await p.click('#bs');ok('elige botones',await p.evaluate(()=>[...document.querySelectorAll('#atomos .at')].map(b=>b.textContent).join()),'C,H,N,O,F,Na,Si,P,S,Cl,Br,I');
await fly('A','Cualquier átomo menos');ok('recuerda la última',await txt('#atomos [data-fly=A]'),'Q');
ok('archivo ida y vuelta',await p.evaluate(()=>{const a=JSON.stringify(__ed.D.pags),b=JSON.stringify(__ed.sanear(JSON.parse(JSON.stringify(__ed.D))).pags);return a.length===b.length}),true);
ok('fórmulas de etiquetas',await p.evaluate(()=>{const mal=[];for(const [k,g] of Object.entries(__ed.GRUPOS))if(g.smi&&g.f&&!/deutero/.test(k)){const f={a:{1:{x:0,y:0,el:'C'},2:{x:30,y:0,el:k}},b:{3:{a:1,b:2,o:g.o||1,st:''}},o:{}},m=__ed.formulaDe(f,['1','2']).txt,o=__ed.aOCL(f,['1','2']).mol.getMolecularFormula().formula;const n=t=>{const c={};for(const [,e,q] of t.matchAll(/([A-Z][a-z]?)(\d*)/g))c[e]=(c[e]||0)+ +(q||1);return JSON.stringify(Object.entries(c).sort())};if(n(m)!==n(o))mal.push([k,m,o])}return mal}),[]);
ok('formatos',await p.evaluate(()=>[1,4,27].map(n=>__ed.FNUM.map(f=>f(n)).join(' '))),['1 I i A a α','4 IV iv D d δ','27 XXVII xxvii AA aa αγ']);
ok('valencia',await p.evaluate(()=>{const f=v=>__ed.formulaDe({a:{1:{x:0,y:0,el:'P',val:v}},b:{},o:{}},['1']).txt;return [f(5),f(0),f(undefined)]}),['H5P','P','H3P']);
await p.keyboard.press('Control+z');for(const [w,hh] of [[1366,625],[1280,580]]){await p.setViewportSize({width:w,height:hh});await p.waitForTimeout(150);ok('cabe '+hh,await p.evaluate(()=>{const n=document.querySelector('#atomos');return n.scrollHeight<=n.clientHeight+1}),true);await p.screenshot({path:`a-${hh}.png`})}
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);await p.click('.cierra');await p.click('#atomos [data-fly=A]');await p.screenshot({path:'a-cel.png'});ok('celular',await p.evaluate(()=>{const r=document.querySelector('#volante').getBoundingClientRect();return r.left>=0&&r.right<=390&&r.top>=0}),true);
});
