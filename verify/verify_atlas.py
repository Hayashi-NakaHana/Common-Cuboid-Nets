#!/usr/bin/env python3
"""Verify atlas.json with the Python standard library.

python3 verify/verify_atlas.py                     # covers, creases and hinge orders
python3 verify/verify_atlas.py --motion            # also test the swept sectors
python3 verify/verify_atlas.py --area 5032 --motion  # all six nets of this area
python3 verify/verify_atlas.py --id N532-0002 --motion

Coordinates give unit squares with right and down neighbours. Each run contains
(delta row, delta start, count). Each target starts with a doubled surface centre
and two signed axes from {1,2,3}. Its motion array gives the stationary square
then the hinges in folding order, encoded as 4*index + direction (E,S,W,N).
The crease byte pair for each cell records its east and south edges. Bit k names
the k-th box, in the same order as the dimensions. The crease mask is checked,
never used as an input to the surface walk. Motion means ideal zero-thickness
paper. Boundary contact at the start or end of a turn is permitted.
"""
import argparse, base64, json, sys
from collections import defaultdict
from pathlib import Path
D=((1,0),(0,1),(-1,0),(0,-1))
ATLAS=Path(__file__).resolve().parents[1]/'docs'/'data'/'atlas.json'
if not ATLAS.is_file():
    ATLAS=Path(__file__).with_name('atlas.json')

def need(ok,reason):
    if not ok:raise ValueError(reason)

def read(rec):
    runs=rec['runs']
    need(type(rec['n']) is int and rec['n']>0,'area')
    need(len(runs)%3==0,'incomplete row')
    x=y=0;cells=[]
    for dy,dx,n in zip(*(iter(runs),)*3):
        need(all(type(i) is int for i in (dy,dx,n)) and 0<n<=rec['n'],'row data')
        x+=dx;y+=dy
        need(not cells or y>cells[-1][1] or (y==cells[-1][1] and x>cells[-1][0]+1),'run order')
        cells.extend((a,y)for a in range(x,x+n))
    P=set(cells)
    need(len(cells)==len(P)==rec['n'],'cell count')
    edges=blocks=0
    for x,y in cells:
        e=(x+1,y) in P;s=(x,y+1) in P
        edges+=e+s
        blocks+=e and s and (x+1,y+1) in P
        for i in (-1,1):
            if (x+i,y+1)in P:need(s or (x+i,y)in P,'corner pinch')
    need(len(P)-edges+blocks==1,'hole')
    return cells

def cross(u,v):return tuple(u[k-2]*v[k-1]-u[k-1]*v[k-2] for k in range(3))
def axis(a):return tuple(((a>0)-(a<0))*(abs(a)==i+1) for i in range(3))
def neg(a):return tuple(-i for i in a)
def plus(*a):return tuple(map(sum,zip(*a)))
def step(F,dx,dy,L):
    C,U,V,N=F
    tangent=U if dx==1 else V if dy==1 else neg(U) if dx else neg(V)
    p=plus(C,tangent,tangent)
    if all(0<=a<=2*b for a,b in zip(p,L)):return p,U,V,N
    def turn(a):return neg(N) if a==tangent else N if a==neg(tangent) else a
    return plus(C,tangent,neg(N)),turn(U),turn(V),tangent

