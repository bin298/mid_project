/**
 * 志愿辅助页：分数匹配 + 冲稳保三档推荐 + 实力雷达
 */
(function () {
  App.renderHeader('recommendation.html');

  var DB = App.DB;
  var state = {
    subject: '物理类',
    score: 600,
    cityWish: '',
    homeCity: '武汉市',
    levelWish: '',
    sortBy: 'diff',
    activeTier: 'stable',
    selectedId: '',
  };

  var RADAR_INDICATORS = [
    { name: '学科实力', max: 100 },
    { name: '师资规模', max: 100 },
    { name: '科研产出', max: 100 },
    { name: '生源质量', max: 100 },
    { name: '就业质量', max: 100 },
  ];

  /* ---------- 参数控件 ---------- */

  var scoreInput = document.getElementById('score');
  var scoreRange = document.getElementById('score-range');

  function setScore(value) {
    value = Math.max(400, Math.min(720, Number(value) || 600));
    state.score = value;
    scoreInput.value = value;
    scoreRange.value = value;
    render();
  }

  scoreInput.addEventListener('change', function () { setScore(scoreInput.value); });
  scoreRange.addEventListener('input', function () { setScore(scoreRange.value); });

  var citySelect = document.getElementById('city-wish');
  App.store.cityOptions().forEach(function (city) {
    var option = document.createElement('option');
    option.value = city;
    option.textContent = city;
    citySelect.appendChild(option);
  });
  citySelect.addEventListener('change', function () {
    state.cityWish = citySelect.value;
    render();
  });

  // 家乡城市（空间因素：离家距离 / 宜居指数 / 就业辐射）
  var homeSelect = document.getElementById('home-city');
  App.store.cityOptions().forEach(function (city) {
    var option = document.createElement('option');
    option.value = city;
    option.textContent = city;
    homeSelect.appendChild(option);
  });
  homeSelect.addEventListener('change', function () {
    state.homeCity = homeSelect.value;
    render();
  });

  function cityCenter(name) {
    return DB.cities.filter(function (c) { return c.name === name; })[0] || DB.cities[0];
  }

  function distanceToHome(uni) {
    var home = cityCenter(state.homeCity);
    var uniCity = cityCenter(uni.city);
    return window.Geo.haversine(home.lng, home.lat, uniCity.lng, uniCity.lat);
  }

  function livabilityOf(uni) {
    return DB.livability[uni.city] ? DB.livability[uni.city].overall : null;
  }

  var levelBox = document.getElementById('level-chips');
  levelBox.innerHTML =
    chip('', '不限', true) +
    App.store.levelOptions
      .map(function (o) { return chip(o.value, o.label, false); })
      .join('');

  function chip(value, label, active) {
    return (
      '<button type="button" class="chip' + (active ? ' is-active' : '') + '" data-value="' + value + '">' +
      label + '</button>'
    );
  }

  levelBox.addEventListener('click', function (event) {
    var button = event.target.closest('[data-value]');
    if (!button) return;
    state.levelWish = button.getAttribute('data-value');
    App.els('#level-chips .chip').forEach(function (c) {
      c.classList.toggle('is-active', c === button);
    });
    render();
  });

  document.getElementById('subject-switch').addEventListener('click', function (event) {
    var button = event.target.closest('[data-subject]');
    if (!button) return;
    state.subject = button.getAttribute('data-subject');
    App.els('#subject-switch button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    render();
  });

  ['sort-diff', 'sort-level', 'sort-dist'].forEach(function (id) {
    var keyMap = { 'sort-diff': 'diff', 'sort-level': 'level', 'sort-dist': 'dist' };
    document.getElementById(id).addEventListener('click', function () {
      state.sortBy = keyMap[id];
      App.els('.result-col .segmented button, .field .segmented button').forEach(function (b) {
        if (b.id && b.id.indexOf('sort-') === 0) b.classList.toggle('is-active', b.id === id);
      });
      render();
    });
  });

  document.getElementById('tier-tabs').addEventListener('click', function (event) {
    var button = event.target.closest('[data-tier]');
    if (!button) return;
    state.activeTier = button.getAttribute('data-tier');
    App.els('#tier-tabs button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    renderList();
  });

  /* ---------- 推荐计算 ---------- */

  function lineOf(uni) {
    // 历史类参考线 = 物理类 - 18（演示换算）
    return state.subject === '历史类' ? uni.score2024 - 18 : uni.score2024;
  }

  function recommendations() {
    return DB.universities
      .filter(function (u) { return !state.cityWish || u.city === state.cityWish; })
      .filter(function (u) { return !state.levelWish || u.level.indexOf(state.levelWish) >= 0; })
      .map(function (u) {
        var line = lineOf(u);
        var diff = state.score - line;
        var tier = '';
        if (diff >= 25) tier = '保';
        else if (diff >= 0) tier = '稳';
        else if (diff >= -20) tier = '冲';
        return Object.assign({}, u, { line: line, diff: diff, tier: tier });
      })
      .filter(function (u) { return Boolean(u.tier); })
      .sort(function (a, b) {
        if (state.sortBy === 'diff') return b.diff - a.diff;
        if (state.sortBy === 'dist') return distanceToHome(a) - distanceToHome(b);
        return b.aPlus - a.aPlus || b.diff - a.diff;
      });
  }

  function tierClass(tier) {
    if (tier === '冲') return 'tag is-211';
    if (tier === '稳') return 'tag is-province';
    return 'tag is-985';
  }

  /* ---------- 渲染 ---------- */

  var barChart = null;
  var radarChart = null;

  function renderStats(list) {
    var counts = { 冲: 0, 稳: 0, 保: 0 };
    list.forEach(function (u) { counts[u.tier] += 1; });

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">匹配院校</span>' +
      '  <strong class="stat-value">' + list.length + '</strong>' +
      '  <span class="stat-hint">' + state.score + ' 分 · ' + state.subject + '</span>' +
      '</div>' +
      '<div class="stat-card"><span class="stat-label">冲刺</span><strong class="stat-value">' + counts['冲'] + '</strong><span class="stat-hint">线差 -20 ~ 0 分</span></div>' +
      '<div class="stat-card"><span class="stat-label">稳妥</span><strong class="stat-value">' + counts['稳'] + '</strong><span class="stat-hint">线差 0 ~ 25 分</span></div>' +
      '<div class="stat-card"><span class="stat-label">保底</span><strong class="stat-value">' + counts['保'] + '</strong><span class="stat-hint">线差 25 分以上</span></div>';

    document.getElementById('count-rush').textContent = counts['冲'];
    document.getElementById('count-stable').textContent = counts['稳'];
    document.getElementById('count-safe').textContent = counts['保'];
  }

  document.getElementById('rec-list').addEventListener('click', function (event) {
    var row = event.target.closest('[data-id]');
    if (row) state.selectedId = row.getAttribute('data-id');
  });

  function renderList(list) {
    var tier = state.activeTier === 'rush' ? '冲' : state.activeTier === 'stable' ? '稳' : '保';
    var rows = list.filter(function (u) { return u.tier === tier; });

    document.getElementById('rec-empty').style.display = rows.length ? 'none' : '';
    document.getElementById('rec-list').innerHTML = rows
      .map(function (u) {
        var active = state.selectedId === u.id;
        return (
          '<a class="list-row' + (active ? ' is-active' : '') + '" data-id="' + u.id + '" href="university.html?id=' + encodeURIComponent(u.id) + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(u.name) + '</span>' +
          '    <span class="row-sub">' + u.city + ' · ' + u.level + ' · 参考线 ' + u.line + ' 分 · 距家 ' +
          distanceToHome(u).toFixed(0) + ' km · 宜居 ' + (livabilityOf(u) === null ? '—' : livabilityOf(u)) + '</span>' +
          '  </span>' +
          '  <span class="rec-right">' +
          '    <span class="' + tierClass(u.tier) + '">' + u.tier + '</span>' +
          '    <span class="mono diff' + (u.diff >= 0 ? ' is-plus' : '') + '">' + (u.diff >= 0 ? '+' : '') + u.diff + ' 分</span>' +
          '  </span>' +
          '</a>'
        );
      })
      .join('');
  }

  function renderCharts(list) {
    var top = list.slice(0, 10);
    var barEl = document.getElementById('bar-chart');
    if (barChart && !barChart.isDisposed()) barChart.dispose();
    barChart = Charts.bar(barEl, {
      categories: top.map(function (u) { return u.name; }),
      series: [{ name: '线差', data: top.map(function (u) { return u.diff; }) }],
      horizontal: true,
      unit: ' 分',
      height: 300,
      maxBarWidth: 16,
    });

    var selected = null;
    list.forEach(function (u) { if (u.id === state.selectedId) selected = u; });
    if (!selected && list.length) selected = list[0];
    if (selected) state.selectedId = selected.id;

    var avg = RADAR_INDICATORS.map(function (indicator) {
      var sum = 0;
      DB.universities.forEach(function (u) { sum += u.radar[indicator.name] || 0; });
      return Math.round(sum / (DB.universities.length || 1));
    });

    var values = [{ name: '省域平均', data: avg, color: '#94a3b8' }];
    if (selected && selected.radar) {
      values.unshift({
        name: selected.name,
        data: RADAR_INDICATORS.map(function (indicator) { return selected.radar[indicator.name] || 0; }),
        color: '#1d4ed8',
      });
    }

    document.getElementById('radar-sub').textContent = selected ? selected.name : '未选择';
    var radarEl = document.getElementById('radar-chart');
    if (radarChart && !radarChart.isDisposed()) radarChart.dispose();
    radarChart = Charts.radar(radarEl, {
      indicators: RADAR_INDICATORS,
      values: values,
      height: 300,
      showLegend: true,
    });
  }

  function render() {
    var list = recommendations();
    if (!list.some(function (u) { return u.id === state.selectedId; })) {
      state.selectedId = list.length ? list[0].id : '';
    }
    renderStats(list);
    renderList(list);
    renderCharts(list);
  }

  render();
})();
