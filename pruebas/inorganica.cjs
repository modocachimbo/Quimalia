// Ejercicios de química inorgánica y balanceo de ecuaciones
const h=require('./h.cjs');h({width:1366,height:768},async({p,ok})=>{
const ev=(f,a)=>p.evaluate(f,a),limpia=()=>ev(()=>{const e=__ed;e.cargar(e.sanear({...e.D,pags:[{}]}))}),gen=()=>p.click('#t-ejer [data-cmd=generar]'),est=()=>p.textContent('#estado'),sol=()=>ev(()=>__ed.D.pags.flatMap(q=>Object.values(q.o)).filter(o=>o.t==='text'&&o.sol).map(o=>o.s));
await ev(()=>{if(document.body.classList.contains('sinpanel'))document.querySelector('[data-cmd=opanel]').click()});await p.click('[data-tab=ejer]');
// cada reacción, contada aparte átomo por átomo
const r=await ev(()=>{const at=f=>{const r={};const s=(t,k)=>{t=t.replace(/\(([^()]+)\)(\d*)/g,(_,g,n)=>{s(g,k*(+n||1));return ''});for(const m of t.matchAll(/([A-Z][a-z]?)(\d*)/g))r[m[1]]=(r[m[1]]||0)+k*(+m[2]||1)};s(f,1);return r},e=__ed,mal=[];let n=0;e.REAC.forEach((l,i)=>{e.EJ.niv=i;const t=e.ejerEcu(99);if(t.length!==l.length)mal.push([i,t.length,l.length]);for(const {R,c} of t){n++;const d={};let j=0;R.forEach((L,q)=>L.forEach(f=>{const k=c[j++];if(!(k>0&&Number.isInteger(k)))mal.push(f);for(const [x,y] of Object.entries(at(f)))d[x]=(d[x]||0)+(q?-1:1)*k*y}));const mcd=c.reduce((a,b)=>{while(b)[a,b]=[b,a%b];return a});if(mcd!==1||Object.values(d).some(x=>x))mal.push(R.join('='))}});return [n,mal]});ok('ecuaciones balanceadas',r,[85,[]]);
ok('masas con paréntesis y agua',await ev(()=>['H2SO4','Ca3(PO4)2','CuSO4·5H2O','(NH4)2SO4'].map(f=>__ed.masaTx(f).toFixed(1))),['98.1','310.2','249.7','132.1']);
await p.selectOption('#ec','*in');ok('6 funciones',await p.locator('#eo .chips button').count(),6);ok('rótulos',await ev(()=>[...document.querySelectorAll('#et option')].map(o=>o.textContent)),['Escribir el nombre','Escribir la fórmula','Masa molar','Reconocer la función química']);
await p.click('#eo [data-ei="*"]');if(await p.locator('#eo .chips .on').count())await p.click('#eo [data-ei="*"]');await gen();ok('sin marcar: avisa',await est(),'Marca al menos una función química');
await p.click('#eo [data-ei=hi]');await p.click('#eo [data-en="0"]');await p.fill('#en','6');await gen();let s=await sol();ok('nombrar hidróxidos',[s.length,s.every(x=>/^hidróxido de/.test(x))],[6,true]);
await limpia();await p.selectOption('#et','dibujar');await gen();s=await sol();ok('formular hidróxidos',[s.length,new Set(s).size,s.every(x=>/OH/.test(x))],[6,6,true]);
await limpia();await p.click('#eo [data-ei=ac]');await p.selectOption('#et','grupo');await gen();s=await sol();ok('tres y tres',[s.filter(x=>/hidróxido/.test(x)).length,s.filter(x=>/^ácido/.test(x)).length],[3,3]);
await limpia();await p.click('#eo [data-ei="*"]');await p.click('#eo [data-en="2"]');await p.fill('#en','12');for(const t of ['nombrar','dibujar','formula','grupo']){await p.selectOption('#et',t);await gen()}ok('los cuatro tipos',(await sol()).length,48);
ok('nada se sale de la hoja',await ev(()=>{const e=__ed;return e.D.pags.every(q=>Object.values(q.o).every(o=>(o.x??o.x1)>=0&&(o.y??o.y1)>=0))}),true);
await limpia();await p.selectOption('#ec','*ec');ok('sin tipo al balancear',await p.isVisible('#et'),false);await p.fill('#en','5');await gen();ok('avisa ecuaciones',await est(),'Ejercicio agregado con 5 ecuaciones');ok('coeficientes en rojo',(await sol()).every(x=>/^\d+$/.test(x)),true);
await p.selectOption('#ec','');ok('tipo vuelve',[await p.isVisible('#et'),await p.textContent('#et [value=nombrar]')],[true,'Nombrar estructuras']);
// Documento
await limpia();await p.click('[data-modo="2"]');await p.click('[data-td=guia]');const abre=async()=>{await p.click('[data-m1="5"]');await p.click('.pop [data-cmd=verejer]')},doc=()=>ev(()=>Object.values(__ed.D.inf.fig).filter(f=>f.ej).flatMap(f=>Object.values(f.q.o)).filter(o=>o.sol&&o.t==='text').map(o=>o.s));
await abre();await p.selectOption('#gtema','*in');await p.fill('#gn','6');await p.click('#g1');await p.waitForTimeout(200);ok('inorgánica en Documento',(await doc()).length,6);
await abre();await p.selectOption('#gtema','*ec');await p.fill('#gn','4');await p.click('#g1');await p.waitForTimeout(200);ok('ecuaciones en Documento',[await est(),(await doc()).length>=6+12],['Ejercicio agregado con 4 ecuaciones',true]);
if(process.env.CAP)await p.screenshot({path:process.env.CAP});
});
