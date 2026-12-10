/**
 * 数字驾驶舱：校园实景为底图 + 数据 UI 插件
 * - 底图（校园实景）由 campus.js 负责渲染
 * - 本文件负责底图两侧的插件：底部 KPI 指标条 + 右侧图表/舆情插件
 */
(function () {
  App.renderHeader('dashboard.html');

  var DB = App.DB;

  var charts = {};
  var bound = false;

  /* ---------- 底部 KPI 指标插件 ---------- */

  function renderTop() {
    var students = 0;
    var aPlus = 0;
    DB.universities.forEach(function (u) {
      students += u.students || 0;
      aPlus += u.aPlus || 0;
    });
    var papers = 0;
    DB.cooperation.forEach(function (row) { papers += row.papers; });
    var coveredCities = new Set(DB.universities.map(function (u) { return u.city; })).size;

    function card(value, label, hint, accent) {
      return (
        '<div class="kpi-card' + (accent ? ' is-accent' : '') + '">' +
        '  <span class="k-label">' + label + '</span>' +
        '  <strong class="k-value">' + value + '</strong>' +
        '  <span class="k-hint">' + hint + '</span>' +
        '</div>'
      );
    }

    document.getElementById('dash-top').innerHTML =
      card(DB.universities.length, '高校总数', '覆盖 ' + coveredCities + ' / ' + DB.cities.length + ' 个地市州', true) +
      card(App.formatNumber(students), '在校生规模', '人') +
      card(aPlus, 'A+ 学科', '第四轮学科评估') +
      card(App.formatNumber(papers), '国际合作论文', '近三年累计（演示）') +
      card(DB.courses.length, '共享课程', 'MOOC + 线下旁听');
  }

  /* ---------- 右侧图表插件 ---------- */

  function renderLevelPie() {
    var byLevel = {};
    DB.universities.forEach(function (u) {
      var key = App.levelShort(u.level);
      byLevel[key] = (byLevel[key] || 0) + 1;
    });
    charts.level = Charts.pie(document.getElementById('level-pie'), {
      height: 152,
      data: Object.keys(byLevel).map(function (key) {
        return { name: key, value: byLevel[key] };
      }),
    });
  }

  function renderTypeBar() {
    var byType = {};
    DB.universities.forEach(function (u) {
      byType[u.type] = (byType[u.type] || 0) + 1;
    });
    var keys = Object.keys(byType).sort(function (a, b) { return byType[b] - byType[a]; });
    charts.type = Charts.bar(document.getElementById('type-bar'), {
      categories: keys,
      series: [{ name: '高校数', data: keys.map(function (k) { return byType[k]; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 所',
      height: 152,
      maxBarWidth: 14,
    });
  }

  function renderCityBar() {
    var byCity = {};
    DB.universities.forEach(function (u) {
      byCity[u.city] = (byCity[u.city] || 0) + 1;
    });
    var keys = Object.keys(byCity).sort(function (a, b) { return byCity[b] - byCity[a]; });
    charts.city = Charts.bar(document.getElementById('city-bar'), {
      categories: keys,
      series: [{ name: '高校数', data: keys.map(function (k) { return byCity[k]; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 所',
      height: 152,
      maxBarWidth: 14,
    });
  }

  function renderScoreBar() {
    var top = DB.universities
      .slice()
      .sort(function (a, b) { return b.score2024 - a.score2024; })
      .slice(0, 10);
    charts.score = Charts.bar(document.getElementById('score-bar'), {
      categories: top.map(function (u) { return u.name; }),
      series: [{ name: '参考线', data: top.map(function (u) { return u.score2024; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 分',
      height: 186,
      maxBarWidth: 14,
    });
  }

  function renderNews() {
    var rows = DB.newsHeat.slice().sort(function (a, b) { return b.heat - a.heat; }).slice(0, 5);
    document.getElementById('news-panel').innerHTML = rows
      .map(function (row) {
        return (
          '<div class="news-row">' +
          '  <div class="news-head">' +
          '    <a href="university.html?id=' + encodeURIComponent(row.universityId) + '"><strong>' + App.esc(row.university) + '</strong></a>' +
          '    <span class="news-count">' + row.newsCount + ' 条</span>' +
          '  </div>' +
          '  <div class="heat-bar"><i style="width:' + row.heat + '%"></i></div>' +
          '</div>'
        );
      })
      .join('');
  }

  /* ---------- 插件折叠 ---------- */

  var CHART_TARGET = {
    'plugin-level': 'level-pie',
    'plugin-type': 'type-bar',
    'plugin-city': 'city-bar',
    'plugin-score': 'score-bar',
  };

  function bindFold() {
    App.els('[data-fold]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var plugin = document.getElementById(btn.getAttribute('data-fold'));
        if (!plugin) return;
        var folded = plugin.classList.toggle('is-folded');
        btn.textContent = folded ? '+' : '−';
        // 展开后图表容器尺寸变化，需要按目标元素重新计算
        var targetId = CHART_TARGET[plugin.id];
        var key = plugin.id.replace('plugin-', '');
        var chart = charts[key];
        if (!folded && chart && !chart.isDisposed()) {
          var target = document.getElementById(targetId);
          if (target) chart.resize({ width: target.clientWidth, height: target.clientHeight });
        }
      });
    });
  }

  /* ---------- 插件栏自适应视口 ---------- */

  function fitColumns() {
    var shell = document.querySelector('.dash-shell');
    if (!shell) return;
    var h = shell.clientHeight;
    var titleEl = document.getElementById('campus-title');
    var left = document.querySelector('.plugin-col-left');
    var right = document.querySelector('.plugin-col-right');
    if (left) left.style.maxHeight = Math.max(200, h - 128) + 'px';
    if (right) right.style.maxHeight = Math.max(200, h - 32) + 'px';
    if (titleEl) {
      // 标题过长时截断，避免压到右侧插件
      var info = document.querySelector('.hero-title-bar');
      if (info) info.style.maxWidth = Math.max(220, Math.min(520, (right ? right.offsetLeft : window.innerWidth) - 60)) + 'px';
    }
    Object.keys(charts).forEach(function (key) {
      var chart = charts[key];
      if (chart && !chart.isDisposed()) chart.resize();
    });
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(fitColumns, 180);
  });

  /* ---------- 初始化 ---------- */

  function init() {
    if (bound) return;
    bound = true;
    renderTop();
    renderLevelPie();
    renderTypeBar();
    renderCityBar();
    renderScoreBar();
    renderNews();
    bindFold();
    fitColumns();
    // 卡片有进入动画，稍后再对齐一次尺寸
    window.setTimeout(fitColumns, 320);
  }

  // 底图与插件同时初始化：DOM 已就绪直接渲染
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
