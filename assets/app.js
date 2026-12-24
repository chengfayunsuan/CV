(function () {
  var data = window.NAV || { groups: [] };
  var groups = data.groups || [];
  var tabsEl = document.getElementById('tabs');
  var gridEl = document.getElementById('grid');
  var countEl = document.getElementById('count');
  var q = document.getElementById('q');
  var themeBtn = document.getElementById('theme');

  var activeTab = '全部';
  var keyword = '';

  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 主题 */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    themeBtn.innerHTML = t === 'dark' ? SUN : MOON;
    try { localStorage.setItem('cv-theme', t); } catch (e) {}
  }
  var saved;
  try { saved = localStorage.getItem('cv-theme'); } catch (e) {}
  setTheme(saved === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', function () {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  function card(s) {
    var icon = s.logo
      ? '<img src="assets/logos/' + esc(s.logo) + '" alt="" loading="lazy" onerror="this.parentNode.classList.remove(\'has-img\');this.remove()">'
      : '';
    return '<a class="card" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(s.desc || '') + '">' +
      '<span class="ic' + (s.logo ? ' has-img' : '') + '">' + icon + esc((s.name || '?').slice(0, 1)) + '</span>' +
      '<span class="tx"><b>' + esc(s.name) + '</b><i>' + esc(s.desc || '') + '</i></span>' +
    '</a>';
  }

  function buildTabs() {
    var names = ['全部'].concat(groups.map(function (g) { return g.name; }));
    tabsEl.innerHTML = names.map(function (n) {
      return '<button type="button" data-tab="' + esc(n) + '"' + (n === activeTab ? ' class="on"' : '') + '>' + esc(n) + '</button>';
    }).join('');
  }

  function render() {
    var k = keyword.trim().toLowerCase();
    var html = '';
    var total = 0;

    groups.forEach(function (g) {
      if (activeTab !== '全部' && g.name !== activeTab) return;
      var sites = (g.sites || []).filter(function (s) {
        if (!k) return true;
        return (s.name + ' ' + (s.desc || '') + ' ' + (s.url || '')).toLowerCase().indexOf(k) > -1;
      });
      if (!sites.length) return;
      total += sites.length;
      html += '<section class="grp"><h2><span>' + esc(g.name) + '</span><u>' + sites.length + '</u></h2><div class="grid">';
      sites.forEach(function (s) { html += card(s); });
      html += '</div></section>';
    });

    if (!total) {
      html = groups.length
        ? '<div class="empty"><b>没找到</b>换个词试试，或者它还没收进来。</div>'
        : '<div class="empty"><b>这里还空着</b>往 <code>data/sites.js</code> 里加一条就出来了。</div>';
    }

    gridEl.innerHTML = html;
    countEl.textContent = (k ? '搜到 ' : '共 ') + total + ' 个' +
      (data.updated ? ' · 更新于 ' + data.updated : '');
  }

  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    activeTab = b.getAttribute('data-tab');
    buildTabs();
    render();
  });

  q.addEventListener('input', function () { keyword = q.value; render(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== q) {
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

  buildTabs();
  render();
})();
