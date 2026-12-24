(function () {
  var data = window.TOOLS || { groups: [] };
  var groups = data.groups || [];
  var sideEl = document.getElementById('side');
  var gridEl = document.getElementById('grid');
  var countEl = document.getElementById('count');
  var secName = document.getElementById('sec-name');
  var secEn = document.getElementById('sec-en');
  var q = document.getElementById('q');
  var themeBtn = document.getElementById('theme');
  var favBtn = document.getElementById('fav');
  var layout = document.getElementById('layout');
  var intro = document.getElementById('intro');

  var activeCat = null;
  var favOnly = false;
  var keyword = '';
  var favs = loadFavs();

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem('cv-favs') || '[]'); } catch (e) { return []; }
  }
  function saveFavs() {
    try { localStorage.setItem('cv-favs', JSON.stringify(favs)); } catch (e) {}
  }
  function keyOf(t) { return (t.en || t.name) + '|' + (t.name || ''); }
  function isFav(t) { return favs.indexOf(keyOf(t)) > -1; }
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

  /* 侧栏折叠 */
  document.getElementById('menu').addEventListener('click', function () {
    layout.classList.toggle('collapsed');
  });

  /* 提示卡关闭 */
  try {
    if (localStorage.getItem('cv-intro-off') === '1') intro.remove();
  } catch (e) {}
  document.getElementById('intro-close').addEventListener('click', function () {
    intro.remove();
    try { localStorage.setItem('cv-intro-off', '1'); } catch (e) {}
  });

  /* 收藏筛选 */
  favBtn.addEventListener('click', function () {
    favOnly = !favOnly;
    favBtn.classList.toggle('on', favOnly);
    render();
  });

  function buildSide() {
    var html = '';
    groups.forEach(function (g) {
      var on = activeCat === g.name ? ' on' : '';
      html += '<div class="side-cat"><h3 data-cat="' + esc(g.name) + '" class="' + on.trim() + '">' +
        ico(g.icon) + '<span>' + esc(g.name) + '</span></h3><ul>';
      (g.tools || []).forEach(function (t) {
        html += '<li><a>' + esc(t.name) + '</a></li>';
      });
      html += '</ul></div>';
    });
    sideEl.innerHTML = html;
  }

  function card(t, g) {
    var f = isFav(t);
    return '<div class="tool">' +
      '<button class="fav-btn' + (f ? ' on' : '') + '" type="button" data-key="' + esc(keyOf(t)) + '" title="收藏">' + ico('heart') + '</button>' +
      '<div class="tool-top"><div class="tool-ic">' + ico(g.icon) + '</div>' +
      '<div class="tool-name"><b>' + esc(t.name) + '</b><span>' + esc(t.en || '') + '</span></div></div>' +
      '<div class="tool-desc">' + esc(t.desc || '') + (t.descEn ? '<span>' + esc(t.descEn) + '</span>' : '') + '</div>' +
    '</div>';
  }

  function render() {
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
      tools.forEach(function (t) { html += card(t, g); });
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
    var h = e.target.closest('h3');
    if (!h) return;
    var cat = h.getAttribute('data-cat');
    activeCat = activeCat === cat ? null : cat;
    buildSide();
    render();
  });

  gridEl.addEventListener('click', function (e) {
    var b = e.target.closest('.fav-btn');
    if (!b) return;
    var k = b.getAttribute('data-key');
    var i = favs.indexOf(k);
    if (i < 0) favs.push(k); else favs.splice(i, 1);
    saveFavs();
    b.classList.toggle('on', i < 0);
    if (favOnly) render();
  });

  q.addEventListener('input', function () { keyword = q.value; render(); });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      q.focus();
      q.select();
    }
    if (e.key === 'Escape' && document.activeElement === q) {
      q.value = '';
      keyword = '';
      render();
      q.blur();
    }
  });

  buildSide();
  render();
})();
