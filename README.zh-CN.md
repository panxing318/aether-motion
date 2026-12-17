# Aether Motion

**12 件能亲手改的动态作品。** 转动一圈虹彩金属，让光从日食边缘溢出，或者把自己的名字绕成一圈旋转的字。所有画面都由浏览器实时绘制，点「编辑动效」就可以开始创作。

[进入放映厅](https://panxing318.github.io/aether-motion/) · [浏览作品集](https://panxing318.github.io/aether-motion/#collection) · [打开工作台](https://panxing318.github.io/aether-motion/#studio) · [English](README.md)

[![Prism Fold 虹彩折面](docs/assets/prism.gif)](https://panxing318.github.io/aether-motion/#studio?id=prism-fold&duration=4)

## 从一件作品开始

- [Prism Fold](https://panxing318.github.io/aether-motion/#studio?id=prism-fold&duration=4) 可以改变曲面的弯曲程度和褶皱数量。移动指针，看反光如何沿着折面流动。
- [Totality](https://panxing318.github.io/aether-motion/#studio?id=eclipse) 用径向噪声模拟日冕，试试改变耀斑强度。
- [Type Orbit](https://panxing318.github.io/aether-motion/#studio?id=type-orbit&word=你好世界&format=2) 可以替换环绕文字，做一张竖屏动态海报。
- [Redline](https://panxing318.github.io/aether-motion/#studio?id=pulse-count&target=2026&format=1) 的仪表指针与滚动数字按时间联动，目标值可以自定义。
- [Drift Atlas](https://panxing318.github.io/aether-motion/#studio?id=path-ensemble) 把随机游走的终点汇成直方图，使用的是模拟数据。

在放映厅用左右方向键切换，空格暂停，F 展开，Esc 返回。拖动底部进度条可逐帧查看。作品集支持悬停预览和本地收藏。系统开启减少动态效果后，动画默认暂停。

工作台支持横屏、方形和竖屏，能调节配色、时长、速度和缓动。添加字幕后拖动定位。切换作品会保留当前页面中的编辑。刷新前请复制分享链接，链接会包含输入的文字。复制 TSX 得到的是仓库内组件，复制 AI 提示词在本地完成。

## 输出规格

PNG 保存当前帧，长边 1920 像素。GIF 导出完整片段，长边 640 像素，每秒 15 帧。视频长边 1280 像素，按浏览器编码能力生成 MP4 或 WebM。实时录制帧率取决于设备，导出时请保持标签页可见。临时指针偏移不会写入文件。

Prism Fold、Totality、Blue Hour、Gilded 的播放和导出需要 WebGL 2。其余八件作品用 Canvas 2D 绘制。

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
npm run render -- prism-fold still.png 1.5
npm run render -- '#studio?id=prism-fold&duration=4' prism.gif
```

## 旧版迁移

新版移除了 FX200 目录、FxCanvas、旧渲染器和代码片段生成接口。请改用 MotionScene 与 projectFor。依赖旧接口的项目可以固定到[上一版本](https://github.com/panxing318/aether-motion/tree/aaa39b165fe6803f027a35eef41478b4d4d2b692)。六件早期工作台作品的链接仍可打开，部分作品的视觉设计已经改变。

[React 接入示例](README.md#use-a-scene-in-react) · [设计参考](docs/research.md) · [MIT 许可](LICENSE)
