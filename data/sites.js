/* 全站唯一数据源。加东西只改这个文件，不碰 HTML / CSS / JS。
   一个分类一组，每个条目四个字段：
     name 名称 · url 地址 · desc 一句话说明 · logo 图标文件名（可省，省了用首字）
   logo 图片放 assets/logos/，填文件名即可，例如 "github.png"。

   例子：
   {
     name: "开发",
     sites: [
       { name: "GitHub", url: "https://github.com", desc: "代码和 issue 都在这儿", logo: "github.png" }
     ]
   }
*/

window.NAV = {
  updated: "",
  groups: []
};
