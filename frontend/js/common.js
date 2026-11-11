/**
 * 公共工具（window.App）：DOM 快捷方式、格式化、顶栏渲染
 */
(function () {
  function el(selector, root) {
    return (root || document).querySelector(selector);
  }

  function els(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === '') return '—';
    return Number(value).toLocaleString('zh-CN');
  }

  function levelClass(level) {
    level = level || '';
    if (level.indexOf('985') >= 0) return 'tag is-985';
    if (level.indexOf('211') >= 0) return 'tag is-211';
    if (level.indexOf('省重点') >= 0) return 'tag is-province';
    return 'tag is-ghost';
  }

  function levelShort(level) {
    level = level || '';
    if (level.indexOf('985') >= 0) return '985';
    if (level.indexOf('211') >= 0) return '211';
    if (level.indexOf('省重点') >= 0) return '省重点';
    return '省属';
  }

  var GRADE_COLORS = { 'A+': '#b45309', A: '#1d4ed8', 'A-': '#0d9488', 'B+': '#7c3aed', B: '#64748b' };

  function gradeColor(grade) {
    return GRADE_COLORS[grade] || '#64748b';
  }

  var NAV_ITEMS = [
    { href: 'index.html', label: '地图总览' },
    { href: 'discipline.html', label: '学科联通' },
    { href: 'knowledge-graph.html', label: '知识图谱' },
    { href: 'recommendation.html', label: '志愿辅助' },
    { href: 'spatial-analysis.html', label: '均衡性分析' },
    { href: 'cooperation.html', label: '合作网络' },
  ];

  function renderHeader(activeHref) {
    var header = document.getElementById('app-header');
    if (!header) return;
    var items = NAV_ITEMS.map(function (item) {
      var cls = item.href === activeHref ? 'nav-item is-active' : 'nav-item';
      return '<a class="' + cls + '" href="' + item.href + '">' + item.label + '</a>';
    }).join('');

    header.innerHTML =
      '<a class="brand" href="index.html">' +
      '  <span class="brand-mark" aria-hidden="true">' +
      '    <svg viewBox="0 0 24 24" width="20" height="20" fill="none">' +
      '      <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" stroke="currentColor" stroke-width="1.6"/>' +
      '      <path d="M4 7l8 4 8-4M12 11v10" stroke="currentColor" stroke-width="1.6"/>' +
      '    </svg>' +
      '  </span>' +
      '  <span class="brand-text">' +
      '    <strong>湖北省高校地理信息服务平台</strong>' +
      '    <small>Hubei Campus Geo-Intelligence</small>' +
      '  </span>' +
      '</a>' +
      '<nav class="nav">' + items + '</nav>' +
      '<div class="header-right">' +
      '  <span class="status-dot" title="演示数据"></span>' +
      '  <span>课程演示数据</span>' +
      '</div>';
  }

  /** 数据访问快捷方法 */
  var DB = window.DB;
  var store = {
    byId: function (id) {
      return DB.universities.filter(function (u) { return u.id === id; })[0] || null;
    },
    disciplinesOf: function (universityId) {
      return DB.disciplines.filter(function (d) { return d.universityId === universityId; });
    },
    scoresOf: function (universityId) {
      return DB.scores
        .filter(function (s) { return s.universityId === universityId; })
        .sort(function (a, b) { return a.year - b.year; });
    },
    cityOptions: function () {
      var seen = {};
      var list = [];
      DB.universities.forEach(function (u) {
        if (!seen[u.city]) { seen[u.city] = true; list.push(u.city); }
      });
      return list;
    },
    typeOptions: function () {
      var seen = {};
      var list = [];
      DB.universities.forEach(function (u) {
        if (!seen[u.type]) { seen[u.type] = true; list.push(u.type); }
      });
      return list;
    },
    levelOptions: [
      { label: '985', value: '985' },
      { label: '211', value: '211' },
      { label: '省重点', value: '省重点' },
      { label: '省属', value: '省属' },
    ],
  };

  window.App = {
    el: el,
    els: els,
    esc: esc,
    formatNumber: formatNumber,
    levelClass: levelClass,
    levelShort: levelShort,
    gradeColor: gradeColor,
    renderHeader: renderHeader,
    store: store,
    DB: DB,
  };
})();
