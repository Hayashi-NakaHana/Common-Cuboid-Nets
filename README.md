# Common Cuboid Nets

[简体中文](readme_zh.md) · [Interactive atlas](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en) · [Six boxes from 5,038 squares](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#six) · [Printable nets](docs/print/) · [5,668-square paper](proofs/Six-Seams-5668.pdf) · [Verification](#verification)

**How many different cuboids can you fold from the same sheet of squares?**

The sheet below folds into a 1 × 1 × 5 cuboid or a 1 × 2 × 3 cuboid. Both use all 22 squares. Move the pointer over the orange square to see where it goes, then rotate either box. On a touch screen, tap a square and drag a box.

[![A net of 22 squares and its two cuboids, with the same square marked in orange.](docs/images/Home.en.png)](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en)

[Play both foldings](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#fold) · [Compare the creases](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#compare) · [Print the 22-square net](docs/print/Common-Cuboid-Nets-22.pdf)

## The atlas

The collection contains **27 nets and 123 verified foldings**. Each net is a disk made of edge-connected unit squares. All shared edges remain attached. Each folded sheet covers a cuboid of positive integer side lengths once, without gaps or overlaps. Permuting the side lengths gives the same cuboid.

| Cuboids per net | Nets | Foldings | Areas in unit squares |
| ---: | ---: | ---: | --- |
| [2](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N22-0001#atlas) | 6 | 12 | 22, 30, 40, 54, 58, 78 |
| [3](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N106-0001#atlas) | 3 | 9 | 106, 532, 1792 |
| [4](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N178-0001#atlas) | 2 | 8 | 178, 532 |
| [5](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N358-0001#atlas) | 2 | 10 | 358, 2128 |
| [6](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001#atlas) | 14 | 84 | 5038 (A and B), 5668 and 11 earlier examples up to 19438 |

For two through five cuboids we choose representatives of known constructions. Compare the [three-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0001#atlas) and [four-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0002#atlas) nets of area 532. Their outlines differ. The six-box collection also records earlier stages of the construction. Counts refer to the foldings supplied with each net.

[Download the illustrated atlas for two to five cuboids](docs/print/Common-Cuboid-Nets-Atlas.pdf) · [Browse the data](docs/data/atlas.json) · [Sources and credits](CREDITS.md)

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

| Net | Entire net | Six crease patterns |
| ---: | --- | --- |
| 5,038 · A | [One page](docs/print/Six-Net-5038-A.pdf) | [Six pages](docs/print/Six-Creases-5038-A.pdf) |
| 5,038 · B | [One page](docs/print/Six-Net-5038-B.pdf) | [Six pages](docs/print/Six-Creases-5038-B.pdf) |
| 5,668 | [One page](docs/print/Six-Net-5668.pdf) | [Six pages](docs/print/Six-Creases-5668.pdf) |
| 7,918 | [One page](docs/print/Six-Net-7918.pdf) | [Six pages](docs/print/Six-Creases-7918.pdf) |
| 19,438 | [One page](docs/print/Six-Net-19438.pdf) | [Six pages](docs/print/Six-Creases-19438.pdf) |

The A3 diagrams divide each long net into strips for printing. On the 5,038-square sheets, shaded ends show the same stretch of paper twice. Count it once when joining the strips.

## Verification

Run these commands from the repository root with Python 3.9 or later. They use only the standard library. Leave assertions enabled.

```sh
python3 verify/verify_5668.py
python3 verify/verify_atlas.py --motion
python3 verify/test_atlas.py
```

The [standalone verifier for 5,668 squares](verify/verify_5668.py) contains its own copy of the row encoding. It propagates ordered vertices, checks the six surface coverings and verifies the marked boundary data in the paper.

The [atlas verifier](verify/verify_atlas.py) reads [the shared data](docs/data/atlas.json). It checks surface coverage, crease positions and hinge orders. With `--motion` it also checks the regions swept by 19,057 quarter-turns. The model uses paper of zero thickness and allows boundary contact at the endpoints of a turn. To inspect net A, run `python3 verify/verify_atlas.py --id N5038-0001 --motion`. For B, use `N5038-0002`.

To browse locally, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the local site](http://127.0.0.1:8000/?lang=en). The animations use local files. The online links for the paper and checkers point to this repository.

[Jianhua Lin](mailto:hayasi25252@outlook.com) · Independent Researcher · [Changes](CHANGELOG.md)
