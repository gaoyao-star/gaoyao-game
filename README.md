# 高尧的资源网站 / Gao Yao's Game Resources

一个基于 **Eleventy (11ty)** 构建、托管在 **GitHub Pages** 上的静态资源分享网站。

本项目用于收集与分享单机游戏、办公软件、系统工具及图像处理工具，页面采用深空银河 + 流星背景，并预渲染所有资源列表以便搜索引擎抓取。

## ✨ 功能特点

- 🌌 **银河 + 流星背景**：Canvas 实时绘制的深空星空与流星效果
- 🎮 **资源列表**：基于 `items.json` 自动生成资源卡片
- 🔍 **搜索与分类**：支持按标题、简介、标签搜索，按分类筛选
- 📄 **分页展示**：精简分页组件，支持跳页
- 🖼 **详情弹窗**：展示大图、简介、多图画廊与下载入口
- 💬 **Giscus 留言板**：基于 GitHub Discussions 的评论系统
- 🔗 **友情链接**：常用资源站快捷入口
- ⚡ **静态预渲染**：Eleventy 在构建时生成完整 HTML，利于 SEO
- 📱 **响应式布局**：适配手机与桌面端

## 🗂 项目结构

```text
gaoyao-game/
├── .eleventy.js          # Eleventy 配置
├── .github/workflows/    # GitHub Actions 自动构建部署
├── icons/                # PWA 图标
├── images/               # 详情大图
├── thumbs/               # 列表缩略图
├── app.js                # 资源站交互逻辑
├── home.js               # 首页银河背景
├── home.css              # 首页样式
├── style.css             # 资源站样式
├── index.html            # 首页模板
├── game.html             # 资源站模板
├── items.json            # 资源数据源
├── manifest.json         # PWA 配置
├── sw.js                 # Service Worker
├── sitemap.xml           # 站点地图
├── package.json
└── README.md
