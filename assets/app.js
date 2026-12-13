(function () {
  var data = window.NAV;
  var logos = window.LOGOS || {};
  var app = document.getElementById('app');
  var side = document.getElementById('side');
  var q = document.getElementById('q');
  var countEl = document.getElementById('count');
  var obs = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function hostOf(url) {
    try { return new URL(url).hostname; } catch (e) { return ''; }
  }

  /* 站点卡：图标有就显示，没有就露出首字母（::before 垫在底下） */
  function card(s) {
    var host = hostOf(s.url);
    var file = logos[host];
    var initial = (s.name || '?').slice(0, 1);

    return '<a class="card" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(s.desc || '') + '">' +
      '<span class="ic" data-l="' + esc(initial) + '">' +
        (file ? '<img src="assets/logos/' + esc(file) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
      '</span>' +
      '<span class="tx"><b>' + esc(s.name) + '</b><i>' + esc(s.desc || '') + '</i></span>' +
    '</a>';
  }

  function render(groups, keyword) {
    var html = '';
    var total = 0;
    var gi = 0;

    groups.forEach(function (g) {
      var count = 0;
      var body = '';

      (g.subs || []).forEach(function (sub) {
        if (!sub.sites || !sub.sites.length) return;
        count += sub.sites.length;
        body += '<h3 class="sub">' + esc(sub.name) + '</h3><div class="grid">';
        sub.sites.forEach(function (s) { body += card(s); });
        body += '</div>';
      });

      if (!count) return;
      total += count;

      html += '<section class="grp" id="g' + gi + '">' +
        '<h2><span>' + esc(g.name) + '</span>' +
        (g.note ? '<em>' + esc(g.note) + '</em>' : '') +
        '<u>' + count + '</u></h2>' + body + '</section>';
      gi++;
    });

    if (!total) {
      html = '<p class="empty">没搜到 <b>' + esc(keyword) + '</b>。要么它不在这，要么我还没收。</p>';
    }

    app.innerHTML = html;
    countEl.textContent = keyword
      ? '搜到 ' + total + ' 个'
      : '共 ' + total + ' 个站 · 更新于 ' + data.updated;

    buildSide(groups);
    watchScroll();
  }

  /* 侧栏只放一级分类，点击滚到对应段落 */
  function buildSide(groups) {
    var html = '';
    var n = 0;

    groups.forEach(function (g) {
      var has = (g.subs || []).some(function (sub) { return sub.sites && sub.sites.length; });
      if (!has) return;
      html += '<a href="#g' + n + '" data-g="g' + n + '">' + esc(g.name) + '</a>';
      n++;
    });

    side.innerHTML = html ? '<nav>' + html + '</nav>' : '';
  }

  function watchScroll() {
    if (obs) obs.disconnect();
    if (!window.IntersectionObserver) return;

    obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var links = side.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
          links[i].classList.toggle('on', links[i].getAttribute('data-g') === e.target.id);
        }
      });
    }, { rootMargin: '-70px 0px -68% 0px' });

    var secs = app.querySelectorAll('section.grp');
    for (var i = 0; i < secs.length; i++) obs.observe(secs[i]);
  }

  function filter(keyword) {
    var k = keyword.trim().toLowerCase();
    if (!k) return render(data.groups, '');

    render(data.groups.map(function (g) {
      return {
        name: g.name,
        note: g.note,
        subs: (g.subs || []).map(function (sub) {
          return {
            name: sub.name,
            sites: (sub.sites || []).filter(function (s) {
              var hay = s.name + ' ' + (s.desc || '') + ' ' + s.url + ' ' + (s.tags || []).join(' ');
              return hay.toLowerCase().indexOf(k) > -1;
            })
          };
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

  /* 侧栏点击用平滑滚动，不写进 URL，避免刷新后乱跳 */
  side.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var target = document.getElementById(a.getAttribute('data-g'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.offsetTop - 64, behavior: 'smooth' });
  });

  render(data.groups, '');
})();
