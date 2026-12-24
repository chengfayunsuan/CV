/* 编码与格式化 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['json-formatter'] = function (root) {
    var box = T.io(root, { placeholder: '粘贴 JSON', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var sel = T.h('select', { class: 'tk-select' });
    [['2', '缩进 2 空格'], ['4', '缩进 4 空格'], ['tab', '缩进 Tab'], ['min', '压成一行']].forEach(function (o) {
      sel.appendChild(T.h('option', { value: o[0] }, o[1]));
    });
    var go = T.h('button', { class: 'tk-btn', type: 'button' }, '格式化');
    function run() {
      var v = box.input.value.trim();
      if (!v) { T.clear(box.status); box.output.value = ''; return; }
      try {
        var obj = JSON.parse(v);
        var space = sel.value === 'min' ? 0 : sel.value === 'tab' ? '\t' : Number(sel.value);
        box.output.value = JSON.stringify(obj, null, space);
        T.ok(box.status, '合法 JSON');
      } catch (e) { T.err(box.status, 'JSON 有误：' + e.message); }
    }
    go.addEventListener('click', run);
    box.input.addEventListener('input', run);
    sel.addEventListener('change', run);
    bar.appendChild(sel);
    bar.appendChild(go);
    root.insertBefore(bar, box.wrap);
  };

  F['base64'] = function (root) {
    var box = T.io(root, { placeholder: '输入文本或 Base64', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var enc = T.h('button', { class: 'tk-btn', type: 'button' }, '编码');
    var dec = T.h('button', { class: 'tk-btn', type: 'button' }, '解码');
    function encode() {
      try {
        var bytes = new TextEncoder().encode(box.input.value);
        var bin = '';
        bytes.forEach(function (b) { bin += String.fromCharCode(b); });
        box.output.value = btoa(bin);
        T.ok(box.status);
      } catch (e) { T.err(box.status, e.message); }
    }
    function decode() {
      try {
        var bin = atob(box.input.value.trim());
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        box.output.value = new TextDecoder().decode(bytes);
        T.ok(box.status);
      } catch (e) { T.err(box.status, '不是合法的 Base64'); }
    }
    enc.addEventListener('click', encode);
    dec.addEventListener('click', decode);
    bar.appendChild(enc);
    bar.appendChild(dec);
    root.insertBefore(bar, box.wrap);
  };

  F['url-encode'] = function (root) {
    var box = T.io(root, { placeholder: '输入文本或 URL 编码', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var enc = T.h('button', { class: 'tk-btn', type: 'button' }, '编码');
    var dec = T.h('button', { class: 'tk-btn', type: 'button' }, '解码');
    enc.addEventListener('click', function () {
      box.output.value = encodeURIComponent(box.input.value);
      T.ok(box.status);
    });
    dec.addEventListener('click', function () {
      try { box.output.value = decodeURIComponent(box.input.value.trim()); T.ok(box.status); }
      catch (e) { T.err(box.status, '编码不完整'); }
    });
    bar.appendChild(enc);
    bar.appendChild(dec);
    root.insertBefore(bar, box.wrap);
  };

  F['html-escape'] = function (root) {
    var box = T.io(root, { placeholder: '输入 HTML 或实体', outLabel: '结果 Output' });
    var bar = T.h('div', { class: 'tk-bar' });
    var enc = T.h('button', { class: 'tk-btn', type: 'button' }, '转义');
    var dec = T.h('button', { class: 'tk-btn', type: 'button' }, '反转义');
    enc.addEventListener('click', function () {
      box.output.value = box.input.value
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      T.ok(box.status);
    });
    dec.addEventListener('click', function () {
      var t = document.createElement('textarea');
      t.innerHTML = box.input.value;
      box.output.value = t.value;
      T.ok(box.status);
    });
    bar.appendChild(enc);
    bar.appendChild(dec);
    root.insertBefore(bar, box.wrap);
  };
})(window.TOOL_FNS, window.TK);
