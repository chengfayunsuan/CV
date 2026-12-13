(function () {
  var data = window.NAV;
  var app = document.getElementById('app');
  var q = document.getElementById('q');
  var countEl = document.getElementById('count');

  /* 方块底色浅就配深字，深就配白字 */
  function ink(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 0;
    var g = parseInt(h.slice(2, 4), 16) || 0;
    var b = parseInt(h.slice(4, 6), 16) || 0;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0c0e10' : '#ffffff';
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function render(groups, keyword) {
    var html = '';
    var total = 0;

    groups.forEach(function (g) {
      if (!g.sites.length) return;
      total += g.sites.length;

      html += '<section class="grp"><h2><span>' + esc(g.name) + '</span>' +
        (g.note ? '<em>' + esc(g.note) + '</em>' : '') + '</h2><div class="grid">';

      g.sites.forEach(function (s) {
        html += '<a class="card" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="ic" style="background:' + esc(s.c || '#2b2b2b') + ';color:' + ink(s.c || '#2b2b2b') + '">' +
          esc(s.name.slice(0, 1)) + '</span>' +
          '<span class="tx"><b>' + esc(s.name) + '</b><i>' + esc(s.desc || '') + '</i></span>' +
          '</a>';
      });

      html += '</div></section>';
    });

    if (!total) {
      html = '<p class="empty">没搜到 <b>' + esc(keyword) + '</b>。要么它不在这，要么我还没收。</p>';
    }

    app.innerHTML = html;
    countEl.textContent = keyword
      ? '搜到 ' + total + ' 个'
      : '共 ' + total + ' 个站 · 更新于 ' + data.updated;
  }

  function filter(keyword) {
    var k = keyword.trim().toLowerCase();
    if (!k) return render(data.groups, '');

    render(data.groups.map(function (g) {
      return {
        name: g.name,
        note: g.note,
        sites: g.sites.filter(function (s) {
          return (s.name + ' ' + (s.desc || '') + ' ' + s.url).toLowerCase().indexOf(k) > -1;
        })
      };
    }), keyword);
  }

  q.addEventListener('input', function () { filter(q.value); });

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== q) {
      e.preventDefault();
      q.focus();
      q.select();
    }
    if (e.key === 'Escape' && document.activeElement === q) {
      q.value = '';
      filter('');
      q.blur();
    }
  });

  render(data.groups, '');
})();
