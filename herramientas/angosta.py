# uso: ang.py entrada salida
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
K=.82
f=TTFont(sys.argv[1]); print(sorted(f.keys())); gs=f.getGlyphSet(); new={}
from fontTools.pens.recordingPen import DecomposingRecordingPen
for n in f.getGlyphOrder():
    r=DecomposingRecordingPen(gs); gs[n].draw(r); p=TTGlyphPen(None); r.replay(TransformPen(p,(K,0,0,1,0,0))); new[n]=p.glyph()
for n,g in new.items(): f['glyf'][n]=g
for n,(a,l) in list(f['hmtx'].metrics.items()):
    g=f['glyf'][n]; g.recalcBounds(f['glyf']); f['hmtx'][n]=(round(a*K),getattr(g,'xMin',0) or 0)
for t in ('GPOS','GSUB','GDEF','fpgm','prep','cvt ','gasp','hdmx','VDMX','LTSH'):
    if t in f: del f[t]
f['OS/2'].usWidthClass=3; f['OS/2'].xAvgCharWidth=round(f['OS/2'].xAvgCharWidth*K)
for r in f['name'].names:
    if r.nameID in(1,3,4,6,16): r.string={6:'QuimaliaAngosta'}.get(r.nameID,'Quimalia Angosta')
f.flavor='woff2'; f.save(sys.argv[2])
