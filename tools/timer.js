/* 计时类：番茄钟、倒计时、秒表。全本地，提示音用 Web Audio 生成。 */
window.TOOL_FNS = window.TOOL_FNS || {};

(function (F, T) {
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.52);
      o.onended = function () { ctx.close(); };
    } catch (e) {}
  }

  function clock(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    function p(n) { return ('0' + n).slice(-2); }
    return h ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
  }

  /* 统一的计时面板：大号读数 + 开始/暂停/重置 */
  function makeTimer(root, opt) {
    var t = opt.init();  // 剩余或已过秒数
    var running = false;
    var tick = null;
    var stamp = 0;
    var acc = 0;

    var ctrl = T.panel(opt.title);
    var bar = T.bar();
    var start = T.btn('开始', function () { toggle(); }, true);
    var reset = T.btn('重置', function () { stop(); t = opt.init(); draw(); });
    bar.appendChild(start);
    bar.appendChild(reset);
    ctrl.body.appendChild(bar);
    if (opt.note) ctrl.body.appendChild(T.note(opt.note));
    root.appendChild(ctrl.el);

    var disp = T.panel('计时');
    var big = T.h('div', { class: 'wb-timer' }, clock(opt.init()));
    var st = T.status();
    disp.body.appendChild(big);
    disp.body.appendChild(st);
    root.appendChild(disp.el);

    var api = {
      get: function () { return t; },
      set: function (v) { t = v; draw(); },
      isRunning: function () { return running; },
      status: function (msg, type) { T.setStatus(st, msg, type); },
      html: function (s) { big.innerHTML = s; },
      onDone: function () { if (opt.done) opt.done(api); }
    };
    if (opt.controls) opt.controls(bar, api);

    function draw() { big.textContent = opt.format ? opt.format(t) : clock(t); }

    function loop() {
      if (!root.isConnected) { stop(); return; }
      var now = Date.now();
      var delta = (now - stamp) / 1000;
      stamp = now;
      if (opt.precise) {
        t = opt.countUp ? t + delta : t - delta;
        draw();
        if (opt.onTick) opt.onTick(api);
        if (!opt.countUp && t <= 0) {
          t = 0; draw(); stop(); beep(); api.onDone();
          return;
        }
      } else {
        acc += delta;
        var whole = Math.floor(acc);
        if (whole > 0) {
          acc -= whole;
          t = opt.countUp ? t + whole : t - whole;
          draw();
          if (opt.onTick) opt.onTick(api);
          if (!opt.countUp && t <= 0) {
            t = 0; draw(); stop(); beep(); api.onDone();
            return;
          }
        }
      }
      tick = setTimeout(loop, 50);
    }

    function toggle() {
      if (running) stop();
      else {
        if (!opt.countUp && t <= 0) t = opt.init();
        running = true;
        stamp = Date.now(); acc = 0;
        start.textContent = '暂停';
        T.setStatus(st, opt.runningText || '计时中', 'ok');
        loop();
      }
    }
    function stop() {
      running = false;
      if (tick) { clearTimeout(tick); tick = null; }
      start.textContent = '开始';
    }

    draw();
    return api;
  }

  F['pomodoro'] = function (root) {
    var focusMin = 25, breakMin = 5;
    var phase = 'focus';
    var rounds = 0;
    var api = makeTimer(root, {
      title: '时长设置',
      countUp: false,
      init: function () { return (phase === 'focus' ? focusMin : breakMin) * 60; },
      controls: function (bar, a) {
        var f = T.h('input', { class: 'wb-input', type: 'number', value: '25', min: '1', style: 'flex:0 0 76px' });
        var b = T.h('input', { class: 'wb-input', type: 'number', value: '5', min: '1', style: 'flex:0 0 76px' });
        bar.appendChild(T.row('专注(分)', f));
        bar.appendChild(T.row('休息(分)', b));
        f.addEventListener('input', function () {
          focusMin = Math.max(1, parseInt(f.value, 10) || 1);
          if (phase === 'focus' && !a.isRunning()) a.set(focusMin * 60);
        });
        b.addEventListener('input', function () {
          breakMin = Math.max(1, parseInt(b.value, 10) || 1);
          if (phase === 'break' && !a.isRunning()) a.set(breakMin * 60);
        });
      },
      note: '专注结束自动切到休息，休息结束切回专注',
      done: function (a) {
        if (phase === 'focus') {
          rounds++;
          phase = 'break';
          a.status('专注完成 ' + rounds + ' 轮，休息一下', 'ok');
        } else {
          phase = 'focus';
          a.status('休息结束，开始下一轮', 'ok');
        }
        a.set((phase === 'focus' ? focusMin : breakMin) * 60);
      }
    });
  };

  F['countdown'] = function (root) {
    var sec = 60;
    var api = makeTimer(root, {
      title: '设定时长',
      countUp: false,
      init: function () { return sec; },
      controls: function (bar, a) {
        var m = T.h('input', { class: 'wb-input', type: 'number', value: '1', min: '0', style: 'flex:0 0 76px' });
        var s = T.h('input', { class: 'wb-input', type: 'number', value: '0', min: '0', max: '59', style: 'flex:0 0 76px' });
        bar.appendChild(T.row('分', m));
        bar.appendChild(T.row('秒', s));
        function sync() {
          sec = Math.max(0, parseInt(m.value, 10) || 0) * 60 + Math.max(0, parseInt(s.value, 10) || 0);
          if (!a.isRunning()) a.set(sec);
        }
        [m, s].forEach(function (e) { e.addEventListener('input', sync); });
      },
      note: '到零会响一声，随后可点开始重来',
      done: function (a) { a.status('时间到', 'ok'); }
    });
  };

  F['stopwatch'] = function (root) {
    var laps = [];
    var list;
    var api = makeTimer(root, {
      title: '秒表',
      countUp: true,
      precise: true,
      init: function () { return 0; },
      format: function (t) {
        var cs = Math.floor(t * 100);
        var m = Math.floor(cs / 6000), s = Math.floor(cs % 6000 / 100), c = cs % 100;
        function p(n) { return ('0' + n).slice(-2); }
        return p(m) + ':' + p(s) + '.' + p(c);
      },
      controls: function (bar, a) {
        bar.appendChild(T.btn('记一次', function () {
          var v = a.get();
          laps.unshift(v);
          renderLaps();
        }));
        bar.appendChild(T.btn('清空记录', function () { laps = []; renderLaps(); }));
      },
      runningText: '计时中'
    });
    /* 读数用厘秒，改为 20ms 刷新 */
    var out = T.panel('分段记录');
    list = T.h('div', { class: 'wb-laps' });
    out.body.appendChild(list);
    root.appendChild(out.el);
    function fmt(t) {
      var cs = Math.floor(t * 100);
      var m = Math.floor(cs / 6000), s = Math.floor(cs % 6000 / 100), c = cs % 100;
      function p(n) { return ('0' + n).slice(-2); }
      return p(m) + ':' + p(s) + '.' + p(c);
    }
    function renderLaps() {
      list.innerHTML = '';
      laps.forEach(function (v, i) {
        var prev = laps[i + 1] || 0;
        var row = T.h('div', { class: 'wb-lap' });
        row.appendChild(T.h('span', null, 'Lap ' + (laps.length - i)));
        row.appendChild(T.h('b', null, fmt(v)));
        row.appendChild(T.h('span', { class: 'wb-lap-add' }, '+' + fmt(v - prev)));
        list.appendChild(row);
      });
      if (!laps.length) list.appendChild(T.h('div', { class: 'wb-note' }, '点「记一次」记录当前用时和分段'));
    }
    renderLaps();
  };
})(window.TOOL_FNS, window.TK);
