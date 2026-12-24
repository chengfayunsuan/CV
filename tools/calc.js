/* 计算 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['math-eval'] = function (root) {
    var inp = T.h('input', { class: 'tk-input tk-big', placeholder: '例如 (12 + 8) * 3 / 2 ^ 2', spellcheck: 'false' });
    root.appendChild(inp);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);
    function run() {
      if (!inp.value.trim()) { res.innerHTML = ''; return; }
      try {
        var v = T.mathEval(inp.value);
        res.innerHTML = '<b>' + T.esc(String(v)) + '</b>';
      } catch (e) { res.innerHTML = '<span class="tk-status err">' + T.esc(e.message) + '</span>'; }
    }
    inp.addEventListener('input', run);
    run();
  };

  F['percentage'] = function (root) {
    var bar = T.h('div', { class: 'tk-bar' });
    var mode = T.h('select', { class: 'tk-select' });
    [['pct', 'A 占 B 的百分之几'], ['change', '从 A 到 B 增减百分之几'], ['of', 'B 的 A% 是多少'], ['discount', '原价 A 打 B 折']].forEach(function (o) {
      mode.appendChild(T.h('option', { value: o[0] }, o[1]));
    });
    bar.appendChild(mode);
    root.appendChild(bar);
    var row = T.h('div', { class: 'tk-bar' });
    var a = T.h('input', { class: 'tk-input tk-num', type: 'number', placeholder: 'A', value: '0' });
    var b = T.h('input', { class: 'tk-input tk-num', type: 'number', placeholder: 'B', value: '0' });
    row.appendChild(a);
    row.appendChild(b);
    root.appendChild(row);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);
    function fmt(n) { return isFinite(n) ? String(Math.round(n * 1e8) / 1e8) : '—'; }
    function run() {
      var x = parseFloat(a.value), y = parseFloat(b.value);
      if (isNaN(x) || isNaN(y)) { res.textContent = ''; return; }
      var out = '';
      if (mode.value === 'pct') out = fmt(y === 0 ? NaN : x / y * 100) + ' %';
      else if (mode.value === 'change') out = fmt(y === 0 ? NaN : (x - y) / y * 100) + ' %';
      else if (mode.value === 'of') out = fmt(y * x / 100);
      else out = fmt(x * y / 10);
      res.innerHTML = '<b>' + T.esc(out) + '</b>';
    }
    [a, b, mode].forEach(function (e) { e.addEventListener('input', run); });
    mode.addEventListener('change', run);
    run();
  };

  F['date-diff'] = function (root) {
    var row = T.h('div', { class: 'tk-bar' });
    var d1 = T.h('input', { class: 'tk-input', type: 'date' });
    var d2 = T.h('input', { class: 'tk-input', type: 'date' });
    row.appendChild(d1);
    row.appendChild(d2);
    root.appendChild(row);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);
    function run() {
      if (!d1.value || !d2.value) { res.textContent = ''; return; }
      var a = new Date(d1.value + 'T00:00:00'), b = new Date(d2.value + 'T00:00:00');
      var days = Math.round((b - a) / 86400000);
      res.innerHTML = '<b>' + Math.abs(days) + '</b> 天' +
        (days < 0 ? '（B 在 A 之前 ' + Math.abs(days) + ' 天）' : days > 0 ? '（B 在 A 之后）' : '（同一天）');
    }
    [d1, d2].forEach(function (e) { e.addEventListener('input', run); });
  };

  F['bmi'] = function (root) {
    var row = T.h('div', { class: 'tk-bar' });
    var h = T.h('input', { class: 'tk-input tk-num', type: 'number', placeholder: '身高 cm', value: '170' });
    var w = T.h('input', { class: 'tk-input tk-num', type: 'number', placeholder: '体重 kg', value: '65' });
    row.appendChild(h);
    row.appendChild(w);
    root.appendChild(row);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);
    function run() {
      var cm = parseFloat(h.value), kg = parseFloat(w.value);
      if (!cm || !kg || cm <= 0 || kg <= 0) { res.textContent = ''; return; }
      var b = kg / ((cm / 100) * (cm / 100));
      var label = b < 18.5 ? '偏瘦' : b < 24 ? '正常' : b < 28 ? '偏重' : '肥胖';
      res.innerHTML = '<b>' + b.toFixed(1) + '</b> · ' + label;
    }
    [h, w].forEach(function (e) { e.addEventListener('input', run); });
    run();
  };
})(window.TOOL_FNS, window.TK);
