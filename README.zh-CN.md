[![Aether Motion • Animated SVG covers for GitHub](docs/covers/torus.svg)](https://panxing318.github.io/aether-motion/#covers)

**[制作 GitHub 动态封面 ↗](https://panxing318.github.io/aether-motion/#covers)** · [12 款示例](docs/covers.md) · [80 件网页动效](https://panxing318.github.io/aether-motion/#collection) · [下载](https://github.com/panxing318/aether-motion/releases/latest) · [English](README.md)

# Aether Motion

把仓库名做成一张会动的 SVG。上面的封面就是本项目生成的，大小约 12 KB。文件包含动画和编辑参数，无需 JavaScript、外部字体或在线渲染服务。

## 放进自己的 README

1. [进入封面编辑器](https://panxing318.github.io/aether-motion/#covers)，输入标题，或点击「导入仓库」粘贴公开 GitHub 仓库地址。
2. 选择设计、配色、字体和速度，点击「下载 SVG」。
3. 把 `cover.svg` 和 `README.md` 放在同一目录提交，再把编辑器生成的 Markdown 粘贴到 README 中。

```md
![我的项目](./cover.svg)
```

点击示例就能编辑。

| [![Summit](docs/covers/summit.svg)](https://panxing318.github.io/aether-motion/#covers?design=summit&color=ember&title=Basecamp&subtitle=An+offline+guide+to+the+trails&label=FIELD+NOTES+++%2F+++VOL.+04&font=Serif&speed=1&flip=false) | [![Tide](docs/covers/tide.svg)](https://panxing318.github.io/aether-motion/#covers?design=tide&color=ion&title=%E6%BD%AE%E6%B1%90&subtitle=%E8%AE%A9%E6%AF%8F%E4%B8%80%E8%A1%8C%E4%BB%A3%E7%A0%81%E9%83%BD%E6%9C%89%E8%87%AA%E5%B7%B1%E7%9A%84%E8%8A%82%E5%A5%8F&label=%E5%BC%80%E6%BA%90%E9%A1%B9%E7%9B%AE+++%2F+++%E5%89%8D%E7%AB%AF&font=Serif&speed=1&flip=false) |
| --- | --- |
| [![Mosaic](docs/covers/mosaic.svg)](https://panxing318.github.io/aether-motion/#covers?design=mosaic&color=pearl&title=Shape+Kit&subtitle=Components+for+playful+interfaces&label=DESIGN+SYSTEM&font=Sans&speed=1&flip=false) | [![Sundown](docs/covers/sundown.svg)](https://panxing318.github.io/aether-motion/#covers?design=sundown&color=ember&title=Night+Drive&subtitle=A+small+radio+for+the+open+road&label=SYNTH+++%2F+++LIVE&font=Sans&speed=1&flip=false) |

下次把导出的文件拖回预览区，或点击「打开 SVG」继续编辑。还可以下载 [单文件离线编辑器](https://github.com/panxing318/aether-motion/releases/download/v0.5.0/cover-maker.html)，在电脑上用浏览器打开。

渲染在本地完成。主动导入公开仓库时会向 GitHub 请求资料。导出文件和分享链接含有输入的文字，请勿填写敏感信息。支持减少动态效果的查看器会暂停播放，部分查看器只显示首帧。可选择「静态」导出无动画封面。

## 命令行

下载 [aether-cover.mjs](https://github.com/panxing318/aether-motion/releases/download/v0.5.0/aether-cover.mjs)，使用 Node.js 20.19+ 或 22.12+ 运行。无需安装其他依赖。

```sh
node aether-cover.mjs --title "潮汐" --subtitle "让代码流动起来" --design tide
node aether-cover.mjs --from cover.svg --color glacier -o alternate.svg
node aether-cover.mjs --package package.json --design stack -o package-cover.svg
node aether-cover.mjs --list
```

默认不覆盖已有文件。明确需要替换文件时传入 `--force`。在本仓库运行 `npm ci` 后也可以直接用 `npm run cover -- --title "潮汐"`。

## 两行代码嵌入网页

在普通 HTML 页面粘贴下面两行，或从[工作台](https://panxing318.github.io/aether-motion/#studio?id=medusa)编辑场景并复制嵌入代码。

```html
<script defer src="https://panxing318.github.io/aether-motion/embed.js"></script>
<aether-motion scene="medusa" controls></aether-motion>
```

[![六件网页动效](docs/assets/reel.gif)](https://panxing318.github.io/aether-motion/#showcase)

[嵌入参数](docs/embed.md) · [逐件查看源码](docs/catalog.md) · [React 组件安装](README.md#use-the-library-in-your-own-project)

作品集支持搜索、分类、悬停预览和本地收藏。七个分类包括三维雕塑 12 件、光影 13 件、粒子 9 件、动态排版 12 件、几何与物理 13 件、数据模型 11 件、智能体界面 10 件。数据模型采用模拟数据。智能体作品演示任务的执行过程，无需连接 AI 服务。

在放映厅用左右方向键切换，空格暂停，F 展开，Esc 返回。拖动底部进度条可逐帧查看。系统开启减少动态效果后，动画默认暂停。

工作台支持横屏、方形和竖屏，能调节配色、时长、速度和缓动。添加字幕后拖动定位。切换作品会保留当前页面中的编辑。刷新前请复制分享链接，链接会包含输入的文字。复制 TSX 得到的是仓库内组件，复制 AI 提示词在本地完成。

## 输出规格

HTML 将设置和播放器打包在一个文件里，断网后也能打开和暂停。PNG 保存当前帧，长边 1920 像素。GIF 导出完整片段，长边 640 像素，每秒 15 帧。视频长边 1280 像素，按浏览器编码能力生成 MP4 或 WebM。实时录制帧率取决于设备，导出时请保持标签页可见。临时指针偏移不会写入文件。

24 件作品需要 WebGL 2，其余 56 件使用 Canvas 2D。每件作品的渲染要求和源码可查阅[完整目录](docs/catalog.md)。

## 本地开发与命令行渲染

使用 Node.js 20.19+ 或 22.12+ 和 npm。

```sh
git clone https://github.com/panxing318/aether-motion.git
cd aether-motion
npm ci
npm run dev
```

命令行渲染需要安装 Chrome，也可以用环境变量 `CHROME_PATH` 指向 Chromium。请使用尚不存在的输出文件名。

```sh
npm run render -- --list
npm run render -- medusa animation.html
npm run render -- black-hole still.png 1.5
npm run render -- '#studio?id=prism-fold&duration=4' prism.gif
```

## 在自己的项目中使用

[机器可读目录](https://panxing318.github.io/aether-motion/scenes.json)列出全部作品 ID、预览图、工作台链接和源码位置。[React 示例](README.md#use-a-scene-in-react)可直接放进仓库。在项目根目录运行 `npm run build:lib` 和 `npm pack` 可以生成供另一个项目安装的本地包。

要回放真实任务，将时间统一换算成从零开始的毫秒数。以下示例绘制第 180 毫秒的状态。每个轨道使用一个名称，轨道编号为 0 至 15。

```ts
import { drawAgentTrace } from './src/index';

const canvas = document.querySelector('canvas')!;
drawAgentTrace(canvas.getContext('2d')!, [
  { name: '检索', start: 0, end: 230, lane: 0 },
  { name: '读取', start: 90, end: 350, lane: 1 },
], 180);
```

[十个数学模型](src/works/models.ts)与[单元测试](src/works/models.test.ts)可以独立阅读。运行 `npm run test:scenes` 会在本机 Chrome 中逐件检查三种画幅的运动、画面差异和回放一致性。

## 旧版迁移

新版移除了 FX200 目录、FxCanvas、旧渲染器和代码片段生成接口。请改用 MotionScene 与 projectFor。依赖旧接口的项目可以固定到[上一版本](https://github.com/panxing318/aether-motion/tree/aaa39b165fe6803f027a35eef41478b4d4d2b692)。六件早期工作台作品的链接仍可打开，部分作品的视觉设计已经改变。

[React 接入示例](README.md#use-a-scene-in-react) · [设计参考](docs/research.md) · [MIT 许可](LICENSE)