def unfold(P,L,root):
    need(len(L)==3 and all(type(i) is int for i in L),'integer dimensions')
    need(len(root)==5 and all(type(i) is int for i in root),'bad root')
    x,y,z,u,v=root
    C=(x,y,z);U,V=axis(u),axis(v)
    need(min(L)>0 and list(sorted(L))==L and 2*sum(L[k]*L[k-1]for k in range(3))==len(P),'dimensions or area')
    N=tuple(-1 if i==0 else 1 if i==2*j else 0 for i,j in zip(C,L))
    need(sum(map(abs,N))==1 and cross(U,V) in (N,neg(N)),'invalid first frame')
    G={P[0]:(C,U,V,N)};todo=[P[0]];ids={p:i for i,p in enumerate(P)}
    seen=set();hinges=set()
    for p in todo:
        F=G[p];C,U,V,N=F
        need(C not in seen,'overlapping cells')
        seen.add(C)
        need(all((n==0 and c%2==1 and 0<c<2*l) or (n!=0 and c==(n+1)*l) for c,l,n in zip(C,L,N)),'bad surface centre')
        for d,(dx,dy) in enumerate(D):
            q=p[0]+dx,p[1]+dy
            if q not in ids:continue
            H=step(F,dx,dy,L)
            if q in G:need(G[q]==H,'inconsistent orientation around a cycle')
            else:G[q]=H;todo.append(q)
            if d<2 and N!=H[-1]:hinges.add(2*ids[p]+d)
    need(len(seen)==len(P),'disconnected sheet')
    info={}
    for (x,y),(c,u,v,n)in G.items():
        a=next(k for k in range(3) if n[k])
        o=tuple((z-i-j)//2-x*i-y*j for z,i,j in zip(c,u,v))
        info[x,y]=(a,n[a],o,u,v)
    return info,hinges

def panels(P,F):
    part={};pieces={};links=defaultdict(set)
    for p in P:
        if p in part:continue
        idx=len(pieces);piece=pieces[idx]=[p];part[p]=idx
        for x,y in piece:
            for dx,dy in D:
                q=x+dx,y+dy
                if q in F and q not in part and F[q][:2]==F[p][:2]:
                    need(F[q]==F[p],'inconsistent rigid face')
                    part[q]=idx;piece.append(q)
    for x,y in P:
        for dx,dy in D[:2]:
            q=x+dx,y+dy
            if q not in part or part[q]==part[x,y]:continue
            a,b=part[x,y],part[q]
            links[min(a,b),max(a,b)].add((dx,dy,x+1 if dx else y+1,y if dx else x))
    adj={i:set() for i in pieces}
    for (a,b),edges in links.items():
        need(len({(i,j,t)for i,j,t,u in edges})==1,'bent hinge')
        coords={u for i,j,t,u in edges}
        need(len(coords)==max(coords)-min(coords)+1,'split hinge')
        adj[a].add(b);adj[b].add(a)
    need(len(links)==len(pieces)-1,'panel graph is not a tree')
    return part,pieces,adj

def project(rec,k,s,base):
    _,_,o,u,v=rec
    i,j=s*u[k],s*v[k]
    return i,j,s*(o[k]-base[k])+min(i,0)+min(j,0),abs(i)+abs(j)

def sweep(F,parent,child,move,tails,pieces,adj,x,y,dx,dy):
    # Unfold one flat subtree. Project other pieces on the hinge axis,
    # the moving face normal and the negative stationary face normal.
    # The moving square sweeps a quarter annulus in each axial slice.
    ma,ms,_,uc,vc=F[x+dx,y+dy];la,ls,o,u,v=F[x,y];ta=3-ma-la
    need(ma!=la and dx*u[ma]+dy*v[ma]==ms and dx*uc[la]+dy*vc[la]==-ls,'rotation sign')
    ox=x+(dx==1);oy=y+(dy==1)
    base=tuple(z+ox*i+oy*j for z,i,j in zip(o,u,v))
    tangent=u[ta] if dy else v[ta];offset=x if dy else y
    radial={1:defaultdict(list),-1:defaultdict(list)}
    for a,b in move:
        r=(a-x)*dx+(b-y)*dy-1
        radial[1 if r>=0 else -1][a if dy else b].append(r if r>=0 else -1-r)
    for sign,group in radial.items():
        if not group:continue
        left,right=min(group),max(group)
        fixed=list(tails.items())
        # For a positive sweep the unopened box is on the other side
        # of the moving face. Reverse extensions need both tests.
        if sign<0:fixed.extend((k,pieces[k])for k in adj if k!=child)
        for key,points in fixed:
            A=F[pieces[key][0]]
            ti,tj,tc,dt=project(A,ta,tangent,base);tc+=offset
            mi,mj,mc,dm=project(A,ma,sign*ms,base)
            li,lj,lc,dl=project(A,la,-sign*ls,base)
            if (not dm and mc<=0) or (not dl and lc<0):continue
            for a,b in points:
                lo=ti*a+tj*b+tc;hi=lo+dt
                if lo>right+1 or hi<left:continue
                m=mi*a+mj*b+mc;M=m+dm
                if M<=0:continue
                l=li*a+lj*b+lc;L=l+dl
                if L<0:continue
                # At the flat endpoint, coplanar squares may share
                # boundaries but must never overlap in positive area.
                if l==L==0:
                    if dt and dm and m in group.get(lo,()):raise ValueError('flat endpoint overlap')
                    continue
                if L==0:continue
                low=max(m,0)**2+max(l,0)**2;high=M*M+L*L
                for t in range(lo-1,hi+1):
                    for r in group.get(t,()):
                        if r*r>high or (r+1)**2<low:continue
                        if (r+1)**2==low and (m<=0 or l<=0):continue
                        raise ValueError(('swept sector contact',x,y,dx,dy,a,b,sign))

def order(P,F,motion,test):
    part,pieces,adj=panels(P,F)
    need(len(pieces)==len(motion) and all(type(c) is int and c>=0 for c in motion),'motion length or data')
    need(motion[0]<len(P) and all(code<4*len(P) for code in motion[1:]),'motion index')
    root=part[P[motion[0]]];tails={}
    for code in reversed(motion[1:]):
        x,y=P[code//4];dx,dy=D[code%4]
        a=part[x,y];b=part[x+dx,y+dy]
        need(a in adj and b in adj and adj[b]=={a} and b!=root,'bad hinge or motion order')
        if test:
            group=pieces[b]+tails.pop(b,[])
            sweep(F,a,b,group,tails,pieces,adj,x,y,dx,dy)
            tails.setdefault(a,[]).extend(group)
        adj[a].remove(b);del adj[b]
    need(set(adj)=={root},'wrong root')
    if test:need(len(tails[root])+len(pieces[root])==len(P),'lost pieces')

def verify(rec,test=False):
    cells=read(rec);k=len(rec['boxes'])
    need(2<=k<=6 and len(set(map(tuple,rec['boxes'])))==k,'repeated box')
    need(all(len(rec[key])==k for key in ('folds','counts','roots')),'missing target data')
    mask=bytearray(2*len(cells))
    for i,dim in enumerate(rec['boxes']):
        F,edges=unfold(cells,dim,rec['roots'][i])
        need(len(edges)==rec['counts'][i],'wrong crease count')
        for edge in edges:mask[edge]|=1<<i
        try:order(cells,F,rec['folds'][i],test)
        except Exception as e:raise ValueError((rec['id'],dim,e)) from e
    need(mask==base64.b64decode(rec['creases'],validate=True),'crease position mismatch')
    return k,sum(len(m)-1 for m in rec['folds'])

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('file',nargs='?',type=Path,default=ATLAS)
    ap.add_argument('--motion',action='store_true')
    group=ap.add_mutually_exclusive_group()
    group.add_argument('--id',help='check a single net by its atlas ID')
    group.add_argument('--area',type=int,help='check all nets with this many squares')
    args=ap.parse_args()
    atlas=json.loads(args.file.read_text(encoding='utf8'))
    need(len({d['id']for d in atlas})==len(atlas),'duplicate id')
    records=[d for d in atlas if (args.id is None or d['id']==args.id)
             and (args.area is None or d['n']==args.area)]
    need(records,'no such sheet')
    total=hinges=0
    for rec in records:
        k,h=verify(rec,args.motion)
        print('PASS',rec['id'],k,'boxes',h,'hinges',flush=True)
        total+=k;hinges+=h
    print('PASS',len(records),'sheets',total,'foldings',hinges,'hinges',
          'including sector tests' if args.motion else 'static geometry + orders')
if __name__=='__main__':main()
