# HTML to MP4

在 Windows 上用 Playwright 驱动 Edge 或 Chrome，逐帧读取 HTML 动画中的 Canvas，交给 FFmpeg 编码为 H.264 MP4。有背景音乐时输出 AAC 音轨。默认 1920×1080、60 FPS。

## 运行示例

安装 Node.js 20 或更高版本和 Edge 或 Chrome。在项目根目录打开 PowerShell，运行以下命令。

```powershell
npm.cmd ci
@'
const shots = [{seconds: 5, paint(u) {
  g.fillStyle = '#102040';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#fec860';
  g.fillRect(100 + 200 * u, H / 2 - 50, 100, 100);
}}];
'@ | Set-Content -Encoding UTF8 stories/sample.js
node scripts/build.cjs stories/sample.js
node scripts/validate.cjs sample.html
node scripts/renderer.cjs --preview sample.html
```

构建后的独立网页在 animations，分镜图和视频在 output。预览默认最多导出前 10 秒。去掉 --preview 即可导出全片。成片重名时自动另存。

也可以双击「安装环境.cmd」，然后把自己的动画放进 animations。双击「预览视频.cmd」或「生成视频.cmd」会处理目录下所有 HTML 文件。

## 接入已有动画

工具只录制画布内容。普通网页、DOM、CSS 动画和播放器按钮不会自动进入视频。仅打开可信的本地文件。画布首选 id 为 film，宽高比须与输出一致。页面需提供按秒定位的绘制函数，例如下面这个 5 秒动画。

```html
<canvas id="film" width="1920" height="1080"></canvas>
<script>
const ctx = document.querySelector('#film').getContext('2d');
window.videoDuration = 5;
window.renderFrame = seconds => {
  ctx.fillStyle = '#102040';
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.fillStyle = '#fec860';
  ctx.fillRect(180 + 300 * seconds, 490, 100, 100);
};
window.renderFrame(0);
</script>
```

把上面的内容保存为 animations/demo.html，执行 `node scripts/renderer.cjs demo.html`。每帧根据绝对时间重绘，避免依赖真实时钟、随机数和上一帧状态。页面中的音频不会自动录入。

## 制作与检查

- 参照上面的示例在 stories 编写镜头脚本。执行 `node scripts/build.cjs stories/片名.js` 生成离线 HTML。确认可以覆盖已有派生文件时加 --replace。
- validate.cjs 专用于内置模板，检查播放、跳转、画面一致性和部分文字问题。自定义页面只需满足渲染接口。检查分镜图时还要留意遮挡和阅读节奏。
- config.json 设置尺寸、帧率、质量、音量及浏览器路径。未找到浏览器时可指定 browserPath。默认使用系统 FFmpeg，找不到时使用 npm 依赖提供的版本。
- music 中与 HTML 同名的音频优先，其次使用 background.m4a。支持 mp3、wav、flac、m4a 和 aac。移走匹配音乐即可导出静音视频。
- 仓库不附带素材。Git 默认忽略 assets、examples、music、animations、stories 和 output 中的本地内容。
