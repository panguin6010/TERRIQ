# Packs the national building zones into data/zones/<canton>.json.gz, for src/data/national-zones.ts.
# Usage: python3 scripts/pack-zones.py ch.are.bauzonen.gpkg data/zones ch.are.bauzonen
# The unbuilt areas for src/data/unbuilt.ts, from https://www.kgk-cgc.ch/download_file/1019/239 (same terms):
#        python3 scripts/pack-zones.py ch.are.bauzonen_unueb.gpkg data/unbuilt Annahme_2 JU,LU,NE,NW,OW,VD
# Source: https://www.kgk-cgc.ch/download_file/1346/239 (Bauzonen Schweiz 2022, open data with credit)
import sqlite3,struct,json,gzip,os,collections,sys
def dp(p,t):  # Douglas-Peucker, iterative
    n=len(p)
    if n<5: return p
    keep=[False]*n; keep[0]=keep[-1]=True
    far=max(range(n),key=lambda i:(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2); keep[far]=True
    st=[(0,far),(far,n-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        (x1,y1),(x2,y2)=p[a],p[b]; dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy; m=0;k=-1
        for i in range(a+1,b):
            x,y=p[i]
            if L==0: d=(x-x1)**2+(y-y1)**2
            else:
                u=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/L)); d=(x-x1-u*dx)**2+(y-y1-u*dy)**2
            if d>m: m,k=d,i
        if m>t*t: keep[k]=True; st+= [(a,k),(k,b)]
    return [q for q,z in zip(p,keep) if z]
def geom(b):
    f=b[3]; env=[0,32,48,48,64][(f>>1)&7]; o=8+env
    def rd(o):
        e='<' if b[o] else '>'; t=struct.unpack_from(e+'I',b,o+1)[0]; o+=5; z=(t//1000)%10 or (2 if t&0x80000000 else 0); t=(t&0xffff)%1000
        dim=2+(1 if z in(1,2) else 2 if z==3 else 0)
        if t==3:
            n=struct.unpack_from(e+'I',b,o)[0];o+=4;R=[]
            for _ in range(n):
                c=struct.unpack_from(e+'I',b,o)[0];o+=4; v=struct.unpack_from(f'{e}{c*dim}d',b,o);o+=8*c*dim
                R.append(list(zip(v[0::dim],v[1::dim])))
            return [R],o
        n=struct.unpack_from(e+'I',b,o)[0];o+=4;P=[]
        for _ in range(n): q,o=rd(o);P+=q
        return P,o
    return rd(o)[0]
c=sqlite3.connect(sys.argv[1]); out=collections.defaultdict(list); v0=v1=0
names={}
MOVED={700:'JU'}  # Moutier belongs to Jura since 2026, the files of 2022 still have it under Bern
for g,i,code,name,kt,bfs in c.execute('select geom,id,CH_CODE_HN,CH_BEZ_D,KT_KZ,BFS_NO from "%s"' % sys.argv[3]):
    kt=MOVED.get(bfs,kt)
    if g is None or (len(sys.argv)>4 and kt not in sys.argv[4].split(',')): continue
    names[code]=name
    for poly in geom(g):
        rings=[]
        for k,r in enumerate(poly):
            v0+=len(r); s=dp(r,0.15); s=[(round(x*10),round(y*10)) for x,y in s]
            s=[q for j,q in enumerate(s) if j==0 or q!=s[j-1]]
            if len(s)<4:
                if k==0: break
                continue
            v1+=len(s); flat=[s[0][0],s[0][1]]
            for a,b in zip(s,s[1:]): flat+=[b[0]-a[0],b[1]-a[1]]
            rings.append(flat)
        if rings: out[kt].append([i,code,rings])
os.makedirs(sys.argv[2],exist_ok=True); tot=0
for kt,z in sorted(out.items()):
    d=gzip.compress(json.dumps(z,separators=(',',':')).encode(),9,mtime=0); open(f'{sys.argv[2]}/{kt}.json.gz','wb').write(d); tot+=len(d); print(kt,len(z),len(d)//1024,'KB',end='; ')
print('\n',v0,v1,tot/1e6,names)
