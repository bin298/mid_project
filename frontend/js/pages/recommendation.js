/**
 * 志愿辅助页：先填选科、分数与位次，再按位次匹配院校与可报专业
 */
(function () {
  App.renderHeader('recommendation.html');

  var DB = App.DB;
  var state = {
    primary: '',
    secondaries: [],
    score: null,
    rank: null,
    rankEstimated: false,
    subject: '',
    submitted: false,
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

  // 演示用选科规则：实际填报请以高校招生章程为准
  var MAJOR_RULES = {
    工学: { primary: ['物理'], second: ['化学'], text: '物理 + 化学' },
    理学: { primary: ['物理'], second: ['化学'], text: '物理 + 化学' },
    医学: { primary: ['物理'], second: ['化学'], text: '物理 + 化学' },
    农学: { primary: ['物理', '历史'], second: ['化学', '生物'], text: '物理/历史 + 化学/生物' },
  };

  function ruleOf(category) {
    return MAJOR_RULES[category] || { primary: [], second: [], text: '不限选科' };
  }

  function clampScore(value) {
    return Math.max(400, Math.min(750, Number(value) || 600));
  }

  /* ---------- 第一步：选科与分数 ---------- */

  var gatePanel = document.getElementById('gate-panel');
  var resultView = document.getElementById('result-view');
  var stepBadge = document.getElementById('step-badge');
  var primaryBox = document.getElementById('primary-subject');
  var secondBox = document.getElementById('second-subjects');
  var secondHint = document.getElementById('second-hint');
  var scoreInput = document.getElementById('gate-score');
  var scoreRange = document.getElementById('gate-score-range');
  var rankInput = document.getElementById('gate-rank');
  var gateError = document.getElementById('gate-error');
  var gateSubmit = document.getElementById('gate-submit');
  var editGate = document.getElementById('edit-gate');
  var summary = document.getElementById('condition-summary');

  function clearError() {
    gateError.hidden = true;
    gateError.textContent = '';
  }

  function showError(message) {
    gateError.textContent = message;
    gateError.hidden = false;
  }

  primaryBox.addEventListener('click', function (event) {
    var button = event.target.closest('[data-subject]');
    if (!button) return;
    state.primary = button.getAttribute('data-subject');
    App.els('#primary-subject .choice').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    clearError();
  });

  secondBox.addEventListener('click', function (event) {
    var button = event.target.closest('[data-subject]');
    if (!button) return;
    var subject = button.getAttribute('data-subject');
    var index = state.secondaries.indexOf(subject);
    if (index >= 0) {
      state.secondaries.splice(index, 1);
    } else {
      if (state.secondaries.length >= 2) {
        showError('再选科目最多选择 2 门，请先取消一门再选择');
        return;
      }
      state.secondaries.push(subject);
    }
    refreshSecondChoice();
    clearError();
  });

  function refreshSecondChoice() {
    App.els('#second-subjects .choice').forEach(function (b) {
      b.classList.toggle('is-active', state.secondaries.indexOf(b.getAttribute('data-subject')) >= 0);
    });
    secondHint.textContent = '已选 ' + state.secondaries.length + ' / 2 门';
  }

  scoreInput.addEventListener('input', function () {
    state.score = scoreInput.value === '' ? null : Number(scoreInput.value);
    scoreRange.value = clampScore(scoreInput.value);
    clearError();
  });

  scoreRange.addEventListener('input', function () {
    state.score = Number(scoreRange.value);
    scoreInput.value = state.score;
    clearError();
  });

  rankInput.addEventListener('input', function () {
    state.rank = rankInput.value === '' ? null : Number(rankInput.value);
    state.rankEstimated = false;
    clearError();
  });

  // 演示用：把分数映射为全省位次；实际填报请以省考试院一分一段表为准
  function rankFromScore(score) {
    var gap = Math.max(0, 750 - Number(score) || 0);
    return Math.max(1, Math.round(120000 * Math.pow(gap / 300, 3)));
  }

  function formatRank(value) {
    if (value === null || value === undefined || isNaN(value)) return '—';
    return value >= 10000 ? (value / 10000).toFixed(1) + '万' : String(value);
  }

  function validateGate() {
    if (!state.primary) return '请选择首选科目（物理或历史）';
    if (state.secondaries.length !== 2) return '请从化学、生物、政治、地理中恰好选择 2 门再选科目';
    if (state.score === null || isNaN(state.score)) return '请输入高考分数';
    if (state.score < 400 || state.score > 750) return '高考分数需在 400 ~ 750 之间';
    if (state.rank !== null && (isNaN(state.rank) || state.rank < 1 || state.rank > 300000)) {
      return '高考位次需在 1 ~ 300000 之间';
    }
    return '';
  }

  gateSubmit.addEventListener('click', function () {
    var error = validateGate();
    if (error) {
      showError(error);
      return;
    }
    clearError();
    if (state.rank === null) {
      state.rank = rankFromScore(state.score);
      state.rankEstimated = true;
      rankInput.value = state.rank;
    }
    state.subject = state.primary === '物理' ? '物理类' : '历史类';
    state.submitted = true;
    state.selectedId = '';
    state.activeTier = 'stable';
    App.els('#tier-tabs button').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tier') === 'stable');
    });

    summary.textContent =
      '选科：' + state.primary + ' + ' + state.secondaries.join('、') +
      ' · 高考分数：' + state.score + ' 分' +
      ' · 位次' + (state.rankEstimated ? '约' : '') + formatRank(state.rank);

    gatePanel.hidden = true;
    resultView.hidden = false;
    stepBadge.textContent = '步骤 2 / 2 · 查看可填报方案';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  editGate.addEventListener('click', function () {
    resultView.hidden = true;
    gatePanel.hidden = false;
    stepBadge.textContent = '步骤 1 / 2 · 填写报考条件';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 第二步：细化筛选 ---------- */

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
    render();
  });

  /* ---------- 推荐计算 ---------- */

  function lineOf(uni) {
    // 历史类参考线 = 物理类 - 18（演示换算）
    return state.subject === '历史类' ? uni.score2024 - 18 : uni.score2024;
  }

  function lineRankOf(uni) {
    return rankFromScore(lineOf(uni));
  }

  // 位次越小越靠前；ratio = 用户位次 / 院校参考位次
  function tierByRank(userRank, lineRank) {
    var ratio = userRank / Math.max(1, lineRank);
    if (ratio <= 0.75) return '保';
    if (ratio <= 1.05) return '稳';
    if (ratio <= 1.35) return '冲';
    return '';
  }

  function majorAllowed(major) {
    var rule = ruleOf(major.category);
    if (rule.primary.length && rule.primary.indexOf(state.primary) < 0) return false;
    if (rule.second.length && !rule.second.some(function (s) {
      return state.secondaries.indexOf(s) >= 0;
    })) return false;
    return true;
  }

  function majorsOf(uni) {
    return DB.majors.filter(function (m) {
      return m.universityId === uni.id && majorAllowed(m);
    });
  }

  function recommendations() {
    if (!state.submitted) return [];
    return DB.universities
      .filter(function (u) { return !state.cityWish || u.city === state.cityWish; })
      .filter(function (u) { return !state.levelWish || u.level.indexOf(state.levelWish) >= 0; })
      .map(function (u) {
        var line = lineOf(u);
        var lineRank = lineRankOf(u);
        var diff = state.score - line;
        return Object.assign({}, u, {
          line: line,
          lineRank: lineRank,
          rankGap: lineRank - state.rank,
          diff: diff,
          tier: tierByRank(state.rank, lineRank),
          majors: majorsOf(u),
        });
      })
      .filter(function (u) { return Boolean(u.tier) && u.majors.length > 0; })
      .sort(function (a, b) {
        if (state.sortBy === 'diff') return b.rankGap - a.rankGap || b.diff - a.diff;
        if (state.sortBy === 'dist') return distanceToHome(a) - distanceToHome(b);
        return b.aPlus - a.aPlus || b.rankGap - a.rankGap;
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
      '  <span class="stat-hint">' + state.score + ' 分 · 位次' + formatRank(state.rank) + ' · ' + state.subject + '</span>' +
      '</div>' +
      '<div class="stat-card"><span class="stat-label">冲刺</span><strong class="stat-value">' + counts['冲'] + '</strong><span class="stat-hint">位次落后参考 5% ~ 35%</span></div>' +
      '<div class="stat-card"><span class="stat-label">稳妥</span><strong class="stat-value">' + counts['稳'] + '</strong><span class="stat-hint">接近参考位次 ±5%</span></div>' +
      '<div class="stat-card"><span class="stat-label">保底</span><strong class="stat-value">' + counts['保'] + '</strong><span class="stat-hint">位次领先参考 25% 以上</span></div>';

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
        var shownMajors = u.majors.slice(0, 4).map(function (m) {
          return App.esc(m.major) + '（' + m.grade + '）';
        }).join(' · ');
        if (u.majors.length > 4) shownMajors += ' 等 ' + u.majors.length + ' 个专业';
        return (
          '<a class="list-row' + (active ? ' is-active' : '') + '" data-id="' + u.id + '" href="university.html?id=' + encodeURIComponent(u.id) + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(u.name) + '</span>' +
          '    <span class="row-sub">' + u.city + ' · ' + u.level + ' · 参考线 ' + u.line + ' 分 · 参考位次 ' +
          formatRank(u.lineRank) + ' · 距家 ' + distanceToHome(u).toFixed(0) + ' km · 宜居 ' +
          (livabilityOf(u) === null ? '—' : livabilityOf(u)) + '</span>' +
          '    <span class="row-majors">可报专业：' + shownMajors + '</span>' +
          '  </span>' +
          '  <span class="rec-right">' +
          '    <span class="' + tierClass(u.tier) + '">' + u.tier + '</span>' +
          '    <span class="mono rank-gap' + (u.rankGap >= 0 ? ' is-plus' : '') + '">' +
          (u.rankGap >= 0 ? '领先 ' : '落后 ') + formatRank(Math.abs(u.rankGap)) + '</span>' +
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
    if (top.length) {
      barChart = Charts.bar(barEl, {
        categories: top.map(function (u) { return u.name; }),
        series: [{ name: '线差', data: top.map(function (u) { return u.diff; }) }],
        horizontal: true,
        unit: ' 分',
        height: 300,
        maxBarWidth: 16,
      });
    } else {
      barEl.innerHTML = '<p class="chart-empty">暂无可对比院校</p>';
    }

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
    if (!state.submitted) return;
    var list = recommendations();
    if (!list.some(function (u) { return u.id === state.selectedId; })) {
      state.selectedId = list.length ? list[0].id : '';
    }
    renderStats(list);
    renderList(list);
    renderCharts(list);
  }
})();
