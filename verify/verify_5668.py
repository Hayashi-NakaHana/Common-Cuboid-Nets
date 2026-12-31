#!/usr/bin/env python3
"""Self-contained static certificate for six cuboids and the marked boundary data.
Run with python3 verify/verify_5668.py. No input files or third-party modules.

The surface traversal uses integer vertices and no periodic projection formula.
The last checks concern the example in the paper. The proof of the area
bound for other sheets is mathematical and requires the stated hypotheses.
"""
from collections import Counter, defaultdict
from itertools import product

if not __debug__:
    raise SystemExit("Please run without -O so assertions can check the witness.")

# Each pair (x,y) names a unit square by its lower-left vertex.
# For each run after the first, a capital letter starts a new row.
# The first letter minus M is the change of the left endpoint.
# The second letter counts the cells (a=1, b=2, etc.).
runs = (
    'MbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNa'
    'MbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMb'
    'NaMbNbNaMbNaMbNaMbNaMbNaMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcObNaMbNa'
    'MbNaMbNaMbNaMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNa'
    'MbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNa'
    'MbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaLcMcNcMcNcMcNc'
    'McNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNc'
    'McNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcNcMcNc'
    'McNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcOaMbNaMbNaMbNaMbNb'
    'MbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaJbpbKapaJbpbKapaJbpbKapbJbpbKapbJbpbKapbJbqaJbpbJb'
    'qaJbpbJbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbpbKapbJb'
    'pbKapbJbqaJapbJbqaJbpbJbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJb'
    'pbKapaJbpbKapbJbpbKapbJbqaJapbJbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJb'
    'pbKapaJbpbKapaJbpbKapaJbpbKapbJbpbKapbJbqaJapbJbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJb'
    'pbKdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeMeNeMe'
    'NeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMe'
    'NeMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMe'
    'NdMeNdMeNdMeNdMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeMeNeNdMeNdMe'
    'NdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNe'
    'MeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMbpbKapaJbpb'
    'KapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbqaJapbJbqaJbpbJbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpb'
    'KapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbqaJapbJbqaJbpbJbqaJbpbKapaJbpbKapaJbpb'
    'KapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbpbKapbJbqaJapbJbqaJbpbJbqaJbpb'
    'JbqaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbHapapbGbpbpbHapapbGb'
    'pbpbHapapbGbpbqaGapbpbGbpbqaGapbpbGbpbqaGapbpbGbqapaGbpbpbGbqapaGbpbpbHapaJbpbKapaJbpbKapaJb'
    'pbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbpbKapbJbqaJbpbJbqaJbpbKapaJb'
    'pbKapaJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpdKapcJbpdKapcJbpdKapcJbqcJapcJbqcJb'
    'pcJbqcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpdKapcJbpdKa'
    'pcJbqcJapcJbqcJapcJbqcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJbpcKapcJfNfMfNfMfNfMfNfMgNfMgNfMgNfMg'
    'NfMgNfMgNfNfMfNfMfNfMfNfMfNfMfOeNdMeNdMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNd'
    'MeNeMeNeMeNeMeNeMeNeNdMeNdMeNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNc'
    'McNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcMdNcNc'
    'McNcMcNcMcNcMcNcMcNcMcNcMcLeNdMeNdMeNeMeNeMeNeMeNeMeNeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNdMeNd'
    'MeNeMeNeMeNeMeNeNdMeNdMeNfMfNfMfNfMfNfMfNfMfNfMgNfMgNfMgNfMgNfMgNfMgNfNfMfNfMfNfMfNfMcraIcqb'
    'IcraIcqbIcraIcqbIcraIcqbIcraIcqbIcrbIcraHcrbIcraHcrbIcraHdrbIcraHdrbIcraIcqbIcraIcqbIcraIcqb'
    'IcraIcqbIcraIcqbIcraIcqbIcraIcqbIcraIcqbIcraIcqbIcrbIcqbIcrbIcraHcrbIcraHdrbIcraHdrbIcraHdrb'
    'IcraIcqbIcraIcqbIcraIcqbIcraIcqbIcraIcqbIcraIcqbKapaJbpbKapaJbpbKapbJbpbKapbJbqaJbpbJbqaJbpb'
    'KapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapaJbpbKapbJbpbKapb'
    'JbqaJbpbJbqaJbpbJbqaJbpbKapaJbpbKapaJbpbKapaJbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbMbNbNaMb'
    'NaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNa'
    'MbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbLcNcMcNcMcNcMcNcMcNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMc'
    'NcMcNcMcNcMcNcMcNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcNcMcNcMc'
    'NcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNcMcNc'
    'MdNcMdNcMdNcNcMcNcMcNcMcNcMcNcMcObNaMbNaMbNaMbNaMbNaMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMb'
    'NaMbNaMbNaMbNbMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbMbNbNaMbNaMbNaMbNaMb'
    'NaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNb'
    'NaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNa'
    'MbNaMbNaMbNbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNaMbNbMbNbNaMbNaMbNaMbNaMbNaMbNaMbNa'
    'MbNaMbNaMbNaMbNaMbNaMbNbMbNbMbNbNaMbNaMbNaMbNaMbNaMb'
)
P = {(x, -1440) for x in range(-749, -748)}
row, left = -1440, -749
for ch, length in zip(runs[::2],runs[1::2]):
    row += ch.isupper()
    left += ord(ch.upper()) - ord('M')
    for x in range(left,left+ord(length)-96):
        assert (x,row) not in P
        P.add((x,row))
