/* 转换 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['timestamp'] = function (root) {
    var now = T.h('div', { class: 'tk-bar' });
    var cur = T.h('button', { class: 'tk-btn', type: 'button' }, '填入当前时间');
    now.appendChild(cur);
    root.appendChild(now);

    var inRow = T.h('div', { class: 'tk-row' });
    inRow.appendChild(T.h('label', { class: 'tk-row-label' }, '时间戳 / 日期'));
    var inp = T.h('input', { class: 'tk-input', placeholder: '1700000000 或 2026-12-24 12:00:00' });
    inRow.appendChild(inp);
    root.appendChild(inRow);

    var box = T.io(root, { inLabel: '秒 Unix', outLabel: '毫秒 / 本地时间 / UTC' });
    box.input.remove();
    box.wrap.children[0].appendChild(inp);

    function pad(n) { return ('0' + n).slice(-2); }
    function fmt(d) {
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
        pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    function run() {
      var v = inp.value.trim();
      if (!v) { box.output.value = ''; T.clear(box.status); return; }
      var d = null;
      if (/^\d+$/.test(v)) {
        var num = Number(v);
        d = new Date(v.length <= 10 ? num * 1000 : num);
      } else {
        d = new Date(v.replace(' ', 'T'));
      }
      if (isNaN(d.getTime())) { box.output.value = ''; T.err(box.status, '认不出这个时间'); return; }
      box.input.value = String(Math.floor(d.getTime() / 1000));
      box.output.value = '毫秒：' + d.getTime() +
        '\n本地：' + fmt(d) +
        '\nUTC ：' + d.toISOString().replace('T', ' ').slice(0, 19);
      T.ok(box.status);
    }
    inp.addEventListener('input', run);
    cur.addEventListener('click', function () { inp.value = String(Math.floor(Date.now() / 1000)); run(); });
    run();
  };

  F['base-converter'] = function (root) {
    var inRow = T.h('div', { class: 'tk-row' });
    inRow.appendChild(T.h('label', { class: 'tk-row-label' }, '输入'));
    var inp = T.h('input', { class: 'tk-input', placeholder: '一个整数' });
    var base = T.h('select', { class: 'tk-select' });
    [[2, '二进制 (2)'], [8, '八进制 (8)'], [10, '十进制 (10)'], [16, '十六进制 (16)']].forEach(function (o) {
      base.appendChild(T.h('option', { value: o[0] }, o[1]));
    });
    base.value = '10';
    inRow.appendChild(inp);
    inRow.appendChild(base);
    root.appendChild(inRow);
    var rows = T.h('div', { class: 'tk-hashes' });
    root.appendChild(rows);

    function run() {
      var v = inp.value.trim();
      if (!v) { rows.innerHTML = ''; return; }
      var n;
      try { n = parseInt(v, Number(base.value)); }
      catch (e) { n = NaN; }
      if (isNaN(n)) { rows.innerHTML = '<div class="tk-status err">不是合法的 ' + base.value + ' 进制数</div>'; return; }
      rows.innerHTML = [[2, '二进制'], [8, '八进制'], [10, '十进制'], [16, '十六进制']].map(function (b) {
        return '<div class="tk-hash-row"><span>' + b[1] + '</span><code>' + n.toString(b[0]) + '</code></div>';
      }).join('');
    }
    inp.addEventListener('input', run);
    base.addEventListener('change', run);
  };

  F['color-converter'] = function (root) {
    var inRow = T.h('div', { class: 'tk-row' });
    inRow.appendChild(T.h('label', { class: 'tk-row-label' }, '颜色'));
    var inp = T.h('input', { class: 'tk-input', placeholder: '#e0483a 或 rgb(224,72,58)' });
    var swatch = T.h('span', { class: 'tk-swatch' });
    inRow.appendChild(inp);
    inRow.appendChild(swatch);
    root.appendChild(inRow);
    var rows = T.h('div', { class: 'tk-hashes' });
    root.appendChild(rows);

    function run() {
      var v = inp.value.trim();
      var r, g, b;
      var m = v.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (m) {
        var h = m[1];
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
      } else {
        m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) { r = +m[1]; g = +m[2]; b = +m[3]; }
      }
      if (r == null || r > 255 || g > 255 || b > 255) {
        rows.innerHTML = '<div class="tk-status err">认不出这个颜色</div>';
        swatch.style.background = 'transparent';
        return;
      }
      var hx = '#' + [r, g, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
      var rr = r / 255, gg = g / 255, bb = b / 255;
      var max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb), d = max - min;
      var h = 0, s = 0, l = (max + min) / 2;
      if (d) {
        s = d / (1 - Math.abs(2 * l - 1));
        if (max === rr) h = ((gg - bb) / d) % 6;
        else if (max === gg) h = (bb - rr) / d + 2;
        else h = (rr - gg) / d + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
      }
      swatch.style.background = hx;
      rows.innerHTML = [
        ['HEX', hx], ['RGB', 'rgb(' + r + ', ' + g + ', ' + b + ')'],
        ['HSL', 'hsl(' + h + ', ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%)']
      ].map(function (p) {
        return '<div class="tk-hash-row"><span>' + p[0] + '</span><code>' + p[1] + '</code></div>';
      }).join('');
    }
    inp.addEventListener('input', run);
  };

  F['json-to-csv'] = function (root) {
    var box = T.io(root, { placeholder: '粘贴对象数组，如 [{"a":1,"b":2}]', outLabel: 'CSV Output' });
    function run() {
      var v = box.input.value.trim();
      if (!v) { box.output.value = ''; T.clear(box.status); return; }
      var arr;
      try { arr = JSON.parse(v); }
      catch (e) { T.err(box.status, 'JSON 有误'); return; }
      if (!Array.isArray(arr) || !arr.length) { T.err(box.status, '需要一个非空数组'); return; }
      var keys = [];
      arr.forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (k) {
        if (keys.indexOf(k) < 0) keys.push(k); }); });
      if (!keys.length) { T.err(box.status, '数组里没有对象'); return; }
      function cell(x) {
        var s = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x);
        return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      var lines = [keys.map(cell).join(',')];
      arr.forEach(function (o) { lines.push(keys.map(function (k) { return cell(o && o[k]); }).join(',')); });
      box.output.value = lines.join('\n');
      T.ok(box.status, arr.length + ' 行');
    }
    box.input.addEventListener('input', run);
  };

  F['unit-converter'] = function (root) {
    var groups = {
      '长度': { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
      '重量': { kg: 1, g: 0.001, t: 1000, lb: 0.45359237, oz: 0.028349523125 },
      '温度': { '°C': 'c', '°F': 'f', 'K': 'k' },
      '存储': { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }
    };
    var bar = T.h('div', { class: 'tk-bar' });
    var cat = T.h('select', { class: 'tk-select' });
    Object.keys(groups).forEach(function (k) { cat.appendChild(T.h('option', { value: k }, k)); });
    var val = T.h('input', { class: 'tk-input tk-num', type: 'number', value: '1' });
    var from = T.h('select', { class: 'tk-select' });
    var to = T.h('select', { class: 'tk-select' });
    bar.appendChild(cat);
    bar.appendChild(val);
    bar.appendChild(from);
    bar.appendChild(T.h('span', { class: 'tk-row-label' }, '→'));
    bar.appendChild(to);
    root.appendChild(bar);
    var res = T.h('div', { class: 'tk-result' });
    root.appendChild(res);

    function fill() {
      from.innerHTML = ''; to.innerHTML = '';
      Object.keys(groups[cat.value]).forEach(function (u) {
        from.appendChild(T.h('option', { value: u }, u));
        to.appendChild(T.h('option', { value: u }, u));
      });
      if (from.options.length > 1) to.selectedIndex = 1;
    }
    function conv(v, u, target, tbl) {
      if (tbl['°C']) {
        var c = u === '°C' ? v : u === '°F' ? (v - 32) * 5 / 9 : v - 273.15;
        return target === '°C' ? c : target === '°F' ? c * 9 / 5 + 32 : c + 273.15;
      }
      return v * tbl[u] / tbl[target];
    }
    function run() {
      var tbl = groups[cat.value];
      var n = parseFloat(val.value);
      if (isNaN(n)) { res.textContent = ''; return; }
      var r = conv(n, from.value, to.value, tbl);
      res.innerHTML = '<b>' + T.esc(String(r)) + '</b> ' + T.esc(to.value);
    }
    cat.addEventListener('change', function () { fill(); run(); });
    [val, from, to].forEach(function (e) { e.addEventListener('input', run); });
    fill();
    run();
  };
})(window.TOOL_FNS, window.TK);
