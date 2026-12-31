import json,math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import re
# Letras reconstruidas con rectas y arcos (unidades: recorte x2.5)
def barra(x0,x1,y0,y1,r=6): return f"M{x0+r} {y0}H{x1-r}Q{x1} {y0} {x1} {y0+r}V{y1-r}Q{x1} {y1} {x1-r} {y1}H{x0+r}Q{x0} {y1} {x0} {y1-r}V{y0+r}Q{x0} {y0} {x0+r} {y0}Z"
def punto(x,y,r=33): return f"M{x-r} {y}A{r} {r} 0 1 1 {x+r} {y}A{r} {r} 0 1 1 {x-r} {y}Z"
def corte(cx,cy,rx,ry,px,py,dx=1,dy=1.0): # recta (px,py)+t(d) con elipse, ambas raíces
    a=(dx/rx)**2+(dy/ry)**2;b=2*((px-cx)*dx/rx**2+(py-cy)*dy/ry**2);c=((px-cx)/rx)**2+((py-cy)/ry)**2-1;s=math.sqrt(b*b-4*a*c);t=(-b+s)/2/a;return px+t*dx,py+t*dy
E1=(172,195.5,147,146); E2=(173.5,197,82.5,86.5); m=1.06
p=lambda q:f"{q[0]:.1f} {q[1]:.1f}"
d1,i1=corte(*E1,245,238,1,m),corte(*E2,245,238,1,m); d2,i2=corte(*E1,187,283,1,m),corte(*E2,187,283,1,m)
Q=f"M{p(d2)}A147 146 0 1 1 {p(d1)}L{p(i1)}A82.5 86.5 0 1 0 {p(i2)}Z"
cola="M178 240H230Q237 240 242 245L336 343Q341 349 339 355Q336 362 328 362H281Q275 362 270 357L172 254Q168 249 170 244Q172 240 178 240Z"
u="M347 127H394Q400 127 400 133V242A32.5 32.5 0 0 0 465 242V133Q465 127 471 127H517Q523 127 523 133V236A91 91 0 0 1 341 236V133Q341 127 347 127Z"
mm="M634 325Q628 325 628 319V162C640 135 673 119 713 119C738 119 759 127 773 141C789 127 811 120 833 120C886 120 919 156 919 207V319Q919 325 913 325H867Q861 325 861 319V199A29 29 0 0 0 803 199V319Q803 325 797 325H750Q744 325 744 319V199A29 29 0 0 0 686 199V319Q686 325 680 325Z"
def a(d):
    s="M955 146Q955 140 960 137C978 125 1001 118 1026 118C1083 118 1116 150 1116 205V319Q1116 325 1110 325H1069Q1063 325 1062 320L1060 313C1046 322 1029 327 1010 327C966 327 935 301 935 262C935 221 966 196 1008 196C1026 196 1043 199 1058 205V199C1058 177 1043 165 1018 165C1000 165 984 169 967 176Q955 180 955 168Z M1058 243C1047 238 1036 235 1024 235C1003 235 990 245 990 260C990 275 1003 285 1023 285C1038 285 1050 279 1058 270Z"
    out='';ej='x';i=0
    toks=re.findall(r'[A-Za-z]|-?[\d.]+',s);cmd=''
    for t in toks:
        if t.isalpha(): cmd=t;i=0;out+=t
        else:
            esx=cmd=='H' or (cmd!='V' and i%2==0); out+=(' ' if i else '')+str(float(t)+(d if esx else 0)).rstrip('0').rstrip('.');i+=1
    return out
i=lambda x0,x1:barra(x0,x1,127,325)
L=Q+u+i(546,605)+punto(575.5,74)+mm+a(0)+barra(1138,1199,49,325)+i(1227,1286)+punto(1256.5,74)+a(370+7)
# escala a la lámina
def esc(s,k,ox,oy):
    out='';cmd='';j=0
    for t in re.findall(r'[A-Za-z]|-?[\d.]+',s):
        if t.isalpha(): cmd=t;j=0;out+=t;continue
        v=float(t)
        if cmd=='A':
            q=j%7; v=v*k if q<2 else v if q<5 else v*k+(ox if q==5 else oy)
        else: v=v*k+(ox if cmd=='H' or(cmd!='V' and j%2==0) else oy)
        out+=(' ' if j else '')+(f'{v:.2f}'.rstrip('0').rstrip('.'));j+=1
    return out
T={'letras':esc(L,.4,390,175),'cola':esc(cola,.4,390,175)}
f=instantiateVariableFont(TTFont('figtree.ttf'),{'wght':580}); gs=f.getGlyphSet(); cm=f.getBestCmap(); capH=f['OS/2'].sCapHeight; k=19.6/capH; txt='EDITOR DE ESTRUCTURAS QUÍMICAS'
adv=[f['hmtx'][cm[ord(c)]][0]*k for c in txt]; bp=BoundsPen(gs); gs[cm[ord('S')]].draw(bp); fin=adv[-1]-bp.bounds[2]*k; bp=BoundsPen(gs); gs[cm[ord('E')]].draw(bp); ini=bp.bounds[0]*k
sp=((982.3-410.6)-(sum(adv)-ini-fin))/(len(txt)-1); x=410.6-ini; o=''
for c,w in zip(txt,adv):
    pen=SVGPathPen(gs,lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')); gs[cm[ord(c)]].draw(TransformPen(pen,(k,0,0,-k,x,357.2))); o+=pen.getCommands(); x+=w+sp
T['lema']=o; print('espaciado',sp,{q:len(v) for q,v in T.items()}); json.dump(T,open('trazos.json','w'))