assert len(P) == 5668

# Planar topology. The traversal below separately checks edge connectivity.
corners = [(0,0),(1,0),(1,1),(0,1)]
edges = Counter()
for x,y in P:
    v = [(x+i,y+j) for i,j in corners]
    edges.update(tuple(sorted(e)) for e in zip(v,v[1:]+v[:1]))
vertices = {a for e in edges for a in e}
boundary = Counter(a for e in edges if edges[e] == 1 for a in e)
assert set(boundary.values()) == {2}                 # no point pinches
assert len(vertices) - len(edges) + len(P) == 1      # no holes
assert (len(vertices),len(edges),len(boundary)) == (9075,14742,6812)
print(len(P), "squares,", len(boundary), "boundary edges")

# The starting square (-748,-1439) lies on the face z=0 or z=1.
# Each row gives box lengths X,Y, then the image (x,y,z) of its lower-left
# corner, and signs of the two in-plane unit steps. All boxes have height 1.
seeds = [(20, 134, 7, 89, 1, 1, -1),
         (6, 404, 6, 180, 1, -1, 1),
         (104, 26, 28, 18, 0, 1, 1),
         (34, 80, 6, 18, 1, -1, 1),
         (62, 44, 7, 0, 0, 1, 1),
         (188, 14, 7, 0, 0, 1, 1)]
assert len({tuple(sorted((X,Y,1))) for X,Y,*_ in seeds}) == 6

def rotations(v):
    return [v[k:]+v[:k] for k in range(4)]

def horizontal(x,y):
    """Check a boundary edge and give its endpoints in left-to-right order."""
    assert edges[((x,y),(x+1,y))] == 1
    if (x,y) in placed:
        return placed[x,y][:2]
    return placed[x,y-1][3], placed[x,y-1][2]

def vertical(x,y,length=1):
    for j in range(y,y+length):
        assert edges[((x,j),(x,j+1))] == 1

# Horizontal edges are marked by their left endpoints, as in the paper.
marks = {"A":(-22,-33), "A'":(-356,-686), "A''":(-568,-1095),
         "B":(-21,-31), "B'":(-357,-688), "B''":(-567,-1093),
         "C":(-22,-30), "D":(-273,-526), "E":(-273,-525)}
pairs = [("A","A'",5,-3,-8), ("A'","A''",3,-5,-33),
         ("B","B'",5,-3,-8), ("B'","B''",3,-5,-33), ("B''","D",1,-20,-6)]
periods = [(21,135,0),(7,405,0),(105,27,63),
           (35,81,28),(63,45,0),(189,15,0)]
folded_edges = [409,1064,404,320,305,633]

