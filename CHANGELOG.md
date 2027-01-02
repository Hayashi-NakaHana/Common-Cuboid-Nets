# Changelog

## 2027-01-02

### Inspect a fold

- Added a [fixed view of the finished box](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006&box=2x43x54&step=30&cell=1935&view=box#foldDesk) and numbered creases to all 159 atlas foldings. Very slender boxes have a synchronized close-up.
- Select a crease to pause at 45°, replay a single turn, or track a square by number. A link to a selected step opens the same net, box, square and camera view in either language.
- Kept the draggable overview and the original folding orders. The player now identifies each step from the unit edges connecting the two hinged panels.

### Six nets of 5,032 squares

- Published [all six nets](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5032-0006#six) with 36 animations. The atlas now contains 33 nets and 159 foldings.
- Added [six seven-page PDFs](docs/print/) with a link from each diagram to the corresponding animation. The interactive comparison opens on F and keeps the selected dimensions as you switch between nets.
- Verified all 4,186 quarter-turns with the atlas checker. Run `python3 verify/verify_atlas.py --area 5032 --motion` to repeat the checks.

### Two nets of 5,038 squares

- Added two 5,038-square nets, [A](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001#atlas) and [B](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0002#atlas), for the same six cuboids. This brought the atlas to 27 nets and 123 foldings.
- Added a [six-box comparison](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=en&net=N5038-0001#six) with previews, perimeters and links to the animations. Switching between A and B keeps the selected dimensions.
- Published A3 outlines and six crease pages per net in [the print collection](docs/print/). The earlier paper and its standalone verifier still refer to 5,668 squares.
- Checked the 1,374 new quarter-turns with the existing motion verifier. Added regression tests for the outlines, dimensions, creases and folding paths of both nets.

## 2026-12-31

- Published the bilingual atlas with 25 nets and 111 foldings. The opening example tracks one of 22 squares through two cuboids.
- Included 13 examples for two through five cuboids, one six-box net of area 5,668 and 11 earlier six-box constructions.
- Added the [22-square printout](docs/print/Common-Cuboid-Nets-22.pdf), the [illustrated atlas](docs/print/Common-Cuboid-Nets-Atlas.pdf) and paired outline and crease PDFs for areas 5,668, 7,918 and 19,438.
- Added the English paper [*A common net for six cuboids*](proofs/Six-Seams-5668.pdf), including the row encoding and the area bound for prescribed boundary data.
- Included a self-contained six-box verifier, an atlas verifier for static coverage and motion, and regression tests.
