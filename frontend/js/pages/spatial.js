/**
 * 均衡性分析页：城市高校资源分布 + 基尼系数 / 变异系数
 */
(function () {
  App.renderHeader('spatial-analysis.html');

  var DB = App.DB;
  var state = { metric: 'count', selectedCity: '' };

  var METRICS = [
    { key: 'count', label: '高校数量', unit: ' 所' },
    { key: 'students', label: '在校生规模', unit: ' 人' },
    { key: 'perMillion', label: '每百万人口高校数', unit: ' 所' },
    { key: 'aPlus', label: 'A+ 学科数', unit: ' 个' },
  ];

  /* ---------- 城市统计 ---------- */

  function cityStats() {
    return DB.cities.map(function (city) {
      var unis = DB.universities.filter(function (u) { return u.city === city.name; });
      var students = 0;
      var aPlus = 0;
      unis.forEach(function (u) {
        students += u.students || 0;
        aPlus += u.aPlus || 0;
      });
      return {
        name: city.name, lng: city.lng, lat: city.lat,
        population: city.population, area: city.area,
        count: unis.length, students: students, aPlus: aPlus,
        perMillion: city.population ? (unis.length / city.population) * 100 : 0,
      };
    });
  }

  var stats = cityStats();
  var activeCities = stats.filter(function (c) { return c.count > 0; });
  var sorted = stats.slice().sort(function (a, b) { return b.count - a.count; });
  var total = DB.universities.length;

  function maxOf(key) {
    var max = 1;
    stats.forEach(function (c) { if ((c[key] || 0) > max) max = c[key]; });
    return max;
  }

  /* ---------- 渲染 ---------- */

  var barChart = null;
  var radarChart = null;

  function metricMeta() {
    for (var i = 0; i < METRICS.length; i += 1) {
      if (METRICS[i].key === state.metric) return METRICS[i];
    }
    return METRICS[0];
  }

  function renderStats() {
    var top = sorted[0];
    var gini = computeGini();
    var cv = computeCv();
    var covered = DB.cities.filter(function (city) {
      return DB.universities.some(function (u) { return u.city === city.name; });
    }).length;

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">资源首位城市</span>' +
      '  <strong class="stat-value">' + (top ? top.name : '—') + '</strong>' +
      '  <span class="stat-hint">占全省 ' + (top ? ((top.count / total) * 100).toFixed(1) : 0) + '% 的高校</span>' +
      '</div>' +
      '<div class="stat-card"><span class="stat-label">基尼系数</span><strong class="stat-value">' + gini + '</strong><span class="stat-hint">0 完全均衡 · 1 完全集中</span></div>' +
      '<div class="stat-card"><span class="stat-label">变异系数 CV</span><strong class="stat-value">' + cv + '</strong><span class="stat-hint">标准差 / 均值</span></div>' +
      '<div class="stat-card"><span class="stat-label">覆盖城市</span><strong class="stat-value">' + covered + ' / ' + DB.cities.length + '</strong><span class="stat-hint">有高校布局的地市州</span></div>';
  }

  function computeGini() {
    var values = stats.map(function (c) { return c.count; }).sort(function (a, b) { return a - b; });
    var n = values.length;
    var sum = 0;
    values.forEach(function (v) { sum += v; });
    if (!n || !sum) return '0.000';
    var g = 0;
    values.forEach(function (value, index) {
      g += (2 * (index + 1) - n - 1) * value;
    });
    return (g / (n * sum)).toFixed(3);
  }

  function computeCv() {
    var values = stats.map(function (c) { return c.count; });
    var mean = values.reduce(function (a, b) { return a + b; }, 0) / (values.length || 1);
    if (!mean) return '0.000';
    var variance = values.reduce(function (sum, value) { return sum + Math.pow(value - mean, 2); }, 0) / (values.length || 1);
    return (Math.sqrt(variance) / mean).toFixed(2);
  }

  var map = MapKit.create(document.getElementById('map'), {
    center: [31.1, 112.3],
    zoom: 6,
    minZoom: 5,
  });
  var clusterLayer = MapKit.cluster(map, {
    onSelect: function (point) {
      state.selectedCity = state.selectedCity === point.id ? '' : point.id;
      renderDynamic();
    },
  });
  var isochroneLayer = MapKit.isochrone(map);

  function renderDynamic() {
    var meta = metricMeta();
    document.getElementById('metric-title').textContent = meta.label;
    document.getElementById('radar-sub').textContent = state.selectedCity || '全省平均';

    /* 气泡 */
    var points = activeCities.map(function (city) {
      return {
        id: city.name,
        name: city.name + ' · ' + city.count + ' 所高校',
        lng: city.lng,
        lat: city.lat,
        color: state.selectedCity === city.name ? '#f59e0b' : '#1d4ed8',
        size: 16 + Math.min(20, (city.count / maxOf('count')) * 20),
        level: '城市',
      };
    });
    clusterLayer.update(points, state.selectedCity);

    var selectedPoint = null;
    stats.forEach(function (city) {
      if (city.name === state.selectedCity) selectedPoint = city;
    });
    if (selectedPoint) {
      isochroneLayer.update({ lng: selectedPoint.lng, lat: selectedPoint.lat }, [30, 60, 120], 70);
    } else {
      isochroneLayer.clear();
    }

    /* 排行 */
    var top = activeCities
      .slice()
      .sort(function (a, b) { return (b[state.metric] || 0) - (a[state.metric] || 0); })
      .slice(0, 12);

    if (barChart && !barChart.isDisposed()) barChart.dispose();
    barChart = Charts.bar(document.getElementById('bar-chart'), {
      categories: top.map(function (c) { return c.name; }),
      series: [
        {
          name: meta.label,
          data: top.map(function (c) { return Number((c[state.metric] || 0).toFixed(2)); }),
        },
      ],
      horizontal: true,
      showLabel: true,
      unit: meta.unit,
      height: 420,
      maxBarWidth: 15,
    });

    /* 雷达 */
    function normalized(city) {
      return [
        Math.round(((city.count || 0) / maxOf('count')) * 100),
        Math.round(((city.students || 0) / maxOf('students')) * 100),
        Math.round(((city.aPlus || 0) / maxOf('aPlus')) * 100),
        Math.round(((city.perMillion || 0) / maxOf('perMillion')) * 100),
      ];
    }

    var indicators = [
      { name: '高校数量', max: 100 },
      { name: '在校生规模', max: 100 },
      { name: 'A+ 学科', max: 100 },
      { name: '高校密度', max: 100 },
    ];

    var average = [0, 0, 0, 0];
    activeCities.forEach(function (city) {
      var norm = normalized(city);
      norm.forEach(function (value, index) { average[index] += value; });
    });
    average = average.map(function (value) {
      return Math.round(value / (activeCities.length || 1));
    });

    var values = [{ name: '省域均值', data: average, color: '#94a3b8' }];
    if (selectedPoint) {
      values.unshift({ name: state.selectedCity, data: normalized(selectedPoint), color: '#1d4ed8' });
    }

    if (radarChart && !radarChart.isDisposed()) radarChart.dispose();
    radarChart = Charts.radar(document.getElementById('radar-chart'), {
      indicators: indicators,
      values: values,
      height: 300,
    });

    /* 明细表 */
    document.getElementById('table-body').innerHTML = sorted.slice(0, 9)
      .map(function (city) {
        return (
          '<tr>' +
          '  <td>' + App.esc(city.name) + '</td>' +
          '  <td class="mono">' + city.count + '</td>' +
          '  <td class="mono">' + App.formatNumber(city.students) + '</td>' +
          '  <td class="mono">' + city.aPlus + '</td>' +
          '  <td class="mono">' + city.perMillion.toFixed(2) + '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  document.getElementById('metric-switch').addEventListener('click', function (event) {
    var button = event.target.closest('[data-metric]');
    if (!button) return;
    state.metric = button.getAttribute('data-metric');
    App.els('#metric-switch button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    renderDynamic();
  });

  renderStats();
  state.selectedCity = sorted[0] ? sorted[0].name : '';
  renderDynamic();
})();
