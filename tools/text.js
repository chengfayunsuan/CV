/* 文本处理 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['case-converter'] = function (root) {
    var box = T.io(root, { placeholder: '输入文字', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    function words(s) {
      return s.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .split(/[^a-zA-Z0-9\u4e00-\u9fa5]+/).filter(Boolean);
    }
    var modes = [
      ['大写', function (s) { return s.toUpperCase(); }],
      ['小写', function (s) { return s.toLowerCase(); }],
      ['驼峰', function (s) { var w = words(s); return w.map(function (x, i) {
        return i ? x.charAt(0).toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase(); }).join(''); }],
      ['帕斯卡', function (s) { return words(s).map(function (x) {
        return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join(''); }],
      ['下划线', function (s) { return words(s).map(function (x) { return x.toLowerCase(); }).join('_'); }],
      ['短横线', function (s) { return words(s).map(function (x) { return x.toLowerCase(); }).join('-'); }],
      ['句首大写', function (s) { return s.toLowerCase().replace(/(^|[.!?]\s*)(\w)/g, function (m, p, c) { return p + c.toUpperCase(); }); }]
    ];
    modes.forEach(function (m) {
      bar.appendChild(T.h('button', { class: 'tk-btn', type: 'button', on: { click: function () {
        box.output.value = m[1](box.input.value);
        T.ok(box.status);
      } } }, m[0]));
    });
    root.insertBefore(bar, box.wrap);
  };

  F['line-dedup'] = function (root) {
    var box = T.io(root, { placeholder: '每行一条', outLabel: '去重后 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var keep = T.h('label', { class: 'tk-check' });
    var trim = T.h('input', { type: 'checkbox' });
    keep.appendChild(trim);
    keep.appendChild(document.createTextNode(' 忽略首尾空格'));
    var go = T.h('button', { class: 'tk-btn', type: 'button' }, '去重');
    function run() {
      var lines = box.input.value.split(/\r?\n/);
      var seen = Object.create(null);
      var out = [];
      lines.forEach(function (l) {
        var k = trim.checked ? l.trim() : l;
        if (!Object.prototype.hasOwnProperty.call(seen, k)) {
          seen[k] = 1;
          out.push(l);
        }
      });
      box.output.value = out.join('\n');
      T.ok(box.status, '去掉 ' + (lines.length - out.length) + ' 行');
    }
    go.addEventListener('click', run);
    trim.addEventListener('change', run);
    bar.appendChild(keep);
    bar.appendChild(go);
    root.insertBefore(bar, box.wrap);
  };

  F['word-counter'] = function (root) {
    var ta = T.h('textarea', { class: 'tk-ta tk-tall', placeholder: '粘贴文字', spellcheck: 'false' });
    root.appendChild(ta);
    var stats = T.h('div', { class: 'tk-stats' });
    root.appendChild(stats);
    function run() {
      var s = ta.value;
      var chars = Array.from(s).length;
      var cjk = (s.match(/[\u4e00-\u9fa5]/g) || []).length;
      var words = (s.match(/[A-Za-z0-9_'-]+/g) || []).length;
      var lines = s ? s.split(/\r?\n/).length : 0;
      var bytes = new TextEncoder().encode(s).length;
      stats.innerHTML = [
        ['字符', chars], ['汉字', cjk], ['英文词', words], ['行数', lines], ['字节', bytes]
      ].map(function (p) {
        return '<div class="tk-stat"><b>' + p[1] + '</b><span>' + p[0] + '</span></div>';
      }).join('');
    }
    ta.addEventListener('input', run);
    run();
  };

  F['text-diff'] = function (root) {
    var box = T.io(root, { inLabel: '原文 Original', outLabel: '对比结果 Diff', placeholder: '两边各粘贴一段文字' });
    box.input.remove();
    var left = box.wrap.children[0];
    var a = T.h('textarea', { class: 'tk-ta', placeholder: '原文', spellcheck: 'false' });
    left.appendChild(a);
    var b = T.h('textarea', { class: 'tk-ta', placeholder: '对比', spellcheck: 'false' });
    var right = box.wrap.children[1];
    right.insertBefore(b, right.querySelector('.tk-outbar'));

    function lcs(x, y) {
      var m = x.length, n = y.length;
      var dp = Array.from({ length: m + 1 }, function () { return new Uint32Array(n + 1); });
      for (var i = m - 1; i >= 0; i--) for (var j = n - 1; j >= 0; j--)
        dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      return dp;
    }
    function run() {
      var x = a.value.split(/\r?\n/), y = b.value.split(/\r?\n/);
      var dp = lcs(x, y), i = 0, j = 0, out = [], same = 0, add = 0, del = 0;
      while (i < x.length && j < y.length) {
        if (x[i] === y[j]) { out.push('  ' + T.esc(x[i])); i++; j++; same++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push('- ' + T.esc(x[i])); i++; del++; }
        else { out.push('+ ' + T.esc(y[j])); j++; add++; }
      }
      while (i < x.length) { out.push('- ' + T.esc(x[i++])); del++; }
      while (j < y.length) { out.push('+ ' + T.esc(y[j++])); add++; }
      box.output.value = out.join('\n');
      T.ok(box.status, '相同 ' + same + ' · 新增 ' + add + ' · 删除 ' + del);
    }
    a.addEventListener('input', run);
    b.addEventListener('input', run);
    run();
  };

  F['regex-tester'] = function (root) {
    var bar = T.h('div', { class: 'tk-bar' });
    var pat = T.h('input', { class: 'tk-input', placeholder: '正则表达式，如 \\d+' });
    var flags = T.h('input', { class: 'tk-input tk-flags', value: 'g', placeholder: '标志 g i m s' });
    bar.appendChild(pat);
    bar.appendChild(flags);
    root.appendChild(bar);

    var ta = T.h('textarea', { class: 'tk-ta tk-tall', placeholder: '测试文本', spellcheck: 'false' });
    root.appendChild(ta);
    var res = T.h('div', { class: 'tk-regex-out' });
    root.appendChild(res);

    function run() {
      if (!pat.value) { res.innerHTML = ''; return; }
      var re;
      try { re = new RegExp(pat.value, flags.value); }
      catch (e) { res.innerHTML = '<div class="tk-status err">正则有误：' + T.esc(e.message) + '</div>'; return; }
      var text = ta.value, matches = [];
      if (flags.value.indexOf('g') > -1) {
        var m, guard = 0;
        while ((m = re.exec(text)) !== null && guard++ < 5000) {
          matches.push(m);
          if (!m[0]) re.lastIndex++;
        }
      } else {
        var one = re.exec(text);
        if (one) matches.push(one);
      }
      if (!matches.length) { res.innerHTML = '<div class="tk-status">没有匹配</div>'; return; }
      var html = '<div class="tk-status ok">匹配 ' + matches.length + ' 处</div><div class="tk-tags">';
      matches.slice(0, 200).forEach(function (m) {
        html += '<span class="tk-tag">' + T.esc(m[0] || '(空)') + '</span>';
      });
      if (matches.length > 200) html += '<span class="tk-tag">…其余 ' + (matches.length - 200) + ' 处</span>';
      html += '</div>';
      if (matches[0].length > 1) {
        html += '<div class="tk-sub">第一处分组：</div><div class="tk-tags">';
        for (var k = 1; k < matches[0].length; k++)
          html += '<span class="tk-tag">$' + k + ' = ' + T.esc(matches[0][k] == null ? '(未参与)' : matches[0][k]) + '</span>';
        html += '</div>';
      }
      res.innerHTML = html;
    }
    [pat, flags, ta].forEach(function (e) { e.addEventListener('input', run); });
    run();
  };
})(window.TOOL_FNS, window.TK);
