# 37fxm.github.io — 科技风个人博客

一个零依赖、零构建的纯静态个人博客。深色霓虹 + 网格 + 粒子背景，自带文章阅读弹层、标签筛选、命令面板（Ctrl/⌘ + K）、深浅色主题与阅读进度。

**线上地址**：https://37fxm.github.io/

## 特性

- **无框架、无构建**：HTML + CSS + 原生 JS，改完即生效
- **纯静态托管**：直接跑在 GitHub Pages 上，不需要服务器
- **粒子星网背景**：Canvas 绘制，随鼠标轻微避让，自动适配 DPR
- **命令面板**：`Ctrl/⌘ + K` 搜索文章、跳转页面、切换主题
- **文章弹层**：支持深链接 `#/post/<slug>`，带阅读进度条、代码块一键复制
- **标签筛选**：按标签过滤文章列表
- **深浅双主题**：跟随系统偏好，可手动切换并记忆
- **无障碍与性能**：语义化标签、键盘可达、焦点陷阱、`prefers-reduced-motion` 降级
- **响应式**：移动端抽屉导航、单列布局

## 目录结构

```
.
├── index.html              首页（所有区块）
├── 404.html                404 页面
├── .nojekyll               关闭 GitHub Pages 的 Jekyll 处理
├── assets/
│   ├── css/main.css        全部样式（含设计变量、深色/浅色主题）
│   └── js/
│       ├── site.config.js  ← 个人信息、技能、时间线、社交链接
│       ├── posts.js        ← 文章数据（Markdown 子集）
│       └── app.js          交互逻辑
└── README.md
```

## 改成你自己的

### 1. 个人信息

编辑 `assets/js/site.config.js`：

```js
window.SITE = {
  name: "37fxm",           // 显示名
  handle: "37fxm",          // 社交 handle
  domain: "37fxm.github.io",// 品牌域名
  role: "全栈工程师 · 独立开发者",
  roles: ["全栈工程师", "开源爱好者"],   // 首页打字机轮播
  bio: "...",
  email: "",               // 留空则全站不显示邮箱，只用下方 links
  location: "杭州 · 中国",
  stats: [...],            // 首页四个数字
  links: [...],            // 社交按钮
  skills: [...],           // 技能条
  timeline: [...]          // 时间线
};
```

### 2. 文章

编辑 `assets/js/posts.js`，往数组里加对象即可：

```js
{
  slug: "my-first-post",          // URL 片段，唯一
  title: "标题",
  excerpt: "一句话摘要，显示在卡片和文章开头",
  date: "2026-12-01",
  tags: ["随笔"],
  readingTime: 5,
  body: `
## 小标题

正文段落，支持 **粗体**、\`行内代码\` 与 [链接](https://example.com)。

- 无序列表
- 第二项

> 引用

\`\`\`js
console.log("代码块");
\`\`\`
`
}
```

支持的 Markdown 子集：`## 标题`、`- 列表`、`> 引用`、三反引号代码块、`**粗体**`、`` `行内代码` ``、`[文字](链接)`。

### 3. 品牌与 SEO

`index.html` 里改 `<title>`、`<meta name="description">`、`og:*` 与 JSON-LD；`404.html` 同理。

## 本地预览

直接双击 `index.html` 即可（全部使用相对路径，`file://` 也能跑）。

或者起一个静态服务：

```bash
python -m http.server 8080
# 打开 http://localhost:8080
```

## 部署到 GitHub Pages

本站已发布在 `37fxm/37fxm.github.io`，推送 `main` 分支后 GitHub Pages 会自动重建（约 1 分钟）。

如果要在自己的仓库复刻：

1. 新建仓库 `<你的用户名>.github.io`
2. 把本目录所有文件推到 `main`
3. Settings → Pages → Source 选 **Deploy from a branch** → `main` / `/(root)` → Save
4. 等构建完成，访问 `https://<你的用户名>.github.io/`

## 说明

- 站点已绑定真实身份（`37fxm`），联系方式只保留 GitHub 主页，不公开邮箱。
- 自我介绍、技能、时间线仍是示例文案，建议在 `site.config.js` 里换成你的真实经历。
- 没有任何第三方请求（无 CDN、无字体、无统计脚本），首屏完全离线可用。
