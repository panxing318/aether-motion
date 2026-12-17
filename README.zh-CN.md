# Aether Motion

在浏览器里做动效，也可以把同一个项目交给编码助手渲染。

[打开工作台](https://panxing318.github.io/aether-motion/#studio) · [浏览 200 个特效](https://panxing318.github.io/aether-motion/#fx200) · [English](README.md)

![工作台里的 Blue Orbit](docs/assets/studio.jpg)

## 从一个可以改的例子开始

- [Solar Weave](https://panxing318.github.io/aether-motion/#studio?id=solar-weave&duration=3) 用参数曲线编织光带。拖动时间轴选一帧，点击 PNG 导出。
- [Pulse Count](https://panxing318.github.io/aether-motion/#studio?id=pulse-count&target=12480&format=1&duration=3) 从 0 跳到 12,480。修改目标值和缓动曲线，可以做成数字海报。
- [Blue Orbit](https://panxing318.github.io/aether-motion/#studio?id=blue-orbit&format=2&text=ORBIT) 是竖屏粒子球。拖动画布上的文字，或用 X、Y 滑杆定位。

原有 200 个预设和 6 个新场景都能进入工作台。还可以查看 8 个 React 交互组件的实现。支持中、英、日、西四种界面语言。

分享链接包含配置和文字，拿到链接的人可以读取。请勿放入私密信息。复制 TSX 得到的是仓库内可用的组件，依赖本项目源码。复制 AI 提示词不会调用在线模型。

## 本地运行

需要 Node.js 20.19+ 或 22.12+ 和 npm。

```sh
git clone https://github.com/panxing318/aether-motion.git
cd aether-motion
npm ci
npm run dev
```

## 命令行渲染

本机需安装 Chrome，也可以通过环境变量 `CHROME_PATH` 指定 Chromium 可执行文件。目标文件不能已存在。

```sh
npm run render -- --list
npm run render -- solar-weave still.png 1.5
npm run render -- '#studio?id=blue-orbit&format=2&duration=3&text=ORBIT' orbit.gif
```

PNG 长边 1920 像素，GIF 长边 640 像素、每秒 15 帧。视频长边 1280 像素，按浏览器编码能力使用 MP4 或 WebM。视频为实时录制，实际帧率取决于设备。导出时保持标签页可见。预览里的临时鼠标偏移不会写入文件。某些场景在循环处会跳回开头。

[MIT 许可](LICENSE) · [第三方说明](NOTICE.md) · [参与贡献](CONTRIBUTING.md)
