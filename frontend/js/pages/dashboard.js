/**
 * 数字驾驶舱：多源数据融合总览
 */
(function () {
  App.renderHeader('dashboard.html');

  var DB = App.DB;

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

    document.getElementById('dash-top').innerHTML =
      '<div class="stat-card is-accent"><span class="stat-label">高校总数</span><strong class="stat-value">' + DB.universities.length + '</strong><span class="stat-hint">覆盖 ' + coveredCities + ' / ' + DB.cities.length + ' 个地市州</span></div>' +
      '<div class="stat-card"><span class="stat-label">在校生规模</span><strong class="stat-value">' + App.formatNumber(students) + '</strong><span class="stat-hint">人</span></div>' +
      '<div class="stat-card"><span class="stat-label">A+ 学科</span><strong class="stat-value">' + aPlus + '</strong><span class="stat-hint">第四轮学科评估</span></div>' +
      '<div class="stat-card"><span class="stat-label">国际合作论文</span><strong class="stat-value">' + App.formatNumber(papers) + '</strong><span class="stat-hint">近三年累计（演示）</span></div>' +
      '<div class="stat-card"><span class="stat-label">共享课程</span><strong class="stat-value">' + DB.courses.length + '</strong><span class="stat-hint">MOOC + 线下旁听</span></div>';
  }

  function renderLevelPie() {
    var byLevel = {};
    DB.universities.forEach(function (u) {
      var key = App.levelShort(u.level);
      byLevel[key] = (byLevel[key] || 0) + 1;
    });
    Charts.pie(document.getElementById('level-pie'), {
      height: 250,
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
    Charts.bar(document.getElementById('type-bar'), {
      categories: keys,
      series: [{ name: '高校数', data: keys.map(function (k) { return byType[k]; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 所',
      height: 250,
      maxBarWidth: 14,
    });
  }

  function renderCityBar() {
    var byCity = {};
    DB.universities.forEach(function (u) {
      byCity[u.city] = (byCity[u.city] || 0) + 1;
    });
    var keys = Object.keys(byCity).sort(function (a, b) { return byCity[b] - byCity[a]; });
    Charts.bar(document.getElementById('city-bar'), {
      categories: keys,
      series: [{ name: '高校数', data: keys.map(function (k) { return byCity[k]; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 所',
      height: 250,
      maxBarWidth: 14,
    });
  }

  function renderScoreBar() {
    var top = DB.universities
      .slice()
      .sort(function (a, b) { return b.score2024 - a.score2024; })
      .slice(0, 10);
    Charts.bar(document.getElementById('score-bar'), {
      categories: top.map(function (u) { return u.name; }),
      series: [{ name: '参考线', data: top.map(function (u) { return u.score2024; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 分',
      height: 300,
      maxBarWidth: 14,
    });
  }

  function renderNews() {
    var rows = DB.newsHeat.slice().sort(function (a, b) { return b.heat - a.heat; }).slice(0, 8);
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

  renderTop();
  renderLevelPie();
  renderTypeBar();
  renderCityBar();
  renderScoreBar();
  renderNews();
})();
