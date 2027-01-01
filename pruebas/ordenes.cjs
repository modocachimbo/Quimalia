// Órdenes sin nada elegido, guardar y abrir, y botones que antes no respondían
const h=require('./h.cjs');h({width:1366,height:768},async({p,clic,ok})=>{
const ev=(f,a)=>p.evaluate(f,a),est=()=>p.textContent('#estado'),A=n=>ev(n=>{const a=Object.values(__ed.P().a)[n];return [a.x,a.y]},n),foto=()=>ev(()=>JSON.stringify(__ed.P().a)),tit=()=>ev(()=>dlg.open&&dlg.querySelector('h2').textContent);
const pon=l=>ev(l=>{if(dlg.open)dlg.close();const e=__ed;e.cargar(e.sanear({pags:[{}]}));l.forEach(([s,x])=>e.poner(e.P(),e.deSmiles(s),x,150));e.todo()},l),cmd=async c=>{await p.keyboard.press('Escape');await ev(v=>{const b=document.createElement('button');b.dataset.cmd=v;document.querySelector('#barra1').append(b);b.click();b.remove()},c)};
const dos=[['CC(O)CC(C)=O',200],['Oc1ccccc1C(=O)O',450]];
for(const c of ['girad','voltx','agrandar']){await pon(dos);await cmd(c);ok(c+': pide la molécula',await est(),'Haz clic en la molécula que quieres');const a=await foto();await clic(...await A(1));const b=await foto();ok(c+': cambia solo la tocada',[a===b,JSON.stringify(Object.values(JSON.parse(a)).slice(7))===JSON.stringify(Object.values(JSON.parse(b)).slice(7))],[false,true])}
await pon(dos);await cmd('propiedades');await clic(...await A(1));ok('propiedades de la tocada',await tit(),'Propiedades de la estructura');
await pon(dos);await cmd('girad');await p.keyboard.press('Escape');const z=await foto();await clic(...await A(1));ok('Esc cancela la espera',z===await foto(),true);
await pon([['CCO',200]]);await cmd('propiedades');ok('una sola: directo',await tit(),'Propiedades de la estructura');
await pon([['c1ccccc1',200],['c1ccccc1',450]]);const n0=(await foto()).length;await cmd('ordenar');ok('ordenar sin elegir',/ordenad/.test(await est()),true);
await pon([['CCO',200]]);await cmd('sinnum');ok('sin números: avisa',await est(),'No hay números que quitar');
await pon([]);await cmd('girad');ok('hoja vacía: avisa o se apaga',await foto(),'{}');
await pon([]);await cmd('aminos');await p.click('#p2');ok('péptido: unir uno abre los aminoácidos',await ev(()=>dlg.open&&dlg.querySelector('[data-p="2"]').classList.contains('on')),true);await ev(()=>dlg.close());
// doble clic en flechas con el panel cerrado
const flecha=o=>ev(o=>{const e=__ed;e.cargar(e.sanear({...e.D,pags:[{a:{},b:{},o:{5:o}}]}))},o),dob=async(x,y)=>{await p.keyboard.press('Escape');await clic(x,y);await clic(x,y);await p.waitForTimeout(80)};
await ev(()=>dlg.open&&dlg.close());await ev(()=>{if(!document.body.classList.contains('sinpanel'))document.querySelector('[data-cmd=opanel]').click()});await flecha({t:'arrow',x1:100,y1:150,x2:250,y2:150});await dob(175,150);ok('doble clic en la flecha: condiciones',await tit(),'Condiciones de la flecha');await p.click('#dlg [data-c="KMnO4"]');await p.click('#c9');ok('quedan escritas',await ev(()=>Object.values(__ed.P().o)[0].top),'KMnO4');
await flecha({t:'curve',x1:100,y1:150,cx:170,cy:100,x2:250,y2:150});await dob(172,125);ok('flecha curva: explica',await est(),'Arrastra los tres puntos para darle forma');
});
