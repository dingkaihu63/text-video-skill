---
name: text-video
description: >
  纯色背景文字视频生成器。将用户提供的文字制作成逐行动画视频，支持自定义背景颜色、文字颜色、
  文字出现速度、字体、出现方式（打字机/淡入/滑入/缩放）。当用户提到「文字视频」「生成文字视频」
  「文字动画视频」「纯色背景文字」「做文字视频」「文字转视频」时触发。
---

# 纯色背景文字视频生成器

## 概述

将用户提供的多行文字制作成纯色背景上的文字动画视频。输出为 MP4 格式。

## 可配置参数

| 参数 | 说明 | 默认值 | 可选值 |
|------|------|--------|--------|
| `text` | 文字内容，每行用换行分隔 | (必填) | 任意文字，支持 `\n` 实现同一页多行 |
| `bgColor` | 背景颜色 | `#000000` | 任意 CSS 颜色值 |
| `textColor` | 文字颜色 | `#ffffff` | 任意 CSS 颜色值 |
| `speed` | 文字出现速度 | `normal` | `slow` / `normal` / `fast` |
| `font` | 文字字体 | `"STSong", "SimSun", "Songti SC", serif` | 任意 CSS font-family |
| `fontSize` | 文字大小 | `2.4rem` | 任意 CSS 字号 |
| `animation` | 文字出现方式 | `typewriter` | `typewriter` / `fade-in` / `slide-up` / `zoom-in` |
| `letterSpacing` | 字间距 | `2px` | 任意 CSS 值 |
| `lineHeight` | 行间距 | `1.8` | 任意数值 |

## 安装与环境

### 基础依赖（录制 webm）

| 依赖 | 用途 | 安装方式 |
|------|------|----------|
| Node.js >= 18 | 运行脚本 | `winget install Node.js` / `brew install node` / [nodejs.org](https://nodejs.org) |
| npm 包 | Playwright 自动化浏览器 | `npm install` |
| Playwright ffmpeg | 录制 webm 视频（核心） | `npx playwright install ffmpeg` |
| 浏览器 | 无头渲染 HTML 动画 | 系统自带 Chrome/Edge 即可，或 `npx playwright install chromium` |

```bash
# 一键安装基础依赖
npm install
npx playwright install ffmpeg
```

### MP4 转码（可选）

将 webm 转为 MP4 需要**完整版 ffmpeg**（Playwright 自带的是精简版，不支持 h264）。

| 系统 | 安装方式 |
|------|----------|
| **Windows** | `winget install ffmpeg` 或 [gyan.dev](https://www.gyan.dev/ffmpeg/builds/) 下载 full_build |
| **macOS** | `brew install ffmpeg` |
| **Linux** | `sudo apt install ffmpeg` (Debian/Ubuntu) / `sudo dnf install ffmpeg` (Fedora) |

```bash
# 转换命令
ffmpeg -i output.webm -c:v libx264 -preset fast -crf 22 -c:a aac -b:a 128k output.mp4 -y
```

> 如果无法安装完整版 ffmpeg，直接交付 webm 即可，主流播放器和剪辑软件都支持。

### 环境检查清单

- [ ] Node.js 已安装 (`node --version`)
- [ ] `npm install` 已完成
- [ ] `npx playwright install ffmpeg` 已完成
- [ ] Chrome 或 Edge 浏览器已安装
- [ ] (可选) 完整版 ffmpeg 已安装 (`ffmpeg -version`)

## 工作流程

### 第一步：收集参数

询问用户以下信息（已有明确信息的跳过）：
1. **文字内容** - 必填，每行一句话，用换行分隔
2. **背景颜色** - 默认黑色 `#000000`
3. **文字颜色** - 默认白色 `#ffffff`
4. **出现速度** - 默认 `normal`
5. **字体** - 默认宋体系列
6. **出现方式** - 默认打字机效果

用简洁的问题一次性收集所有未明确的参数，不要逐个问。

### 第二步：生成 HTML

读取 `assets/template.html`，将用户参数填入模板：

1. 替换 CSS 变量区的各变量值
2. 替换 `CONFIG` 对象中的 `lines` 数组
3. 替换 `CONFIG` 对象中的 `speed`、`animation` 等参数
4. 将生成的 HTML 写入工作目录 `index.html`

速度映射 (`speed` → 逐字延迟/动画时长):
- `slow`: 逐字 280ms, 标点 700ms, 动画 1.0s
- `normal`: 逐字 165ms, 标点 460ms, 动画 0.6s
- `fast`: 逐字 80ms, 标点 240ms, 动画 0.35s

### 第三步：录制视频

运行录制脚本：
```
node scripts/record.js <工作目录/index.html的路径> <输出视频路径>
```

录制脚本负责：
1. 启动 Chrome 无头浏览器
2. 加载 HTML 页面
3. 自动点击触发动画
4. 等待动画结束（检测 `#video-end` 信号元素出现）
5. 关闭浏览器，保存 webm 视频

### 第四步：转码为 MP4

使用 ffmpeg 将 webm 转为 MP4：
```
<ffmpeg路径> -i <webm路径> -c:v libx264 -preset fast -crf 22 -c:a aac -b:a 128k <输出mp4路径> -y
```

ffmpeg 查找顺序：
1. Playwright 自带 ffmpeg：`npx playwright install ffmpeg` 安装后在 `./node_modules/playwright-core/.local-browsers/` 下
2. 系统 PATH 中的 `ffmpeg`
3. 若都找不到，直接交付 webm 格式，跳过转码

### 第五步：清理与输出

1. 删除中间 webm 文件
2. 告知用户视频输出路径和文件大小
3. 如果用户需要调整参数，回到第二步重新生成

## 注意事项

- 先检查 node、npm、Playwright 是否可用。如果 Playwright ffmpeg 未安装，运行 `npx playwright install ffmpeg`
- 如果系统 ffmpeg 找不到，使用 Playwright 自带的精简版直接输出 webm（跳过第四步）
- 模板中的 HTML 已修复所有 CSS 语法错误，保证动画正常
- 同一页显示多行文字用 `\n` 分隔，模板会自动处理换行
- 文字中如有 `<` `>` `&` 等 HTML 特殊字符需要转义
