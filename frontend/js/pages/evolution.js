/**
 * 时空演变页：时间轴动画 + 累计高校数趋势 + 大事记
 */
(function () {
  App.renderHeader('evolution.html');

  var DB = App.DB;
  var state = { year: 1950, playing: false, timer: null };

  var TYPE_LABEL = { 建立: '建立', 合并: '合并', 更名: '更名', 新校区: '新校区' };
  var TYPE_CLASS = { 建立: '', 合并: 'is-merge', 更名: 'is-rename', 新校区: 'is-campus' };

  function uniById(id) {
    return DB.universities.filter(function (u) { return u.id === id; })[0];
  }

  function eventsUpTo(year) {
    return DB.history.filter(function (e) { return e.year <= year; });
  }

  /* ---------- 地图 ---------- */

  var map = MapKit.create(document.getElementById('map'), {
    center: [30.9, 112.4],
    zoom: 6,
    minZoom: 5,
  });
  var clusterLayer = MapKit.cluster(map, {
    onSelect: function (point) {
      var uni = uniById(point.id);
      if (uni) window.location.href = 'university.html?id=' + encodeURIComponent(uni.id);
    },
  });
  var pulseLayer = L.layerGroup().addTo(map);

  function renderMap() {
    pulseLayer.clearLayers();
    var shown = DB.universities.filter(function (u) { return u.founded <= state.year; });
    clusterLayer.update(shown, '');

    // 当年新事件的位置画扩散圆
    DB.history
      .filter(function (e) { return e.year === state.year; })
      .forEach(function (event) {
        var uni = uniById(event.universityId);
        if (!uni) return;
        var latlng = window.Geo.toLeaflet(uni.lng, uni.lat);
        L.circle(latlng, { radius: 60000, color: '#f59e0b', weight: 2, fillOpacity: 0.12, interactive: false }).addTo(pulseLayer);
        L.circle(latlng, { radius: 30000, color: '#f59e0b', weight: 2, fillOpacity: 0.2, interactive: false }).addTo(pulseLayer);
      });

    document.getElementById('map-year-label').textContent = '截至 ' + state.year + ' 年：' + shown.length + ' 所高校';
  }

  /* ---------- 统计与趋势 ---------- */

  var trendChart = null;

  function renderStats() {
    var shown = DB.universities.filter(function (u) { return u.founded <= state.year; });
    var mergeEvents = eventsUpTo(state.year).filter(function (e) { return e.type === '合并'; }).length;

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">已建高校</span>' +
      '  <strong class="stat-value">' + shown.length + '</strong>' +
      '  <span class="stat-hint">截至 ' + state.year + ' 年（现共 ' + DB.universities.length + ' 所）</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">合并事件</span>' +
      '  <strong class="stat-value">' + mergeEvents + '</strong>' +
      '  <span class="stat-hint">2000 年前后高校合并潮集中</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">大事记</span>' +
      '  <strong class="stat-value">' + eventsUpTo(state.year).length + '</strong>' +
      '  <span class="stat-hint">建立 / 合并 / 更名 / 新校区</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">当前年份</span>' +
      '  <strong class="stat-value">' + state.year + '</strong>' +
      '  <span class="stat-hint">拖动时间轴或点击播放</span>' +
      '</div>';

    var years = [];
    for (var y = 1893; y <= 2024; y += 1) years.push(y);
    var counts = years.map(function (year) {
      return DB.universities.filter(function (u) { return u.founded <= year; }).length;
    });

    if (trendChart && !trendChart.isDisposed()) trendChart.dispose();
    trendChart = Charts.timeline(document.getElementById('trend-chart'), {
      categories: years.map(String),
      series: [{ name: '累计高校数', data: counts, color: '#1d4ed8' }],
      height: 180,
    });
    trendChart.dispatchAction({ type: 'showTip', seriesIndex: 0, dataIndex: Math.max(0, state.year - 1893) });
  }

  /* ---------- 大事记 ---------- */

  function renderEvents() {
    document.getElementById('event-list').innerHTML = DB.history
      .map(function (event) {
        var uni = uniById(event.universityId);
        var future = event.year > state.year;
        return (
          '<div class="event-item' + (future ? ' is-future' : '') + '">' +
          '  <span class="event-year">' + event.year + '</span>' +
          '  <span class="event-type ' + (TYPE_CLASS[event.type] || '') + '">' + (TYPE_LABEL[event.type] || event.type) + '</span>' +
          (uni ? '<a href="university.html?id=' + encodeURIComponent(uni.id) + '">' : '') +
          App.esc(event.title) +
          (uni ? '</a>' : '') +
          '</div>'
        );
      })
      .join('');
  }

  /* ---------- 时间轴控制 ---------- */

  var range = document.getElementById('year-range');
  range.addEventListener('input', function () {
    stopPlay();
    setYear(Number(range.value));
  });

  function setYear(year) {
    state.year = year;
    range.value = year;
    document.getElementById('year-display').textContent = year;
    renderMap();
    renderStats();
    renderEvents();
  }

  var playBtn = document.getElementById('play-btn');
  playBtn.addEventListener('click', function () {
    if (state.playing) stopPlay();
    else startPlay();
  });

  function startPlay() {
    state.playing = true;
    playBtn.textContent = '⏸';
    if (state.year >= 2024) state.year = 1892;
    state.timer = window.setInterval(function () {
      var next = state.year + 1;
      if (next > 2024) {
        stopPlay();
        return;
      }
      setYear(next);
    }, 220);
  }

  function stopPlay() {
    state.playing = false;
    playBtn.textContent = '▶';
    if (state.timer) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  }

  setYear(1950);
})();
