import json, math, os, subprocess
T=json.load(open('trazos.json')); C=(518,580); R=493; W=44.7
# ---- isotipo en coordenadas del recorte x4 (0..1160) ----
def V(r,k): t=math.radians(-90+60*k); return (C[0]+r*math.cos(t),C[1]+r*math.sin(t))   # 0 arriba,1 der-sup,2 der-inf,3 abajo,4 izq-inf,5 izq-sup
def fil(p,v,q,r):  # esquina redondeada tangente
    d=r*math.tan(math.radians(30)); u=lambda a:((a[0]-v[0])/math.dist(a,v),(a[1]-v[1])/math.dist(a,v)); a,b=u(p),u(q)
    return (v[0]+a[0]*d,v[1]+a[1]*d),(v[0]+b[0]*d,v[1]+b[1]*d)
n=lambda p:f"{p[0]:.1f} {p[1]:.1f}"
Ro=R+W/math.cos(math.pi/6); Ri=R-W/math.cos(math.pi/6); O=[V(Ro,k) for k in range(6)]; I=[V(Ri,k) for k in range(6)]
e=.86; tx,ty=690-560*e,838-1062*e; TT=lambda p:(p[0]*e+tx,p[1]*e+ty)
def lin(a,b,h):  # y en x sobre la recta a-b desplazada h
    a,b=TT(a),TT(b);L=math.dist(a,b);nx,ny=-(b[1]-a[1])/L*h,(b[0]-a[0])/L*h
    return lambda x:a[1]+ny+(x-a[0]-nx)*(b[1]-a[1])/(b[0]-a[0])
H=27; ar=lin((695,793),(912,576),-H); ab=lin((790,970),(1048,698),H); xo,xi=O[1][0],I[1][0]
s=f"M{xo:.1f} {ar(xo):.1f}"
for k in (1,0,5,4,3,2): a,b=fil(O[(k+1)%6],O[k],O[(k-1)%6],88); s+=f"L{n(a)}A88 88 0 0 0 {n(b)}"
s+=f"L{xo:.1f} {ab(xo):.1f}L{xi:.1f} {ab(xi):.1f}"
for k in (2,3,4,5,0,1): a,b=fil(I[(k-1)%6],I[k],I[(k+1)%6],26); s+=f"L{n(a)}A26 26 0 0 1 {n(b)}" if ab(xi)<fil(I[1],I[2],I[3],26)[0][1] or k!=2 else f"L{n(b)}"
hexa=s+f"L{xi:.1f} {ar(xi):.1f}Z"
def cap(p,q,r=27.5):
    L=math.dist(p,q); x,y=-(q[1]-p[1])/L*r,(q[0]-p[0])/L*r; f=lambda c,g:n((c[0]+g*x,c[1]+g*y))
    return f"M{f(p,1)}A{r} {r} 0 0 1 {f(p,-1)}L{f(q,-1)}A{r} {r} 0 0 1 {f(q,1)}Z"
ray=cap((532,249),(797,403))+cap((228,438),(228,731))            
def capcor(p,q,c,rc,r=27.5):  # raya que el lápiz está dibujando: termina en curva junto a la punta
    L=math.dist(p,q);d=((q[0]-p[0])/L,(q[1]-p[1])/L);x,y=-d[1]*r,d[0]*r
    def cor(g):
        a=(p[0]+g*x,p[1]+g*y);w=(a[0]-c[0],a[1]-c[1]);b=w[0]*d[0]+w[1]*d[1];t=-b-math.sqrt(b*b-(w[0]**2+w[1]**2-rc*rc));return (a[0]+t*d[0],a[1]+t*d[1])
    return f"M{n((p[0]+x,p[1]+y))}A{r} {r} 0 0 1 {n((p[0]-x,p[1]-y))}L{n(cor(-1))}A{rc} {rc} 0 0 0 {n(cor(1))}Z"
ray+=capcor((532,911),(797,757),TT((574,1050)),42)
goma="M940 549L964 526A91 91 0 0 1 1092 654L1067 678Z"
cuerpo="M912 576L1048 698L790 970L582 1062Q560 1069 556 1046L636 843Z"
madera="M708 814L626 955Q654 966 662 991L775 940L806 907Z"
borde="M1048 698L790 970L582 1062Q570 1066 562 1058L662 991L775 940L806 907L1019 672Z"
borde2="M1092 654L1067 678L1045 657L1072 628Q1092 600 1076 555A91 91 0 0 1 1092 654Z"
def iso(modo):
    if modo!='color': return f'<g fill="{modo}"><path d="{hexa}"/><path d="{ray}"/><g transform="translate({tx:.2f} {ty:.2f}) scale({e})"><path d="{goma}"/><path fill-rule="evenodd" d="{cuerpo}{madera}"/></g></g>'
    return f'<path fill="url(#h)" d="{hexa}"/><path fill="url(#r)" d="{ray}"/><g transform="translate({tx:.2f} {ty:.2f}) scale({e})"><path fill="url(#l)" d="{goma}"/><path fill="url(#l)" fill-rule="evenodd" d="{cuerpo}{madera}"/><path fill="#001f9e" opacity=".55" d="{borde}"/><path fill="#001f9e" opacity=".4" d="{borde2}"/></g>'
