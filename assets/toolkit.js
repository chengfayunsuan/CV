/* 工具页公共库：DOM 构造、复制、哈希、表达式求值。全本地，无外部依赖。 */
window.TK = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function h(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'on') Object.keys(attrs[k]).forEach(function (ev) { e.addEventListener(ev, attrs[k][ev]); });
      else e.setAttribute(k, attrs[k]);
    });
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* 两栏：输入 + 输出，带复制按钮。返回 { input, output, status } */
  function io(root, opt) {
    opt = opt || {};
    var wrap = h('div', { class: 'tk-io' });
    var left = h('div', { class: 'tk-pane' });
    var right = h('div', { class: 'tk-pane' });

    left.appendChild(h('div', { class: 'tk-label' }, esc(opt.inLabel || '输入 Input')));
    var input = h('textarea', { class: 'tk-ta', placeholder: opt.placeholder || '', spellcheck: 'false' });
    left.appendChild(input);

    right.appendChild(h('div', { class: 'tk-label' }, esc(opt.outLabel || '输出 Output')));
    var outBar = h('div', { class: 'tk-outbar' });
    var status = h('span', { class: 'tk-status' });
    var copy = h('button', {
      class: 'tk-copy', type: 'button',
      on: { click: function () { copyText(output.value, copy); } }
    }, '复制');
    outBar.appendChild(status);
    outBar.appendChild(copy);
    right.appendChild(outBar);
    var output = h('textarea', { class: 'tk-ta', readonly: 'readonly', spellcheck: 'false' });
    right.appendChild(output);

    wrap.appendChild(left);
    wrap.appendChild(right);
    root.appendChild(wrap);
    return { input: input, output: output, status: status, wrap: wrap };
  }

  function copyText(text, btn) {
    if (!text) return;
    function done() {
      var old = btn.textContent;
      btn.textContent = '已复制';
      setTimeout(function () { btn.textContent = old; }, 1200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      t.remove();
    }
  }

  function ok(status, msg) {
    status.className = 'tk-status ok';
    status.textContent = msg || '完成';
  }
  function err(status, msg) {
    status.className = 'tk-status err';
    status.textContent = msg || '出错';
  }
  function clear(status) {
    status.className = 'tk-status';
    status.textContent = '';
  }

  /* 一行控件：label + 控件 */
  function row(root, label, control) {
    var r = h('div', { class: 'tk-row' });
    if (label) r.appendChild(h('label', { class: 'tk-row-label' }, esc(label)));
    r.appendChild(control);
    root.appendChild(r);
    return r;
  }

  /* 纯 JS MD5（无外部库） */
  function md5(str) {
    var utf8 = unescape(encodeURIComponent(str));
    var len = utf8.length;
    var words = [];
    for (var i = 0; i < len; i++) words[i >> 2] |= utf8.charCodeAt(i) << ((i % 4) * 8);
    words[len >> 2] |= 0x80 << ((len % 4) * 8);
    words[(((len + 8) >> 6) + 1) * 16 - 2] = len * 8;

    var K = [];
    for (var j = 0; j < 64; j++) K[j] = Math.floor(Math.abs(Math.sin(j + 1)) * 0x100000000);
    var S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
             5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
             4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
             6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    var a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;

    function rotl(x, n) { return (x << n) | (x >>> (32 - n)); }
    function cmn(q, a, b, x, s, t) { a = (a + q + (x | 0) + t) | 0; return (rotl(a, s) + b) | 0; }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }

    for (var offset = 0; offset < words.length; offset += 16) {
      var w = words.slice(offset, offset + 16);
      var A = a, B = b, C = c, D = d;
      for (var k = 0; k < 64; k++) {
        var f, g;
        if (k < 16) { f = ff(A, B, C, D, w[k], S[k], K[k]); g = D; D = C; C = B; B = f; A = g; }
        else if (k < 32) { f = gg(A, B, C, D, w[(5 * k + 1) % 16], S[k], K[k]); g = D; D = C; C = B; B = f; A = g; }
        else if (k < 48) { f = hh(A, B, C, D, w[(3 * k + 5) % 16], S[k], K[k]); g = D; D = C; C = B; B = f; A = g; }
        else { f = ii(A, B, C, D, w[(7 * k) % 16], S[k], K[k]); g = D; D = C; C = B; B = f; A = g; }
      }
      a = (a + A) | 0; b = (b + B) | 0; c = (c + C) | 0; d = (d + D) | 0;
    }
    return [a, b, c, d].map(function (v) {
      return [0, 8, 16, 24].map(function (s) {
        return ('0' + ((v >>> s) & 0xff).toString(16)).slice(-2);
      }).join('');
    }).join('');
  }

  function toHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function sha(algo, str) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('当前环境不支持 Web Crypto'));
    return window.crypto.subtle.digest(algo, new TextEncoder().encode(str)).then(toHex);
  }

  function hmac(algo, key, str) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('当前环境不支持 Web Crypto'));
    return window.crypto.subtle.importKey('raw', new TextEncoder().encode(key),
      { name: 'HMAC', hash: algo }, false, ['sign'])
      .then(function (k) { return window.crypto.subtle.sign('HMAC', k, new TextEncoder().encode(str)); })
      .then(toHex);
  }

  /* 表达式求值：分词 + 递归下降，不用 eval */
  function mathEval(src) {
    var s = src.replace(/\s+/g, '');
    var pos = 0;
    function peek() { return s[pos]; }
    function expr() {
      var v = term();
      while (peek() === '+' || peek() === '-') {
        var op = s[pos++];
        var r = term();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function term() {
      var v = power();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        var op = s[pos++];
        var r = power();
        if ((op === '/' || op === '%') && r === 0) throw new Error('除数不能为 0');
        v = op === '*' ? v * r : op === '/' ? v / r : v % r;
      }
      return v;
    }
    function power() {
      var v = atom();
      if (peek() === '^') { pos++; v = Math.pow(v, power()); }
      return v;
    }
    function atom() {
      if (peek() === '+') { pos++; return atom(); }
      if (peek() === '-') { pos++; return -atom(); }
      if (peek() === '(') {
        pos++;
        var v = expr();
        if (peek() !== ')') throw new Error('括号不匹配');
        pos++;
        return v;
      }
      var m = s.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
      if (!m) throw new Error('表达式里有看不懂的字符：' + (peek() || '末尾'));
      pos += m[0].length;
      return parseFloat(m[0]);
    }
    var val = expr();
    if (pos < s.length) throw new Error('表达式没解析完：' + s.slice(pos));
    if (!isFinite(val)) throw new Error('结果不是有限数字');
    return val;
  }

  return { esc: esc, h: h, io: io, copyText: copyText, ok: ok, err: err, clear: clear,
           row: row, md5: md5, sha: sha, hmac: hmac, mathEval: mathEval };
})();
