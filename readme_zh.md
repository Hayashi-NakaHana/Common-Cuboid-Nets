# 长方体公共展开图

[English](README.md) · [交互图鉴](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh) · [5,038 格六重纸样](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh#six) · [打印图纸](docs/print/) · [5,668 格英文论文](proofs/Six-Seams-5668.pdf) · [独立验证](#独立验证)

**同一张由 22 个方格拼成的展开图，能折成几种不同的长方体？**

把下面的纸样折起来，可以得到一个 1 × 1 × 5 的细长盒子。摊平后换几条折痕，又能折成一个 1 × 2 × 3 的盒子。两次都恰好用完 22 格纸，体积却从 5 变成了 6。

[![同一张 22 格展开图和两种长方体。橙色标出同一个方格。](docs/images/Home.zh.png)](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh)

将鼠标移到任意一格纸上，看看它在两个盒子上分别落在哪里。按住盒子拖动，可以转到背面。手机上轻点方格即可选中。

[播放两种折法](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh#fold) · [比较折痕](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh#compare) · [打印 22 格纸样](docs/print/Common-Cuboid-Nets-22.pdf)

## 纸样图鉴

现收录 **27 张纸样、123 种经过核验的折法**。纸样由单位方格沿边连成，没有孔洞，内部共边全部保留。折叠后，纸张恰好覆盖长方体的每一个表面格一次。三条边长均为正整数，调换长、宽、高的次序仍算同一个长方体。

| 重数 | 纸样数 | 折法数 | 纸样面积 |
| --- | ---: | ---: | --- |
| [二重](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N22-0001#atlas) | 6 | 12 | 22、30、40、54、58、78 |
| [三重](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N106-0001#atlas) | 3 | 9 | 106、532、1792 |
| [四重](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N178-0001#atlas) | 2 | 8 | 178、532 |
| [五重](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N358-0001#atlas) | 2 | 10 | 358、2128 |
| [六重](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001#atlas) | 14 | 84 | 5038（A、B）、5668 及另外 11 张历史纸样，最大为 19438 |

二至五重按已知构造族选取代表。面积同为 532 格的[三重纸样](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N532-0001#atlas)和[四重纸样](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N532-0002#atlas)有不同的轮廓。六重部分保留了构造过程中的历史记录。表中重数按已经验证并收录的折法计数。

[二至五重折痕图鉴](docs/print/Common-Cuboid-Nets-Atlas.pdf) · [纸样与动作数据](docs/data/atlas.json) · [来源与署名](CREDITS.md)

## 两张 5,038 格的纸样，同样的六个长方体

[纸样 A](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001#atlas) 和[纸样 B](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002#atlas) 各比早期的 5,668 格纸样少用 **630 格**。A 的周长为 4,148，B 的周长为 4,136。因此，无论怎样平移、旋转或翻面，两张纸样都不能重合。

两张纸样都能折成下表中的六个长方体。点击 A、B 两列的数字，可以查看对应的折法。切换 A、B 时，图鉴会保留选定的长方体尺寸。

| 尺寸 | 体积 | A 折起的单位边数 | B 折起的单位边数 |
| --- | ---: | ---: | ---: |
| 1 × 7 × 314 | 2,198 | [801](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x7x314#atlas) | [878](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x7x314#atlas) |
| 1 × 20 × 119 | 2,380 | [468](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x20x119#atlas) | [477](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x20x119#atlas) |
| 1 × 23 × 104 | 2,392 | [344](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x23x104#atlas) | [364](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x23x104#atlas) |
| 1 × 34 × 71 | 2,414 | [325](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x34x71#atlas) | [338](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x34x71#atlas) |
| 1 × 39 × 62 | 2,418 | [277](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x39x62#atlas) | [297](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x39x62#atlas) |
| 1 × 44 × 55 | 2,420 | [309](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0001&box=1x44x55#atlas) | [320](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5038-0002&box=1x44x55#atlas) |

六种折法在 A 上共需转动 663 次，在 B 上共需转动 711 次。一次转动可沿多条共线的单位边同时进行。两张纸样都通过了表面覆盖和连续转动核验，未主张面积最小。

## 早期的 5,668 格构造

下面六个长方体都能由同一张 **5,668 格**的纸折成。点击尺寸即可播放相应的折法。排列次序与六页折痕图一致。

| 尺寸 | 体积 | 折起的单位边数 |
| --- | ---: | ---: |
| [1 × 6 × 404](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x6x404#atlas) | 2,424 | 1,064 |
| [1 × 14 × 188](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x14x188#atlas) | 2,632 | 633 |
| [1 × 20 × 134](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x20x134#atlas) | 2,680 | 409 |
| [1 × 26 × 104](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x26x104#atlas) | 2,704 | 404 |
| [1 × 34 × 80](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x34x80#atlas) | 2,720 | 320 |
| [1 × 44 × 62](https://hayashi-nakahana.github.io/Common-Cuboid-Nets/?lang=zh&net=N5668-0001&box=1x44x62#atlas) | 2,728 | 305 |

林建华的英文论文 [*A common net for six cuboids*](proofs/Six-Seams-5668.pdf) 给出了完整的纸样编码和六种表面覆盖。定理 2 的下界以保留指定的边线对齐、台阶和接缝为条件，适用范围限于论文研究的构造。

## 六重展开图与折痕图

| 纸样 | 完整展开图 | 六种折痕图 |
| ---: | --- | --- |
| 5,038 · A | [一页](docs/print/Six-Net-5038-A.pdf) | [六页](docs/print/Six-Creases-5038-A.pdf) |
| 5,038 · B | [一页](docs/print/Six-Net-5038-B.pdf) | [六页](docs/print/Six-Creases-5038-B.pdf) |
| 5,668 | [一页](docs/print/Six-Net-5668.pdf) | [六页](docs/print/Six-Creases-5668.pdf) |
| 7,918 | [一页](docs/print/Six-Net-7918.pdf) | [六页](docs/print/Six-Creases-7918.pdf) |
| 19,438 | [一页](docs/print/Six-Net-19438.pdf) | [六页](docs/print/Six-Creases-19438.pdf) |

A3 图纸将长纸样分段排版。5,038 格图纸上相邻两行的浅绿色底纹表示同一段纸，拼接时只计一次。

## 独立验证

从仓库根目录运行以下命令。使用 Python 3.9 或更新版本，只需标准库，运行时请保留断言。

```sh
python3 verify/verify_5668.py
python3 verify/verify_atlas.py --motion
python3 verify/test_atlas.py
```

[5,668 格独立验证器](verify/verify_5668.py) 内含完整的纸样编码，可以单独运行。它从一个方格的四个顶点出发，沿共边确定其余方格的位置，核对六种表面覆盖和论文中标出的边界条件。

[图鉴验证器](verify/verify_atlas.py) 从[纸样数据](docs/data/atlas.json)读取每个方格的位置，检查表面覆盖、折痕位置与转轴次序。加上 `--motion` 还会核对 19,057 次转动扫过的区域。模型假设纸张厚度为零，允许一次转动的起点和终点发生边界接触。单独核验纸样 A 可运行 `python3 verify/verify_atlas.py --id N5038-0001 --motion`，核验 B 时将编号换成 `N5038-0002`。

在本地浏览时，运行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs`，然后打开[本地网页](http://127.0.0.1:8000/?lang=zh)。动画从本地读取纸样，论文和验证器的在线下载链接指向本仓库。

[林建华（Jianhua Lin）](mailto:hayasi25252@outlook.com) · 独立研究者 · [更新记录](CHANGELOG.md)
