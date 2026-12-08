/* ============================================================
   站点配置 —— 改这里就能把模板变成你自己的博客
   ============================================================ */
window.SITE = {
  name: "37fxm",
  initial: "37",
  latin: "37FXM",
  handle: "37fxm",
  domain: "37fxm.github.io",
  role: "全栈工程师 · 独立开发者",
  roles: [
    "全栈工程师",
    "开源爱好者",
    "AI 应用探索者",
    "深夜写码的人"
  ],
  bio: "我写代码，也写关于代码的思考。关注 Web 性能、交互设计与工程化，喜欢把复杂系统拆成可以讲清楚的小块。目前在一家做开发者工具的公司负责前端架构，业余时间维护几个开源项目。",

  email: "3632893181@qq.com",
  location: "杭州 · 中国",
  timezone: "Asia/Shanghai",

  /* value 支持自动统计：auto:posts / auto:tags / auto:skills / auto:minutes */
  stats: [
    { value: "auto:posts", suffix: "篇", label: "技术笔记" },
    { value: "auto:tags", suffix: "个", label: "主题标签" },
    { value: "auto:skills", suffix: "项", label: "技术栈" },
    { value: "auto:minutes", suffix: "min", label: "总阅读时长" }
  ],

  links: [
    { label: "GitHub", href: "https://github.com/37fxm", icon: "github" },
    { label: "邮件", href: "mailto:3632893181@qq.com", icon: "mail" },
    { label: "RSS", href: "#", icon: "rss" }
  ],

  skills: [
    {
      group: "前端",
      items: [
        { name: "TypeScript / React", level: 94 },
        { name: "CSS 架构与动效", level: 90 },
        { name: "Vue / Svelte", level: 82 }
      ]
    },
    {
      group: "后端 & 工程",
      items: [
        { name: "Node.js / Bun", level: 88 },
        { name: "Go", level: 74 },
        { name: "CI/CD 与可观测性", level: 80 }
      ]
    },
    {
      group: "其他",
      items: [
        { name: "设计系统", level: 85 },
        { name: "AI 应用编排", level: 78 },
        { name: "技术写作", level: 92 }
      ]
    }
  ],

  timeline: [
    {
      year: "2026",
      title: "开始写这个博客",
      desc: "把散落在笔记软件里的东西整理出来，用最朴素的技术栈，做一个加载很快的个人站点。"
    },
    {
      year: "2024",
      title: "前端架构师",
      desc: "负责一套面向开发者的工具产品，把团队从 3 人带到 11 人，主导设计系统与微前端改造。"
    },
    {
      year: "2022",
      title: "开源维护者",
      desc: "维护的组件库被 200+ 项目使用，第一次体会到「接口设计」比「实现」更难。"
    },
    {
      year: "2019",
      title: "加入创业公司",
      desc: "从 0 到 1 搭起前后端，学会了在资源极少的情况下做取舍。"
    }
  ]
};
