# Common Cuboid Nets

[简体中文](readme_zh.md) · [Interactive atlas](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en) · [Printable nets](docs/print/) · [Paper](proofs/Six-Seams-5668.pdf) · [Verification](#verification)

**How many different cuboids can you fold from the same sheet of squares?**

The sheet below folds into a 1 × 1 × 5 cuboid or a 1 × 2 × 3 cuboid. Both use all 22 squares. Move the pointer over the orange square to see where it goes, then rotate either box. On a touch screen, tap a square and drag a box.

[![A net of 22 squares and its two cuboids, with the same square marked in orange.](docs/images/Home.en.png)](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en)

[Play both foldings](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#fold) · [Compare the creases](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en#compare) · [Print the 22-square net](docs/print/Common-Cuboid-Nets-22.pdf)

## The atlas

The collection contains **25 nets and 111 verified foldings**. Each net is a disk made of edge-connected unit squares. All shared edges remain attached. Each folded sheet covers a cuboid of positive integer side lengths once, without gaps or overlaps. Permuting the side lengths gives the same cuboid.

| Cuboids per net | Nets | Foldings | Areas in unit squares |
| ---: | ---: | ---: | --- |
| [2](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N22-0001#atlas) | 6 | 12 | 22, 30, 40, 54, 58, 78 |
| [3](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N106-0001#atlas) | 3 | 9 | 106, 532, 1792 |
| [4](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N178-0001#atlas) | 2 | 8 | 178, 532 |
| [5](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N358-0001#atlas) | 2 | 10 | 358, 2128 |
| [6](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001#atlas) | 12 | 72 | 5668 and 11 earlier examples up to 19438 |

For two through five cuboids we choose representatives of known constructions. Compare the [three-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0001#atlas) and [four-box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N532-0002#atlas) nets of area 532. Their outlines differ. The six-box collection also records earlier stages of the construction. Counts refer to the foldings supplied with each net.

[Download the illustrated atlas for two to five cuboids](docs/print/Common-Cuboid-Nets-Atlas.pdf) · [Browse the data](docs/data/atlas.json) · [Sources and credits](CREDITS.md)

## One net for six cuboids

A single sheet of **5,668 squares** folds into the six cuboids below. Select a row to see the corresponding folding. The table follows the order of the printable crease diagrams.

| Side lengths | Volume | Folded unit edges |
| --- | ---: | ---: |
| [1 × 6 × 404](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x6x404#atlas) | 2,424 | 1,064 |
| [1 × 14 × 188](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x14x188#atlas) | 2,632 | 633 |
| [1 × 20 × 134](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x20x134#atlas) | 2,680 | 409 |
| [1 × 26 × 104](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x26x104#atlas) | 2,704 | 404 |
| [1 × 34 × 80](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x34x80#atlas) | 2,720 | 320 |
| [1 × 44 × 62](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5668-0001&box=1x44x62#atlas) | 2,728 | 305 |

Jianhua Lin, [*A common net for six cuboids*](proofs/Six-Seams-5668.pdf). The paper gives the complete row encoding and six surface maps. The construction gives an upper bound of 5,668 on the minimum area. The lower bound in Theorem 2 assumes the specified boundary alignments, steps and seams. The unrestricted minimum remains open.

| Area | Entire net | Six crease patterns |
| ---: | --- | --- |
| 5,668 | [One page](docs/print/Six-Net-5668.pdf) | [Six pages](docs/print/Six-Creases-5668.pdf) |
| 7,918 | [One page](docs/print/Six-Net-7918.pdf) | [Six pages](docs/print/Six-Creases-7918.pdf) |
| 19,438 | [One page](docs/print/Six-Net-19438.pdf) | [Six pages](docs/print/Six-Creases-19438.pdf) |

The A3 sheets divide each long net into sections for printing. The section breaks are layout guides. The original sheet stays connected.

## Verification

Run these commands from the repository root with Python 3.9 or later. They use only the standard library. Leave assertions enabled.

```sh
python3 verify/verify_5668.py
python3 verify/verify_atlas.py --motion
python3 verify/test_atlas.py
```

The [standalone verifier](verify/verify_5668.py) contains its own copy of the row encoding. It propagates ordered vertices, checks the six surface coverings and verifies the marked boundary data in the paper.

The [atlas verifier](verify/verify_atlas.py) reads [the shared data](docs/data/atlas.json). It checks surface coverage, crease positions and hinge orders. With `--motion` it also checks the regions swept by 17,683 quarter-turns. The model uses paper of zero thickness and allows boundary contact at the endpoints of a turn. To inspect one record, use `python3 verify/verify_atlas.py --id N5668-0001 --motion`.

To browse locally, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the local site](http://127.0.0.1:8000/?lang=en). The animations use local files. The online links for the paper and checkers point to this repository.

[Jianhua Lin](mailto:hayasi25252@outlook.com) · Independent Researcher · [Changes](CHANGELOG.md)
