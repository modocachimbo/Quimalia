// Códigos InChI y SMILES, y que no quede el editor Ketcher
require('./h.cjs')({width:1366,height:634},async({p,ok})=>{const ev=(f,a)=>p.evaluate(f,a);
ok('sin editor Ketcher',await ev(()=>[...document.querySelectorAll('[data-cmd^=ket],#ket')].length),0);
const cod=async s=>{await ev(s=>{const e=__ed,q=e.P();q.a={};q.b={};q.o={};e.poner(q,e.deSmiles(s),300,250);e.sel.clear();e.todo();const b=document.createElement('button');b.dataset.cmd='codigos';document.querySelector('#barra1').append(b);b.click();b.remove()},s);await p.waitForFunction(()=>document.querySelector('#q2')?.value||/No se/.test(document.querySelector('#q2')?.placeholder),{timeout:45000});const r=[await p.inputValue('#q1'),await p.inputValue('#q2')];if(s==='CCO')await p.screenshot({path:'in1.png'});await p.click('#q0');return r};
ok('etanol',await cod('CCO'),['CCO','InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3']);
ok('L-alanina conserva el lado',(await cod('C[C@H](N)C(=O)O'))[1],'InChI=1S/C3H7NO2/c1-2(4)3(5)6/h2H,4H2,1H3,(H,5,6)/t2-/m0/s1');
ok('trans-2-buteno',(await cod('C/C=C/C'))[1],'InChI=1S/C4H8/c1-3-4-2/h3-4H,1-2H3/b4-3+');
ok('SMILES con tres grupos en el doble enlace',(await cod('CC/C(C)=C(\\F)CC'))[0],'CC/C(/C)=C(/CC)\\F');ok('acetato',(await cod('CC(=O)[O-]'))[1],'InChI=1S/C2H4O2/c1-2(3)4/h1H3,(H,3,4)/p-1');
ok('con el grupo COOH abreviado',await ev(async()=>{const e=__ed,q={a:{},b:{},o:{}};e.poner(q,e.deSmiles('C[C@H](N)Cl'),300,250);Object.values(q.a).find(a=>a.el==='Cl').el='COOH';const m=e.aOCL(q,Object.keys(q.a)).mol;return e.aInchi(m)}),'InChI=1S/C3H7NO2/c1-2(4)3(5)6/h2H,4H2,1H3,(H,5,6)/t2-/m0/s1');
ok('teclado sigue en Quimalia',await ev(()=>document.activeElement?.tagName!=='IFRAME'),true);
});
