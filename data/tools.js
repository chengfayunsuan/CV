/* 全站唯一数据源。加工具、改分类只改这个文件，不碰 HTML / CSS / JS。
   分组 { id, name 中文名, en 英文名, icon 图标名, tools: [...] }
   工具 { id, name 中文名, en 英文名, desc 中文说明, descEn 英文说明 }
   id 对应 tools/<分类id>.js 里的 window.TOOL_FNS['<工具id>']。
   这里收的都是纯浏览器本地能跑的，不依赖后端、外部 API 或第三方库。 */

window.TOOLS = {
  updated: "2026-12-24",
  groups: [
    {
      id: "encoding",
      name: "编码与格式化",
      en: "Encoding & formatting",
      icon: "braces",
      tools: [
        { id: "json-formatter", name: "JSON 格式化", en: "JSON formatter", desc: "把 JSON 排整齐或压成一行，顺带校验", descEn: "Pretty-print, minify and validate JSON" },
        { id: "base64", name: "Base64 编解码", en: "Base64 encode / decode", desc: "文本和 Base64 互转，支持中文", descEn: "Convert text to and from Base64, Unicode safe" },
        { id: "url-encode", name: "URL 编解码", en: "URL encode / decode", desc: "处理百分号编码和查询参数", descEn: "Encode and decode URL components" },
        { id: "html-escape", name: "HTML 转义", en: "HTML escape / unescape", desc: "< > & 引号和实体互转", descEn: "Convert special characters to entities and back" }
      ]
    },
    {
      id: "text",
      name: "文本处理",
      en: "Text",
      icon: "text",
      tools: [
        { id: "case-converter", name: "大小写转换", en: "Case converter", desc: "转驼峰、下划线、全大写、全小写等", descEn: "Convert between camelCase, snake_case and more" },
        { id: "line-dedup", name: "按行去重", en: "Line deduplicator", desc: "去掉重复的行，保留顺序", descEn: "Remove duplicate lines while keeping order" },
        { id: "word-counter", name: "字数统计", en: "Word & char counter", desc: "数字数、字符、行数、字节", descEn: "Count words, characters, lines and bytes" },
        { id: "text-diff", name: "文本对比", en: "Text diff", desc: "逐行标出两段文字的差异", descEn: "Compare two texts line by line" },
        { id: "regex-tester", name: "正则测试", en: "Regex tester", desc: "实时试正则，高亮匹配和分组", descEn: "Test regular expressions with live matches" }
      ]
    },
    {
      id: "crypto",
      name: "加密与标识",
      en: "Crypto & IDs",
      icon: "lock",
      tools: [
        { id: "hash", name: "哈希文本", en: "Hash text", desc: "MD5、SHA-1、SHA-256、SHA-512", descEn: "Compute MD5, SHA-1, SHA-256 and SHA-512" },
        { id: "hmac", name: "Hmac 生成", en: "Hmac generator", desc: "带密钥的哈希，选算法填密钥", descEn: "Compute keyed Hmac with a chosen algorithm" },
        { id: "password-gen", name: "密码生成", en: "Password generator", desc: "随机密码，可选长度和字符类型", descEn: "Generate random passwords with custom rules" },
        { id: "uuid-gen", name: "UUID 生成", en: "UUID generator", desc: "批量生成 UUID v4", descEn: "Generate UUID v4 identifiers" },
        { id: "jwt-decoder", name: "JWT 解析", en: "JWT decoder", desc: "解开 header 和 payload 看内容，不验签", descEn: "Inspect JWT header and payload without verifying" }
      ]
    },
    {
      id: "convert",
      name: "转换",
      en: "Converters",
      icon: "convert",
      tools: [
        { id: "timestamp", name: "时间戳转换", en: "Timestamp converter", desc: "Unix 时间戳和日期互转", descEn: "Convert between Unix timestamps and dates" },
        { id: "base-converter", name: "进制转换", en: "Number base converter", desc: "二、八、十、十六进制互转", descEn: "Convert between binary, octal, decimal and hex" },
        { id: "color-converter", name: "颜色转换", en: "Color converter", desc: "HEX、RGB、HSL 互转", descEn: "Convert between HEX, RGB and HSL" },
        { id: "json-to-csv", name: "JSON 转 CSV", en: "JSON to CSV", desc: "把对象数组导成表格", descEn: "Turn an array of objects into CSV" },
        { id: "unit-converter", name: "单位换算", en: "Unit converter", desc: "长度、重量、温度、存储单位换算", descEn: "Convert length, weight, temperature and data units" }
      ]
    },
    {
      id: "calc",
      name: "计算",
      en: "Calculators",
      icon: "math",
      tools: [
        { id: "math-eval", name: "数学表达式", en: "Math evaluator", desc: "算一串带括号的表达式", descEn: "Evaluate a math expression" },
        { id: "percentage", name: "百分比计算", en: "Percentage calculator", desc: "算占比、增减百分比、原价折扣", descEn: "Compute percentages, changes and discounts" },
        { id: "date-diff", name: "日期天数差", en: "Date difference", desc: "算两个日期之间差多少天", descEn: "Count the days between two dates" },
        { id: "bmi", name: "BMI 计算", en: "BMI calculator", desc: "按身高体重算体质指数", descEn: "Calculate body mass index from height and weight" }
      ]
    },
    {
      id: "ref",
      name: "速查",
      en: "Reference",
      icon: "code",
      tools: [
        { id: "http-status", name: "HTTP 状态码", en: "HTTP status codes", desc: "查 200、404、500 这些码是什么意思", descEn: "Look up what an HTTP status code means" },
        { id: "cron-parser", name: "Cron 表达式", en: "Cron parser", desc: "把定时表达式翻成人话", descEn: "Explain a cron schedule in plain language" },
        { id: "ua-parser", name: "User-Agent 解析", en: "User-Agent parser", desc: "拆出浏览器、系统、设备信息", descEn: "Break down browser, OS and device from a UA string" }
      ]
    }
  ]
};
