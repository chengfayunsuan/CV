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
    var ctrl = T.panel('查状态码');
    var inp = T.inp('输入状态码，如 404 或 1014');
    inp.type = 'number';
    ctrl.body.appendChild(inp);
    root.appendChild(ctrl.el);

    var out = T.panel('含义');
    var res = T.h('div', { class: 'wb-result' });
    out.body.appendChild(res);
    root.appendChild(out.el);

    var list = T.panel('全部状态码');
    var kvs = T.rows();
    list.body.appendChild(kvs.el);
    root.appendChild(list.el);

    function run() {
      var k = inp.value.trim();
      var v = STATUS[k];
      res.innerHTML = v ? '<b>' + T.esc(k) + '</b> ' + T.esc(v) : '<span class="wb-note">没有这个码</span>';
      T.setCopy(function () { return v ? k + ' ' + v : ''; }, null);
    }
    function fill() {
      kvs.set(Object.keys(STATUS).map(function (k) { return [k, STATUS[k]]; }));
    }
    inp.addEventListener('input', run);
    fill();
    run();
  };

  F['cron-parser'] = function (root) {
    var ctrl = T.panel('Cron 表达式');
    var bar = T.bar();
    var inp = T.inp('例如 */5 * * * * 或 0 9 * * 1-5');
    inp.style.fontSize = '15px';
    var demo = T.btn('示例', function () { inp.value = '0 9 * * 1-5'; run(); });
    bar.appendChild(inp);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('5 个字段：分 时 日 月 周；* 每、*/n 每隔 n、a-b 范围、a,b 列举'));
    root.appendChild(ctrl.el);

    var out = T.panel('白话解释');
    var res = T.h('div', { class: 'wb-result' });
    var st = T.status();
    out.body.appendChild(res);
    out.body.appendChild(st);
    root.appendChild(out.el);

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
      if (p.length !== 5) { res.innerHTML = ''; T.setStatus(st, '需要 5 个字段：分 时 日 月 周', 'err'); T.setCopy(function () { return ''; }, null); return; }
      var bad = p.some(function (x, i) {
        var max = [59, 23, 31, 12, 7][i];
        return !/^[\d*?,\-/]+$/.test(x) || x.split(/[,\-/]/).some(function (n) {
          return n !== '*' && n !== '?' && n !== '' && (Number(n) < 0 || Number(n) > max);
        });
      });
      if (bad) { res.innerHTML = ''; T.setStatus(st, '有字段超出范围', 'err'); T.setCopy(function () { return ''; }, null); return; }
      var text = p.map(part).join(' · ');
      res.innerHTML = '<b>' + T.esc(text) + '</b>';
      T.setStatus(st, '解析成功', 'ok');
      T.setCopy(function () { return text; }, null);
    }
    inp.addEventListener('input', run);
    run();
  };

  F['ua-parser'] = function (root) {
    var ctrl = T.panel('User-Agent');
    var demo = T.smallBtn('copy', '填示例', function () {
      box.setIn('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
    });
    ctrl.hd.appendChild(demo);
    var box = T.io({ inLabel: 'UA 字符串', outLabel: '解析结果', placeholder: '粘贴 User-Agent' });
    var st = T.status();
    ctrl.body.appendChild(box.wrap);
    ctrl.body.appendChild(st);
    root.appendChild(ctrl.el);

    function run() {
      var s = box.input.value.trim();
      if (!s) { box.setOut(''); T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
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
      var out = '浏览器：' + browser + '\n系统：' + os + '\n设备：' + device + '\n爬虫：' + bot;
      box.setOut(out);
      T.setStatus(st, '已解析', 'ok');
      T.setCopy(function () { return out; }, null);
    }
    box.input.addEventListener('input', run);
  };
})(window.TOOL_FNS, window.TK);
