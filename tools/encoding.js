/* 编码与格式化 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  F['json-formatter'] = function (root) {
    var mode = '2';
    var ctrl = T.panel('格式化选项');
    var bar = T.bar();
    var seg = T.seg([['2', '2 空格'], ['4', '4 空格'], ['tab', 'Tab'], ['min', '压缩']], function (v) { mode = v; run(); });
    var demo = T.btn('填示例', function () { box.setIn('{"name":"chengfa","tools":[1,2,3],"ok":true}'); });
    bar.appendChild(seg);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('输入时实时格式化并校验，选「压缩」去掉所有空白'));

    var box = T.io({ inLabel: 'JSON 输入', outLabel: '格式化结果', placeholder: '粘贴 JSON，例如 {"a":1,"b":[2,3]}' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function run() {
      var v = box.input.value.trim();
      if (!v) { box.setOut(''); T.setStatus(st, ''); T.setCopy(function () { return ''; }, null); return; }
      try {
        var obj = JSON.parse(v);
        var space = mode === 'min' ? 0 : mode === 'tab' ? '\t' : Number(mode);
        var out = JSON.stringify(obj, null, space);
        box.setOut(out);
        T.setStatus(st, '合法 JSON · ' + out.length + ' 字符', 'ok');
        T.setCopy(function () { return out; }, null);
      } catch (e) {
        box.setOut('');
        T.setStatus(st, 'JSON 有误：' + e.message, 'err');
        T.setCopy(function () { return ''; }, null);
      }
    }
    box.input.addEventListener('input', run);
    run();
  };

  F['base64'] = function (root) {
    var ctrl = T.panel('操作');
    var bar = T.bar();
    var enc = T.btn('编码', null, true);
    var dec = T.btn('解码');
    var demo = T.btn('填示例', function () { box.setIn('你好，chengfa.cv'); encode(); });
    bar.appendChild(enc);
    bar.appendChild(dec);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('支持中文与 Emoji，按 UTF-8 编码'));

    var box = T.io({ inLabel: '文本 / Base64', outLabel: '结果', placeholder: '输入文本或 Base64' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function encode() {
      var bytes = new TextEncoder().encode(box.input.value);
      var bin = '';
      bytes.forEach(function (b) { bin += String.fromCharCode(b); });
      var out = btoa(bin);
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, '已编码', 'ok');
    }
    function decode() {
      try {
        var bin = atob(box.input.value.trim());
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var out = new TextDecoder().decode(bytes);
        box.setOut(out);
        T.setCopy(function () { return out; }, null);
        T.setStatus(st, '已解码', 'ok');
      } catch (e) {
        box.setOut('');
        T.setStatus(st, '不是合法的 Base64', 'err');
      }
    }
    enc.addEventListener('click', encode);
    dec.addEventListener('click', decode);
    box.input.addEventListener('input', function () { T.setStatus(st, ''); });
  };

  F['url-encode'] = function (root) {
    var ctrl = T.panel('操作');
    var bar = T.bar();
    var enc = T.btn('编码', null, true);
    var dec = T.btn('解码');
    var demo = T.btn('填示例', function () { box.setIn('https://chengfa.cv/?q=你好 世界&a=1'); encode(); });
    bar.appendChild(enc);
    bar.appendChild(dec);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('按组件编码（encodeURIComponent），适合查询参数与中文'));

    var box = T.io({ inLabel: '原文 / 编码', outLabel: '结果', placeholder: '输入文本或 URL 编码' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function encode() {
      var out = encodeURIComponent(box.input.value);
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, '已编码', 'ok');
    }
    function decode() {
      try {
        var out = decodeURIComponent(box.input.value.trim());
        box.setOut(out);
        T.setCopy(function () { return out; }, null);
        T.setStatus(st, '已解码', 'ok');
      } catch (e) {
        box.setOut('');
        T.setStatus(st, '编码不完整或有非法字符', 'err');
      }
    }
    enc.addEventListener('click', encode);
    dec.addEventListener('click', decode);
  };

  F['html-escape'] = function (root) {
    var ctrl = T.panel('操作');
    var bar = T.bar();
    var enc = T.btn('转义', null, true);
    var dec = T.btn('反转义');
    var demo = T.btn('填示例', function () { box.setIn('<div class="a">你好 & "世界"</div>'); encode(); });
    bar.appendChild(enc);
    bar.appendChild(dec);
    bar.appendChild(demo);
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('转义 < > & " \' 五个字符，反转义还原成原文'));

    var box = T.io({ inLabel: '原文 / 实体', outLabel: '结果', placeholder: '输入 HTML 或实体' });
    var st = T.status();
    root.appendChild(ctrl.el);
    root.appendChild(box.wrap);
    root.appendChild(st);

    function encode() {
      var out = box.input.value
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, '已转义', 'ok');
    }
    function decode() {
      var t = document.createElement('textarea');
      t.innerHTML = box.input.value;
      var out = t.value;
      box.setOut(out);
      T.setCopy(function () { return out; }, null);
      T.setStatus(st, '已反转义', 'ok');
    }
    enc.addEventListener('click', encode);
    dec.addEventListener('click', decode);
  };
})(window.TOOL_FNS, window.TK);
