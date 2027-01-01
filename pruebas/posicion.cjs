const h=require('./h.cjs');h({width:1366,height:768},async({p,clic,arr,tool,txt,ok,at})=>{
const A=()=>p.evaluate(()=>Object.values(__ed.P().a)),B=()=>p.evaluate(()=>Object.values(__ed.P().b)),smi=()=>p.evaluate(()=>{const q=__ed.P(),c=Object.keys(q.a);return __ed.aOCL(q,c).mol.toIsomericSmiles()}),limpio=async()=>{await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.keyboard.press('Control+a');await p.keyboard.press('Delete')},on=()=>p.evaluate(()=>[...document.querySelectorAll('.barra .on[data-t],#atomos .on')].map(b=>b.title.split(':')[0]));
// al abrir
const apag=()=>p.evaluate(()=>[...document.querySelectorAll('#barra2 .me button:disabled[data-t],#barra2 .me [data-cmd=lazo]:disabled,#atomos .conv button:disabled')].length);
ok('al abrir: dibujo normal con carbono',await on(),['Dibujo normal','Átomo de carbono']);ok('en blanco se apaga elegir, girar, borrar, A y Cq',await apag(),7);
await p.keyboard.press('Escape');ok('en blanco Esc sigue dibujando',(await on())[0],'Dibujo normal');
await p.evaluate(()=>{__ed.poner(__ed.P(),__ed.deSmiles('C/C=C/[C@H](O)N'),300,300);__ed.todo()});ok('con algo dibujado se encienden',await apag(),0);
const let_=()=>p.evaluate(()=>[...document.querySelectorAll('#lienzo text')].map(t=>t.textContent.trim()).filter(t=>/^\(?[RSEZ]\)?$/.test(t)).map(t=>t.replace(/[()]/g,'')).sort().join(''));ok('sin letras al inicio',await let_(),'');
await p.click('#barra1 [data-cmd=ez]');ok('E/Z solo pone la E',await let_(),'E');await p.click('#barra1 [data-cmd=rs]');ok('R/S se suma',(await let_()).length,2);await p.click('#barra1 [data-cmd=ez]');ok('E/Z la quita',/^[RS]$/.test(await let_()),true);await p.click('#barra1 [data-cmd=rs]');ok('y todo limpio',await let_(),'');await limpio();ok('al borrar todo vuelve al lápiz con C',await on(),['Dibujo normal','Átomo de carbono']);
// dibujo normal
await tool('Dibujo normal');ok('normal marca el carbono',await on(),['Dibujo normal','Átomo de carbono']);await clic(200,200);ok('un clic pone un carbono',(await A()).length,1);
await clic(200,200);await clic(200,200);ok('otro clic saca ramas',await smi(),'CCC');await tool('Átomo de oxí');ok('cambia el átomo y sigue normal',await on(),['Dibujo normal','Átomo de oxígeno']);const [,c2]=await A();await clic(c2.x,c2.y);ok('en otro átomo lo cambia',await smi(),'CCO');
{const b=(await B())[0],a=await p.evaluate(()=>__ed.P().a);await clic((a[b.a].x+a[b.b].x)/2,(a[b.a].y+a[b.b].y)/2);ok('en el enlace cambia a doble',(await B()).map(b=>b.o).sort(),[1,2])}
await limpio();
// continuo
await tool('Átomo de carb');await tool('Dibujo continuo');ok('continuo con carbono',await on(),['Dibujo continuo','Átomo de carbono']);await clic(300,300);await clic(328,284);await clic(356,300);ok('cada clic une uno',await smi(),'CCC');
await tool('Átomo de nitró');ok('cambiar de átomo no corta el trazo',await on(),['Dibujo continuo','Átomo de nitrógeno']);await clic(384,284);ok('sigue con nitrógeno',await smi(),'CCCN');await p.mouse.move(...await at(410,300));await p.screenshot({path:'p-cont.png'});
await p.keyboard.press('Escape');ok('Esc termina y sigue en continuo',(await on())[0],'Dibujo continuo');await clic(500,400);ok('empieza otra',(await B()).length,3);await limpio();
await tool('Átomo de carb');await tool('Dibujo continuo');const X=i=>[300+32*Math.sin(i*Math.PI/3),300-32*Math.cos(i*Math.PI/3)];for(let i=0;i<6;i++)await clic(...X(i));await clic(...X(0));ok('cierra el anillo',await smi(),'C1CCCCC1');
await clic(200,200,{button:'right'});await clic(200,200,{button:'right'});ok('clic derecho: seleccionar',(await on())[0],'Seleccionar y mover (Esc)');await clic(200,200,{button:'right'});ok('y vuelve a dibujar',(await on())[0],'Dibujo continuo');await limpio();
// cadenas
await tool('Átomo de carb');await tool('Cadena');await arr(200,300,310,300);ok('cadena de carbonos',await smi(),'CCCCCC');await limpio();await tool('Cadena');await tool('Átomo de oxí');await arr(200,300,310,300);ok('termina en el átomo elegido',await smi(),'CCCCCO');await limpio();
// girar y agrandar
const L=async()=>{const q=await p.evaluate(()=>{const p=__ed.P();return Object.values(p.b).map(b=>Math.hypot(p.a[b.a].x-p.a[b.b].x,p.a[b.a].y-p.a[b.b].y))});return Math.round(q[0])};
await tool('Benceno');await clic(300,300);const l0=await L();await tool('Girar y agrandar');await clic(300,268);const caja=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('#lienzo rect[rx="1.500"]')].map(e=>[+e.getAttribute('x')+4.5,+e.getAttribute('y')+4.5]);return r});
const q=await caja();ok('cuatro esquinas',q.length,4);await p.screenshot({path:'p-girar.png'});await arr(...q[2],q[2][0]+(q[2][0]-q[0][0]),q[2][1]+(q[2][1]-q[0][1]));ok('la esquina agranda al doble',Math.abs(await L()/l0-2)<.06,true);
const a0=(await A())[0],q2=await caja(),cx=(q2[0][0]+q2[2][0])/2,cy=(q2[0][1]+q2[2][1])/2;await arr(cx+40,cy,cx,cy+40);const a1=(await A())[0];ok('arrastrar gira 90°',[Math.round(a1.x-cx),Math.round(a1.y-cy)],[Math.round(-(a0.y-cy)),Math.round(a0.x-cx)]);
await arr(cx,cy,...X(0).map((v,i)=>i?250:150));const antes=await A();await p.mouse.move(...await at(cx+30,cy+10));await p.mouse.down();await p.mouse.move(...await at(cx+30,cy+60),{steps:5});await p.screenshot({path:'p-centro.png'});await p.mouse.up();const D=a=>Math.round(Math.hypot(a.x-150,a.y-250));ok('gira sobre el centro movido',[(await A()).map(D),(await A())[0].x!==antes[0].x],[antes.map(D),true]);await limpio();
// 3D
await p.evaluate(()=>{const f=__ed.deSmiles('C[C@H](N)C(=O)O');__ed.poner(__ed.P(),f,300,300);__ed.todo()});const s0=await smi(),m0=(await A())[1];await tool('Girar en 3D');await clic(m0.x,m0.y);
const g3=async(dx,dy)=>{await p.mouse.move(...await at(300,300));await p.mouse.down();await p.mouse.move(...await at(300+dx,300+dy),{steps:6});};
await g3(300,0);await p.mouse.up();ok('media vuelta: misma molécula quiral',await smi(),s0);ok('y la cuña se invierte',(await B()).filter(b=>b.st).length,1);await g3(-300,0);await p.mouse.up();ok('vuelve a su lugar',[Math.round((await A())[1].x),Math.round((await A())[1].y)],[Math.round(m0.x),Math.round(m0.y)]);
await g3(80,60);await p.screenshot({path:'p-3d.png'});await p.mouse.up();ok('guarda la profundidad',(await A()).some(a=>a.z),true);ok('no se pierde al abrir',await p.evaluate(()=>Object.values(__ed.sanear(JSON.parse(JSON.stringify(__ed.D))).pags[0].a).some(a=>a.z)),true);ok('sigue siendo la misma',await smi(),s0);
await p.keyboard.press('F9');ok('F9 la deja plana',(await A()).some(a=>a.z),false);await limpio();
// lazo
await tool('Benceno');await clic(300,300);await clic(420,300);await p.click('[data-cmd=lazo]');await p.mouse.move(...await at(240,240));await p.mouse.down();for(const [x,y] of [[350,240],[355,290],[300,300],[355,320],[340,360],[240,350]])await p.mouse.move(...await at(x,y),{steps:3});await p.screenshot({path:'p-lazo.png'});await p.mouse.up();
ok('el lazo elige lo rodeado',await p.evaluate(()=>[...__ed.sel].filter(k=>k[0]==='a').length),6);await p.click('[data-cmd=lazo]');await arr(220,220,470,380);ok('apagado: recuadro',await p.evaluate(()=>[...__ed.sel].filter(k=>k[0]==='a').length),12);
for(const w of [1366,1280]){await p.waitForTimeout(50);await p.setViewportSize({width:w,height:580});ok('las barras caben '+w,await p.evaluate(()=>['#barra1','#barra2'].every(s=>{const b=document.querySelector(s);return b.scrollWidth<=b.clientWidth+1})),true)}
});
