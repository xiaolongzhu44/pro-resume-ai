# ProResume AI (`v1.10`) — 智能简历生成器

> [!TIP]
> **Windows 独立便携版直接下载 / Direct Windows Portable `.exe` Download (No Install Required):**
> - **Direct `.exe` Download / 直接下载：** [ProResume-AI-Portable.exe](https://github.com/xiaolongzhu44/pro-resume-ai/releases/download/v1.1.0/ProResume-AI-Portable.exe) (Windows x64, `125.58 MiB` / `131,676,070` bytes)
> - **GitHub Releases / 版本页面：** [v1.1.0 Release](https://github.com/xiaolongzhu44/pro-resume-ai/releases/tag/v1.1.0) · [All Releases](https://github.com/xiaolongzhu44/pro-resume-ai/releases)
> - **SHA256:** `DED658C06583D90FFC073683A93F12AE22788143C96A6C71607FC0372CE2EF3C`

**ProResume AI** 是一款面向求职者的现代化智能简历构建器（支持中文与英文简历），集成 **Word / PDF / 图片 OCR 智能导入与自动填入**、**ATS 兼容性评分**、**JD 关键词匹配**、**AI STAR 法则改写**、**多模板与主题定制**、**一页自适应排版**、**求职信生成** 以及 **无水印 A4 PDF 导出** 等核心商业级功能，并支持打包为 Windows 独立桌面应用（`.exe`）。

**ProResume AI** is a modern, full-featured resume builder designed for job seekers (supporting both Chinese and English resumes). It includes **Smart Resume Import & Auto-Fill (Word `.docx` / PDF `.pdf` / Image OCR)**, **ATS Compatibility Scoring**, **JD Keyword Matching**, **AI STAR Bullet Rewriting**, **Premium Templates & Theme Customization**, **One-Page Auto-Fit**, **Cover Letter Generation**, and **Watermark-Free A4 PDF Export**, packaged as both a web app and a standalone Windows desktop `.exe`.

---

## ✨ 核心功能 / Key Features

1. **多格式简历智能导入与自动填入 (Word / PDF / Image OCR Import)** — `v1.10 NEW`
   - 支持直接拖拽或上传 **Word (`.docx`)**、**PDF (`.pdf`)** 与 **简历图片（`.png` / `.jpg` / `.jpeg` / `.webp` / `.bmp`，内置浏览器端中英文 OCR 识别）**，并支持纯文本粘贴解析。
   - 自动提取并结构化拆分为个人信息、个人简介、工作经历、项目经历、教育背景、专业技能与证书/语言模块，实时显示解析置信度与模块预览。
   - 支持对提取文本进行微调并「重新本地解析」，亦支持配置 OpenAI 兼容 API 进行「AI 深度解析」；可一键「覆盖当前简历」（支持撤销）或「创建为新版本并填入」。
2. **ATS 兼容性评分与简历体检 (ATS Audit & Scoring)**
   - 基于 5 大维度（联系方式完整度、强行动动词、量化成果指标、篇幅精简度、风格反模式）实时计算 0–100 分。
   - 提供 `Pass / Warn / Fail` 诊断明细与一键修复建议。
3. **JD 岗位描述关键词匹配 (JD Keyword Matcher)**
   - 粘贴目标岗位 JD，自动提取核心技能与硬性关键词，计算匹配度百分比，并高亮缺失关键词与可一键插入的建议。
4. **AI 经历润色与 STAR 法则改写 (AI Bullet Enhancer)**
   - 针对工作/项目经历条目，一键生成 STAR 法则（情境-任务-行动-结果）量化改写方案，内置分岗位专业动词与短语库。
5. **高级模板与自定义主题 (Premium Templates & Themes)**
   - 内置 4 套专业排版模板：`Classic`（经典）、`Modern`（现代）、`Minimal`（极简）、`Executive`（高管）。
   - 支持自定义主题色、字体、字号、行高、页边距、模块拖拽/排序与隐藏。
6. **一页自适应与隐私脱敏 (1-Page Auto-Fit & Anonymize Mode)**
   - 一键启用「一页自适应」紧凑排版，自动收束内容至标准 A4 单页。
   - 支持「隐私脱敏」模式，预览及导出时自动遮蔽姓名、电话、邮箱等敏感信息。
7. **无水印 A4 PDF 导出与多版本管理 (PDF Export & Version Manager)**
   - 原生 `@media print` A4 (`210mm × 297mm`) 精准分页打印，无任何水印。
   - 支持多份简历版本创建、复制、重命名、切换、文档导入与 JSON 备份/迁移（`localStorage` 持久化）。
8. **AI 求职信生成器 (Cover Letter Generator)**
   - 结合当前简历与目标岗位 JD，一键生成不同语气的定制化求职信。

---

## 🛠️ 本地开发 / Local Development

### 前置要求 / Prerequisites
- Node.js >= 18
- npm >= 9

### 安装与启动 / Install & Run

```bash
# 安装依赖 / Install dependencies
npm install

# 启动开发服务器 / Start dev server
npm run dev

# 类型检查与生产构建 / Typecheck & build
npm run build
```

---

## 📦 打包 Windows 桌面应用 (.exe) / Build Windows Desktop App

本项目使用 Electron + `electron-builder` 打包为 Windows 独立便携版 `.exe`（输出至 `release/ProResume-AI-Portable.exe`）：

```bash
# 本地以 Electron 启动（需先运行 npm run build）
npm run build && npm run electron:start

# 构建前端并打包为 Windows 便携版 .exe
npm run electron:build
```

打包完成后，可在 `release/` 目录中找到生成的 `ProResume-AI-Portable.exe`，双击即可运行。

---

## 📋 版本更新日志 / Changelog

### `v1.10`
- **新增多格式简历智能导入与自动填入**：支持拖拽或上传 Word (`.docx`)、PDF (`.pdf`) 与图片（`.png` / `.jpg` / `.jpeg` / `.webp` / `.bmp`，自动 OCR 识别），一键解析并填入简历表单与 A4 实时预览。
- **解析预览与二次校准**：新增双栏导入审核弹窗，支持查看解析置信度与已识别模块、直接微调原始提取文本重新本地解析，并支持可选 OpenAI 兼容 API「AI 深度解析」。
- **灵活写入模式**：支持「覆盖当前简历」（自动记录撤销历史）与「创建为新版本并填入」，并在顶部栏与版本管理面板均提供快捷入口。

### `v1.00`
- 初始正式版本发布：提供 4 套专业 A4 简历模板、实时编辑器、ATS 5 维体检评分、JD 关键词匹配、AI STAR 法则改写、一页自适应排版、隐私脱敏模式、多版本管理、求职信生成器与无水印 A4 PDF 导出，支持 Electron Windows 便携版打包。
