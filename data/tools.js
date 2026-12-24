/* 全站唯一数据源。加工具、改分类只改这个文件，不碰 HTML / CSS / JS。
   分组 { name 中文名, en 英文名, icon 图标名, tools: [...] }
   工具 { name 中文名, en 英文名, desc 中文说明, descEn 英文说明 }
   icon 可用：code / net / math / convert / text / color / lock / key / braces
   说明写人话，一句就够，别堆形容词。 */

window.TOOLS = {
  updated: "",
  groups: [
    {
      name: "开发工具",
      en: "Developer tools",
      icon: "code",
      tools: [
        { name: "令牌生成器", en: "Token generator", desc: "生成随机字符串，可选大小写、数字、符号", descEn: "Random strings with customizable character sets" },
        { name: "哈希文本", en: "Hash text", desc: "MD5、SHA1、SHA256、SHA512 等", descEn: "MD5, SHA1, SHA256, SHA512 and more" },
        { name: "Bcrypt", en: "Bcrypt", desc: "用 bcrypt 对文本做哈希和比对", descEn: "Hash and compare text using bcrypt" },
        { name: "UUID 生成器", en: "UUIDs generator", desc: "批量生成 UUID v4", descEn: "Generate universally unique identifiers" },
        { name: "UID 生成器", en: "UID generator", desc: "生成短随机 ID", descEn: "Generate random short IDs" },
        { name: "加密 / 解密文本", en: "Encrypt / decrypt text", desc: "对称加密一段文字", descEn: "Encrypt and decrypt text" },
        { name: "Hmac 生成器", en: "Hmac generator", desc: "计算基于密钥的 Hmac 摘要", descEn: "Compute keyed Hmac hashes" },
        { name: "密码短语生成器", en: "Passphrase generator", desc: "用单词拼一串好记的密码", descEn: "Generate memorable passphrases" },
        { name: "JSON 格式化", en: "JSON pretty and format", desc: "把 JSON 排整齐或压缩", descEn: "Pretty-print or minify JSON" },
        { name: "正则测试", en: "Regex tester", desc: "在线试正则表达式并看匹配", descEn: "Test regular expressions live" },
        { name: "Base64 编解码", en: "Base64 encode / decode", desc: "文本和 Base64 互转", descEn: "Convert text to and from Base64" },
        { name: "JWT 解析", en: "JWT decoder", desc: "解开 JWT 的 header 和 payload", descEn: "Inspect JWT header and payload" }
      ]
    },
    {
      name: "网络",
      en: "Network",
      icon: "net",
      tools: [
        { name: "IPv4 子网计算", en: "IPv4 subnet calculator", desc: "算网段、掩码、可用主机数", descEn: "Compute subnet, mask and usable hosts" },
        { name: "IPv4 地址转换", en: "IPv4 address converter", desc: "在十进制、二进制、十六进制之间转", descEn: "Convert between IP notations" },
        { name: "IPv4 范围展开", en: "IPv4 range expander", desc: "把 CIDR 展开成地址列表", descEn: "Expand a CIDR range into addresses" },
        { name: "MAC 地址查询", en: "MAC address lookup", desc: "查 MAC 的厂商归属", descEn: "Look up a MAC vendor" },
        { name: "MAC 地址生成", en: "MAC address generator", desc: "生成随机 MAC 地址", descEn: "Generate random MAC addresses" },
        { name: "IPv6 地址生成", en: "IPv6 address generator", desc: "生成随机 IPv6 地址", descEn: "Generate random IPv6 addresses" }
      ]
    },
    {
      name: "转换",
      en: "Converters",
      icon: "convert",
      tools: [
        { name: "JSON 转 CSV", en: "JSON to CSV", desc: "把 JSON 数组导出成表格", descEn: "Turn a JSON array into CSV" },
        { name: "XML 格式化", en: "XML formatter", desc: "缩进和校验 XML", descEn: "Indent and validate XML" },
        { name: "YAML 格式化", en: "YAML formatter", desc: "缩进 YAML，转 JSON", descEn: "Indent YAML and convert to JSON" },
        { name: "SQL 格式化", en: "SQL formatter", desc: "把 SQL 语句排整齐", descEn: "Pretty-print SQL queries" },
        { name: "URL 编解码", en: "URL encoder / decoder", desc: "处理百分号编码", descEn: "Encode and decode URL components" }
      ]
    },
    {
      name: "文本",
      en: "Text",
      icon: "text",
      tools: [
        { name: "大小写转换", en: "Case converter", desc: "转驼峰、下划线、全大写等", descEn: "Convert between casing styles" },
        { name: "文本对比", en: "Text diff", desc: "看两段文字差在哪", descEn: "Compare two blocks of text" },
        { name: "字数统计", en: "Word counter", desc: "数字数、字符、行数", descEn: "Count words, characters and lines" },
        { name: "文本去重", en: "Text deduplicator", desc: "按行去掉重复", descEn: "Remove duplicate lines" }
      ]
    },
    {
      name: "数学",
      en: "Math",
      icon: "math",
      tools: [
        { name: "数学表达式", en: "Math evaluator", desc: "算一串表达式", descEn: "Evaluate a math expression" },
        { name: "进制转换", en: "Number base converter", desc: "二、八、十、十六进制互转", descEn: "Convert between number bases" },
        { name: "百分比计算", en: "Percentage calculator", desc: "算占比、增减百分比", descEn: "Compute percentages and changes" }
      ]
    },
    {
      name: "颜色",
      en: "Color",
      icon: "color",
      tools: [
        { name: "颜色转换", en: "Color converter", desc: "HEX、RGB、HSL 互转", descEn: "Convert between HEX, RGB and HSL" },
        { name: "配色生成", en: "Color palette generator", desc: "从一个颜色生成一组搭配", descEn: "Generate a palette from one color" }
      ]
    }
  ]
};
