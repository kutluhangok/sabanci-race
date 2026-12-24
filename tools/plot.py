"""Üretilen haritayı denetim için çizer: python3 tools/plot.py x0 x1 y0 y1 cikti.png"""
import json,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
m=json.load(open('public/campus.json'));x0,x1,y0,y1=map(float,sys.argv[1:5]);out=sys.argv[5]
f,a=plt.subplots(figsize=(14,14*(y1-y0)/(x1-x0)))
for p in m['forest']:a.fill(*zip(*p),color='#cde5c0')
for p in m['parking']:a.fill(*zip(*p),color='#ccc')
for p in m['pitch']:a.fill(*zip(*p),color='#5b5')
for w in m['water']:a.fill(*zip(*w['p']),color='#8bf')
ppu=14*72/(x1-x0)*.97
for q in m['foot']:a.plot(*zip(*q['p']),color='#d9b38c',lw=q['w']*ppu)
for r in m['roads']:a.plot(*zip(*r['p']),color={9:'#b98',3:'#999',2:'#888'}.get(r['k'],'#555'),lw=r['w']*ppu,solid_capstyle='round')
C={'academic':'#c86','dorm':'#d75','apt':'#eb9','industrial':'#aab','shop':'#36f'}
for b in m['buildings']:
    a.fill(*zip(*b['o']),color=C.get(b['s'],'#c3c'),ec='k',lw=.4,alpha=.75)
    if b['n'] and x0<b['o'][0][0]<x1 and y0<b['o'][0][1]<y1:a.text(*b['o'][0],b['n'][:18],fontsize=7,color='b')
for r,c in zip(m['routes'],'rgbmc'):a.plot([p[0] for p in r['p']],[p[1] for p in r['p']],c,lw=1.3,label=r['n'])
for q in m['closed']:a.plot(q[0],q[1],'rx')
a.set_xlim(x0,x1);a.set_ylim(y0,y1);a.set_aspect('equal');a.legend(fontsize=7);a.grid(alpha=.2);f.tight_layout();f.savefig(out,dpi=90)
