(function () {
  var data = window.TOOLS || { groups: [] };
  var groups = data.groups || [];
  var sideWrap = document.getElementById('side');
  var sideEl = document.getElementById('side-list');
  var indEl = document.getElementById('side-ind');
  var gridEl = document.getElementById('grid');
  var countEl = document.getElementById('count');
  var secName = document.getElementById('sec-name');
  var secEn = document.getElementById('sec-en');
  var q = document.getElementById('q');
  var themeBtn = document.getElementById('theme');
  var favBtn = document.getElementById('fav');
  var layout = document.getElementById('layout');
  var intro = document.getElementById('intro');
  var homeview = document.getElementById('homeview');
  var toolview = document.getElementById('toolview');

  var activeCat = null;
  var favOnly = false;
  var keyword = '';
  var favs = loadFavs();
  var loaded = {};
  var currentTool = null;

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem('cv-favs') || '[]'); } catch (e) { return []; }
  }
  function saveFavs() {
    try { localStorage.setItem('cv-favs', JSON.stringify(favs)); } catch (e) {}
  }
  function isFav(t) { return favs.indexOf(t.id) > -1; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ico(name) { return '<svg><use href="#i-' + esc(name || 'code') + '"/></svg>'; }

  /* 主题 */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    themeBtn.innerHTML = ico(t === 'dark' ? 'sun' : 'moon');
    try { localStorage.setItem('cv-theme', t); } catch (e) {}
  }
  var saved;
  try { saved = localStorage.getItem('cv-theme'); } catch (e) {}
  setTheme(saved === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', function () {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('menu').addEventListener('click', function () {
    layout.classList.toggle('collapsed');
  });

  try { if (localStorage.getItem('cv-intro-off') === '1') intro.remove(); } catch (e) {}
  document.getElementById('intro-close').addEventListener('click', function () {
    intro.remove();
    try { localStorage.setItem('cv-intro-off', '1'); } catch (e) {}
  });

  favBtn.addEventListener('click', function () {
    if (!homeview.hidden) {
      favOnly = !favOnly;
      favBtn.classList.toggle('on', favOnly);
      render();
    } else if (currentTool) {
      toggleFav(currentTool.t);
    }
  });

  function pop(el) {
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  function toggleFav(t) {
    var i = favs.indexOf(t.id);
    if (i < 0) favs.push(t.id); else favs.splice(i, 1);
    saveFavs();
    favBtn.classList.toggle('on', isFav(t));
    var hb = toolview.querySelector('.wb-fav');
    if (hb) { hb.classList.toggle('on', isFav(t)); pop(hb); }
    pop(favBtn);
    if (favOnly && homeview.hidden === false) render();
  }

  function buildSide() {
    var html = '';
    groups.forEach(function (g) {
      var on = activeCat === g.name ? ' on' : '';
      html += '<div class="side-cat"><h3 data-cat="' + esc(g.name) + '" class="' + on.trim() + '">' +
        ico(g.icon) + '<span>' + esc(g.name) + '</span></h3><ul>';
      (g.tools || []).forEach(function (t) {
        var cur = currentTool && currentTool.t.id === t.id ? ' on' : '';
        html += '<li><a data-id="' + esc(t.id) + '" class="' + cur.trim() + '">' + esc(t.name) + '</a></li>';
      });
      html += '</ul></div>';
    });
    sideEl.innerHTML = html;
    moveInd();
  }

  var indInit = false;
  function moveInd() {
    var on = sideEl.querySelector('li a.on') || sideEl.querySelector('h3.on');
    if (!on) { indEl.classList.remove('ready'); return; }
    var host = sideWrap.getBoundingClientRect();
    var r = on.getBoundingClientRect();
    var y = r.top - host.top + sideWrap.scrollTop;
    if (!indInit) {
      indEl.classList.add('no-anim');
      indInit = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { indEl.classList.remove('no-anim'); });
      });
    }
    indEl.style.height = r.height + 'px';
    indEl.style.transform = 'translateY(' + y + 'px)';
    indEl.classList.add('ready');
  }

  function card(t, g, i) {
    var f = isFav(t);
    return '<div class="tool" data-id="' + esc(t.id) + '" style="--i:' + Math.min(i || 0, 12) + '">' +
      '<button class="fav-btn' + (f ? ' on' : '') + '" type="button" data-fav="' + esc(t.id) + '" title="收藏">' + ico('heart') + '</button>' +
      '<div class="tool-top"><div class="tool-ic">' + ico(g.icon) + '</div>' +
      '<div class="tool-name"><b>' + esc(t.name) + '</b><span>' + esc(t.en || '') + '</span></div></div>' +
      '<div class="tool-desc">' + esc(t.desc || '') + (t.descEn ? '<span>' + esc(t.descEn) + '</span>' : '') + '</div>' +
    '</div>';
  }

  function render(enter) {
    gridEl.classList.toggle('no-enter', enter === false);
    var k = keyword.trim().toLowerCase();
    var html = '';
    var total = 0;

    groups.forEach(function (g) {
      if (activeCat && g.name !== activeCat) return;
      var tools = (g.tools || []).filter(function (t) {
        if (favOnly && !isFav(t)) return false;
        if (!k) return true;
        return (t.name + ' ' + (t.en || '') + ' ' + (t.desc || '') + ' ' + (t.descEn || '')).toLowerCase().indexOf(k) > -1;
      });
      if (!tools.length) return;
      total += tools.length;
      if (!activeCat) {
        html += '<div class="cat-row"><span>' + esc(g.name) + '</span>' +
          (g.en ? '<em>' + esc(g.en) + '</em>' : '') + '<u>' + tools.length + '</u></div>';
      }
      html += '<div class="grid">';
      tools.forEach(function (t, idx) { html += card(t, g, idx); });
      html += '</div>';
    });

    if (!total) {
      html = '<div class="empty"><b>' + (favOnly ? '还没收藏工具' : '没找到') + '</b>' +
        (favOnly ? '点卡片右上角的心形就能收藏。' : '换个词试试，或者这个工具还没加。') + '</div>';
    }

    gridEl.innerHTML = html;
    secName.textContent = activeCat || '所有工具';
    secEn.textContent = activeCat ? '' : 'All the tools';
    countEl.textContent = (k || favOnly ? '显示 ' : '') + total + ' 个' +
      (data.updated ? ' · ' + data.updated : '');
  }

  sideEl.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-id]');
    if (a) { location.hash = 't/' + a.getAttribute('data-id'); return; }
    var h = e.target.closest('h3');
    if (!h) return;
    var cat = h.getAttribute('data-cat');
    activeCat = activeCat === cat ? null : cat;
    if (!homeview.hidden) location.hash = '';
    buildSide();
    render();
  });

  gridEl.addEventListener('click', function (e) {
    var f = e.target.closest('.fav-btn');
    if (f) {
      toggleFavById(f.getAttribute('data-fav'));
      f.classList.toggle('on', isFavById(f.getAttribute('data-fav')));
      pop(f);
      if (favOnly) render();
      return;
    }
    var c = e.target.closest('.tool[data-id]');
    if (c) location.hash = 't/' + c.getAttribute('data-id');
  });

  function isFavById(id) { return favs.indexOf(id) > -1; }
  function toggleFavById(id) {
    var i = favs.indexOf(id);
    if (i < 0) favs.push(id); else favs.splice(i, 1);
    saveFavs();
  }

  q.addEventListener('input', function () { keyword = q.value; render(false); });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!homeview.hidden) { q.focus(); q.select(); }
      else { location.hash = ''; setTimeout(function () { q.focus(); q.select(); }, 0); }
    }
    if (e.key === 'Escape' && document.activeElement === q) {
      q.value = '';
      keyword = '';
      render();
      q.blur();
    }
    if (e.key === 'Escape' && location.hash && document.activeElement !== q) {
      location.hash = '';
    }
  });

  /* ── 路由 ── */
  function findTool(id) {
    for (var i = 0; i < groups.length; i++) {
      var tools = groups[i].tools || [];
      for (var j = 0; j < tools.length; j++) {
        if (tools[j].id === id) return { g: groups[i], t: tools[j] };
      }
    }
    return null;
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function showTool(id) {
    var found = findTool(id);
    if (!found) { location.hash = ''; return; }
    var g = found.g, t = found.t;
    currentTool = found;
    favBtn.classList.toggle('on', isFav(t));
    buildSide();

    homeview.hidden = true;
    toolview.hidden = false;
    toolview.innerHTML =
      '<div class="wb">' +
        '<div class="wb-crumb"><span>' + esc(g.name) + '</span><i>/</i><span>' + esc(t.name) + '</span></div>' +
        '<div class="wb-head">' +
          '<div class="wb-title"><h1>' + esc(t.name) + '</h1><span>' + esc(t.en || '') + '</span></div>' +
          '<p>' + esc(t.desc || '') + '</p>' +
          '<div class="wb-head-act">' +
            '<button class="wb-fav' + (isFav(t) ? ' on' : '') + '" type="button" title="收藏">' + ico('heart') + '<span>收藏</span></button>' +
            '<button class="wb-copy" type="button" title="复制结果">' + ico('copy') + '<span>复制结果</span></button>' +
          '</div>' +
        '</div>' +
        '<div id="wb-body"></div>' +
      '</div>';

    toolview.querySelector('.wb-fav').addEventListener('click', function () { toggleFav(t); });
    window.TK.setCopy(function () { return window.TK.getCopy ? window.TK.getCopy() : ''; }, toolview.querySelector('.wb-copy'));
    window.scrollTo(0, 0);

    var body = document.getElementById('wb-body');
    if (loaded[g.id]) { runTool(g, t, body); return; }
    loadScript('tools/' + g.id + '.js?v=4').then(function () {
      loaded[g.id] = true;
      runTool(g, t, body);
    }).catch(function () {
      body.innerHTML = '<div class="wb-err">工具模块加载失败</div>';
    });
  }

  function runTool(g, t, body) {
    window.TK.setCopy(function () { return ''; }, null);
    var fn = window.TOOL_FNS && window.TOOL_FNS[t.id];
    if (fn) fn(body);
    else body.innerHTML = '<div class="wb-err">这个工具还没实现</div>';
  }

  function route() {
    var m = location.hash.match(/^#t\/([a-z0-9-]+)$/);
    if (m) showTool(m[1]);
    else {
      currentTool = null;
      homeview.hidden = false;
      toolview.hidden = true;
      favBtn.classList.remove('on');
      buildSide();
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', moveInd);

  buildSide();
  render();
  route();
})();
