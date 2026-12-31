from math import cos,sin,pi
def hexa(cx,cy,r,dobles=(0,2,4),k=.8):
    v=[(cx+r*cos(-pi/2+i*pi/3),cy+r*sin(-pi/2+i*pi/3)) for i in range(6)]
    d='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in v)+'Z'; ins=[]
    for i in dobles:
        a,b=v[i],v[(i+1)%6]; f=lambda p,t,q:(cx+(p[0]+(q[0]-p[0])*t-cx)*k,cy+(p[1]+(q[1]-p[1])*t-cy)*k)
        ins.append((f(a,.06,b),f(a,.94,b)))
    return v,d,ins
def L(p): return f'M{p[0][0]:.1f} {p[0][1]:.1f}L{p[1][0]:.1f} {p[1][1]:.1f}'
def bola(x,y,r,c): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{c})"/><ellipse cx="{x-r*.33:.1f}" cy="{y-r*.42:.1f}" rx="{r*.26:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".75" transform="rotate(-35 {x-r*.33:.1f} {y-r*.42:.1f})"/>'
def palo(a,b,w=11): return f'<path d="M{a[0]} {a[1]}L{b[0]} {b[1]}" stroke="#aab2f5" stroke-width="{w}" stroke-linecap="round"/><path d="M{a[0]-1} {a[1]-2}L{b[0]-1} {b[1]-2}" stroke="#e6e9ff" stroke-width="{w*.35}" stroke-linecap="round"/>'
def ficha(x,y,g,n,s,nom,bg,fg,t=92): return f'<g transform="translate({x} {y}) rotate({g})"><rect x="4" y="10" width="{t}" height="{t}" rx="16" fill="#150e5c" opacity=".35"/><rect width="{t}" height="{t}" rx="16" fill="{bg}"/><text x="12" y="24" font-size="15" font-weight="600" fill="{fg}" opacity=".8">{n}</text><text x="{t/2}" y="61" font-size="38" font-weight="700" text-anchor="middle" fill="{fg}">{s}</text><text x="{t/2}" y="80" font-size="11.5" font-weight="600" text-anchor="middle" fill="{fg}" opacity=".85">{nom}</text></g>'
v,d,ins=hexa(190,212,92)
red=ins[1]; tip=(red[0][0],red[0][1])
o=['''<svg class="ilu" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 768" preserveAspectRatio="xMidYMid meet" font-family="Inter" role="img" aria-label="Ilustración de un laboratorio con una hoja donde un lápiz dibuja el benceno"><defs>
<linearGradient id="fon" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#5b52f0"/><stop offset=".55" stop-color="#4036cf"/><stop offset="1" stop-color="#2b2299"/></linearGradient><radialGradient id="luz"><stop stop-color="#8f97ff" stop-opacity=".75"/><stop offset="1" stop-color="#8f97ff" stop-opacity="0"/></radialGradient>
<linearGradient id="mesa" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1f1779"/><stop offset="1" stop-color="#181063"/></linearGradient>
<linearGradient id="roj" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8f9c"/><stop offset="1" stop-color="#d92f45"/></linearGradient><linearGradient id="cel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a8d3ff"/><stop offset="1" stop-color="#3f86ee"/></linearGradient>
<linearGradient id="vid" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".35" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".24"/></linearGradient>
<radialGradient id="bb" cx=".35" cy=".3" r=".85"><stop stop-color="#fff"/><stop offset=".55" stop-color="#dfe3ff"/><stop offset="1" stop-color="#9ba4ef"/></radialGradient><radialGradient id="br" cx=".35" cy=".3" r=".85"><stop stop-color="#ffb3bb"/><stop offset=".5" stop-color="#ee4a5e"/><stop offset="1" stop-color="#ad1c33"/></radialGradient><radialGradient id="bi" cx=".35" cy=".3" r=".85"><stop stop-color="#c3c8ff"/><stop offset=".5" stop-color="#7a82f8"/><stop offset="1" stop-color="#3a35b8"/></radialGradient>
<linearGradient id="lap" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d86f7"/><stop offset=".5" stop-color="#5a5ff0"/><stop offset=".5" stop-color="#4a45d8"/><stop offset="1" stop-color="#3a34b8"/></linearGradient></defs>
<rect x="-600" y="-300" width="2060" height="1400" fill="url(#fon)"/><circle cx="430" cy="330" r="400" fill="url(#luz)"/>''']
# panal de fondo
for x,y,r,a in ((735,95,96,.16),(735+166,95,96,.1),(818,239,96,.1),(1067,239,96,.07),(984,383,96,.07),(-125,187,78,.06),(-60,300,78,.06),(70,70,78,.12),(5,187,78,.09),(140,187,78,.07)):
    o.append(f'<path d="{hexa(x,y,r)[1]}" fill="none" stroke="#fff" stroke-width="2.5" opacity="{a}"/>')
o.append('<path d="M-600 690Q430 560 1460 690V1400H-600Z" fill="#1c1470"/><path d="M-600 690Q430 560 1460 690" fill="none" stroke="#7a78f0" stroke-width="2" opacity=".55"/>')
# hoja
o.append('<ellipse cx="418" cy="668" rx="250" ry="20" fill="#0d0745" opacity=".45"/>')
o.append('<g transform="translate(232 118) rotate(-5 190 270)"><rect x="16" y="20" width="380" height="520" rx="16" fill="#120a55" opacity=".35"/><rect x="22" y="-10" width="380" height="520" rx="16" fill="#c9cefc"/><rect width="380" height="520" rx="16" fill="#fff"/><rect x="34" y="36" width="150" height="13" rx="6.500" fill="#4f46e5"/><rect x="34" y="62" width="92" height="8" rx="4" fill="#ccd3e8"/><rect x="292" y="36" width="54" height="8" rx="4" fill="#ccd3e8"/><path d="M34 88H346" stroke="#e1e5f3" stroke-width="2"/>')
o.append(f'<path d="{d}" fill="#eef0ff" stroke="#1e1b6e" stroke-width="6.500" stroke-linejoin="round"/><path d="{L(ins[0])}{L(ins[2])}" stroke="#1e1b6e" stroke-width="6.500" stroke-linecap="round"/><path d="{L(red)}" stroke="#e23b50" stroke-width="6.500" stroke-linecap="round"/>')
o.append('<text x="190" y="348" font-size="21" font-weight="700" fill="#1e1b6e" text-anchor="middle">C<tspan font-size="14" dy="5">6</tspan><tspan dy="-5">H</tspan><tspan font-size="14" dy="5">6</tspan></text>')
for y,w in ((384,312),(406,280),(442,196),(464,232)): o.append(f'<rect x="34" y="{y}" width="{w}" height="9" rx="4.500" fill="#dfe4f3"/>')
# lapiz, punta en tip
o.append(f'<g transform="translate({tip[0]:.1f} {tip[1]:.1f}) rotate(-38) scale(.84)"><path d="M10 26L300 26" stroke="#120a55" stroke-width="26" stroke-linecap="round" opacity=".14"/><path d="M0 0L46 -19V19Z" fill="#ffd9b8"/><path d="M0 0L15 -6.200V6.200Z" fill="#e23b50"/><rect x="45" y="-19" width="206" height="38" fill="url(#lap)"/><path d="M45 -19q9 9.500 0 19q9 9.500 0 19" fill="#ffd9b8"/><rect x="45" y="-9" width="206" height="5" fill="#fff" opacity=".28"/><rect x="251" y="-20" width="26" height="40" fill="#d7dcfb"/><path d="M259 -20v40M268 -20v40" stroke="#9ba4ef" stroke-width="2.500"/><path d="M277 -19h18a13 13 0 0 1 13 13v12a13 13 0 0 1-13 13h-18z" fill="url(#roj)"/></g></g>')
# erlenmeyer
o.append('<ellipse cx="672" cy="700" rx="140" ry="15" fill="#0d0745" opacity=".5"/><g transform="translate(540 400)">')
o.append('<path d="M98 12V112L10 262Q-2 296 34 296H230Q266 296 254 262L166 112V12Z" fill="url(#vid)"/><path d="M54 186Q95 172 132 186T210 186L250 262Q260 290 230 290H34Q4 290 14 262Z" fill="url(#roj)"/><path d="M54 186Q95 172 132 186T210 186Q170 202 132 192T54 186Z" fill="#ffc0c7"/>')
for x,y,r in ((80,238,9),(118,262,6),(158,230,11),(196,256,7),(136,216,5),(104,212,4)): o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".45"/>')
o.append('<path d="M98 12V112L10 262Q-2 296 34 296H230Q266 296 254 262L166 112V12" fill="none" stroke="#e6e9ff" stroke-width="5" stroke-linejoin="round"/><rect x="84" y="-2" width="96" height="17" rx="8.500" fill="#e6e9ff"/><path d="M112 30V112L44 226" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="M206 200h-22M218 222h-22M230 244h-22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>')
# burbujas que suben y forman agua
for x,y,r in ((670,372,8),(690,344,5),(660,322,6)): o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb3bb" opacity=".8"/>')
# balon celeste
o.append('<ellipse cx="150" cy="706" rx="112" ry="13" fill="#0d0745" opacity=".5"/><g transform="translate(50 446)"><path d="M78 8V84A92 92 0 1 0 122 84V8Z" fill="url(#vid)"/><path d="M12 166Q56 152 100 166T188 166A88 88 0 0 1 12 166Z" fill="url(#cel)"/><path d="M12 166Q56 152 100 166T188 166Q144 182 100 172T12 166Z" fill="#d6eaff"/><circle cx="70" cy="204" r="8" fill="#fff" opacity=".5"/><circle cx="112" cy="220" r="6" fill="#fff" opacity=".5"/><circle cx="134" cy="196" r="10" fill="#fff" opacity=".4"/><path d="M78 8V84A92 92 0 1 0 122 84V8" fill="none" stroke="#e6e9ff" stroke-width="5"/><rect x="64" y="-6" width="72" height="16" rx="8" fill="#e6e9ff"/><path d="M34 132Q24 152 26 176" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/></g>')
# moleculas de bolas
o.append(palo((752,256),(704,300))+palo((752,256),(810,286))+bola(704,300,20,'bb')+bola(810,286,20,'bb')+bola(752,256,34,'br'))
A=[(92,300),(142,262),(196,292)]
o.append(palo(A[0],A[1])+palo((A[1][0]-3,A[1][1]+7),(A[2][0]-3,A[2][1]+7),7)+palo((A[1][0]+3,A[1][1]-6),(A[2][0]+3,A[2][1]-6),7)+palo(A[0],(120,346),9)+bola(120,346,13,'bb')+palo(A[0],(52,272),9)+palo(A[0],(66,346),9)+palo(A[1],(140,210),9)+bola(140,210,14,'bb')+bola(52,272,14,'bb')+bola(66,346,14,'bb')+bola(*A[1],26,'bi')+bola(*A[0],26,'bi')+bola(*A[2],23,'br'))
o.append(ficha(96,72,-10,6,'C','Carbono','#fff','#322bb5')+ficha(716,58,9,8,'O','Oxígeno','#e23b50','#fff')+ficha(520,2,-6,7,'N','Nitrógeno','#a9b0ff','#17105c'))
for x,y,r in ((236,64,4),(500,62,5),(40,196,4),(812,330,5),(806,470,4),(250,600,4),(470,34,3)): o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".55"/>')
o.append('</svg>'); open('src/ilustracion.svg','w').write(''.join(o))
