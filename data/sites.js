/* 全站唯一数据源。加站、改分组、调顺序，只动这个文件。
   groups → subs → sites 三层：一级分类、子分类、站点
   site: name 站名 · url 地址 · desc 一句话 · tags 标签（可空）
   图标不用写，tools/fetch-logos.js 按域名自动抓进 assets/logos/ */

window.NAV = {
  updated: "2026-12-13",
  groups: [
    {
      name: "开发",
      note: "天天开的",
      subs: [
        {
          name: "代码与托管",
          sites: [
            { name: "GitHub", url: "https://github.com", desc: "代码和 issue 都在这儿，建站也是从这儿推的", tags: ["git", "仓库"] },
            { name: "Cloudflare", url: "https://dash.cloudflare.com", desc: "域名、Pages、D1 一个后台管完", tags: ["域名", "部署"] }
          ]
        },
        {
          name: "文档",
          sites: [
            { name: "MDN", url: "https://developer.mozilla.org", desc: "查 API 比搜博客准，中文有些页没翻", tags: ["前端", "api"] },
            { name: "Can I use", url: "https://caniuse.com", desc: "新特性能不能上，先查再写", tags: ["兼容性"] }
          ]
        }
      ]
    },
    {
      name: "AI",
      note: "查和用",
      subs: [
        {
          name: "对话",
          sites: [
            { name: "DeepSeek", url: "https://chat.deepseek.com", desc: "便宜，长文本能吞", tags: ["国内"] },
            { name: "Kimi", url: "https://kimi.moonshot.cn", desc: "长文档丢进去让它读", tags: ["国内", "长文本"] }
          ]
        },
        {
          name: "模型与数据",
          sites: [
            { name: "Hugging Face", url: "https://huggingface.co", desc: "模型和数据集，下之前先看 license", tags: ["模型"] }
          ]
        }
      ]
    },
    {
      name: "工具",
      note: "一次性的活",
      subs: [
        {
          name: "图片",
          sites: [
            { name: "TinyPNG", url: "https://tinypng.com", desc: "压图，一次二十张以内", tags: ["压缩"] },
            { name: "Squoosh", url: "https://squoosh.app", desc: "要调质量参数就用它，TinyPNG 不给调", tags: ["压缩"] }
          ]
        },
        {
          name: "文本",
          sites: [
            { name: "Regex101", url: "https://regex101.com", desc: "正则写到不确定就贴进来", tags: ["正则"] }
          ]
        }
      ]
    }
  ]
};
