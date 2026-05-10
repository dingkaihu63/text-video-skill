# 🎬 Text-Video Core

**让文字拥有呼吸感：一个极简风格的自动化文字视频生成引擎。**

**Text-Video Core** 是一款基于 Web 技术与 Playwright 自动化驱动的轻量级视频生成工具。它旨在将纯粹的文字转化为具有电影质感、动态优雅的短视频，非常适合用于情感语录、技术金句、诗歌展示或社交媒体短内容的自动化生产。

---

## ✨ 核心亮点

* 
**🎭 电影级动效**：内置打字机、淡入、上滑、缩放四种经典动画效果 。


* 
**⏳ 智能节奏感**：不仅仅是机械的打字效果，系统会根据中文标点符号（如 `，。；？！`）智能调整停顿时间，模拟真实的阅读节奏 。


* 
**🎨 高度自定义**：从 CSS 颜色值、Google Fonts 字体到字间距与行高，每一处视觉细节均可通过配置调整 。


* **🚀 工业级渲染**：利用无头浏览器（Headless Chromium）进行像素级录制，输出高清晰度的 `.webm` 或 `.mp4` 视频。
* 
**🛠 开发者友好**：提供简洁的 `CONFIG` 接口，支持轻松集成到任何内容自动化流水线中 。



---

## 🚀 快速开始

### 1. 环境准备

确保你的系统中已安装 **Node.js (>= 18)**。

```bash
# 克隆仓库
git clone https://github.com/your-username/text-video.git
cd text-video

# 安装依赖
npm install

# 安装核心录制组件
npx playwright install ffmpeg chromium

```

### 2. 生成视频

只需一行命令，即可将 HTML 动画渲染为视频文件：

```bash
npm run record -- ./index.html ./output

```

---

## ⚙️ 配置说明

你可以在 `template.html` 的 `CONFIG` 对象中自由调整视频的表现形式 ：

| 参数 | 类型 | 说明 | 默认值 |
| --- | --- | --- | --- |
| `lines` | Array | 每一行显示的文字内容（支持 `\n` 换行） | `["第一行", ...]` |
| `speed` | String | 出现速度：`slow` / `normal` / `fast` 

 | `normal` |
| `animation` | String | 动画类型：`typewriter`, `fade-in`, `slide-up`, `zoom-in` 

 | `typewriter` |
| `bgColor` | String | 视频背景颜色 

 | `#000000` |
| `textColor` | String | 文字颜色 

 | `#ffffff` |
| `fontSize` | String | 文字大小（支持 rem/px） 

 | `2.4rem` |
| `lineStay` | Number | 每行展示完成后的停留时间 (ms) 

 | `1200` |

---

## 💡 进阶：导出为 MP4

虽然系统默认生成录制质量极高的 `.webm` 文件，但你也可以通过系统安装的 `ffmpeg` 将其转码为兼容性更强的 `.mp4` 格式：

```bash
ffmpeg -i output.webm -c:v libx264 -preset fast -crf 22 -c:a aac output.mp4

```

---

## 📝 提示与技巧

* **多行显示**：如果想在同一屏显示多行文字，请在 `lines` 数组中使用 `\n`。
* 
**字体优化**：默认配置了系统常用的宋体及黑体系列 。建议根据创作需求配置更具设计感的开源字体，如 *思源宋体 (Source Han Serif)*。


* **性能建议**：录制过程中请勿进行占用大量 CPU 的操作，以保证录制帧率稳定。

---

## 📜 开源协议

本项目基于 **MIT License** 开源。你可以自由地进行二次开发或用于商业项目。

---

**如果你觉得这个项目对你有帮助，请给一个 ⭐ Star！这对我非常重要。**
