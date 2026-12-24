/* 计算 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['math-eval'] = function (root) {
    var ctrl = T.panel('表达式');
    var bar = T.bar();
    var inp = T.inp('例如 (12 + 8) * 3 / 2 ^ 2');
    inp.style.height = '40px';
    inp.style.fontSize = '15px';
    var demo = T.btn('示例', function () { inp.value = '(12 + 8) * 3 / 2 ^ 2'; run(); });
    bar.appendChild(inp);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('支持 + - * / % ^ 和括号，^ 表示乘方'));
    root.appendChild(ctrl.el);

    var out = T.panel('结果');
    var res = T.h('div', { class: 'wb-result' });
    var st = T.status();
    out.body.appendChild(res);
    out.body.appendChild(st);
    root.appendChild(out.el);

    function run() {
      if (!inp.value.trim()) { res.innerHTML = ''; T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      try {
        var v = T.mathEval(inp.value);
        var s = String(v);
        res.innerHTML = '<b>' + T.esc(s) + '</b>';
        T.setStatus(st, '=' + inp.value.replace(/\s+/g, ''), 'ok');
        T.setCopy(function () { return s; }, null);
      } catch (e) {
        res.innerHTML = '';
        T.setStatus(st, e.message, 'err');
        T.setCopy(function () { return ''; }, null);
      }
    }
    inp.addEventListener('input', run);
    run();
  };

  F['percentage'] = function (root) {
    var ctrl = T.panel('计算方式');
    var bar = T.bar();
    var mode = T.sel([['pct', 'A 占 B 的百分之几'], ['change', '从 A 到 B 增减百分之几'], ['of', 'B 的 A% 是多少'], ['discount', '原价 A 打 B 折']]);
    bar.appendChild(mode);
    ctrl.body.appendChild(bar);
    var r = T.bar();
    var a = T.inp('A'), b = T.inp('B');
    a.type = b.type = 'number';
    a.value = '25'; b.value = '100';
    r.appendChild(T.row('A', a));
    r.appendChild(T.row('B', b));
    ctrl.body.appendChild(r);
    root.appendChild(ctrl.el);

    var out = T.panel('结果');
    var res = T.h('div', { class: 'wb-result' });
    out.body.appendChild(res);
    root.appendChild(out.el);

    function fmt(n) { return isFinite(n) ? String(Math.round(n * 1e8) / 1e8) : '—'; }
    function run() {
      var x = parseFloat(a.value), y = parseFloat(b.value);
      if (isNaN(x) || isNaN(y)) { res.textContent = ''; T.setCopy(function () { return ''; }, null); return; }
      var s = '';
      if (mode.value === 'pct') s = fmt(y === 0 ? NaN : x / y * 100) + ' %';
      else if (mode.value === 'change') s = fmt(y === 0 ? NaN : (x - y) / y * 100) + ' %';
      else if (mode.value === 'of') s = fmt(y * x / 100);
      else s = fmt(x * y / 10);
      res.innerHTML = '<b>' + T.esc(s) + '</b>';
      T.setCopy(function () { return s; }, null);
    }
    [a, b, mode].forEach(function (e) { e.addEventListener('input', run); });
    mode.addEventListener('change', run);
    run();
  };

  F['date-diff'] = function (root) {
    var ctrl = T.panel('选两个日期');
    var bar = T.bar();
    var d1 = T.h('input', { class: 'wb-input', type: 'date' });
    var d2 = T.h('input', { class: 'wb-input', type: 'date' });
    bar.appendChild(T.row('起始', d1));
    bar.appendChild(T.row('结束', d2));
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var out = T.panel('相差天数');
    var res = T.h('div', { class: 'wb-result' });
    out.body.appendChild(res);
    root.appendChild(out.el);

    function run() {
      if (!d1.value || !d2.value) { res.textContent = ''; T.setCopy(function () { return ''; }, null); return; }
      var a = new Date(d1.value + 'T00:00:00'), b = new Date(d2.value + 'T00:00:00');
      var days = Math.round((b - a) / 86400000);
      var text = Math.abs(days) + ' 天';
      res.innerHTML = '<b>' + text + '</b>' +
        (days < 0 ? ' <span class="wb-note">结束在起始之前</span>' : days > 0 ? ' <span class="wb-note">结束在起始之后</span>' : ' <span class="wb-note">同一天</span>');
      T.setCopy(function () { return text; }, null);
    }
    [d1, d2].forEach(function (e) { e.addEventListener('input', run); });
  };

  F['bmi'] = function (root) {
    var ctrl = T.panel('输入');
    var bar = T.bar();
    var h = T.h('input', { class: 'wb-input', type: 'number', value: '170', placeholder: '身高 cm' });
    var w = T.h('input', { class: 'wb-input', type: 'number', value: '65', placeholder: '体重 kg' });
    bar.appendChild(T.row('身高 cm', h));
    bar.appendChild(T.row('体重 kg', w));
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var out = T.panel('体质指数 BMI');
    var res = T.h('div', { class: 'wb-result' });
    var st = T.status();
    out.body.appendChild(res);
    out.body.appendChild(st);
    out.body.appendChild(T.note('参考：&lt;18.5 偏瘦 · 18.5～23.9 正常 · 24～27.9 偏重 · ≥28 肥胖'));
    root.appendChild(out.el);

    function run() {
      var cm = parseFloat(h.value), kg = parseFloat(w.value);
      if (!cm || !kg || cm <= 0 || kg <= 0) { res.textContent = ''; T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      var b = kg / ((cm / 100) * (cm / 100));
      var label = b < 18.5 ? '偏瘦' : b < 24 ? '正常' : b < 28 ? '偏重' : '肥胖';
      var s = b.toFixed(1) + ' · ' + label;
      res.innerHTML = '<b>' + T.esc(b.toFixed(1)) + '</b> <span class="wb-note">' + label + '</span>';
      T.setStatus(st, '仅供参考，不作医疗依据');
      T.setCopy(function () { return 'BMI ' + s; }, null);
    }
    [h, w].forEach(function (e) { e.addEventListener('input', run); });
    run();
  };
})(window.TOOL_FNS, window.TK);
