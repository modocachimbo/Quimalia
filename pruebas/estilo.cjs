const h=require('./h.cjs'),fs=require('fs');h({width:1366,height:634},async({p,clic,tool,ok})=>{
const ev=(f,a)=>p.evaluate(f,a),S=()=>ev(()=>__ed.estHoja()),pon=(s,x,y)=>ev(([s,x,y])=>{const i=__ed.poner(__ed.P(),__ed.deSmiles(s),x,y);__ed.cargar(__ed.D);return i},[s,x,y]),largo=i=>ev(i=>{const p=__ed.P(),b=Object.values(p.b).find(b=>b.a==i||b.b==i);return Math.round(Math.hypot(p.a[b.a].x-p.a[b.b].x,p.a[b.a].y-p.a[b.b].y))},i);
const svg=()=>ev(()=>document.querySelector('#lienzo').innerHTML),abre=async()=>{await p.getByText('Opciones',{exact:true}).first().click();await p.getByText('Estilo de las moléculas…').click()};
const INI={ca:'esq',ci:0,f:0,b:0,t:14,w:1.5,l:32,co:0};
ok('sin elegir nada, queda como antes',await S(),INI);
const a=await pon('CCO',200,200),b=await pon('c1ccccc1C(=O)O',430,200);const antes=await svg();
await abre();ok('la ventana cabe',await ev(()=>dlg.scrollHeight<=dlg.clientHeight+1&&dlg.scrollWidth<=dlg.clientWidth+1),true);
const v0=await p.innerHTML('#esp');for(const q of ['[data-es=ca][data-v=todo]','[data-es=b]','[data-es=co][data-v="1"]','[data-es=ci][data-v="1"]']){const x=await p.innerHTML('#esp');await p.click('#dlg '+q);ok('la muestra cambia: '+q,(await p.innerHTML('#esp'))!==x,true)}
for(const [k,v] of [['f','3'],['t','20'],['w','2.5'],['l','40']]){const x=await p.innerHTML('#esp');k==='f'?await p.selectOption('#dlg [data-er=f]',v):await p.fill(`#dlg [data-er=${k}]`,v);ok('la muestra cambia: '+k,(await p.innerHTML('#esp'))!==x,true)}
ok('la hoja no cambia hasta aceptar',await svg(),antes);await p.click('#es0');ok('volver al inicial',await p.innerHTML('#esp'),v0);
await p.click('#dlg [data-el="2"]');await p.click('#es2');let s=await svg();ok('Proyectar en la hoja',[/font-size="24"/.test(s),/font-weight="bold"/.test(s),/stroke-width="3"/.test(s),/#d61f1f/.test(s),/CH/.test(s)],[true,true,true,true,true]);ok('largo nuevo',[await largo(a[0]),await largo(b[0])],[50,50]);
await tool('Dibujo normal');const o=await ev(i=>({...__ed.P().a[i]}),a[0]);await clic(o.x,o.y);ok('lo nuevo sale con ese largo',await ev(i=>{const p=__ed.P(),b=p.b[Math.max(...Object.keys(p.b))];return Math.round(Math.hypot(p.a[b.a].x-p.a[b.b].x,p.a[b.a].y-p.a[b.b].y))},a[0]),50);
await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');ok('deshacer vuelve al estilo de antes',[(await S()).t,await largo(a[0])],[14,32]);await p.keyboard.press('Control+y');ok('rehacer',[(await S()).t,await largo(a[0])],[24,50]);
await p.keyboard.press('Escape');const q=await ev(i=>({...__ed.P().a[i]}),b[0]);const xy=await ev(([x,y])=>{const r=document.querySelector('#lienzo').getBoundingClientRect(),z=r.width/794;return[r.x+x*z,r.y+y*z]},[q.x,q.y]);await p.mouse.dblclick(...xy);await p.waitForTimeout(100);
ok('doble clic abre el panel con toda la molécula',[await p.isVisible('#lat'),await ev(()=>[...__ed.sel].filter(k=>k[0]==='a').length),await ev(()=>document.querySelector('#lat [data-al].on').textContent)],[true,b.length,'Solo la elegida']);ok('el panel cabe',await ev(()=>[lat.scrollHeight-lat.clientHeight,lat.scrollWidth-lat.clientWidth]),[0,0]);await p.screenshot({path:'panel.png'});
await p.fill('#lat [data-er=t]','12');await p.click('#lat [data-es=ci][data-v="1"]');await p.fill('#lat [data-er=l]','30');await p.click('#lat [data-es=ca][data-v=esq]');
ok('solo cambia la elegida',await ev(([a,b])=>[a,b].map(i=>!!__ed.P().a[i].es),[a[0],b[0]]),[false,true]);ok('su largo y el de la otra',[await largo(b[0]),await largo(a[0])],[30,50]);s=await svg();ok('dos tamaños a la vez',[/font-size="12"/.test(s),/font-size="24"/.test(s),/<circle[^>]*fill="none" stroke="#000"/.test(s)],[true,true,true]);
ok('fórmula intacta',await ev(b=>__ed.formulaDe(__ed.P(),b).txt,b),'C7H6O2');
ok('se guarda en el archivo',await ev(()=>{const d=__ed.sanear(JSON.parse(JSON.stringify(__ed.D)));return[JSON.stringify(d.est)===JSON.stringify(__ed.D.est),JSON.stringify(d.pags)===JSON.stringify(__ed.D.pags)]}),[true,true]);
ok('un estilo dañado no rompe',await ev(()=>{const j=JSON.parse(JSON.stringify(__ed.D));j.est={f:99,t:'x',w:-4,l:1e9};Object.values(j.pags[0].a)[0].es='"><b|9|z';const d=__ed.sanear(j);return[d.est.f,d.est.t,d.est.w,d.est.l,Object.values(d.pags[0].a)[0].es]}),[5,14,.6,54,'esq|5|0|14|1.5|0']);
await p.click('#lat [data-al="0"]');await p.click('#lat [data-el="1"]');ok('Todas borra lo propio',await ev(()=>Object.values(__ed.P().a).some(a=>a.es)),false);ok('y todas quedan del mismo largo',[await largo(a[0]),(await S()).t],[30,14]);
await p.keyboard.press('Escape');ok('Esc cierra',await p.isVisible('#lat'),false);
await p.reload();await p.waitForFunction('window.__ed');ok('al volver, el mismo estilo',[(await S()).w,await p.isVisible('#dlg')],[1.2,false]);await ev(()=>__ed.cargar(__ed.sanear({pags:[{}]})));ok('un archivo viejo se ve como antes',await S(),INI);
await ev(()=>localStorage.clear());
});
// primera vez
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:634}});await p.goto('file://'+require('path').resolve(__dirname,'../programa.html'));await p.waitForFunction('window.__ed');const v=await p.isVisible('#dlg.est');await p.click('#esx');await p.reload();await p.waitForFunction('window.__ed');const w=await p.isVisible('#dlg');console.log((v&&!w?'ok   ':'FALLA')+' la primera vez sale sola y después no');await b.close()})();
