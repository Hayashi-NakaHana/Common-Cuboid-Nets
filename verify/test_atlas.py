#!/usr/bin/env python3
"""Run with python3 verify/test_atlas.py from the repository root."""
import base64
import copy
import json
import math
import unittest
import verify_atlas as checker

all_nets=json.loads(checker.ATLAS.read_text(encoding="utf-8"))
selection=[d for d in all_nets if len(d["boxes"])<6]

def canonical(P):
    """All rotations and reflections, translated to the nonnegative quadrant."""
    def candidate(i,s,t):
        a=min(s*p[i] for p in P)
        b=min(t*p[1-i] for p in P)
        return sorted((s*p[i]-a,t*p[1-i]-b) for p in P)
    return tuple(min(candidate(i,s,t) for i in range(2) for s in (-1,1) for t in (-1,1)))

def reduced(d):
    g=math.gcd(*(x for L in d["boxes"] for x in L))
    return tuple(sorted(tuple(x//g for x in L) for L in d["boxes"]))

def mitani(d):
    """Two named families of Theorem 4, for positive integer parameters."""
    if len(d["boxes"])!=2:return None
    n=d["n"]
    for a,b,kind in [(24,10,'stretch'),(32,46,'spiral')]:
        k,r=divmod(n-b,a)
        if k<=0 or r:continue
        if kind=='stretch':boxes=[[1,1,6*k+2],sorted([1,5,2*k])]
        else:boxes=[[1,1,8*k+11],[1,3,4*k+5]]
        if boxes==d["boxes"]:return kind

class Examples(unittest.TestCase):
    def setUp(self):
        self.small=copy.deepcopy(next(r for r in all_nets if r["n"]==22))

    def test_teaching_net(self):
        d=self.small
        self.assertEqual(checker.verify(d,True),(2,21))
        P=checker.read(d)
        A,B=(checker.unfold(P,L,r)[1] for L,r in zip(d["boxes"],d["roots"]))
        self.assertEqual([len(A),len(B),len(A&B),len(A-B),len(B-A)],[13,12,10,3,2])

    def test_5032_nets(self):
        targets=[[2,6,313],[2,19,118],[2,22,103],[2,33,70],[2,38,61],[2,43,54]]
        expected=[
            ("N5032-0001",4300,[907,465,372,335,302,310],695),
            ("N5032-0002",4312,[907,458,362,329,306,309],712),
            ("N5032-0003",4444,[826,456,340,317,277,293],699),
            ("N5032-0004",4348,[902,466,361,319,296,307],689),
            ("N5032-0005",4162,[947,482,373,331,314,320],691),
            ("N5032-0006",4254,[906,455,359,326,305,302],700),
        ]
        outlines=set()
        for name,perimeter,creases,turns in expected:
            with self.subTest(net=name):
                d=next(r for r in all_nets if r["id"]==name)
                self.assertEqual(d["n"],5032)
                self.assertEqual(d["boxes"],targets)
                self.assertEqual(d["counts"],creases)
                self.assertEqual(checker.verify(d,True),(6,turns))
                cells=set(checker.read(d))
                rim=sum((x+dx,y+dy) not in cells for x,y in cells for dx,dy in checker.D)
                self.assertEqual(rim,perimeter)
                outlines.add(canonical(cells))
        self.assertEqual(len(outlines),6)

    def test_5038_pair(self):
        targets=[[1,7,314],[1,20,119],[1,23,104],[1,34,71],[1,39,62],[1,44,55]]
        outlines=[]
        for name,perimeter,creases,turns in [
            ("N5038-0001",4148,[801,468,344,325,277,309],663),
            ("N5038-0002",4136,[878,477,364,338,297,320],711),
        ]:
            d=next(r for r in all_nets if r["id"]==name)
            self.assertEqual(d["n"],5038)
            self.assertEqual(d["boxes"],targets)
            self.assertEqual(d["counts"],creases)
            self.assertEqual(checker.verify(d,True),(6,turns))
            cells=set(checker.read(d))
            rim=sum((x+dx,y+dy) not in cells for x,y in cells for dx,dy in checker.D)
            self.assertEqual(rim,perimeter)
            outlines.append(canonical(cells))
        self.assertNotEqual(*outlines)

    def test_catalogue(self):
        self.assertEqual(len(all_nets),len({d["id"] for d in all_nets}))
        self.assertEqual(len(selection),len({canonical(checker.read(d)) for d in selection}))
        self.assertEqual(len(selection),len({reduced(d) for d in selection}))
        # Editorial family IDs and known formulae. This is not a classification
        # of all possible infinite families of common nets.
        families=[(len(d["boxes"]),d["family"]) for d in selection]
        self.assertEqual(len(families),len(set(families)))
        self.assertEqual(sorted(filter(None,map(mitani,selection))),["spiral","stretch"])

    def test_moved_crease(self):
        # Preserve the total number of creases while shifting one to a flat edge.
        d=self.small
        flags=bytearray(base64.b64decode(d['creases']))
        P=checker.read(d)
        E=[2*i+j for i,(x,y) in enumerate(P) for j,(u,v) in enumerate(checker.D[:2]) if (x+u,y+v) in P]
        i=next(e for e in E if flags[e]&1);j=next(e for e in E if not flags[e]&1)
        flags[i]^=1;flags[j]^=1
        d["creases"]=base64.b64encode(flags).decode('ascii')
        with self.assertRaisesRegex(ValueError,'crease position mismatch'):checker.verify(d)

    def test_missing_square(self):
        self.small["runs"][-1]-=1
        with self.assertRaises(ValueError):checker.verify(self.small)

    def test_wrong_dimensions(self):
        self.small["boxes"][0][-1]+=1
        with self.assertRaises(ValueError):checker.verify(self.small)

    def test_noninteger_dimension(self):
        self.small["boxes"][0][0]=1.0
        with self.assertRaisesRegex(ValueError,'integer dimensions'):checker.verify(self.small)

    def test_motion_index(self):
        self.small["folds"][0][0]=self.small["n"]
        with self.assertRaisesRegex(ValueError,'motion index'):checker.verify(self.small)

    def test_repeated_box(self):
        self.small["boxes"][0]=self.small["boxes"][1]
        with self.assertRaises(ValueError):checker.verify(self.small)

    def test_wrong_hinge_order(self):
        d=self.small
        d["folds"][0][1:]=reversed(d["folds"][0][1:])
        with self.assertRaises(ValueError):checker.verify(d,True)

if __name__=="__main__":unittest.main()
