# Aether Motion

**80 件可编辑的动效作品，一个浏览器工作台。** 输入一句话做成动态海报，转动三维雕塑观察反光，或用自己的任务数据回放多条并行执行轨迹。可直接导出离线 HTML、视频和 GIF，也可以取用 React 与 TypeScript 源码。

[编辑动态文字](https://panxing318.github.io/aether-motion/#studio?id=banner&word=灵感) · [浏览 80 件作品](https://panxing318.github.io/aether-motion/#collection) · [逐件查看源码](docs/catalog.md) · [English](README.md)

[![六件由项目实时渲染的作品](docs/assets/reel.gif)](https://panxing318.github.io/aether-motion/)

## 从作品开始

| [Lotus Engine](https://panxing318.github.io/aether-motion/#studio?id=lotus-engine) | [Dune Sea](https://panxing318.github.io/aether-motion/#studio?id=heat-haze) | [Medusa](https://panxing318.github.io/aether-motion/#studio?id=medusa) |
| --- | --- | --- |
| [![Lotus Engine](public/art/lotus-engine.jpg)](https://panxing318.github.io/aether-motion/#studio?id=lotus-engine) | [![Dune Sea](public/art/heat-haze.jpg)](https://panxing318.github.io/aether-motion/#studio?id=heat-haze) | [![Medusa](public/art/medusa.jpg)](https://panxing318.github.io/aether-motion/#studio?id=medusa) |
| [Scanline](https://panxing318.github.io/aether-motion/#studio?id=type-scan) | [Fourth Axis](https://panxing318.github.io/aether-motion/#studio?id=tesseract) | [Delegation](https://panxing318.github.io/aether-motion/#studio?id=agent-tree) |
| [![Scanline](public/art/type-scan.jpg)](https://panxing318.github.io/aether-motion/#studio?id=type-scan) | [![Fourth Axis](public/art/tesseract.jpg)](https://panxing318.github.io/aether-motion/#studio?id=tesseract) | [![Delegation](public/art/agent-tree.jpg)](https://panxing318.github.io/aether-motion/#studio?id=agent-tree) |
| [Signal Recovery](https://panxing318.github.io/aether-motion/#studio?id=kalman) | [Petrol](https://panxing318.github.io/aether-motion/#studio?id=melt) | [Cassini](https://panxing318.github.io/aether-motion/#studio?id=saturn) |
| [![Signal Recovery](public/art/kalman.jpg)](https://panxing318.github.io/aether-motion/#studio?id=kalman) | [![Petrol](public/art/melt.jpg)](https://panxing318.github.io/aether-motion/#studio?id=melt) | [![Cassini](public/art/saturn.jpg)](https://panxing318.github.io/aether-motion/#studio?id=saturn) |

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
