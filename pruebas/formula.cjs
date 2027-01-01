// Tipos de fórmula: topológica, semidesarrollada y desarrollada
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:634}}),err=[];p.on('pageerror',e=>err.push(e.message));
const ok=(n,a,e)=>console.log(JSON.stringify(a)===JSON.stringify(e)?'ok   ':'FALLA',n,JSON.stringify(a)===JSON.stringify(e)?'':JSON.stringify(a)+' esperado '+JSON.stringify(e)),ev=(f,x)=>p.evaluate(f,x);
await p.goto('file://'+require('path').resolve(__dirname,'../programa.html'));await p.waitForFunction('window.__ed');
ok('tres tipos en la ventana',await p.locator('#dlg [data-tf]').count(),3);await p.click('#dlg [data-tf="2"]');await p.click('#es2');
ok('medidas de la semidesarrollada',await ev(()=>{const e=__ed.D.est;return[e.f,e.t,e.w,e.l,e.tf]}),[6,11,1.3,35,2]);
ok('Poppins incrustada',await ev(async()=>{await document.fonts.load('11px Poppins');return[...document.fonts].filter(f=>/Poppins/.test(f.family)&&f.status==='loaded').length>0}),true);
const L=['CC(C)C(O)CC(=O)O','CC(=O)CC(C)C(C)O','COC(C)C(C)C=O','CC(N)Cc1ccccc1','C#Cc1ccccc1','CCC#N','Oc1ccccc1[N+](=O)[O-]','C1CCCCC1','CCOC(C)=O'];
for(const s of L){const r=await ev(s=>{const e=__ed;e.cargar(e.sanear({pags:[{}]}));const P=e.P();let c=e.poner(P,e.deSmiles(s),300,250).map(String);const f=()=>{e.cargar(e.D);return document.body.innerText.match(/1 molécula · (\S+)/)?.[1]},a=f();const r=[1,2,3,1].map((k,j,l)=>{c=e.aTipo(P,c,k,j?l[j-1]:0);const q=f();const v=c.map(i=>P.a[i]);let m=1e9;v.forEach((x,i)=>v.slice(i+1).forEach(y=>m=Math.min(m,Math.hypot(x.x-y.x,x.y-y.y))));return[q===a,m>12]});return[!!a,...r.flat()]},s);ok('misma molécula y sin encimarse: '+s,r,Array(9).fill(true))}
ok('cadena recta',await ev(()=>{const e=__ed;e.cargar(e.sanear({pags:[{}]}));const P=e.P(),c=e.aTipo(P,e.poner(P,e.deSmiles('CCCCC'),300,250).map(String),2,0);return new Set(c.map(i=>Math.round(P.a[i].y))).size}),1);
ok('sin errores',err,[]);await b.close()})();
