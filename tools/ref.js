/* 速查 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  var STATUS = {
    100: 'Continue 继续', 101: 'Switching Protocols 切换协议',
    200: 'OK 成功', 201: 'Created 已创建', 202: 'Accepted 已接受', 204: 'No Content 无内容',
    206: 'Partial Content 部分内容',
    301: 'Moved Permanently 永久重定向', 302: 'Found 临时重定向', 304: 'Not Modified 未修改',
    307: 'Temporary Redirect 临时重定向', 308: 'Permanent Redirect 永久重定向',
    400: 'Bad Request 请求有误', 401: 'Unauthorized 未认证', 403: 'Forbidden 禁止访问',
    404: 'Not Found 找不到', 405: 'Method Not Allowed 方法不允许', 408: 'Request Timeout 请求超时',
    409: 'Conflict 冲突', 410: 'Gone 已删除', 413: 'Payload Too Large 内容过大',
    415: 'Unsupported Media Type 媒体类型不支持', 422: 'Unprocessable Entity 语义有误',
    429: 'Too Many Requests 请求过多',
    500: 'Internal Server Error 服务器内部错误', 501: 'Not Implemented 未实现',
    502: 'Bad Gateway 网关错误', 503: 'Service Unavailable 服务不可用',
    504: 'Gateway Timeout 网关超时', 1014: 'CNAME Cross-User Banned 跨账号 CNAME'
  };

  F['http-status'] = function (root) {
    var inp = T.h('input', { class: 'tk-input', placeholder: '输入状态码，如 404 或 1014', type: 'number' });
    root.appendChild(inp);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);
    var list = T.h('div', { class: 'tk-hashes' });
    Object.keys(STATUS).forEach(function (k) {
      list.appendChild(T.h('div', { class: 'tk-hash-row', on: { click: function () { inp.value = k; run(); } } },
        '<span>' + k + '</span><code>' + T.esc(STATUS[k]) + '</code>'));
    });
    function run() {
      var k = inp.value.trim();
      res.innerHTML = STATUS[k] ? '<b>' + k + '</b> ' + T.esc(STATUS[k]) : '<span class="tk-status">没有这个码</span>';
    }
    inp.addEventListener('input', run);
    root.appendChild(list);
  };

  F['cron-parser'] = function (root) {
    var inp = T.h('input', { class: 'tk-input tk-big', placeholder: '例如 */5 * * * * 或 0 9 * * 1-5', spellcheck: 'false' });
    root.appendChild(inp);
    var res = T.h('div', { class: 'tk-regex-out' });
    root.appendChild(res);
    var names = ['分', '时', '日', '月', '周'];
    function part(v, i) {
      if (v === '*') return '每' + names[i];
      if (v === '?') return '不指定';
      if (v.indexOf('*/') === 0) return '每 ' + v.slice(2) + ' ' + names[i];
      if (v.indexOf('-') > -1) return names[i] + ' ' + v.replace('-', ' 到 ');
      if (v.indexOf(',') > -1) return names[i] + ' ' + v.replace(/,/g, '、');
      return names[i] + ' ' + v;
    }
    function run() {
      var p = inp.value.trim().split(/\s+/);
      if (p.length !== 5) { res.innerHTML = '<div class="tk-status">需要 5 个字段：分 时 日 月 周</div>'; return; }
      var bad = p.some(function (x, i) {
        var max = [59, 23, 31, 12, 7][i];
        return !/^[\d*?,\-/]+$/.test(x) || x.split(/[,\-/]/).some(function (n) {
          return n !== '*' && n !== '?' && n !== '' && (Number(n) < 0 || Number(n) > max);
        });
      });
      if (bad) { res.innerHTML = '<div class="tk-status err">有字段超出范围</div>'; return; }
      res.innerHTML = '<div class="tk-status ok">' + p.map(part).join(' · ') + '</div>' +
        '<div class="tk-sub">例：<code>*/5 * * * *</code> 每 5 分钟；<code>0 9 * * 1-5</code> 工作日 9 点</div>';
    }
    inp.addEventListener('input', run);
  };

  F['ua-parser'] = function (root) {
    var box = T.io(root, { placeholder: '粘贴 User-Agent 字符串', outLabel: '解析结果 Output' });
    box.output.readOnly = true;
    function run() {
      var s = box.input.value.trim();
      if (!s) { box.output.value = ''; T.clear(box.status); return; }
      var browser = '未知';
      var bRules = [
        [/Edg\/([\d.]+)/, 'Edge'], [/OPR\/([\d.]+)/, 'Opera'],
        [/Firefox\/([\d.]+)/, 'Firefox'], [/Chrome\/([\d.]+)/, 'Chrome'],
        [/Version\/([\d.]+).*Safari/, 'Safari'], [/MSIE ([\d.]+)/, 'IE']
      ];
      for (var i = 0; i < bRules.length; i++) {
        var m = s.match(bRules[i][0]);
        if (m) { browser = bRules[i][1] + ' ' + (m[1] || ''); break; }
      }
      var os = '未知';
      var oRules = [
        [/Windows NT 10\.0/, 'Windows 10/11'], [/Windows NT 6\.3/, 'Windows 8.1'],
        [/Windows NT 6\.1/, 'Windows 7'], [/Windows/, 'Windows'],
        [/iPhone OS ([\d_]+)/, 'iOS'], [/iPad/, 'iPadOS'], [/Mac OS X ([\d_.]+)/, 'macOS'],
        [/Android ([\d.]+)/, 'Android'], [/Linux/, 'Linux']
      ];
      for (var j = 0; j < oRules.length; j++) {
        var om = s.match(oRules[j][0]);
        if (om) { os = oRules[j][1] + (om[1] ? ' ' + om[1].replace(/_/g, '.') : ''); break; }
      }
      var device = /Mobile/i.test(s) ? '手机' : /Tablet|iPad/i.test(s) ? '平板' : '桌面';
      var bot = /bot|spider|crawler|curl|wget/i.test(s) ? '是' : '否';
      box.output.value = '浏览器：' + browser + '\n系统：' + os + '\n设备：' + device + '\n爬虫：' + bot;
      T.ok(box.status);
    }
    box.input.addEventListener('input', run);
  };
})(window.TOOL_FNS, window.TK);
