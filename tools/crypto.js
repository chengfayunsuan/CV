/* 加密与标识 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['hash'] = function (root) {
    var box = T.io(root, { placeholder: '输入要计算哈希的文本', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var rows = T.h('div', { class: 'tk-hashes' });
    box.output.remove();
    box.output = rows;
    box.wrap.children[1].appendChild(rows);
    box.wrap.children[1].querySelector('.tk-copy').addEventListener('click', function () {
      T.copyText(rows.textContent, this);
    });
    var algos = [
      ['MD5', 'md5'], ['SHA-1', 'SHA-1'], ['SHA-256', 'SHA-256'], ['SHA-512', 'SHA-512']
    ];
    var out = {};
    function render() {
      rows.innerHTML = '';
      algos.forEach(function (a) {
        rows.appendChild(T.h('div', { class: 'tk-hash-row' },
          '<span>' + a[0] + '</span><code>' + T.esc(out[a[1]] || '…') + '</code>'));
      });
    }
    function run() {
      var v = box.input.value;
      out = {};
      out['md5'] = T.md5(v);
      render();
      T.ok(box.status, '计算中…');
      Promise.all(algos.slice(1).map(function (a) {
        return T.sha(a[1], v).then(function (hex) { out[a[1]] = hex; }).catch(function (e) { out[a[1]] = e.message; });
      })).then(function () { render(); T.ok(box.status); });
    }
    box.input.addEventListener('input', run);
    run();
  };

  F['hmac'] = function (root) {
    var bar = T.h('div', { class: 'tk-bar' });
    var sel = T.h('select', { class: 'tk-select' });
    [['SHA-1', 'HMAC-SHA1'], ['SHA-256', 'HMAC-SHA256'], ['SHA-512', 'HMAC-SHA512']].forEach(function (o) {
      sel.appendChild(T.h('option', { value: o[0] }, o[1]));
    });
    var key = T.h('input', { class: 'tk-input', placeholder: '密钥 Key', type: 'text' });
    bar.appendChild(sel);
    bar.appendChild(key);
    root.appendChild(bar);
    var box = T.io(root, { placeholder: '输入消息', outLabel: 'Hmac 结果 Output' });
    function run() {
      var v = box.input.value;
      if (!v) { box.output.value = ''; T.clear(box.status); return; }
      T.hmac(sel.value, key.value, v).then(function (hex) {
        box.output.value = hex; T.ok(box.status);
      }).catch(function (e) { T.err(box.status, e.message); });
    }
    [box.input, key, sel].forEach(function (e) { e.addEventListener('input', run); });
    sel.addEventListener('change', run);
  };

  F['password-gen'] = function (root) {
    var bar = T.h('div', { class: 'tk-bar' });
    bar.appendChild(T.h('label', { class: 'tk-row-label' }, '长度'));
    var len = T.h('input', { class: 'tk-input tk-num', type: 'number', value: '16', min: '4', max: '128' });
    bar.appendChild(len);
    var upper = chk('大写', true), lower = chk('小写', true), digit = chk('数字', true), sym = chk('符号', true);
    function chk(label, on) {
      var l = T.h('label', { class: 'tk-check' });
      var i = T.h('input', { type: 'checkbox' });
      i.checked = on;
      l.appendChild(i);
      l.appendChild(document.createTextNode(' ' + label));
      bar.appendChild(l);
      return i;
    }
    root.appendChild(bar);
    var box = T.io(root, { inLabel: '生成的密码', outLabel: '历史 / 批量', placeholder: '' });
    box.input.readOnly = true;
    var go = T.h('button', { class: 'tk-btn', type: 'button' }, '重新生成');
    root.insertBefore(go, box.wrap);
    function gen() {
      var pool = '';
      if (upper.checked) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      if (lower.checked) pool += 'abcdefghijkmnopqrstuvwxyz';
      if (digit.checked) pool += '23456789';
      if (sym.checked) pool += '!@#$%^&*()-_=+[]{}';
      if (!pool) { T.err(box.status, '至少选一种字符'); return; }
      var n = Math.max(4, Math.min(128, parseInt(len.value, 10) || 16));
      var arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      var out = '';
      for (var i = 0; i < n; i++) out += pool[arr[i] % pool.length];
      box.input.value = out;
      box.output.value = (box.output.value ? box.output.value + '\n' : '') + out;
      T.ok(box.status, '已生成');
      T.copyText(out, go);
    }
    go.addEventListener('click', gen);
    len.addEventListener('change', gen);
    gen();
  };

  F['uuid-gen'] = function (root) {
    var bar = T.h('div', { class: 'tk-bar' });
    var n = T.h('input', { class: 'tk-input tk-num', type: 'number', value: '5', min: '1', max: '100' });
    bar.appendChild(T.h('label', { class: 'tk-row-label' }, '生成数量'));
    bar.appendChild(n);
    var go = T.h('button', { class: 'tk-btn', type: 'button' }, '生成');
    bar.appendChild(go);
    root.appendChild(bar);
    var box = T.io(root, { inLabel: '结果', outLabel: '说明' });
    box.input.readOnly = true;
    box.output.value = 'UUID v4，用浏览器 crypto.randomUUID 或安全随机数生成，本地离线。';
    function gen() {
      var count = Math.max(1, Math.min(100, parseInt(n.value, 10) || 5));
      var lines = [];
      for (var i = 0; i < count; i++) {
        if (crypto.randomUUID) lines.push(crypto.randomUUID());
        else {
          var b = new Uint8Array(16); crypto.getRandomValues(b);
          b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
          var h = Array.from(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
          lines.push(h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20));
        }
      }
      box.input.value = lines.join('\n');
      T.ok(box.status, '生成 ' + count + ' 个');
      T.copyText(box.input.value, go);
    }
    go.addEventListener('click', gen);
    n.addEventListener('change', gen);
    gen();
  };

  F['jwt-decoder'] = function (root) {
    var box = T.io(root, { placeholder: '粘贴 JWT（xxx.yyy.zzz）', outLabel: '解码结果 Output' });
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
      if (parts.length < 2) { box.output.value = ''; T.clear(box.status); return; }
      try {
        var head = JSON.parse(b64url(parts[0]));
        var payload = JSON.parse(b64url(parts[1]));
        box.output.value = 'HEADER\n' + JSON.stringify(head, null, 2) +
          '\n\nPAYLOAD\n' + JSON.stringify(payload, null, 2) +
          (parts[2] ? '\n\nSIGNATURE\n' + parts[2] : '');
        T.ok(box.status, '只解码，未验签');
      } catch (e) { T.err(box.status, '不是合法的 JWT'); }
    }
    box.input.addEventListener('input', run);
  };
})(window.TOOL_FNS, window.TK);
