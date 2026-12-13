/* 全站唯一数据源。加站、改分组、调顺序，只动这个文件。
   name 站名 · url 地址 · desc 一句话 · c 首字母方块底色
   note 是分组旁边那行小字，写你收这组的标准，不写也行 */

window.NAV = {
  updated: "2026-12-13",
  groups: [
    {
      name: "开发",
      note: "天天开的",
      sites: [
        { name: "GitHub", url: "https://github.com", desc: "代码和 issue 都在这儿，建站也是从这儿推的", c: "#24292e" },
        { name: "MDN", url: "https://developer.mozilla.org", desc: "查 API 比搜博客准，中文有些页没翻", c: "#000000" },
        { name: "Cloudflare", url: "https://dash.cloudflare.com", desc: "域名、Pages、D1 全在这一个后台", c: "#f38020" },
        { name: "Can I use", url: "https://caniuse.com", desc: "新特性能不能上，先查再写", c: "#0b7a4b" }
      ]
    },
    {
      name: "AI",
      note: "查和用",
      sites: [
        { name: "DeepSeek", url: "https://chat.deepseek.com", desc: "便宜，长文本能吞", c: "#4d6bfe" },
        { name: "Kimi", url: "https://kimi.moonshot.cn", desc: "长文档丢进去让它读", c: "#1a1a1a" },
        { name: "Hugging Face", url: "https://huggingface.co", desc: "模型和数据集，下之前先看 license", c: "#ffd21e" }
      ]
    },
    {
      name: "工具",
      note: "一次性的活",
      sites: [
        { name: "TinyPNG", url: "https://tinypng.com", desc: "压图，一次二十张以内", c: "#1a9c5b" },
        { name: "Squoosh", url: "https://squoosh.app", desc: "要调质量参数就用它，TinyPNG 不给调", c: "#4285f4" },
        { name: "Regex101", url: "https://regex101.com", desc: "正则写到不确定就贴进来", c: "#2b2b2b" }
      ]
    }
  ]
};