G='''<linearGradient id="h" gradientUnits="userSpaceOnUse" x1="60" y1="420" x2="960" y2="560"><stop offset="0" stop-color="#0055e8"/><stop offset=".45" stop-color="#1a37d2"/><stop offset=".8" stop-color="#3a18c6"/><stop offset="1" stop-color="#3c18c3"/></linearGradient><linearGradient id="r" gradientUnits="userSpaceOnUse" x1="200" y1="700" x2="820" y2="330"><stop offset="0" stop-color="#1d25bf"/><stop offset="1" stop-color="#3717b4"/></linearGradient><linearGradient id="l" gradientUnits="userSpaceOnUse" x1="760" y1="760" x2="1110" y2="600"><stop offset="0" stop-color="#0055e4"/><stop offset="1" stop-color="#0039cb"/></linearGradient>'''
Gc='<linearGradient id="c" gradientUnits="userSpaceOnUse" x1="462" y1="272" x2="522" y2="320"><stop offset="0" stop-color="#2f33ec"/><stop offset="1" stop-color="#4a1fd6"/></linearGradient>'
# iso en coordenadas de la lámina: x=75+u/4, y=130+v/4
def svg(vb,body,defs=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img"><title>Quimalia</title>{"<defs>"+defs+"</defs>" if defs else ""}{body}</svg>\n'
def pal(m,cola=None,lema=True):
    k=m!='color'; return f'<path fill="{m if k else "#030340"}" d="{T["letras"]}"/><path fill="{cola or (m if k else "url(#c)")}" d="{T["cola"]}"/>'+(f'<path fill="{m if k else "#40447a"}" d="{T["lema"]}"/>' if lema else '')
I4=lambda m:f'<g transform="translate(64 130) scale(.25)">{iso(m)}</g>'
hor=lambda m:I4(m)+f'<rect x="373.500" y="186" width="2.600" height="184" rx="1.300" fill="{m if m!="color" else "#4a4d80"}"/>'+pal(m)
S={}
S['quimalia-horizontal']=svg('65 131 935 286',hor('color'),G+Gc)
S['quimalia-horizontal-negro']=svg('65 131 935 286',hor('#000'))
S['quimalia-horizontal-blanco']=svg('65 131 935 286',hor('#fff'))
S['quimalia-horizontal-fondo-oscuro']=svg('15 81 1035 386','<rect x="15" y="81" width="1035" height="386" rx="44" fill="#1e1780"/>'+hor('#fff'))
S['quimalia-vertical']=svg('1070 102 412 326',f'<g transform="translate(1170 108) scale(.17)">{iso("color")}</g><g transform="translate(822.500 180.500) scale(.65)"><path fill="#030340" d="{T["letras"]}{T["cola"]}"/></g><g transform="translate(803 175.800) scale(.678 .672)"><path fill="#1b1d55" d="{T["lema"]}"/></g>',G)
S['quimalia-simbolo']=svg('36 28 1140 1104',iso('color'),G)
S['quimalia-simbolo-blanco']=svg('36 28 1140 1104',iso('#fff'))
S['quimalia-simbolo-negro']=svg('36 28 1140 1104',iso('#000'))
S['quimalia-icono-app']=svg('0 0 512 512',f'<rect width="512" height="512" rx="104" fill="url(#f)"/><g transform="translate(69 74) scale(.312)">{iso("#fff")}</g>','<linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#443bf5"/><stop offset="1" stop-color="#2c12b4"/></linearGradient>')
S['quimalia-icono-pestana']=S['quimalia-icono-app'].replace(f'<path d="{ray}"/>','').replace('translate(69 74) scale(.312)','translate(9 14) scale(.405)').replace('translate(69 74)','translate(9 14)')
S['_barra']=svg('65 131 1081 286',I4('#fff')+'<g transform="translate(-138 -58) scale(1.3)">'+pal('#fff',lema=False)+'</g>')
os.makedirs('svg',exist_ok=True)
for k,v in S.items(): open(f'svg/{k}.svg','w').write(v)