def face_of(square):
    """A unit surface square has exactly one constant coordinate."""
    (face,) = [(axis,values[0]) for axis,values in enumerate(zip(*square))
               if len(set(values)) == 1]
    return face

checked = 0
for box_id,(X,Y,x,y,z,s,t) in enumerate(seeds,1):
    # Enumerate all surface unit squares by their four 3D corners. For
    # directed edge a->b, store the opposite corners next to a,b in each
    # of its two incident squares. There is exactly one choice across it.
    side = defaultdict(set)
    faces = set()
    lengths = (X,Y,1)
    for k in range(3):
        u,v = lengths[(k+1)%3],lengths[(k+2)%3]
        for h,i,j in product((0,lengths[k]),range(u),range(v)):
            raw = [(h,i+dx,j+dy) for dx,dy in corners]
            q = tuple(r[-k:]+r[:-k] for r in raw)
            faces.add(frozenset(q))
            for a,b,c,d in rotations(q):
                side[a,b].add((d,c))
                side[b,a].add((c,d))
    assert len(faces) == len(P) and all(len(p) == 2 for p in side.values())
    queue = [(-748,-1439)]
    placed = {queue[0]: tuple((x+s*i,y+t*j,z) for i,j in corners)}
    for p in queue:
        for k,(dx,dy) in enumerate(((0,-1),(1,0),(0,1),(-1,0))):
            r = (p[0]+dx,p[1]+dy)
            if r not in P:
                continue
            a,b,c,d = rotations(placed[p])[k]
            (u,v), = side[a,b] - {(d,c)}
            q = (u,v,b,a)
            q = q[-k:]+q[:-k]
            if r not in placed:
                placed[r] = q
                queue.append(r)
            assert placed[r] == q                    # every common edge agrees
    assert set(placed) == P                         # one connected paper
    assert {frozenset(q) for q in placed.values()} == faces  # exact cover
    labels = {p:face_of(square) for p,square in placed.items()}
    internal = [(p,q) for p in P for q in ((p[0]+1,p[1]),(p[0],p[1]+1)) if q in P]
    assert len(internal) == 7930
    assert sum(labels[p]!=labels[q] for p,q in internal) == folded_edges[box_id-1]
    # Compare both endpoints in space, independently of the indexed sums.
    px,py,u = periods[box_id-1]
    assert (X+1,Y+1) == (px,py)
    for first,second,box,k,ell in pairs:
        if box_id != box:
            continue
        a,b = marks[first]
        c,d = marks[second]
        assert horizontal(a,b) == horizontal(c,d)[::-1]
        assert (a+c+1,b+d) == (2*u+2*k*px+1,2*ell*py+1)
        checked += 1
    print("PASS", sorted(lengths), "volume", X*Y, "folded edges", folded_edges[box_id-1])

assert checked == 5
for x,y in marks.values():
    horizontal(x,y)
for x,y in [(-5,0),(-7,1),(-212,-405)]:
    horizontal(x,y)
for r,(_,py,_) in zip((3,1,15,5,9,27),periods):
    assert r*py == 405
for x,y,indices in [(0,8,{1:0,2:0,5:0,6:0}),
                    (189,372,{1:9,2:27,5:3,6:1}),
                    (63,129,{2:9,3:0,4:1}),
                    (-42,-70,{2:-6,3:-1,4:-2})]:
    vertical(x,y)
    for box,k in indices.items():
        px,_,u = periods[box-1]
        assert u+k*px == x

# The six eastward steps, the two disjoint segments at x=-21 and the last rise.
assert -periods[1][0]+1 == -6
vertical(-6,-4,2)
for j in range(6):
    x,y = -6+j, -2+2*j
    horizontal(x,y)
    vertical(x+1,y,2)
    assert (x,y) in P and (x,y+1) in P
assert -3*periods[1][0] == -21
vertical(-21,-33,2)
vertical(-21,-30,2)
vertical(-272,-526)
for mark,k in [("A''",-73),("C",-2),("E",-35)]:
    assert marks[mark][1] == k*periods[5][1]
assert marks["B"][1] == marks["C"][1]-1
assert marks["D"][1] == marks["E"][1]-1
print("PASS seven alignments, six steps, five paired seams and the two gaps")
