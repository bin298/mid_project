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
    { href: 'spatial-profile.html', label: '空间画像' },
    { href: 'evolution.html', label: '时空演变' },
    { href: 'discipline.html', label: '学科联通' },
    { href: 'knowledge-graph.html', label: '知识图谱' },
    { href: 'recommendation.html', label: '志愿辅助' },
    { href: 'course-share.html', label: '课程共享' },
    { href: 'spatial-analysis.html', label: '均衡性分析' },
    { href: 'cooperation.html', label: '合作网络' },
    { href: 'dashboard.html', label: '数字驾驶舱' },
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
    initQA: initQA,
  };

  /* ---------- 智能问答（规则匹配内置数据，无需联网大模型） ---------- */

  function initQA() {
    var root = document.getElementById('qa-widget');
    if (!root) return;

    root.innerHTML =
      '<button type="button" class="qa-toggle btn is-primary" id="qa-toggle">智能问答</button>' +
      '<div class="qa-panel is-hidden" id="qa-panel">' +
      '  <div class="qa-head"><span class="panel-title">高校智能问答</span>' +
      '  <button type="button" class="close-btn" id="qa-close" aria-label="收起">×</button></div>' +
      '  <div class="qa-body" id="qa-body">' +
      '    <p class="note">试试问我：「哪些学校有测绘专业」「就业率最高的是哪所」「武汉理工多少分」「七校联合办学」</p>' +
      '  </div>' +
      '  <form class="qa-form" id="qa-form">' +
      '    <input id="qa-input" type="text" placeholder="输入问题…" autocomplete="off" />' +
      '    <button type="submit" class="btn is-primary is-sm">发送</button>' +
      '  </form>' +
      '</div>';

    var panel = document.getElementById('qa-panel');
    var body = document.getElementById('qa-body');
    var form = document.getElementById('qa-form');
    var input = document.getElementById('qa-input');

    document.getElementById('qa-toggle').addEventListener('click', function () {
      panel.classList.toggle('is-hidden');
    });
    document.getElementById('qa-close').addEventListener('click', function () {
      panel.classList.add('is-hidden');
    });

    function push(html, isQuestion) {
      var bubble = document.createElement('div');
      bubble.className = 'qa-msg' + (isQuestion ? ' is-user' : '');
      bubble.innerHTML = html;
      body.appendChild(bubble);
      body.scrollTop = body.scrollHeight;
    }

    function schoolLink(u) {
      return '<a href="university.html?id=' + encodeURIComponent(u.id) + '">' + App.esc(u.name) + '</a>';
    }

    function answer(question) {
      var q = question.toLowerCase();

      // 意向专业匹配：学科名称关键词
      var matched = DB.disciplines.filter(function (d) {
        return d.discipline.toLowerCase().indexOf(q) >= 0 || q.length >= 2 && d.discipline.indexOf(question) >= 0;
      });
      if (matched.length) {
        var lines = matched.slice(0, 6).map(function (d) {
          var uni = store.byId(d.universityId);
          return schoolLink(uni) + '（' + d.grade + '，' + d.category + '）';
        });
        return '「' + App.esc(question) + '」方向，省内推荐：<br/>' + lines.join('<br/>') +
          '<br/><small>可在<a href="knowledge-graph.html">知识图谱</a>查看完整关联网络</small>';
      }

      if (q.indexOf('就业') >= 0) {
        var best = DB.universities.slice().sort(function (a, b) { return b.employmentRate - a.employmentRate; }).slice(0, 5);
        return '就业率最高的 5 所：<br/>' + best.map(function (u) { return schoolLink(u) + '（' + u.employmentRate + '%）'; }).join('<br/>');
      }
      if (q.indexOf('七校') >= 0 || q.indexOf('联合') >= 0) {
        var alliance = DB.alliances[0];
        return alliance.name + '（' + alliance.since + ' 年启动）：' +
          alliance.members.map(function (id) { return App.esc(store.byId(id).name); }).join('、') +
          '。成员间课程互选、学分互认，详见<a href="course-share.html">课程共享</a>。';
      }
      if (q.indexOf('地图') >= 0 || q.indexOf('辐射') >= 0 || q.indexOf('voronoi') >= 0) {
        return '「<a href="spatial-profile.html">空间画像</a>」页面提供 Voronoi 招生辐射范围、校园生活圈与高中可达性分析。';
      }
      if (q.indexOf('热力') >= 0 || q.indexOf('密度') >= 0 || q.indexOf('均衡') >= 0) {
        return '高校分布热力图在「<a href="index.html">地图总览</a>」开启；空间均衡指标（基尼系数等）见「<a href="spatial-analysis.html">均衡性分析</a>」。';
      }
      if (q.indexOf('合并') >= 0 || q.indexOf('历史') >= 0 || q.indexOf('变迁') >= 0) {
        return '「<a href="evolution.html">时空演变</a>」用时间轴动画展示了 1950 年代至今的建校、合并与新校区扩张过程。';
      }
      if (q.indexOf('课程') >= 0 || q.indexOf('旁听') >= 0 || q.indexOf('选课') >= 0) {
        return '「<a href="course-share.html">课程共享</a>」支持跨校选课推荐，并按你的所在城市计算线下旁听距离。';
      }

      // 具体学校提问
      var hit = DB.universities.filter(function (u) {
        return question.indexOf(u.name) >= 0 || question.indexOf(u.name.replace('大学', '').replace('华中', '')) >= 0;
      })[0];
      if (hit) {
        return schoolLink(hit) + '：' + hit.level + ' · ' + hit.city + ' · 2024 参考线 ' + hit.score2024 +
          ' 分 · A+ 学科 ' + hit.aPlus + ' 个 · 就业率 ' + hit.employmentRate + '%。';
      }

      return '我可以回答：专业推荐（输入方向关键词，如「遥感」「地质」）、就业对比、七校联合办学、页面功能导航，或直接提问某所学校。';
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question) return;
      input.value = '';
      push(App.esc(question), true);
      push(answer(question), false);
    });
  }
})();
