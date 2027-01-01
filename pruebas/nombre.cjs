const h=require('./h.cjs');h({width:1366,height:634},async({p,clic,tool,ok})=>{
const ev=(f,a)=>p.evaluate(f,a),pon=(s,x=450,y=250)=>ev(([s,x,y])=>{__ed.P().a={};__ed.P().b={};__ed.P().o={};const i=__ed.poner(__ed.P(),__ed.deSmiles(s),x,y);__ed.cargar(__ed.D);return i},[s,x,y]);
// nombres
for(const [s,n] of Object.entries({'CCC(C)CC(CC)CCC':'5-etil-3-metiloctano','CC=CC(Cl)C':'4-cloropent-2-eno','C=C(C=C)CCCC':'2-butilbuta-1,3-dieno','CC(C)OC(=O)C(C)CC':'2-metilbutanoato de isopropilo','Cc1ccc([N+](=O)[O-])cc1[N+](=O)[O-]':'1-metil-2,4-dinitrobenceno','OC(=O)CC(C)CO':'ácido 4-hidroxi-3-metilbutanoico','CC(=O)CC(=O)O':'ácido 3-oxobutanoico','CCN(C)C(=O)CC':'N-etil-N-metilpropanamida','CC1CCCC(O)C1':'3-metilciclohexan-1-ol','COc1cc(C=O)ccc1O':'4-hidroxi-3-metoxibenzaldehído','C/C=C/CC(C)C':'(2E)-5-metilhex-2-eno','C=C1CCCCC1':'metilidenciclohexano','CC1CC1C#C':null}))ok('nombre '+s,await ev(s=>__ed.nomSis(__ed.M.fromSmiles(s))?.s??null,s),n===null?'1-etinil-2-metilciclopropano':n);
for(const s of ['c1ccc2ccccc2c1','C1CCNCC1','CC(=O)OC(C)=O','C[Si](C)C','CCS'])ok('sin inventar: '+s,await ev(s=>__ed.nomSis(__ed.M.fromSmiles(s)),s),null);
// escribir nombre y numerar
const cmd=async t=>{await p.getByText('Complementos',{exact:true}).first().click();await p.getByText(t,{exact:true}).click()};
const a=await pon('CCC(C)CC(CC)CCC');await cmd('Escribir el nombre debajo');ok('escribe el nombre',await ev(()=>Object.values(__ed.P().o).map(o=>o.s)),['5-etil-3-metiloctano']);
await cmd('Numerar la cadena principal');const N=()=>ev(i=>i.map(k=>__ed.P().a[k].n||0),a);ok('numera la cadena',await N(),[1,2,3,0,4,5,0,0,6,7,8]);await cmd('Numerar la cadena principal');ok('repetir los quita',(await N()).every(x=>!x),true);
// H como en ChemSketch
await pon('CCCNCCO');await ev(()=>{__ed.D.carbono='todo';__ed.todo()});ok('ningún H arriba o abajo',await ev(()=>[...document.querySelectorAll('#lienzo text')].map(t=>t.textContent).filter(t=>/^H[₂₃\d]?$/.test(t)).length),0);await ev(()=>{__ed.D.carbono='esq';__ed.todo()});
// ordenar: otra forma en cada clic, sin cambiar la molécula
for(const s of ['CC(C)Cc1ccc(cc1)[C@H](C)C(=O)O','C/C=C\\C[C@@H](O)C(=O)OCC','CC(=O)Oc1ccccc1C(=O)O','C[C@H](N)C(=O)N[C@@H](CO)C(=O)O','CCO','C1CCCCC1']){
await pon(s);await p.keyboard.press('Escape');await p.keyboard.press('Control+a');
const R=()=>ev(()=>{const e=__ed,P=e.P(),k=Object.keys(P.a),m=e.aOCL(P,k).mol;m.ensureHelperArrays(e.M.cHelperCIP);const x=k.map(i=>P.a[i].x),y=k.map(i=>P.a[i].y);return{id:m.getIDCode(),f:k.map(i=>[P.a[i].x,P.a[i].y].map(Math.round)).join(';'),c:[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2].map(Math.round).join()}});
const r0=await R(),v=[];for(let i=0;i<13;i++){await p.keyboard.press('F9');v.push(await R())}
ok('misma molécula '+s,v.every(x=>x.id===r0.id),true);ok('mismo lugar '+s,v.every(x=>{const [a,b]=x.c.split(',').map(Number),[c,d]=r0.c.split(',').map(Number);return Math.abs(a-c)<2&&Math.abs(b-d)<2}),true);ok('cada clic cambia '+s,v.every((x,i)=>!i||x.f!==v[i-1].f),true);const u=new Set(v.map(x=>x.f)).size;console.log('   formas',u);if(s.length>10)ok('varias formas '+s,u>=6,true)}
await pon('CC(C)CC=O');await p.keyboard.press('Control+a');await p.keyboard.press('F9');ok('avisa la forma',/Forma \d+ de \d+/.test(await p.textContent('#estado')),true);
});
