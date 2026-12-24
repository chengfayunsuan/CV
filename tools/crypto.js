/* 加密与标识 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['hash'] = function (root) {
    var ctrl = T.panel('输入');
    var demo = T.smallBtn('copy', '填示例', function () { box.setIn('hello chengfa.cv'); });
    ctrl.hd.appendChild(demo);
    var box = T.io({ inLabel: '文本', outLabel: 'hash 值', placeholder: '输入要计算哈希的文本' });
    ctrl.body.appendChild(box.wrap);
    var st = T.status();
    ctrl.body.appendChild(st);
    root.appendChild(ctrl.el);

    var out = T.panel('摘要结果');
    var kvs = T.rows();
    out.body.appendChild(kvs.el);
    root.appendChild(out.el);

    var algos = [['MD5', 'md5'], ['SHA-1', 'SHA-1'], ['SHA-256', 'SHA-256'], ['SHA-512', 'SHA-512']];
    var cur = {};
    function render() {
      kvs.set(algos.map(function (a) { return [a[0], cur[a[1]] || '…']; }));
    }
    function run() {
      var v = box.input.value;
      cur = { md5: T.md5(v) };
      box.setOut(cur.md5);
      render();
      T.setStatus(st, '计算中…');
      T.setCopy(function () { return cur['SHA-256'] || ''; }, null);
      Promise.all(algos.slice(1).map(function (a) {
        return T.sha(a[1], v).then(function (hex) { cur[a[1]] = hex; }).catch(function (e) { cur[a[1]] = e.message; });
      })).then(function () {
        render();
        box.setOut(cur['SHA-256'] || '');
        T.setStatus(st, '已算出 4 种摘要', 'ok');
        T.setCopy(function () { return cur['SHA-256'] || ''; }, null);
      });
    }
    box.input.addEventListener('input', run);
    run();
  };

  F['hmac'] = function (root) {
    var ctrl = T.panel('参数');
    var bar = T.bar();
    var alg = T.sel([['SHA-1', 'HMAC-SHA1'], ['SHA-256', 'HMAC-SHA256'], ['SHA-512', 'HMAC-SHA512']]);
    var key = T.inp('密钥 Key');
    key.style.flex = '2';
    bar.appendChild(T.row('算法', alg));
    bar.appendChild(T.row('密钥', key));
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('同一个消息换不同密钥会得到不同摘要'));
    root.appendChild(ctrl.el);

    var box = T.io({ inLabel: '消息', outLabel: 'Hmac 结果', placeholder: '输入消息' });
    var st = T.status();
    root.appendChild(box.wrap);
    root.appendChild(st);

    function run() {
      var v = box.input.value;
      if (!v) { box.setOut(''); T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      T.hmac(alg.value, key.value, v).then(function (hex) {
        box.setOut(hex);
        T.setStatus(st, '已生成', 'ok');
        T.setCopy(function () { return hex; }, null);
      }).catch(function (e) { T.setStatus(st, e.message, 'err'); });
    }
    [box.input, key, alg].forEach(function (e) { e.addEventListener('input', run); });
    alg.addEventListener('change', run);
  };

  F['password-gen'] = function (root) {
    var ctrl = T.panel('生成设置');
    var bar = T.bar();
    var len = T.h('input', { class: 'wb-input', type: 'number', value: '16', min: '4', max: '128', style: 'flex:0 0 80px' });
    bar.appendChild(T.row('长度', len));
    var opts = T.bar();
    var upper = T.chk('大写', true, gen), lower = T.chk('小写', true, gen),
        digit = T.chk('数字', true, gen), sym = T.chk('符号', true, gen);
    [upper, lower, digit, sym].forEach(function (x) { opts.appendChild(x); });
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(opts);
    ctrl.body.appendChild(T.note('用浏览器安全随机数生成，不联网、不上传'));
    root.appendChild(ctrl.el);

    var out = T.panel('生成的密码');
    var again = T.smallBtn('swap', '换一个', gen);
    out.hd.appendChild(again);
    var box = T.io({ inLabel: '当前密码', outLabel: '历史记录', placeholder: '' });
    box.input.readOnly = true;
    out.body.appendChild(box.wrap);
    root.appendChild(out.el);

    function gen() {
      var pool = '';
      if (upper.querySelector('input').checked) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      if (lower.querySelector('input').checked) pool += 'abcdefghijkmnopqrstuvwxyz';
      if (digit.querySelector('input').checked) pool += '23456789';
      if (sym.querySelector('input').checked) pool += '!@#$%^&*()-_=+[]{}';
      if (!pool) { box.input.value = ''; return; }
      var n = Math.max(4, Math.min(128, parseInt(len.value, 10) || 16));
      var arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      var s = '';
      for (var i = 0; i < n; i++) s += pool[arr[i] % pool.length];
      box.input.value = s;
      box.setOut((box.output.value ? box.output.value + '\n' : '') + s);
      T.setCopy(function () { return s; }, null);
    }
    len.addEventListener('change', gen);
    gen();
  };

  F['uuid-gen'] = function (root) {
    var ctrl = T.panel('生成设置');
    var bar = T.bar();
    var num = T.h('input', { class: 'wb-input', type: 'number', value: '5', min: '1', max: '100', style: 'flex:0 0 80px' });
    var go = T.btn('重新生成', gen, true);
    bar.appendChild(T.row('数量', num));
    bar.appendChild(go);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('UUID v4，浏览器本地生成'));
    root.appendChild(ctrl.el);

    var out = T.panel('结果');
    var box = T.io({ inLabel: 'UUID 列表', outLabel: '说明', placeholder: '' });
    box.input.readOnly = true;
    box.output.value = 'UUID v4 用 crypto.randomUUID 或安全随机数生成，离线可用。';
    out.body.appendChild(box.wrap);
    root.appendChild(out.el);

    function gen() {
      var count = Math.max(1, Math.min(100, parseInt(num.value, 10) || 5));
      var lines = [];
      for (var i = 0; i < count; i++) {
        if (crypto.randomUUID) lines.push(crypto.randomUUID());
        else {
          var b = new Uint8Array(16); crypto.getRandomValues(b);
          b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
          var hx = Array.from(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
          lines.push(hx.slice(0, 8) + '-' + hx.slice(8, 12) + '-' + hx.slice(12, 16) + '-' + hx.slice(16, 20) + '-' + hx.slice(20));
        }
      }
      var s = lines.join('\n');
      box.input.value = s;
      T.setCopy(function () { return s; }, null);
    }
    num.addEventListener('change', gen);
    gen();
  };

  F['jwt-decoder'] = function (root) {
    var ctrl = T.panel('输入 JWT');
    var demo = T.smallBtn('copy', '填示例', function () {
      box.setIn('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6ImNoZW5nZmEiLCJpYXQiOjE3MDAwMDAwMDB9.signature');
    });
    ctrl.hd.appendChild(demo);
    var box = T.io({ inLabel: 'JWT（xxx.yyy.zzz）', outLabel: '解码结果', placeholder: '粘贴 JWT' });
    var st = T.status();
    ctrl.body.appendChild(box.wrap);
    ctrl.body.appendChild(st);
    root.appendChild(ctrl.el);
    ctrl.body.appendChild(T.note('只解开 header 和 payload 看内容，不校验签名'));

    function b64url(s) {
      var b = s.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      var bin = atob(b);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    function run() {
      var parts = box.input.value.trim().split('.');
      if (parts.length < 2) { box.setOut(''); T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      try {
        var head = JSON.parse(b64url(parts[0]));
        var payload = JSON.parse(b64url(parts[1]));
        var out = 'HEADER\n' + JSON.stringify(head, null, 2) +
          '\n\nPAYLOAD\n' + JSON.stringify(payload, null, 2) +
          (parts[2] ? '\n\nSIGNATURE\n' + parts[2] : '');
        box.setOut(out);
        T.setStatus(st, '已解码，未验签', 'ok');
        T.setCopy(function () { return out; }, null);
      } catch (e) {
        box.setOut('');
        T.setStatus(st, '不是合法的 JWT', 'err');
      }
    }
    box.input.addEventListener('input', run);
  };
})(window.TOOL_FNS, window.TK);
