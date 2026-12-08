/* ============================================================
   文章数据 —— 新增一篇只要在这里 push 一个对象
   body 支持：## 标题 / - 列表 / > 引用 / ``` 代码块 / **粗体** / `行内代码` / [链接](url)
   ============================================================ */
window.POSTS = [
  {
    slug: "react-server-components-mental-model",
    title: "重新理解 React Server Components：一次心智模型的迁移",
    excerpt:
      "RSC 不是「更快的 SSR」，它把「组件在哪里执行」变成了一个可以组合的维度。这篇笔记记录我踩过的四个认知坑。",
    date: "2026-11-28",
    tags: ["React", "架构"],
    readingTime: 9,
    body: `
## 从「渲染在哪」开始

第一次读 RFC 的时候，我以为 RSC 是 SSR 的升级版：服务端渲染好 HTML，客户端 hydrate。真正写过之后才发现，它改变的是**组件的执行位置**，而不是渲染时机。

一个组件可以：

- 只在服务端跑一次，输出一段可序列化的描述（RSC Payload）
- 只在客户端跑，负责交互
- 两边都跑，但状态不共享

> 关键认知：RSC 的产物不是 HTML，而是一份「带占位符的树」。浏览器拿到它之后再决定哪里需要水合。

## 坑一：把 RSC 当成模板引擎

我一开始想在里面发数据库请求，然后在客户端「刷新」它。问题是 Server Component 没有状态，也没有生命周期，它只在请求到来时执行一次。

\`\`\`js
// app/posts/page.js  —— 每次请求都会执行
export default async function Page() {
  const posts = await db.post.findMany({ take: 10 });
  return posts.map((p) => <PostCard key={p.id} post={p} />);
}
\`\`\`

想在客户端更新列表，得用 Server Action 或者路由刷新，而不是 setState。

## 坑二：边界不是免费的

"use client" 标记的位置决定了打包体积。把边界画得太大，整个子树都会进客户端包；画得太小，又会切碎交互。

我的经验是把边界放在**交互的最小闭环**上：一个点赞按钮、一个搜索框，而不是整个页面。

## 坑三：序列化限制

传给 Client Component 的 props 必须可序列化。函数、类实例、Symbol 都过不去，日期会被转成字符串。

\`\`\`js
// 会报错
<Chart formatter={(v) => v.toFixed(2)} />
// 应该这样做
<Chart formatter="currency" />
\`\`\`

## 坑四：缓存语义变了

fetch 默认不再是永久缓存，路由段有自己的缓存策略。以前靠 \`revalidate\` 一个开关，现在要同时考虑请求级、路由级和数据级三层。

## 一句话总结

RSC 真正的价值不是性能数字，而是让我们可以**按数据依赖来切分组件**，而不是按文件目录来切分。想清楚这一点，很多设计问题会自己消失。
`
  },
  {
    slug: "css-architecture-for-long-lived-products",
    title: "长寿产品里的 CSS 架构：我用了五年的一套规则",
    excerpt:
      "设计系统落地最难的不是变量命名，而是「谁有权新增一个颜色」。聊聊分层、作用域和那些写在文档里的团队约定。",
    date: "2026-10-15",
    tags: ["CSS", "工程化"],
    readingTime: 11,
    body: `
## 为什么 CSS 会腐化

不是因为写不出来，而是因为**没人敢删**。三年前的一个 \`.card--legacy\` 还挂在某个转化页上，于是所有人都复制粘贴。

我现在的做法是把样式分成四层，每层有明确的准入条件：

- **Tokens**：颜色、间距、字体，唯一的真相来源
- **Primitives**：按钮、输入框这类无业务语义的原子
- **Patterns**：卡片、列表、表单布局等可复用组合
- **Screens**：具体页面，允许写一次性样式，但必须标注归属

## 分层之后的关键约束

> 规则不在于多，而在于可以被机器检查。

我们用 Stylelint 加三条自定义规则：

1. Screens 层不允许引用 Tokens 以外的硬编码颜色
2. Patterns 层不允许出现 \`!important\`
3. 任何新增 Token 必须走 PR 模板，写明使用场景

## 命名：少一点聪明

\`\`\`css
/* 好：描述它是什么 */
.post-card__meta { ... }

/* 差：描述它长什么样 */
.post-card__gray-small-text { ... }
\`\`\`

BEM 的问题从来不是 BEM，而是有人把它写成了 20 个字符的前缀。层叠上下文用 \`@layer\` 管，作用域用 \`data-*\` 属性管，剩下的交给约定。

## 删除也是设计

每季度我们会跑一次「孤儿样式」扫描：把构建产物里的类名和 DOM 里实际出现的类名做差集。前两年删掉了 18% 的 CSS，页面反而更稳了。
`
  },
  {
    slug: "web-performance-budget-in-practice",
    title: "把性能预算写进流水线：从口号到门禁",
    excerpt:
      "Lighthouse 分数是虚荣指标，真正能守住体验的是预算：JS 体积、长任务数、关键请求数，以及打破预算时谁被拦住。",
    date: "2026-09-02",
    tags: ["性能", "工程化"],
    readingTime: 8,
    body: `
## 分数没用，预算才有用

97 分和 93 分的差别，用户感知不到；但主包从 180KB 涨到 420KB，首屏会实打实慢半秒。

我们现在守三个数：

- 首屏 JS（gzip 后）≤ 180KB
- LCP（4G 中端机）≤ 2.5s
- 主线程长任务（>50ms）≤ 3 个

## 怎么落地

\`\`\`yaml
# .github/workflows/perf.yml
- run: pnpm build
- run: node scripts/check-budget.mjs --max-js 180 --max-lcp 2500
\`\`\`

check-budget 读构建产物 + 跑一次本地 Lighthouse，超了就 fail。第一周几乎天天红，第二周大家开始在写代码时就拆包。

## 三个反直觉的结论

> 优化最大的收益往往来自「不加载」，而不是「加载得更快」。

1. 懒加载不是银弹：过度拆分会让关键路径多出串行请求
2. 图片格式的收益被高估，尺寸的收益被低估
3. 字体 FOIT 比 FOUT 更伤体验，但没人测它

## 预算会过期的

每半年重新校准一次。业务在变，设备在变，一年前的合理值今天可能已经是负债。
`
  },
  {
    slug: "designing-for-keyboard-first",
    title: "为键盘优先而设计：被忽略的交互质量",
    excerpt:
      "大多数产品把键盘当成快捷键的附属品。但一个真正键盘友好的界面，会让重度用户的生产力翻倍。",
    date: "2026-08-11",
    tags: ["交互", "设计"],
    readingTime: 7,
    body: `
## 焦点是最被低估的状态

设计稿里通常只有 default / hover / active / disabled。焦点态要么缺失，要么是一个浏览器默认的橙色描边。

但焦点态是**非鼠标用户的唯一位置信息**。

## 三个立即可用的改进

- 给所有可交互元素写 \`:focus-visible\` 样式，用 2px 偏移的外描边
- 打开弹层时把焦点移进去，关闭时还给触发元素
- 列表用 roving tabindex，整组只占一个 Tab 位

\`\`\`js
function trapFocus(panel) {
  const nodes = panel.querySelectorAll('a,button,input,[tabindex]:not([tabindex="-1"])');
  const first = nodes[0], last = nodes[nodes.length - 1];
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
\`\`\`

## 命令面板不是炫技

当功能超过 15 个，菜单就开始失效。命令面板本质上是**把导航变成搜索**，用户不需要记住路径，只需要记住名字。这个博客就内置了一个，按 Ctrl/⌘ + K 试试。
`
  },
  {
    slug: "open-source-maintenance-burnout",
    title: "开源维护的倦怠，和我的三条止损线",
    excerpt:
      "被 issue 淹没的那一年，我差点删库。后来我给维护工作设了边界，反而活得更久，项目也更好。",
    date: "2026-06-20",
    tags: ["开源", "随笔"],
    readingTime: 6,
    body: `
## 转折点

凌晨一点，我在回第 47 个 "doesn't work" 的 issue，对方没有给最小复现，也没有说版本号。

那一刻我意识到：**我把开源做成了客服工作**。

## 三条止损线

- **只修能复现的问题**：模板强制填写版本、复现步骤、预期行为
- **公开拒绝**：写清楚「不做什么」，比写「做什么」更重要
- **固定时间盒**：每周四晚上两小时，其余时间不看通知

## 结果是反直觉的

拒绝之后，issue 数量下降了 60%，但高质量的 PR 变多了。人们开始先读文档，再提问题。

> 维护者的可持续性，本身就是项目质量的一部分。

## 现在

我现在更愿意写「为什么这样设计」的长文，而不是逐条回 issue。一个讲清楚的决策文档，能省掉未来一百次解释。
`
  },
  {
    slug: "hello-world",
    title: "Hello World：为什么我又开始写博客",
    excerpt:
      "写博客是给未来的自己留接口。第一篇，聊聊这个站点为什么用最朴素的技术栈。",
    date: "2026-05-01",
    tags: ["随笔"],
    readingTime: 4,
    body: `
## 一次重启

上一次写博客是 2019 年，用 WordPress，装了一堆插件，最后因为一次升级白屏就再也没打开过。

这次我给自己定了三个约束：

- 没有构建步骤，纯静态文件
- 首屏不依赖任何第三方 CDN
- 单页体积控制在 60KB 以内

## 技术选择

\`\`\`text
HTML + CSS + 原生 JS
GitHub Pages 托管
文章写在 posts.js 里
\`\`\`

没有框架，没有编辑器插件，改一篇文章就是改一个字符串。听起来很原始，但它能活很久。

## 写给谁

主要是写给自己：把踩过的坑、做过的取舍记下来。如果有别人读到了觉得有用，那是额外奖励。

> 最好的文档，是你三个月后还愿意读的那一篇。
`
  }
];
