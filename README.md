# Common Cuboid Nets

[简体中文](readme_zh.md) · [Interactive atlas](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en) · [Six nets of 5,032 squares](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#six) · [Printable nets](docs/print/) · [5,668-square paper](proofs/Six-Seams-5668.pdf) · [Verification](#verification)

**How many different cuboids can you fold from the same sheet of squares?**

The sheet below folds into a 1 × 1 × 5 cuboid or a 1 × 2 × 3 cuboid. Both use all 22 squares. Move the pointer over the orange square to see where it goes, then rotate either box. On a touch screen, tap a square and drag a box.

[![A net of 22 squares and its two cuboids, with the same square marked in orange.](docs/images/Home.en.png)](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en)

[Play both foldings](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#fold) · [Compare the creases](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#compare) · [Print the 22-square net](docs/print/Common-Cuboid-Nets-22.pdf)

## The atlas

The collection contains **33 nets and 159 verified foldings**. Each net is a disk made of edge-connected unit squares. All shared edges remain attached. Each folded sheet covers a cuboid of positive integer side lengths once, without gaps or overlaps. Permuting the side lengths gives the same cuboid.

### Follow a fold

Open [step 30 on net F](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x43x54&step=30&cell=1935&view=box#foldDesk). The box stays in place while the gold strip turns. The view pauses at 45°. Choose **Replay step** to watch the full turn from 0° to 90°. For a slender box, [step 83](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x6x313&step=83&cell=2524&view=box#foldDesk) shows a second, magnified view below the box.

- Select a numbered crease, click a blue line or enter a step. Drag the paper or the window on the overview to look elsewhere. **Follow crease** resumes automatic panning.
- Pick a square or enter its number. **Track square** keeps that orange square in the centre of the folding view. **Locate** finds it on the paper.
- Drag to rotate and double-click to reset. **Whole sheet** fits the free ends in the frame. **Crease** magnifies the active hinge.

| Cuboids per net | Nets | Foldings | Areas in unit squares |
| ---: | ---: | ---: | --- |
| [2](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N22-0001#atlas) | 6 | 12 | 22, 30, 40, 54, 58, 78 |
| [3](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N106-0001#atlas) | 3 | 9 | 106, 532, 1792 |
| [4](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N178-0001#atlas) | 2 | 8 | 178, 532 |
| [5](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N358-0001#atlas) | 2 | 10 | 358, 2128 |
| [6](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006#atlas) | 20 | 120 | 5032 (A to F), 5038 (A and B), 5668 and 11 earlier examples up to 19438 |

For two through five cuboids we choose representatives of known constructions. Compare the [three-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0001#atlas) and [four-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0002#atlas) nets of area 532. Their outlines differ. The six-box collection also records earlier stages of the construction. Counts refer to the foldings supplied with each net.

[Download the illustrated atlas for two to five cuboids](docs/print/Common-Cuboid-Nets-Atlas.pdf) · [Browse the data](docs/data/atlas.json) · [Sources and credits](CREDITS.md)

## Six nets of 5,032 squares for the same six cuboids

[Start with net F](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006#atlas) or [compare the six nets](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#six). Each folds into every cuboid in the table below. The six perimeters are distinct, so no two nets are congruent. Each PDF opens with the entire net, followed by one crease pattern per cuboid in table order.

| Net and animation | Perimeter | Quarter-turns across six paths | A3 diagrams |
| --- | ---: | ---: | --- |
| [Net A](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001#atlas) | 4,300 | 695 | [Seven pages](docs/print/Six-5032-A.pdf) |
| [Net B](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002#atlas) | 4,312 | 712 | [Seven pages](docs/print/Six-5032-B.pdf) |
| [Net C](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003#atlas) | 4,444 | 699 | [Seven pages](docs/print/Six-5032-C.pdf) |
| [Net D](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004#atlas) | 4,348 | 689 | [Seven pages](docs/print/Six-5032-D.pdf) |
| [Net E](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005#atlas) | 4,162 | 691 | [Seven pages](docs/print/Six-5032-E.pdf) |
| [Net F](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006#atlas) | 4,254 | 700 | [Seven pages](docs/print/Six-5032-F.pdf) |

The entries under A through F count folded unit edges. Select a number to open that folding. A single quarter-turn can fold several collinear edges at once.

| Side lengths | Volume | A | B | C | D | E | F |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 × 6 × 313 | 3,756 | [907](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x6x313#atlas) | [907](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x6x313#atlas) | [826](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x6x313#atlas) | [902](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x6x313#atlas) | [947](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x6x313#atlas) | [906](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x6x313#atlas) |
| 2 × 19 × 118 | 4,484 | [465](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x19x118#atlas) | [458](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x19x118#atlas) | [456](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x19x118#atlas) | [466](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x19x118#atlas) | [482](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x19x118#atlas) | [455](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x19x118#atlas) |
| 2 × 22 × 103 | 4,532 | [372](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x22x103#atlas) | [362](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x22x103#atlas) | [340](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x22x103#atlas) | [361](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x22x103#atlas) | [373](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x22x103#atlas) | [359](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x22x103#atlas) |
| 2 × 33 × 70 | 4,620 | [335](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x33x70#atlas) | [329](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x33x70#atlas) | [317](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x33x70#atlas) | [319](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x33x70#atlas) | [331](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x33x70#atlas) | [326](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x33x70#atlas) |
| 2 × 38 × 61 | 4,636 | [302](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x38x61#atlas) | [306](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x38x61#atlas) | [277](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x38x61#atlas) | [296](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x38x61#atlas) | [314](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x38x61#atlas) | [305](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x38x61#atlas) |
| 2 × 43 × 54 | 4,644 | [310](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0001&box=2x43x54#atlas) | [309](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0002&box=2x43x54#atlas) | [293](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0003&box=2x43x54#atlas) | [307](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0004&box=2x43x54#atlas) | [320](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0005&box=2x43x54#atlas) | [302](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x43x54#atlas) |

We verified **36 foldings and 4,186 quarter-turns** for these six nets. They use the dimensions of [Galen Pickard’s 5,032-square example](https://galenpickard.github.io/six-box-nets/). All six outlines differ from his. We make no claim of minimality. See [sources and credits](CREDITS.md).

## Two nets of 5,038 squares for the same six cuboids

[Net A](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001#atlas) and [net B](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002#atlas) each use **630 fewer squares** than the earlier 5,668-square net. A has perimeter 4,148 and B has perimeter 4,136. No translation, rotation or reflection can make the two outlines coincide.

Both nets fold into the same six cuboids. Select an edge count to open that folding. Switch between A and B in the atlas to keep the same target dimensions in view.

| Side lengths | Volume | Folded unit edges on A | Folded unit edges on B |
| --- | ---: | ---: | ---: |
| 1 × 7 × 314 | 2,198 | [801](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x7x314#atlas) | [878](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x7x314#atlas) |
| 1 × 20 × 119 | 2,380 | [468](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x20x119#atlas) | [477](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x20x119#atlas) |
| 1 × 23 × 104 | 2,392 | [344](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x23x104#atlas) | [364](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x23x104#atlas) |
| 1 × 34 × 71 | 2,414 | [325](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x34x71#atlas) | [338](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x34x71#atlas) |
| 1 × 39 × 62 | 2,418 | [277](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x39x62#atlas) | [297](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x39x62#atlas) |
| 1 × 44 × 55 | 2,420 | [309](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001&box=1x44x55#atlas) | [320](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002&box=1x44x55#atlas) |

The six paths for A use 663 quarter-turns in total. Those for B use 711. A single hinge can span several collinear unit edges. Both nets pass the surface and motion checks. We make no claim of minimality.

## The earlier 5,668-square construction

A single sheet of **5,668 squares** folds into the six cuboids below. Select a row to see the corresponding folding. The table follows the order of the printable crease diagrams.

| Side lengths | Volume | Folded unit edges |
| --- | ---: | ---: |
| [1 × 6 × 404](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x6x404#atlas) | 2,424 | 1,064 |
| [1 × 14 × 188](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x14x188#atlas) | 2,632 | 633 |
| [1 × 20 × 134](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x20x134#atlas) | 2,680 | 409 |
| [1 × 26 × 104](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x26x104#atlas) | 2,704 | 404 |
| [1 × 34 × 80](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x34x80#atlas) | 2,720 | 320 |
| [1 × 44 × 62](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x44x62#atlas) | 2,728 | 305 |

Jianhua Lin, [*A common net for six cuboids*](proofs/Six-Seams-5668.pdf). The paper gives the complete row encoding and six surface maps. The lower bound in Theorem 2 applies only under the boundary alignments, steps and seams specified in that paper.

## Printable six-box nets

The 5,032-square diagrams come in six seven-page PDFs. [A](docs/print/Six-5032-A.pdf) · [B](docs/print/Six-5032-B.pdf) · [C](docs/print/Six-5032-C.pdf) · [D](docs/print/Six-5032-D.pdf) · [E](docs/print/Six-5032-E.pdf) · [F](docs/print/Six-5032-F.pdf)

| Net | Entire net | Six crease patterns |
| ---: | --- | --- |
| 5,038 · A | [One page](docs/print/Six-Net-5038-A.pdf) | [Six pages](docs/print/Six-Creases-5038-A.pdf) |
| 5,038 · B | [One page](docs/print/Six-Net-5038-B.pdf) | [Six pages](docs/print/Six-Creases-5038-B.pdf) |
| 5,668 | [One page](docs/print/Six-Net-5668.pdf) | [Six pages](docs/print/Six-Creases-5668.pdf) |
| 7,918 | [One page](docs/print/Six-Net-7918.pdf) | [Six pages](docs/print/Six-Creases-7918.pdf) |
| 19,438 | [One page](docs/print/Six-Net-19438.pdf) | [Six pages](docs/print/Six-Creases-19438.pdf) |

The A3 diagrams divide each long net into strips for printing. On the 5,032- and 5,038-square sheets, shaded ends show the same stretch of paper twice. Count it once when joining the strips.

## Verification

Run these commands from the repository root with Python 3.9 or later. They use only the standard library. Leave assertions enabled.

```sh
python3 verify/verify_5668.py
python3 verify/verify_atlas.py --motion
python3 verify/test_atlas.py
```

The [standalone verifier for 5,668 squares](verify/verify_5668.py) contains its own copy of the row encoding. It propagates ordered vertices, checks the six surface coverings and verifies the marked boundary data in the paper.

The [atlas verifier](verify/verify_atlas.py) reads [the shared data](docs/data/atlas.json). It checks surface coverage, crease positions and hinge orders. With `--motion` it also checks the regions swept by 23,243 quarter-turns. The model uses paper of zero thickness and allows boundary contact at the endpoints of a turn. To check all six nets of area 5,032, run `python3 verify/verify_atlas.py --area 5032 --motion`. To inspect 5,038-square net A, run `python3 verify/verify_atlas.py --id N5038-0001 --motion`. For B, use `N5038-0002`.

To browse locally, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the local site](http://127.0.0.1:8000/?lang=en). The animations use local files. The online links for the paper and checkers point to this repository.

[Jianhua Lin](mailto:hayasi25252@outlook.com) · Independent Researcher · [Changes](CHANGELOG.md)
