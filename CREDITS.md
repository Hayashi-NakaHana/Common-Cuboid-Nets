# Sources and credits

Jianhua Lin (林建华), Independent Researcher, [hayasi25252@outlook.com](mailto:hayasi25252@outlook.com). The six-cuboid constructions, paper, presentation, diagrams, and independent verification tools are part of this project. The two- through five-cuboid examples draw on the sources below.

## Nets

Each identifier in [the atlas](docs/data/atlas.json) refers to one planar outline. The suffix distinguishes different nets of the same area. The dimensions, crease masks and folding orders of a record use the same order throughout.

| Atlas identifier | Source and use |
| --- | --- |
| N22-0001 | Redrawn from the [worked example](https://github.com/LongQianQL/CADE30-BoxUnfoldings/blob/4b30806f15b435e6a439c7508d9f7f4e5bc44728/README.md#basic-usage) of Long Qian, Eric Wang, Bernardo Subercaseaux and Marijn J. H. Heule. Their [Table 4](https://arxiv.org/pdf/2506.01079#page=13) distinguishes simple, touching and overlapping solutions. |
| N30-0001, N40-0001 | Obtained with the [encoding](https://github.com/LongQianQL/CADE30-BoxUnfoldings/tree/4b30806f15b435e6a439c7508d9f7f4e5bc44728) accompanying Qian et al., [*Unfolding Boxes with Local Constraints*](https://arxiv.org/abs/2506.01079). |
| N54-0001, N106-0001 | The construction by four-square layers and the example in Figure 3 of Erik D. Demaine et al., [*Polyomino Nets Covering Three Different Boxes of Area 106 and Related Results*](https://arxiv.org/abs/2608.19910). |
| N58-0001, N78-0001 | The stretch and spiral constructions in Theorem 4, Figures 6 and 7 of Jun Mitani and Ryuhei Uehara, [*Polygons Folding to Plural Incongruent Orthogonal Boxes*](https://www.jaist.ac.jp/~uehara/etc/origami/nets/cccg08-long.pdf). |
| N532-0001, N1792-0001 | Figures 8 and 2, respectively, of Toshihiro Shirakawa and Ryuhei Uehara, [*Common Developments of Three Different Orthogonal Boxes*](https://2012.cccg.ca/papers/paper3.pdf). |
| N178-0001, N358-0001 | Figures 6 and 8 of Erik D. Demaine, Toshihiro Shirakawa, Conner Silverstein, Reed Silverstein, Michael Tardibuono and Ryuhei Uehara, [*Polyominoes Folding into Four and Five Distinct Boxes*](https://arxiv.org/abs/2611.04246). |
| N532-0002, N2128-0001 | Coordinates by Reed Silverstein and Conner Silverstein, from the [four-box net](https://github.com/Sprite143/four-box-net-532/tree/d3e8bcaddaa1b29e4b30d2d0832a91a329098d70) and the [five-box net](https://github.com/Sprite143/five-box-net-2128/tree/6de3681b684761f4ae351790444ec08411119cb1). Both datasets are distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The coordinates were converted to row intervals. The crease locations and folding orders were recomputed, and the drawings and animations were made for this atlas. |
| N5032-0001 through N5032-0006 | Jianhua Lin, nets A through F. The construction builds on his diagonal strips and draws on [Galen Pickard’s six-box examples](https://galenpickard.github.io/six-box-nets/) for seam placement and the common thickness. Each record contains its own outline, six surface maps, crease patterns and folding orders. |
| N5038-0001, N5038-0002 | Jianhua Lin, nets A and B. Both use the six target dimensions of Galen Pickard’s [5,038-square examples](https://galenpickard.github.io/six-box-nets/). The two outlines, crease diagrams and motion sequences in this atlas were computed for this project. |
| N5668-0001 and the eleven larger six-box nets | Jianhua Lin. The record N5668-0001 is documented in [*A common net for six cuboids*](proofs/Six-Seams-5668.pdf). The other eleven records document earlier examples. |

For 5,032 squares, A through D come from a local search over seam arrangements. E uses the seam order of a 5,038-square example by Pickard with a new choice of squares. F retains 5,003 squares of B and replaces 29. All six nets fold into the same cuboids as Pickard’s [5,032-square Joined runs](https://galenpickard.github.io/six-box-nets/nets/5032-joined-runs-squares.csv). His net has perimeter 4,112. The perimeters of A through F are 4,300, 4,312, 4,444, 4,348, 4,162 and 4,254. The area bound is unchanged.

The four 5,038-square outlines can be distinguished by their perimeters. Counting exposed unit edges gives 4,148 for A and 4,136 for B. The same count gives 4,294 for Pickard’s [Joined runs](https://galenpickard.github.io/six-box-nets/nets/5038-joined-runs-squares.csv) and 4,372 for [Turning tabs](https://galenpickard.github.io/six-box-nets/nets/5038-turning-tabs-squares.csv). These differences establish noncongruence of the outlines. They do not classify construction families.

The six-box paper uses the order of its Table 1. For comparison, the printable crease sheets and the atlas list the cuboids in order of increasing second side. Paper indices 1 through 6 correspond to crease pages 3, 1, 4, 5, 6 and 2. The paper draws the positive vertical axis upwards. The viewer displays rows downwards, which reflects the drawing without changing its adjacencies.

## Folding viewer

The fixed view of the target box and the numbered creases draw inspiration from [Galen Pickard’s folding viewer](https://galenpickard.github.io/six-box-nets/six-box-explorer.html). This atlas computes each crease from its own panel geometry and folding order. The overview, step controls, close-ups and square tracking use the same cell indices.

## Typography

The printable sheets and paper were typeset with LuaLaTeX. The English text is set in TeX Gyre Pagella and the mathematical notation in Euler Math.

| Files in [docs/fonts/](docs/fonts/) | Sources and notices |
| --- | --- |
| `texgyrepagella-*.otf` | TeX Gyre Pagella by Bogusław Jackowski, Janusz M. Nowacki, Piotr Pianowski and Piotr Strzelczyk. [Font information](docs/fonts/README-TeX-Gyre-Pagella.txt), [manifest](docs/fonts/MANIFEST-TeX-Gyre-Pagella.txt) and [GUST Font License](docs/fonts/GUST-FONT-LICENSE.txt). |
| `Euler-Math.woff2` | [Euler Math](docs/fonts/Euler-Math.txt), American Mathematical Society, Khaled Hosny and Daniel Flipo. [SIL Open Font License 1.1](docs/fonts/OFL.txt). |
| `NetTitle.woff2`, `NetGuide.woff2` | Renamed web subsets of Adobe [Source Han Serif CN SemiBold](docs/fonts/Serif.txt) and [Source Han Sans CN Regular](docs/fonts/SansR.txt), distributed under the [SIL Open Font License 1.1](docs/fonts/OFL.txt). |
| `NetReading.woff2` | Renamed web subset of [LXGW ZhiSong MN](docs/fonts/zhi.txt) by LXGW, derived from IPA fonts. Distributed under the [IPA Font License Agreement v1.0](docs/fonts/IPA.md). |

The web subsets contain the characters used by the site. To replace NetReading with the original IPA Mincho, obtain `ipam.ttf` from the [IPA font distribution](https://moji.or.jp/ipafont/), place it in `docs/fonts/` and replace `url(../fonts/NetReading.woff2)` with `url(../fonts/ipam.ttf)` in [the stylesheet](docs/assets/style.css). The data and typefaces listed above retain their respective terms.
