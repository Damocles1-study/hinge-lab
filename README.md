# 合页 · 洄湾夜场

**[进夜场](https://damocles1-study.github.io/hinge-lab/)** · [直接去反例书房](https://damocles1-study.github.io/hinge-lab/#study) · [下载离线版](https://github.com/Damocles1-study/hinge-lab/releases/download/v0.1.0-preview.1/Hinge-Lab.zip) · [核对版本](https://github.com/Damocles1-study/hinge-lab/releases/tag/v0.1.0-preview.1)

这是一本可以改条件的谜题册。一张票串起几段小实验。改动一条路，看看自己还能不能赶上最后一班船。换一盏灯，再回头检查纸面上的划痕。

[![洄湾夜场，18 时 07 分出发，18 时 16 分才到码头](docs/screenshots/arrival.jpg)](https://damocles1-study.github.io/hinge-lab/#bay)

*18:15 停止检票。图里的侧廊还有路可走，抵达时间却晚了一分钟。试着把出发时间提前。*

## 两条路为什么会一起断

打开[反例书房](https://damocles1-study.github.io/hinge-lab/#study)，保留原路，先断开 AX，再关掉中门 X。两条路线可以各走各的边，却同时经过中间那个点。拆掉一条边和关掉一扇门，结果并不一样。

[![关掉中门，能通行的路径归零](docs/screenshots/blocked.jpg)](https://damocles1-study.github.io/hinge-lab/#study)

*加一条不经过 X 的侧廊，看看「边不重复」「内部点不交」和「最大流」分别怎样变。然后再去洄湾核对到达时间。*

## 光换了，门槛还能照用吗

[借光馆](https://damocles1-study.github.io/hinge-lab/#light)里有八张合成试片。先固定门槛 48，再换侧光。3 号的亮斑和 6 号的划痕得分不再按原来的次序排列。

[![侧光下的 3 号和 6 号试片分别为 38 和 55](docs/screenshots/glare.jpg)](https://damocles1-study.github.io/hinge-lab/#light)

*分数来自预置的教学表。试片不能代替光学测量。也可以去[错版社](https://damocles1-study.github.io/hinge-lab/#print)，挪一挪套印的位置。*

## 把这一局带走

[到渡口](https://damocles1-study.github.io/hinge-lab/#port)，复制短码，换一台设备粘贴并预览。确认后再翻到下一页。短码只带这组条件，不传文件或个人记录。

[![渡口里先预览另一张票，再决定是否采用](docs/screenshots/ticket.jpg)](https://damocles1-study.github.io/hinge-lab/#port)

*输入 `H1-11000-048-54`。新票与手里的票并排核对，预览不会立刻覆盖当前选择。*

## 断网也能对答案

完整解压预览包，双击 `index.html`。示例里的 `复算.py` 可单独使用 Python 3 在终端计算回执。两种实现各自重算可走路线、容量、到达时间和试片判断，票面数字只用于防抄错。

下列命令已在 Node.js 24 和 Python 3 上验证，不依赖第三方包。工坊会同时生成页面内实际使用的场景与标记，构建输出不额外入库。

```sh
node 工坊/build.cjs
node 验收/contract.cjs
node 验收/desk.cjs
python3 -B 随行/复算.py H1-11111-048-86
node 工坊/带票.cjs H1-11111-048-86
```

[交叉检查](验收/contract.cjs)遍历 16,362 种有效组合，逐项比较 JavaScript 和 Python 回执。[会话检查](验收/desk.cjs)覆盖恢复、撤销和重载。它会在临时目录从零生成一张票，检查重复生成和同名文件保护，不读取已保存的票。最后一条命令在 `随行` 生成带票网页，只接受[这一版的页面摘要](验收/证据/本版.sha256)。有意改动页面后，应先复验再更新记录。

项目借助 AI 开发。路线、班次、试片与纸样都是虚构的练习材料。

## 少画两站，中门还在吗？

回到[反例书房](https://damocles1-study.github.io/hinge-lab/#study)，选「原路」和「畅通」。把从 S 经 B 到 X、从 X 经 D 到 T 的两段直路各并成一条边，再把中门 X 改叫 B。图上只剩五个点。

现在可以同时走 `SBT` 和 `SABCT`。它们没有共用一条边，却都经过 B。关掉 B，两条路一起断。这里比较的是能不能通过，原来的分钟数不参与计算。

在仓库根目录运行[五点图实验](experiments/five_nodes.py)，可以找出这个例子，再用[交叉检查](experiments/check.cjs)核对网页的畅通、关门和断路三种状态。

```sh
python3 -I -B experiments/five_nodes.py
node experiments/check.cjs
```

第一个命令只需 Python 3.8 或更高版本的标准库。程序让 12 条候选有向边各自出现或消失，逐图核对简单路径、删边、删点与单位容量最大流。**4,096 张图中有 48 张**和中门一样，能找出两条边不重复的路线，却找不到两条连中间站都不同的路线。

范围限定为五个有标号的点，允许中间站之间有往返边，无自环、重边、进入 S 的边、离开 T 的边或 S 到 T 的直达边。这个结果只覆盖上述图族。脚本随仓库源码提供，原离线预览包不含这项实验。
