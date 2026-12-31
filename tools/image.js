/* 图片类：压缩、转 Base64。全程本地 canvas / FileReader，不上传。 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  function fmtSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }

  /* 公共选图区：点击或拖拽，返回 { file, img, url } 的回调 */
  function picker(root, onFile) {
    var panel = T.panel('选择图片');
    var drop = T.h('div', { class: 'wb-drop' });
    var input = T.h('input', { type: 'file', accept: 'image/*', hidden: 'hidden' });
    var hint = T.h('div', { class: 'wb-drop-hint' }, '点击选择，或把图片拖到这里');
    var info = T.h('div', { class: 'wb-note' }, '图片只在你的浏览器里处理，不会上传');
    drop.appendChild(hint);
    drop.appendChild(input);
    panel.body.appendChild(drop);
    panel.body.appendChild(info);
    root.appendChild(panel.el);

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { if (input.files && input.files[0]) load(input.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && /^image\//.test(f.type)) load(f);
      else hint.textContent = '这不是图片文件';
    });

    var currentUrl = null;
    function load(file) {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        hint.textContent = file.name + ' · ' + img.naturalWidth + ' × ' + img.naturalHeight + ' · ' + fmtSize(file.size);
        onFile({ file: file, img: img, url: currentUrl });
      };
      img.onerror = function () { hint.textContent = '这张图片读不出来'; };
      img.src = currentUrl;
    }
    return { panel: panel, hint: hint };
  }

  F['image-compress'] = function (root) {
    var state = null;
    var pk = picker(root, function (s) { state = s; run(); });

    var ctrl = T.panel('压缩选项');
    var bar = T.bar();
    var fmt = T.sel([['image/jpeg', 'JPEG'], ['image/webp', 'WebP'], ['image/png', 'PNG']]);
    var qual = T.h('input', { type: 'range', min: '10', max: '95', value: '80', class: 'wb-range' });
    var qlab = T.h('span', { class: 'wb-val' }, '80%');
    var maxSide = T.h('input', { class: 'wb-input', type: 'number', min: '1', placeholder: '不缩放', style: 'flex:0 0 110px' });
    bar.appendChild(T.row('格式', fmt));
    bar.appendChild(T.row('质量', qual));
    bar.appendChild(qlab);
    bar.appendChild(T.row('最大边', maxSide));
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(T.note('PNG 是无损格式，质量滑块不生效；JPEG 体积最小但不支持透明，WebP 兼顾透明和体积'));
    root.appendChild(ctrl.el);

    var out = T.panel('压缩结果');
    var st = T.status();
    var body = T.h('div', { class: 'wb-img-out' });
    var preview = T.h('img', { class: 'wb-img-prev', alt: '预览' });
    var meta = T.h('div', { class: 'wb-img-meta' });
    var dl = T.h('a', { class: 'wb-btn primary', download: '', style: 'display:none;text-decoration:none' }, '下载图片');
    body.appendChild(preview);
    var side = T.h('div');
    side.appendChild(meta);
    side.appendChild(dl);
    body.appendChild(side);
    out.body.appendChild(body);
    out.body.appendChild(st);
    root.appendChild(out.el);

    function run() {
      if (!state) { preview.removeAttribute('src'); dl.style.display = 'none'; meta.innerHTML = ''; T.setStatus(st, ''); return; }
      var type = fmt.value;
      var q = Number(qual.value) / 100;
      qlab.textContent = qual.value + '%';
      qual.disabled = type === 'image/png';

      var img = state.img;
      var w = img.naturalWidth, h = img.naturalHeight;
      var limit = parseInt(maxSide.value, 10);
      if (limit > 0 && Math.max(w, h) > limit) {
        var ratio = limit / Math.max(w, h);
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));
      }
      var canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext('2d');
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);

      canvas.toBlob(function (blob) {
        if (!blob) { T.setStatus(st, '导出失败，换个格式试试', 'err'); return; }
        if (dl.href && dl.href.indexOf('blob:') === 0) URL.revokeObjectURL(dl.href);
        var u = URL.createObjectURL(blob);
        var ext = type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png';
        var base = state.file.name.replace(/\.[^.]+$/, '') || 'image';
        dl.href = u;
        dl.download = base + '-compressed.' + ext;
        dl.style.display = 'inline-flex';
        preview.src = u;
        var pct = state.file.size ? Math.round((1 - blob.size / state.file.size) * 100) : 0;
        meta.innerHTML = '原 ' + fmtSize(state.file.size) + ' → <b>' + fmtSize(blob.size) + '</b>' +
          (pct >= 0 ? ' · 省 ' + pct + '%' : ' · 反而大了 ' + Math.abs(pct) + '%') +
          '<br>' + w + ' × ' + h + ' · ' + ext.toUpperCase();
        T.setStatus(st, '处理完成，全程在本地', 'ok');
      }, type, q);
    }
    [fmt, qual, maxSide].forEach(function (e) { e.addEventListener('input', run); });
    fmt.addEventListener('change', run);
  };

  F['image-base64'] = function (root) {
    var pk = picker(root, function (s) {
      var reader = new FileReader();
      reader.onload = function () {
        var url = reader.result;
        prev.src = url;
        ta.value = url;
        T.setStatus(st, fmtSize(s.file.size) + ' · Data URL 长度 ' + url.length, 'ok');
        T.setCopy(function () { return ta.value; }, null);
      };
      reader.readAsDataURL(s.file);
    });

    var out = T.panel('预览');
    var prev = T.h('img', { class: 'wb-img-prev', alt: '预览' });
    out.body.appendChild(prev);
    root.appendChild(out.el);

    var code = T.panel('Data URL');
    var acts = T.h('div', { class: 'wb-pane-acts' });
    acts.appendChild(T.smallBtn('copy', '复制', function () { T.copyText(ta.value, this); }));
    acts.appendChild(T.smallBtn('copy', '复制 <img> 标签', function () {
      T.copyText('<img src="' + ta.value + '" alt="">', this);
    }));
    code.hd.appendChild(acts);
    var ta = T.h('textarea', { class: 'wb-ta', readonly: 'readonly', placeholder: '选图后这里出 Data URL', spellcheck: 'false' });
    var st = T.status();
    code.body.appendChild(ta);
    code.body.appendChild(st);
    code.body.appendChild(T.note('Data URL 可以直接塞进 CSS 或 img 的 src；文件越大字符串越长，不适合大图'));
    root.appendChild(code.el);
    T.setCopy(function () { return ta.value; }, null);
  };
})(window.TOOL_FNS, window.TK);
