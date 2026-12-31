/* 文件转码：图片格式、SVG、视频抽帧、音频转 WAV、文档互转。全本地，零外部库。 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  function fmtSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }
  function extOf(type) {
    return type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png';
  }
  function loadImage(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = url;
    });
  }

  /* 1. 图片批量格式互转 */
  F['image-format'] = function (root) {
    var files = [];
    var p = T.panel('选择图片');
    var drop = T.h('div', { class: 'wb-drop' });
    var input = T.h('input', { type: 'file', accept: 'image/*', multiple: 'multiple', hidden: 'hidden' });
    var hint = T.h('div', { class: 'wb-drop-hint' }, '点击或拖入多张图片');
    drop.appendChild(hint); drop.appendChild(input);
    p.body.appendChild(drop);
    p.body.appendChild(T.note('全部在本地转换，不上传；一次可处理多张'));
    root.appendChild(p.el);

    function addFiles(list) {
      Array.prototype.forEach.call(list, function (f) { if (/^image\//.test(f.type)) files.push(f); });
      hint.textContent = files.length ? '已选 ' + files.length + ' 张 · ' + fmtSize(files.reduce(function (a, f) { return a + f.size; }, 0)) : '点击或拖入多张图片';
    }
    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { addFiles(input.files); });
    ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (ev) { addFiles(ev.dataTransfer.files); });

    var ctrl = T.panel('目标格式');
    var bar = T.bar();
    var type = 'image/jpeg';
    var qual = T.h('input', { type: 'range', min: '10', max: '95', value: '85', class: 'wb-range' });
    var qlab = T.h('span', { class: 'wb-val' }, '85%');
    bar.appendChild(T.seg([['image/jpeg', 'JPEG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], function (v) {
      type = v; qual.disabled = v === 'image/png'; run();
    }));
    var r = T.bar();
    r.appendChild(T.row('质量', qual));
    r.appendChild(qlab);
    r.appendChild(T.btn('开始转换', function () { run(); }, true));
    ctrl.body.appendChild(bar);
    ctrl.body.appendChild(r);
    ctrl.body.appendChild(T.note('PNG 无损，质量不生效；JPEG 不支持透明会自动铺白底'));
    root.appendChild(ctrl.el);

    var out = T.panel('转换结果');
    var st = T.status();
    var list = T.h('div', { class: 'wb-file-list' });
    out.body.appendChild(list);
    out.body.appendChild(st);
    root.appendChild(out.el);

    function conv(f) {
      return new Promise(function (resolve) {
        var url = URL.createObjectURL(f);
        loadImage(url).then(function (img) {
          var c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          var ctx = c.getContext('2d');
          if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          c.toBlob(function (blob) {
            if (!blob) { resolve({ name: f.name, err: true }); return; }
            var u = URL.createObjectURL(blob);
            resolve({ name: f.name, size: blob.size, orig: f.size, url: u, ext: extOf(type) });
          }, type, Number(qual.value) / 100);
        }).catch(function () { URL.revokeObjectURL(url); resolve({ name: f.name, err: true }); });
      });
    }
    function run() {
      qual.disabled = type === 'image/png';
      qlab.textContent = qual.value + '%';
      if (!files.length) { list.innerHTML = ''; T.setStatus(st, '先选图片'); return; }
      T.setStatus(st, '转换中…');
      Promise.all(files.map(conv)).then(function (res) {
        list.innerHTML = '';
        var ok = 0;
        res.forEach(function (x) {
          var row = T.h('div', { class: 'wb-file' });
          row.appendChild(T.h('span', { class: 'wb-file-n' }, x.name));
          if (x.err) row.appendChild(T.h('span', { class: 'wb-file-s' }, '失败'));
          else {
            ok++;
            row.appendChild(T.h('span', { class: 'wb-file-s' }, fmtSize(x.orig) + ' → ' + fmtSize(x.size)));
            var a = T.h('a', { class: 'wb-mini', href: x.url, download: x.name.replace(/\.[^.]+$/, '') + '.' + x.ext }, '下载');
            row.appendChild(a);
          }
          list.appendChild(row);
        });
        T.setStatus(st, '完成 ' + ok + '/' + res.length + ' 张', ok ? 'ok' : 'err');
      });
    }
  };

  /* 2. SVG 转 PNG */
  F['svg-to-png'] = function (root) {
    var p = T.panel('SVG 内容');
    var bar = T.bar();
    var file = T.h('input', { type: 'file', accept: '.svg,image/svg+xml', hidden: 'hidden' });
    bar.appendChild(T.btn('选 .svg 文件', function () { file.click(); }));
    bar.appendChild(T.btn('填示例', function () {
      ta.value = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><rect width="120" height="120" rx="24" fill="#10b981"/><circle cx="60" cy="60" r="32" fill="#fff"/></svg>';
      run();
    }));
    p.body.appendChild(bar);
    p.body.appendChild(file);
    var ta = T.h('textarea', { class: 'wb-ta', placeholder: '粘贴 <svg>...</svg> 代码', spellcheck: 'false', style: 'min-height:150px' });
    p.body.appendChild(ta);
    root.appendChild(p.el);

    var ctrl = T.panel('导出尺寸');
    var r = T.bar();
    var w = T.h('input', { class: 'wb-input', type: 'number', value: '512', min: '1', style: 'flex:0 0 110px' });
    r.appendChild(T.row('宽度 px', w));
    r.appendChild(T.btn('生成 PNG', function () { run(); }, true));
    ctrl.body.appendChild(r);
    ctrl.body.appendChild(T.note('高度按 SVG 的 viewBox 比例自动算；留空宽度则用 SVG 自带尺寸'));
    root.appendChild(ctrl.el);

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { ta.value = fr.result; run(); };
      fr.readAsText(f);
    });

    var out = T.panel('结果');
    var st = T.status();
    var prev = T.h('img', { class: 'wb-img-prev', alt: '预览' });
    var dl = T.h('a', { class: 'wb-btn primary', style: 'display:none;text-decoration:none' }, '下载 PNG');
    var body = T.h('div', { class: 'wb-img-out' });
    body.appendChild(prev);
    body.appendChild(dl);
    out.body.appendChild(body);
    out.body.appendChild(st);
    root.appendChild(out.el);

    function run() {
      var code = ta.value.trim();
      if (!code) { prev.removeAttribute('src'); dl.style.display = 'none'; T.setStatus(st, ''); return; }
      if (code.indexOf('<svg') < 0) { T.setStatus(st, '没找到 <svg> 标签', 'err'); return; }
      if (!/<svg[^>]*xmlns=/.test(code)) code = code.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      var vb = code.match(/viewBox=["']\s*([\d.+-]+)[\s,]+([\d.+-]+)[\s,]+([\d.+-]+)[\s,]+([\d.+-]+)["']/i);
      var ratio = vb && Number(vb[4]) ? Number(vb[3]) / Number(vb[4]) : 1;
      var width = parseInt(w.value, 10);
      var url = URL.createObjectURL(new Blob([code], { type: 'image/svg+xml;charset=utf-8' }));
      loadImage(url).then(function (img) {
        var cw = width > 0 ? width : (img.naturalWidth || 512);
        var ch = Math.max(1, Math.round(cw * ratio));
        var c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (!blob) { T.setStatus(st, '导出失败，检查 SVG 代码', 'err'); return; }
          var u = URL.createObjectURL(blob);
          prev.src = u;
          dl.href = u; dl.download = 'image.png'; dl.style.display = 'inline-flex';
          T.setStatus(st, cw + ' × ' + ch + ' · ' + fmtSize(blob.size), 'ok');
        }, 'image/png');
      }).catch(function () {
        URL.revokeObjectURL(url);
        T.setStatus(st, 'SVG 解析失败，检查代码是否完整', 'err');
      });
    }
    ta.addEventListener('input', run);
  };

  /* 3. 视频抽帧 */
  F['video-frame'] = function (root) {
    var p = T.panel('选择视频');
    var drop = T.h('div', { class: 'wb-drop' });
    var input = T.h('input', { type: 'file', accept: 'video/*', hidden: 'hidden' });
    var hint = T.h('div', { class: 'wb-drop-hint' }, '点击或拖入视频文件');
    drop.appendChild(hint); drop.appendChild(input);
    p.body.appendChild(drop);
    p.body.appendChild(T.note('只读取本地视频截一帧，不上传、不转码整段视频'));
    root.appendChild(p.el);

    var ctrl = T.panel('选时间点');
    var r = T.bar();
    var range = T.h('input', { type: 'range', min: '0', max: '100', value: '0', step: '0.1', class: 'wb-range' });
    var tlab = T.h('span', { class: 'wb-val', style: 'width:64px' }, '0.0s');
    var type = 'image/png';
    var fmt = T.seg([['image/png', 'PNG'], ['image/jpeg', 'JPEG']], function (v) { type = v; });
    r.appendChild(range); r.appendChild(tlab); r.appendChild(fmt);
    ctrl.body.appendChild(r);
    root.appendChild(ctrl.el);

    var out = T.panel('截取的帧');
    var st = T.status();
    var body = T.h('div', { class: 'wb-img-out' });
    var canvas = T.h('canvas', { class: 'wb-img-prev' });
    var dl = T.h('a', { class: 'wb-btn primary', style: 'display:none;text-decoration:none' }, '下载图片');
    body.appendChild(canvas); body.appendChild(dl);
    out.body.appendChild(body);
    out.body.appendChild(st);
    root.appendChild(out.el);

    var video = document.createElement('video');
    video.muted = true; video.preload = 'auto';
    var curUrl = null;

    function fmtTime(s) {
      if (!isFinite(s)) return '0.0s';
      var m = Math.floor(s / 60), sec = (s % 60).toFixed(1);
      return m ? m + ':' + ('0' + sec).slice(0, 4) : sec + 's';
    }
    function grab() {
      if (!video.videoWidth) return;
      canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        if (dl.href && dl.href.indexOf('blob:') === 0) URL.revokeObjectURL(dl.href);
        dl.href = URL.createObjectURL(blob);
        dl.download = 'frame.' + extOf(type);
        dl.style.display = 'inline-flex';
        T.setStatus(st, video.videoWidth + ' × ' + video.videoHeight + ' · ' + fmtSize(blob.size), 'ok');
      }, type, 0.92);
    }
    video.addEventListener('seeked', grab);
    range.addEventListener('input', function () {
      var d = parseFloat(range.max) || 0;
      video.currentTime = parseFloat(range.value) * d / 100;
      tlab.textContent = fmtTime(video.currentTime);
    });
    function load(file) {
      if (curUrl) URL.revokeObjectURL(curUrl);
      curUrl = URL.createObjectURL(file);
      video.src = curUrl;
      video.onloadedmetadata = function () {
        hint.textContent = file.name + ' · ' + fmtTime(video.duration);
        range.value = '0'; tlab.textContent = '0.0s';
        video.currentTime = 0;
      };
      video.onerror = function () { hint.textContent = '这个视频浏览器播不了，换 MP4 / WebM 试试'; };
    }
    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { if (input.files && input.files[0]) load(input.files[0]); });
    ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (ev) {
      var f = ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f && /^video\//.test(f.type)) load(f);
    });
  };

  /* 4. 音频转 WAV（手写 RIFF PCM 16-bit） */
  F['audio-to-wav'] = function (root) {
    var p = T.panel('选择音频');
    var drop = T.h('div', { class: 'wb-drop' });
    var input = T.h('input', { type: 'file', accept: 'audio/*', hidden: 'hidden' });
    var hint = T.h('div', { class: 'wb-drop-hint' }, '点击或拖入音频文件');
    drop.appendChild(hint); drop.appendChild(input);
    p.body.appendChild(drop);
    p.body.appendChild(T.note('mp3 / m4a / ogg / wav / flac 等浏览器能解码的格式 → 无损 WAV；输出体积会变大'));
    root.appendChild(p.el);

    var ctrl = T.panel('选项');
    var r = T.bar();
    var vol = T.h('input', { type: 'range', min: '10', max: '200', value: '100', class: 'wb-range' });
    var vlab = T.h('span', { class: 'wb-val' }, '100%');
    var mono = T.chk('合并为单声道', false);
    r.appendChild(T.row('音量', vol)); r.appendChild(vlab); r.appendChild(mono);
    ctrl.body.appendChild(r);
    root.appendChild(ctrl.el);

    var out = T.panel('结果');
    var st = T.status();
    var player = T.h('audio', { controls: 'controls', style: 'width:100%;margin-bottom:12px;display:none' });
    var dl = T.h('a', { class: 'wb-btn primary', style: 'display:none;text-decoration:none' }, '下载 WAV');
    out.body.appendChild(player);
    out.body.appendChild(dl);
    out.body.appendChild(st);
    root.appendChild(out.el);

    vol.addEventListener('input', function () { vlab.textContent = vol.value + '%'; });
    function encodeWav(buf, gain, toMono) {
      var ch = toMono ? 1 : buf.numberOfChannels;
      var len = buf.length;
      var rate = buf.sampleRate;
      var block = ch * 2;
      var dataSize = len * block;
      var ab = new ArrayBuffer(44 + dataSize);
      var dv = new DataView(ab);
      function str(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
      str(0, 'RIFF'); dv.setUint32(4, 36 + dataSize, true); str(8, 'WAVE');
      str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
      dv.setUint16(22, ch, true); dv.setUint32(24, rate, true);
      dv.setUint32(28, rate * block, true); dv.setUint16(32, block, true); dv.setUint16(34, 16, true);
      str(36, 'data'); dv.setUint32(40, dataSize, true);
      var chans = [];
      for (var c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
      var off = 44;
      for (var i = 0; i < len; i++) {
        var s = 0;
        for (var c = 0; c < chans.length; c++) s += chans[c][i];
        s = toMono ? s / chans.length : s;
        s = Math.max(-1, Math.min(1, s * gain));
        dv.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
      return new Blob([ab], { type: 'audio/wav' });
    }
    var lastBuf = null, lastName = 'audio';
    function run() {
      if (!lastBuf) return;
      var blob = encodeWav(lastBuf, Number(vol.value) / 100, mono.querySelector('input').checked);
      if (dl.href && dl.href.indexOf('blob:') === 0) URL.revokeObjectURL(dl.href);
      var u = URL.createObjectURL(blob);
      player.src = u; player.style.display = 'block';
      dl.href = u; dl.download = lastName + '.wav'; dl.style.display = 'inline-flex';
      T.setStatus(st, fmtSize(blob.size) + ' · ' + lastBuf.sampleRate + ' Hz · ' +
        (mono.querySelector('input').checked ? 1 : lastBuf.numberOfChannels) + ' 声道', 'ok');
    }
    vol.addEventListener('input', run);
    mono.querySelector('input').addEventListener('change', run);

    function load(file) {
      T.setStatus(st, '解码中…');
      file.arrayBuffer().then(function (ab) {
        var AC = window.AudioContext || window.webkitAudioContext;
        var ctx = new AC();
        return ctx.decodeAudioData(ab).then(function (buf) { ctx.close(); return buf; });
      }).then(function (buf) {
        lastBuf = buf;
        lastName = file.name.replace(/\.[^.]+$/, '') || 'audio';
        hint.textContent = file.name + ' · ' + fmtTime(buf.duration) + ' · ' + fmtSize(file.size);
        run();
      }).catch(function () {
        T.setStatus(st, '解码失败，这个格式浏览器不支持', 'err');
      });
    }
    function fmtTime(s) {
      var m = Math.floor(s / 60), sec = Math.floor(s % 60);
      return m + ':' + ('0' + sec).slice(-2);
    }
    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { if (input.files && input.files[0]) load(input.files[0]); });
    ['dragenter', 'dragover'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (ev) {
      var f = ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f && /^audio\//.test(f.type)) load(f);
    });
  };

  /* 5. 文档格式互转 */
  F['doc-convert'] = function (root) {
    var ctrl = T.panel('转换方式');
    var bar = T.bar();
    var mode = T.sel([
      ['md-html', 'Markdown → HTML'],
      ['html-text', 'HTML → 纯文本'],
      ['csv-json', 'CSV → JSON'],
      ['json-csv', 'JSON → CSV'],
      ['text-html', '纯文本 → HTML']
    ]);
    bar.appendChild(mode);
    bar.appendChild(T.btn('填示例', function () { box.setIn(sample(mode.value)); }));
    ctrl.body.appendChild(bar);
    root.appendChild(ctrl.el);

    var box = T.io({ inLabel: '原文', outLabel: '结果', placeholder: '粘贴内容' });
    var st = T.status();
    root.appendChild(box.wrap);
    root.appendChild(st);

    function sample(m) {
      if (m === 'md-html') return '# 标题\n\n这是 **粗体** 和 `代码`，看 [chengfa.cv](https://chengfa.cv)。\n\n- 第一项\n- 第二项';
      if (m === 'html-text') return '<h1>标题</h1><p>一段 <b>文字</b> 和 <a href="#">链接</a></p>';
      if (m === 'csv-json') return 'name,age,city\n张三,20,开封\n李四,21,郑州';
      if (m === 'json-csv') return '[{"name":"张三","age":20,"city":"开封"},{"name":"李四","age":21,"city":"郑州"}]';
      return '第一行\n第二行\n\n第三行';
    }
    function mdToHtml(s) {
      var lines = s.split(/\r?\n/), out = [], inCode = false, inList = false;
      function inline(t) {
        return T.esc(t)
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
          .replace(/\*([^*]+)\*/g, '<em>$1</em>')
          .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
      }
      lines.forEach(function (l) {
        if (/^```/.test(l)) { if (inList) { out.push('</ul>'); inList = false; } out.push(inCode ? '</code></pre>' : '<pre><code>'); inCode = !inCode; return; }
        if (inCode) { out.push(T.esc(l)); return; }
        var h = l.match(/^(#{1,6})\s+(.*)$/);
        if (h) { if (inList) { out.push('</ul>'); inList = false; } out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); return; }
        var li = l.match(/^\s*[-*+]\s+(.*)$/);
        if (li) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inline(li[1]) + '</li>'); return; }
        if (inList) { out.push('</ul>'); inList = false; }
        if (/^\s*$/.test(l)) return;
        out.push('<p>' + inline(l) + '</p>');
      });
      if (inList) out.push('</ul>');
      if (inCode) out.push('</code></pre>');
      return out.join('\n');
    }
    function parseCsv(s) {
      var rows = [], row = [], cur = '', q = false;
      s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if (q) {
          if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; }
          else cur += c;
        } else if (c === '"') q = true;
        else if (c === ',') { row.push(cur); cur = ''; }
        else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else cur += c;
      }
      if (cur.length || row.length) { row.push(cur); rows.push(row); }
      return rows.filter(function (r) { return r.some(function (c) { return c !== ''; }); });
    }
    function run() {
      var v = box.input.value;
      var out = '', err = '';
      try {
        if (mode.value === 'md-html') out = mdToHtml(v);
        else if (mode.value === 'text-html') out = v.split(/\r?\n/).map(function (l) { return /^\s*$/.test(l) ? '' : '<p>' + T.esc(l) + '</p>'; }).join('\n');
        else if (mode.value === 'html-text') {
          var d = document.createElement('div'); d.innerHTML = v;
          out = (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
        } else if (mode.value === 'csv-json') {
          var rows = parseCsv(v);
          if (!rows.length) out = '[]';
          else {
            var head = rows[0], arr = rows.slice(1).map(function (r) {
              var o = {};
              head.forEach(function (k, i) { o[k] = r[i] == null ? '' : r[i]; });
              return o;
            });
            out = JSON.stringify(arr, null, 2);
          }
        } else if (mode.value === 'json-csv') {
          var data = JSON.parse(v);
          if (!Array.isArray(data)) throw new Error('顶层需要是对象数组');
          if (!data.length) out = '';
          else {
            var keys = [];
            data.forEach(function (o) { Object.keys(o).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
            function cell(x) {
              var s = x == null ? '' : String(x);
              return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
            }
            out = keys.map(cell).join(',') + '\n' + data.map(function (o) {
              return keys.map(function (k) { return cell(o[k]); }).join(',');
            }).join('\n');
          }
        }
      } catch (e) { err = e.message; }
      box.setOut(err ? '' : out);
      T.setCopy(function () { return err ? '' : out; }, null);
      T.setStatus(st, err ? err : (v ? '已转换' : ''), err ? 'err' : 'ok');
    }
    mode.addEventListener('change', function () { box.setIn(sample(mode.value)); });
    box.input.addEventListener('input', run);
    box.setIn(sample(mode.value));
  };

})(window.TOOL_FNS, window.TK);
