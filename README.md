# ProResume AI — 智能简历生成器

**ProResume AI** 是一款面向求职者的现代化智能简历构建器（支持中文与英文简历），集成 **ATS 兼容性评分**、**JD 关键词匹配**、**AI STAR 法则改写**、**多模板与主题定制**、**一页自适应排版**、**求职信生成** 以及 **无水印 A4 PDF 导出** 等核心商业级功能，并支持打包为 Windows 独立桌面应用（`.exe`）。

**ProResume AI** is a modern, full-featured resume builder designed for job seekers (supporting both Chinese and English resumes). It includes **ATS Compatibility Scoring**, **JD Keyword Matching**, **AI STAR Bullet Rewriting**, **Premium Templates & Theme Customization**, **One-Page Auto-Fit**, **Cover Letter Generation**, and **Watermark-Free A4 PDF Export**, packaged as both a web app and a standalone Windows desktop `.exe`.

---

## ✨ 核心功能 / Key Features

1. **ATS 兼容性评分与简历体检 (ATS Audit & Scoring)**
   - 基于 5 大维度（联系方式完整度、强行动动词、量化成果指标、篇幅精简度、风格反模式）实时计算 0–100 分。
   - 提供 `Pass / Warn / Fail` 诊断明细与一键修复建议。
2. **JD 岗位描述关键词匹配 (JD Keyword Matcher)**
   - 粘贴目标岗位 JD，自动提取核心技能与硬性关键词，计算匹配度百分比，并高亮缺失关键词与可一键插入的建议。
3. **AI 经历润色与 STAR 法则改写 (AI Bullet Enhancer)**
   - 针对工作/项目经历条目，一键生成 STAR 法则（情境-任务-行动-结果）量化改写方案，内置分岗位专业动词与短语库。
4. **高级模板与自定义主题 (Premium Templates & Themes)**
   - 内置 4 套专业排版模板：`Classic`（经典）、`Modern`（现代）、`Minimal`（极简）、`Executive`（高管）。
   - 支持自定义主题色、字体、字号、行高、页边距、模块拖拽/排序与隐藏。
5. **一页自适应与隐私脱敏 (1-Page Auto-Fit & Anonymize Mode)**
   - 一键启用「一页自适应」紧凑排版，自动收束内容至标准 A4 单页。
   - 支持「隐私脱敏」模式，预览及导出时自动遮蔽姓名、电话、邮箱等敏感信息。
6. **无水印 A4 PDF 导出与多版本管理 (PDF Export & Version Manager)**
   - 原生 `@media print` A4 (`210mm × 297mm`) 精准分页打印，无任何水印。
   - 支持多份简历版本创建、复制、重命名、切换与 JSON 导入/导出（`localStorage` 持久化）。
7. **AI 求职信生成器 (Cover Letter Generator)**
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