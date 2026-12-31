/* 文本处理 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['case-converter'] = function (root) {
    var ctrl = T.panel('转换方式');
    var bar = T.bar();
    function words(s) {
      return s.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .split(/[^a-zA-Z0-9\u4e00-\u9fa5]+/).filter(Boolean);
    }
    var modes = [
      ['大写', function (s) { return s.toUpperCase(); }],
      ['小写', function (s) { return s.toLowerCase(); }],
      ['驼峰', function (s) { return words(s).map(function (x, i) {
        return i ? x.charAt(0).toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase(); }).join(''); }],
      ['帕斯卡', function (s) { return words(s).map(function (x) {
        return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join(''); }],
      ['下划线', function (s) { return words(s).map(function (x) { return x.toLowerCase(); }).join('_'); }],
      ['短横线', function (s) { return words(s).map(function (x) { return x.toLowerCase(); }).join('-'); }],
      ['句首大写', function (s) { return s.toLowerCase().replace(/(^|[.!?]\s*)(\w)/g, function (m, p, c) { return p + c.toUpperCase(); }); }]
    ];
    var demo = T.btn('填示例', function () { box.setIn('hello world from chengfa'); run(modes[2][1]); });
    bar.appendChild(demo);
    modes.forEach(function (m) {
      bar.appendChild(T.btn(m[0], function () { run(m[1]); }));
    });
    ctrl.body.appendChild(bar);

    var box = T.io({ inLabel: '原文', outLabel: '结果', placeholder: '输入文字' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);
    function run(fn) {
      var out = fn(box.input.value);
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, '已转换', 'ok');
    }
    box.input.addEventListener('input', function () { run(modes[2][1]); });
  };

  F['line-dedup'] = function (root) {
    var ctrl = T.panel('去重选项');
    var bar = T.bar();
    var trim = T.chk('忽略首尾空格', false, run);
    var demo = T.btn('填示例', function () { box.setIn('apple\nbanana\napple\n pear \npear\norange'); });
    bar.appendChild(trim);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('按行去重，保留第一次出现的顺序'));

    var box = T.io({ inLabel: '原始行', outLabel: '去重后', placeholder: '每行一条' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function run() {
      var lines = box.input.value.split(/\r?\n/);
      var seen = Object.create(null), out = [];
      lines.forEach(function (l) {
        var k = trim.querySelector('input').checked ? l.trim() : l;
        if (!Object.prototype.hasOwnProperty.call(seen, k)) { seen[k] = 1; out.push(l); }
      });
      var res = out.join('\n');
      box.setOut(res);
      T.setCopy(function () { return res; }, null);
      T.setStatus(st, lines.length ? '去掉 ' + (lines.length - out.length) + ' 行重复' : '', 'ok');
    }
    box.input.addEventListener('input', run);
  };

  F['word-counter'] = function (root) {
    var ctrl = T.panel('输入文字');
    var demo = T.smallBtn('copy', '填示例', function () {
      ta.value = 'chengfa.cv 是一个在线工具箱。\nHello world, 你好世界。';
      run();
    });
    ctrl.hd.appendChild(demo);
    var ta = T.h('textarea', { class: 'wb-ta', placeholder: '粘贴文字开始统计', spellcheck: 'false' });
    ctrl.body.appendChild(ta);
    root.appendChild(ctrl.el);

    var out = T.panel('统计结果');
    var st = T.stats();
    out.body.appendChild(st.el);
    root.appendChild(out.el);

    function run() {
      var s = ta.value;
      var chars = Array.from(s).length;
      var cjk = (s.match(/[\u4e00-\u9fa5]/g) || []).length;
      var words = (s.match(/[A-Za-z0-9_'-]+/g) || []).length;
      var lines = s ? s.split(/\r?\n/).length : 0;
      var bytes = new TextEncoder().encode(s).length;
      st.set([['字符', chars], ['汉字', cjk], ['英文词', words], ['行数', lines], ['字节', bytes]]);
      T.setCopy(function () {
        return '字符 ' + chars + ' / 汉字 ' + cjk + ' / 英文词 ' + words + ' / 行数 ' + lines + ' / 字节 ' + bytes;
      }, null);
    }
    ta.addEventListener('input', run);
    run();
  };

  F['text-diff'] = function (root) {
    var ctrl = T.panel('两段文本');
    var demo = T.btn('填示例', function () {
      a.value = '第一行\n第二行\n第三行';
      b.value = '第一行\n第二行改了\n第三行\n新增一行';
      run();
    });
    ctrl.hd.appendChild(demo);
    var duo = T.h('div', { class: 'wb-io' });
    function p(label, ph) {
      var d = T.h('div', { class: 'wb-pane' });
      var hd = T.h('div', { class: 'wb-pane-hd' });
      hd.appendChild(T.h('span', { class: 'wb-pane-t' }, label));
      var ta = T.h('textarea', { class: 'wb-ta', placeholder: ph, spellcheck: 'false' });
      d.appendChild(hd);
      d.appendChild(ta);
      duo.appendChild(d);
      return ta;
    }
    var a = p('原文 Original', '粘贴原文'), b = p('对比 Compare', '粘贴修改后的文本');
    ctrl.body.appendChild(duo);
    root.appendChild(ctrl.el);

    var out = T.panel('差异 Diff');
    var st = T.status();
    var diffPane = T.h('div', { class: 'wb-pane' });
    var diffHd = T.h('div', { class: 'wb-pane-hd' });
    diffHd.appendChild(T.h('span', { class: 'wb-pane-t' }, '差异标记（+ 新增 · - 删除）'));
    var diffActs = T.h('div', { class: 'wb-pane-acts' });
    diffActs.appendChild(T.smallBtn('copy', '复制', function () { T.copyText(diffTa.value, this); }));
    diffHd.appendChild(diffActs);
    var diffTa = T.h('textarea', { class: 'wb-ta', readonly: 'readonly', spellcheck: 'false' });
    diffPane.appendChild(diffHd);
    diffPane.appendChild(diffTa);
    out.body.appendChild(diffPane);
    out.body.appendChild(st);
    root.appendChild(out.el);

    function lcs(x, y) {
      var m = x.length, n = y.length;
      var dp = Array.from({ length: m + 1 }, function () { return new Uint32Array(n + 1); });
      for (var i = m - 1; i >= 0; i--) for (var j = n - 1; j >= 0; j--)
        dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      return dp;
    }
    function run() {
      var x = a.value.split(/\r?\n/), y = b.value.split(/\r?\n/);
      var dp = lcs(x, y), i = 0, j = 0, lines = [], same = 0, add = 0, del = 0;
      while (i < x.length && j < y.length) {
        if (x[i] === y[j]) { lines.push('  ' + x[i]); i++; j++; same++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { lines.push('- ' + x[i]); i++; del++; }
        else { lines.push('+ ' + y[j]); j++; add++; }
      }
      while (i < x.length) { lines.push('- ' + x[i++]); del++; }
      while (j < y.length) { lines.push('+ ' + y[j++]); add++; }
      var res = lines.join('\n');
      diffTa.value = res;
      T.setStatus(st, '相同 ' + same + ' 行 · 新增 ' + add + ' 行 · 删除 ' + del + ' 行', 'ok');
      T.setCopy(function () { return res; }, null);
    }
    a.addEventListener('input', run);
    b.addEventListener('input', run);
    run();
  };

  F['regex-tester'] = function (root) {
    var ctrl = T.panel('正则与标志');
    var bar = T.bar();
    var pat = T.inp('正则表达式，例如 \\d+ 或 [a-z]+');
    var flags = T.h('input', { class: 'wb-input', value: 'g', placeholder: '标志', style: 'flex:0 0 84px' });
    var demo = T.btn('填示例', function () {
      pat.value = '\\b\\w+@\\w+\\.\\w+\\b';
      flags.value = 'g';
      ta.value = '联系 a@chengfa.org 或 test@example.com，无效 example@@com';
      run();
    });
    bar.appendChild(pat);
    bar.appendChild(flags);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('标志常用 g（全局）、i（忽略大小写）、m（多行）'));

    var text = T.panel('测试文本');
    var ta = T.h('textarea', { class: 'wb-ta', placeholder: '粘贴要测试的文本', spellcheck: 'false' });
    text.body.appendChild(ta);
    root.appendChild(ctrl.el);
    root.appendChild(text.el);

    var out = T.panel('匹配结果');
    var st = T.status();
    var tags = T.h('div', { class: 'wb-tags' });
    out.body.appendChild(st);
    out.body.appendChild(tags);
    root.appendChild(out.el);

    function run() {
      if (!pat.value) { T.setStatus(st, ''); tags.innerHTML = ''; T.setCopy(function () { return ''; }, null); return; }
      var re;
      try { re = new RegExp(pat.value, flags.value); }
      catch (e) { T.setStatus(st, '正则有误：' + e.message, 'err'); tags.innerHTML = ''; return; }
      var s = ta.value, matches = [];
      if (flags.value.indexOf('g') > -1) {
        var m, guard = 0;
        while ((m = re.exec(s)) !== null && guard++ < 5000) { matches.push(m); if (!m[0]) re.lastIndex++; }
      } else {
        var one = re.exec(s);
        if (one) matches.push(one);
      }
      tags.innerHTML = '';
      if (!matches.length) { T.setStatus(st, '没有匹配'); T.setCopy(function () { return ''; }, null); return; }
      T.setStatus(st, '匹配 ' + matches.length + ' 处', 'ok');
      matches.slice(0, 200).forEach(function (m) {
        tags.appendChild(T.h('span', { class: 'wb-tag' }, m[0] || '(空)'));
      });
      if (matches.length > 200) tags.appendChild(T.h('span', { class: 'wb-tag' }, '…其余 ' + (matches.length - 200) + ' 处'));
      if (matches[0].length > 1) {
        var sub = T.h('div', { class: 'wb-note' }, '第一处分组：');
        for (var k = 1; k < matches[0].length; k++)
          sub.appendChild(T.h('span', { class: 'wb-tag' }, '$' + k + ' = ' + (matches[0][k] == null ? '(未参与)' : matches[0][k])));
        tags.appendChild(sub);
      }
      T.setCopy(function () { return matches.map(function (m) { return m[0]; }).join('\n'); }, null);
    }
    [pat, flags, ta].forEach(function (e) { e.addEventListener('input', run); });
  };

  F['width-convert'] = function (root) {
    var ctrl = T.panel('转换方向');
    var bar = T.bar();
    var mode = 'half';
    bar.appendChild(T.seg([['half', '全角 → 半角'], ['full', '半角 → 全角']], function (v) { mode = v; run(); }));
    bar.appendChild(T.btn('填示例', function () { box.setIn('ＡＢＣ １２３！　你好，chengfa.cv'); }));
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('只转换 ASCII 字符和空格，汉字不动；全角空格 U+3000 与半角空格互转'));

    var box = T.io({ inLabel: '原文', outLabel: '结果', placeholder: '输入文字' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function toHalf(s) {
      return s.replace(/[\uFF01-\uFF5E]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
        .replace(/\u3000/g, ' ');
    }
    function toFull(s) {
      return s.replace(/[\x21-\x7E]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0xFEE0); })
        .replace(/ /g, '\u3000');
    }
    function run() {
      var out = (mode === 'full' ? toFull : toHalf)(box.input.value);
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, box.input.value ? '已转换' : '', 'ok');
    }
    box.input.addEventListener('input', run);
  };
})(window.TOOL_FNS, window.TK);
