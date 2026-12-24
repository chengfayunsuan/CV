/* 工具页公共库：工作台组件 + 本地算法。全本地，无外部依赖。 */
window.TK = (function () {
  var copyFn = null;
  function setCopy(fn, btn) {
    copyFn = fn;
    if (btn) btn.onclick = function () { copyText(copyFn ? copyFn() : '', btn); };
  }
  function getCopy() { return copyFn ? copyFn() : ''; }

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
  function ico(name) { return '<svg><use href="#i-' + esc(name || 'copy') + '"/></svg>'; }

  function copyText(text, btn) {
    if (!text) return;
    var old = btn ? btn.querySelector('span') : null;
    var orig = old ? old.textContent : null;
    function done() {
      if (!btn || !old) return;
      old.textContent = '已复制';
      btn.classList.add('done');
      setTimeout(function () { old.textContent = orig; btn.classList.remove('done'); }, 1300);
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

  /* 卡片区块：标题 + 右侧动作 + 内容 */
  function panel(title, right) {
    var el = h('div', { class: 'wb-panel' });
    var hd = h('div', { class: 'wb-panel-hd' });
    hd.appendChild(h('span', { class: 'wb-panel-t' }, esc(title || '')));
    if (right) hd.appendChild(right);
    el.appendChild(hd);
    var body = h('div', { class: 'wb-panel-bd' });
    el.appendChild(body);
    return { el: el, body: body, hd: hd };
  }

  /* 按钮行 */
  function bar() {
    return h('div', { class: 'wb-bar' });
  }
  function btn(label, onClick, primary) {
    return h('button', {
      class: 'wb-btn' + (primary ? ' primary' : ''),
      type: 'button',
      on: { click: onClick }
    }, esc(label));
  }
  function smallBtn(icon, label, onClick) {
    return h('button', {
      class: 'wb-mini',
      type: 'button',
      title: label || '',
      on: { click: onClick }
    }, ico(icon) + (label ? '<span>' + esc(label) + '</span>' : ''));
  }

  /* 分段选择 */
  function seg(options, onChange, value) {
    var el = h('div', { class: 'wb-seg' });
    var cur = value != null ? value : options[0][0];
    options.forEach(function (o) {
      var b = h('button', {
        type: 'button',
        class: 'wb-seg-b' + (o[0] === cur ? ' on' : ''),
        on: { click: function () {
          cur = o[0];
          Array.prototype.forEach.call(el.children, function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          onChange(o[0]);
        } }
      }, esc(o[1]));
      el.appendChild(b);
    });
    return el;
  }
  function sel(options, onChange) {
    var s = h('select', { class: 'wb-select' });
    options.forEach(function (o) {
      s.appendChild(h('option', { value: o[0] }, esc(o[1])));
    });
    if (onChange) s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }
  function inp(placeholder) {
    return h('input', { class: 'wb-input', type: 'text', placeholder: placeholder || '', spellcheck: 'false' });
  }
  function chk(label, checked, onChange) {
    var l = h('label', { class: 'wb-chk' });
    var i = h('input', { type: 'checkbox' });
    i.checked = !!checked;
    if (onChange) i.addEventListener('change', function () { onChange(i.checked); });
    l.appendChild(i);
    l.appendChild(document.createTextNode(' ' + esc(label)));
    return l;
  }
  function row(label, control) {
    var r = h('div', { class: 'wb-row' });
    if (label) r.appendChild(h('label', { class: 'wb-row-l' }, esc(label)));
    r.appendChild(control);
    return r;
  }
  function note(text) {
    return h('div', { class: 'wb-note' }, esc(text));
  }
  function status(msg, type) {
    return h('div', { class: 'wb-status' + (type ? ' ' + type : '') }, esc(msg || ''));
  }
  function setStatus(el, msg, type) {
    el.className = 'wb-status' + (type ? ' ' + type : '');
    el.textContent = msg || '';
  }

  /* 双栏：严格对齐，各自有标题、字数、清空、复制 */
  function io(opt) {
    opt = opt || {};
    var wrap = h('div', { class: 'wb-io' });

    function pane(label, readOnly) {
      var p = h('div', { class: 'wb-pane' });
      var hd = h('div', { class: 'wb-pane-hd' });
      hd.appendChild(h('span', { class: 'wb-pane-t' }, esc(label)));
      var meta = h('span', { class: 'wb-pane-meta' });
      var acts = h('div', { class: 'wb-pane-acts' });
      var ta = h('textarea', {
        class: 'wb-ta',
        spellcheck: 'false',
        placeholder: opt.placeholder || ''
      });
      if (readOnly) ta.readOnly = true;
      acts.appendChild(smallBtn('clear', '清空', function () { ta.value = ''; ta.dispatchEvent(new Event('input')); }));
      if (readOnly) acts.appendChild(smallBtn('copy', '复制', function () { copyText(ta.value, this); }));
      hd.appendChild(meta);
      hd.appendChild(acts);
      p.appendChild(hd);
      p.appendChild(ta);
      function count() {
        var s = ta.value;
        meta.textContent = Array.from(s).length + ' 字 · ' + (s ? s.split(/\r?\n/).length : 0) + ' 行';
      }
      ta.addEventListener('input', count);
      count();
      return { p: p, ta: ta, count: count, acts: acts };
    }

    var left = pane(opt.inLabel || '输入 Input', false);
    var right = pane(opt.outLabel || '输出 Output', true);
    right.ta.placeholder = '结果会显示在这里';
    wrap.appendChild(left.p);
    wrap.appendChild(right.p);

    /* 顶部一键复制绑定到输出 */
    setCopy(function () { return right.ta.value; }, null);

    return {
      wrap: wrap, input: left.ta, output: right.ta,
      setOut: function (v) { right.ta.value = v; right.count(); },
      setIn: function (v) { left.ta.value = v; left.count(); left.ta.dispatchEvent(new Event('input')); },
      left: left, right: right
    };
  }

  /* 结果行列表（哈希、颜色、换算等） */
  function rows() {
    var el = h('div', { class: 'wb-kvs' });
    return {
      el: el,
      set: function (pairs) {
        el.innerHTML = '';
        pairs.forEach(function (p) {
          var r = h('div', { class: 'wb-kv' });
          r.appendChild(h('span', { class: 'wb-kv-k' }, esc(p[0])));
          var v = h('code', { class: 'wb-kv-v' }, esc(p[1]));
          r.appendChild(v);
          var cp = smallBtn('copy', '复制', function () { copyText(p[1], this); });
          r.appendChild(cp);
          el.appendChild(r);
        });
      }
    };
  }

  /* 统计格（字数、BMI、百分比等结果） */
  function stats() {
    var el = h('div', { class: 'wb-stats' });
    return {
      el: el,
      set: function (pairs) {
        el.innerHTML = '';
        pairs.forEach(function (p) {
          var c = h('div', { class: 'wb-stat' });
          c.appendChild(h('b', null, esc(String(p[1]))));
          c.appendChild(h('span', null, esc(p[0])));
          el.appendChild(c);
        });
      }
    };
  }

  /* 纯 JS MD5（无外部库，小端字节序输出） */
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
      return [0, 8, 16, 24].map(function (s) { return ('0' + ((v >>> s) & 0xff).toString(16)).slice(-2); }).join('');
    }).join('');
  }

  function toHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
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
  function mathEval(src) {
    var s = src.replace(/\s+/g, ''), pos = 0;
    function peek() { return s[pos]; }
    function expr() {
      var v = term();
      while (peek() === '+' || peek() === '-') {
        var op = s[pos++], r = term();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function term() {
      var v = power();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        var op = s[pos++], r = power();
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
        pos++; var v = expr();
        if (peek() !== ')') throw new Error('括号不匹配');
        pos++; return v;
      }
      var m = s.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
      if (!m) throw new Error('有看不懂的字符：' + (peek() || '末尾'));
      pos += m[0].length;
      return parseFloat(m[0]);
    }
    var val = expr();
    if (pos < s.length) throw new Error('没解析完：' + s.slice(pos));
    if (!isFinite(val)) throw new Error('结果不是有限数字');
    return val;
  }

  return {
    esc: esc, h: h, ico: ico, copyText: copyText, setCopy: setCopy, getCopy: getCopy,
    panel: panel, bar: bar, btn: btn, smallBtn: smallBtn, seg: seg, sel: sel, inp: inp,
    chk: chk, row: row, note: note, status: status, setStatus: setStatus,
    io: io, rows: rows, stats: stats,
    md5: md5, sha: sha, hmac: hmac, mathEval: mathEval
  };
})();
