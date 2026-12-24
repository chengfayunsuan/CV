/* 转换 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['timestamp'] = function (root) {
    var ctrl = T.panel('输入');
    var bar = T.bar();
    var now = T.btn('填入当前时间', null, true);
    var inp = T.inp('Unix 时间戳（秒/毫秒）或日期文本');
    bar.appendChild(inp);
    bar.appendChild(now);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('自动识别秒、毫秒时间戳，以及 2026-12-24 12:00:00 这类日期'));
    root.appendChild(ctrl.el);

    var out = T.panel('转换结果');
    var kvs = T.rows();
    out.body.appendChild(kvs.el);
    root.appendChild(out.el);

    function pad(n) { return ('0' + n).slice(-2); }
    function fmt(d) {
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
        pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    function run() {
      var v = inp.value.trim();
      if (!v) { kvs.set([]); T.setCopy(function () { return ''; }, null); return; }
      var d = null;
      if (/^\d+$/.test(v)) {
        var num = Number(v);
        d = new Date(v.length <= 10 ? num * 1000 : num);
      } else d = new Date(v.replace(' ', 'T'));
      if (isNaN(d.getTime())) { kvs.set([['错误', '认不出这个时间']]); return; }
      var pairs = [
        ['秒', String(Math.floor(d.getTime() / 1000))],
        ['毫秒', String(d.getTime())],
        ['本地', fmt(d)],
        ['UTC', d.toISOString().replace('T', ' ').slice(0, 19)]
      ];
      kvs.set(pairs);
      T.setCopy(function () { return pairs.map(function (p) { return p[0] + '：' + p[1]; }).join('\n'); }, null);
    }
    inp.addEventListener('input', run);
    now.addEventListener('click', function () { inp.value = String(Math.floor(Date.now() / 1000)); run(); });
    run();
  };

  F['base-converter'] = function (root) {
    var ctrl = T.panel('输入');
    var bar = T.bar();
    var inp = T.inp('输入一个整数');
    var base = T.sel([['10', '十进制'], ['2', '二进制'], ['8', '八进制'], ['16', '十六进制']]);
    bar.appendChild(inp);
    bar.appendChild(base);
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var out = T.panel('各进制结果');
    var kvs = T.rows();
    out.body.appendChild(kvs.el);
    root.appendChild(out.el);

    function run() {
      var v = inp.value.trim();
      if (!v) { kvs.set([]); T.setCopy(function () { return ''; }, null); return; }
      var n = parseInt(v, Number(base.value));
      if (isNaN(n)) { kvs.set([['错误', '不是合法的 ' + base.value + ' 进制数']]); return; }
      var pairs = [[2, '二进制'], [8, '八进制'], [10, '十进制'], [16, '十六进制']].map(function (b) {
        return [b[1], n.toString(b[0])];
      });
      kvs.set(pairs);
      T.setCopy(function () { return pairs.map(function (p) { return p[0] + '：' + p[1]; }).join('\n'); }, null);
    }
    inp.addEventListener('input', run);
    base.addEventListener('change', run);
  };

  F['color-converter'] = function (root) {
    var ctrl = T.panel('颜色');
    var bar = T.bar();
    var inp = T.inp('#e0483a 或 rgb(224, 72, 58)');
    var swatch = T.h('span', { class: 'wb-swatch' });
    var demo = T.btn('示例', function () { inp.value = '#e0483a'; run(); });
    bar.appendChild(inp);
    bar.appendChild(swatch);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var out = T.panel('转换结果');
    var kvs = T.rows();
    out.body.appendChild(kvs.el);
    root.appendChild(out.el);

    function run() {
      var v = inp.value.trim(), r, g, b;
      var m = v.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (m) {
        var hx = m[1];
        if (hx.length === 3) hx = hx[0] + hx[0] + hx[1] + hx[1] + hx[2] + hx[2];
        r = parseInt(hx.slice(0, 2), 16); g = parseInt(hx.slice(2, 4), 16); b = parseInt(hx.slice(4, 6), 16);
      } else {
        m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) { r = +m[1]; g = +m[2]; b = +m[3]; }
      }
      if (r == null || r > 255 || g > 255 || b > 255) {
        swatch.style.background = 'transparent';
        kvs.set([['错误', '认不出这个颜色']]);
        T.setCopy(function () { return ''; }, null);
        return;
      }
      var hex = '#' + [r, g, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
      var rr = r / 255, gg = g / 255, bb = b / 255;
      var max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb), d = max - min;
      var hue = 0, s = 0, l = (max + min) / 2;
      if (d) {
        s = d / (1 - Math.abs(2 * l - 1));
        if (max === rr) hue = ((gg - bb) / d) % 6;
        else if (max === gg) hue = (bb - rr) / d + 2;
        else hue = (rr - gg) / d + 4;
        hue = Math.round(hue * 60); if (hue < 0) hue += 360;
      }
      swatch.style.background = hex;
      var pairs = [
        ['HEX', hex], ['RGB', 'rgb(' + r + ', ' + g + ', ' + b + ')'],
        ['HSL', 'hsl(' + hue + ', ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%)']
      ];
      kvs.set(pairs);
      T.setCopy(function () { return pairs.map(function (p) { return p[0] + '：' + p[1]; }).join('\n'); }, null);
    }
    inp.addEventListener('input', run);
    run();
  };

  F['json-to-csv'] = function (root) {
    var ctrl = T.panel('JSON 输入');
    var demo = T.smallBtn('copy', '填示例', function () {
      box.setIn('[{"name":"鲸算","age":18},{"name":"乘法","age":18}]');
    });
    ctrl.hd.appendChild(demo);
    var box = T.io({ inLabel: '对象数组', outLabel: 'CSV', placeholder: '粘贴对象数组，如 [{"a":1,"b":2}]' });
    var st = T.status();
    ctrl.body.appendChild(box.wrap);
    ctrl.body.appendChild(st);
    root.appendChild(ctrl.el);

    function run() {
      var v = box.input.value.trim();
      if (!v) { box.setOut(''); T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      var arr;
      try { arr = JSON.parse(v); } catch (e) { T.setStatus(st, 'JSON 有误', 'err'); return; }
      if (!Array.isArray(arr) || !arr.length) { T.setStatus(st, '需要一个非空数组', 'err'); return; }
      var keys = [];
      arr.forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (k) {
        if (keys.indexOf(k) < 0) keys.push(k); }); });
      if (!keys.length) { T.setStatus(st, '数组里没有对象', 'err'); return; }
      function cell(x) {
        var s = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x);
        return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      var lines = [keys.map(cell).join(',')];
      arr.forEach(function (o) { lines.push(keys.map(function (k) { return cell(o && o[k]); }).join(',')); });
      var res = lines.join('\n');
      box.setOut(res);
      T.setStatus(st, '已转成 ' + arr.length + ' 行', 'ok');
      T.setCopy(function () { return res; }, null);
    }
    box.input.addEventListener('input', run);
  };

  F['unit-converter'] = function (root) {
    var groups = {
      '长度': { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
      '重量': { kg: 1, g: 0.001, t: 1000, lb: 0.45359237, oz: 0.028349523125 },
      '温度': { '°C': 1, '°F': 1, 'K': 1 },
      '存储': { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }
    };
    var ctrl = T.panel('换算设置');
    var bar = T.bar();
    var cat = T.sel([['长度', '长度'], ['重量', '重量'], ['温度', '温度'], ['存储', '存储']]);
    var val = T.h('input', { class: 'wb-input', type: 'number', value: '1', style: 'flex:0 0 110px' });
    var from = T.sel([]), to = T.sel([]);
    var swap = T.smallBtn('swap', '互换', function () {
      var tmp = from.value; from.value = to.value; to.value = tmp; run();
    });
    [cat, val, from, swap, to].forEach(function (e) { bar.appendChild(e); });
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var out = T.panel('结果');
    var res = T.h('div', { class: 'wb-result' });
    out.body.appendChild(res);
    root.appendChild(out.el);

    function fill() {
      from.innerHTML = ''; to.innerHTML = '';
      Object.keys(groups[cat.value]).forEach(function (u) {
        from.appendChild(T.h('option', { value: u }, u));
        to.appendChild(T.h('option', { value: u }, u));
      });
      if (from.options.length > 1) to.selectedIndex = 1;
    }
    function conv(v, u, target, isTemp) {
      if (isTemp) {
        var c = u === '°C' ? v : u === '°F' ? (v - 32) * 5 / 9 : v - 273.15;
        return target === '°C' ? c : target === '°F' ? c * 9 / 5 + 32 : c + 273.15;
      }
      var tbl = groups[cat.value];
      return v * tbl[u] / tbl[target];
    }
    function run() {
      var n = parseFloat(val.value);
      if (isNaN(n)) { res.textContent = ''; T.setCopy(function () { return ''; }, null); return; }
      var r = conv(n, from.value, to.value, cat.value === '温度');
      var text = String(Math.round(r * 1e8) / 1e8);
      res.innerHTML = T.esc(String(n)) + ' ' + T.esc(from.value) + ' = <b>' + T.esc(text) + '</b> ' + T.esc(to.value);
      T.setCopy(function () { return text + ' ' + to.value; }, null);
    }
    cat.addEventListener('change', function () { fill(); run(); });
    [val, from, to].forEach(function (e) { e.addEventListener('input', run); e.addEventListener('change', run); });
    fill();
    run();
  };
})(window.TOOL_FNS, window.TK);
