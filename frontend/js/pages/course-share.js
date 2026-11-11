/**
 * 课程共享页：跨校选课 + 按距离推荐线下旁听 + 校际联盟
 */
(function () {
  App.renderHeader('course-share.html');

  var DB = App.DB;
  var state = { mode: '', city: '武汉市' };

  function cityCenter(name) {
    return DB.cities.filter(function (c) { return c.name === name; })[0] || DB.cities[0];
  }

  function distanceKm(course) {
    var city = cityCenter(state.city);
    var uni = DB.universities.filter(function (u) { return u.id === course.universityId; })[0];
    if (!uni) return null;
    return window.Geo.haversine(city.lng, city.lat, uni.lng, uni.lat);
  }

  /* ---------- 控件 ---------- */

  var citySelect = document.getElementById('city-select');
  DB.cities.forEach(function (c) {
    var option = document.createElement('option');
    option.value = c.name;
    option.textContent = c.name;
    citySelect.appendChild(option);
  });
  citySelect.value = state.city;
  citySelect.addEventListener('change', function () {
    state.city = citySelect.value;
    render();
  });

  document.getElementById('mode-switch').addEventListener('click', function (event) {
    var button = event.target.closest('[data-mode]');
    if (!button) return;
    state.mode = button.getAttribute('data-mode');
    App.els('#mode-switch button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    renderList();
  });

  /* ---------- 渲染 ---------- */

  function renderStats() {
    var offline = DB.courses.filter(function (c) { return c.mode === '线下旁听'; }).length;
    var mooc = DB.courses.filter(function (c) { return c.mode === 'MOOC'; }).length;
    var nearest = offlineSorted()[0];

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">共享课程</span>' +
      '  <strong class="stat-value">' + DB.courses.length + '</strong>' +
      '  <span class="stat-hint">MOOC ' + mooc + ' 门 · 线下旁听 ' + offline + ' 门</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">开课高校</span>' +
      '  <strong class="stat-value">' + new Set(DB.courses.map(function (c) { return c.universityId; })).size + '</strong>' +
      '  <span class="stat-hint">覆盖 ' + new Set(DB.courses.map(function (c) { return c.city; })).size + ' 个城市</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">距你最近课程</span>' +
      '  <strong class="stat-value">' + (nearest ? nearest.km.toFixed(0) + ' km' : '—') + '</strong>' +
      '  <span class="stat-hint">' + (nearest ? App.esc(nearest.course.university) : '') + '</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">校际联盟</span>' +
      '  <strong class="stat-value">' + DB.alliances.length + '</strong>' +
      '  <span class="stat-hint">课程互选 · 学分互认</span>' +
      '</div>';
  }

  function offlineSorted() {
    return DB.courses
      .filter(function (c) { return c.mode === '线下旁听'; })
      .map(function (course) {
        return { course: course, km: distanceKm(course) };
      })
      .sort(function (a, b) { return a.km - b.km; });
  }

  function courseRow(course, extra) {
    return (
      '<a class="list-row" href="university.html?id=' + encodeURIComponent(course.universityId) + '">' +
      '  <span class="row-main">' +
      '    <span class="row-title">' + App.esc(course.name) + '</span>' +
      '    <span class="row-sub">' + App.esc(course.university) + ' · ' + App.esc(course.category) +
      (course.weekday ? ' · ' + course.weekday : '') + ' · ' + course.credit + ' 学分</span>' +
      '  </span>' +
      '  <span class="rec-right">' +
      (extra || '') +
      '    <span class="' + (course.mode === 'MOOC' ? 'tag is-province' : 'tag is-211') + '">' + course.mode + '</span>' +
      '  </span>' +
      '</a>'
    );
  }

  function renderList() {
    var list = DB.courses.filter(function (c) { return !state.mode || c.mode === state.mode; });
    document.getElementById('course-empty').style.display = list.length ? 'none' : '';
    document.getElementById('course-list').innerHTML = list
      .map(function (course) {
        var extra = course.mode === '线下旁听'
          ? '<span class="course-meta course-km">' + (distanceKm(course) || 0).toFixed(0) + ' km</span>'
          : '';
        return courseRow(course, extra);
      })
      .join('');
  }

  function renderOffline() {
    document.getElementById('city-name').textContent = state.city;
    document.getElementById('offline-list').innerHTML = offlineSorted()
      .slice(0, 6)
      .map(function (row) {
        return courseRow(row.course, '<span class="course-meta course-km">' + row.km.toFixed(0) + ' km</span>');
      })
      .join('');
  }

  function renderAlliance() {
    document.getElementById('alliance-panel').innerHTML = DB.alliances
      .map(function (alliance) {
        return (
          '<div class="alliance-card">' +
          '  <h4>' + App.esc(alliance.name) + '<span class="tag is-ghost">' + alliance.since + ' 年</span></h4>' +
          '  <p>' + App.esc(alliance.desc) + '</p>' +
          '  <div class="alliance-tags">' +
          alliance.members
            .map(function (id) {
              var uni = DB.universities.filter(function (u) { return u.id === id; })[0];
              return '<a class="tag is-ghost" href="university.html?id=' + encodeURIComponent(id) + '">' + App.esc(uni ? uni.name : id) + '</a>';
            })
            .join('') +
          '  </div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderCategoryChart() {
    var byCategory = {};
    DB.courses.forEach(function (course) {
      byCategory[course.category] = (byCategory[course.category] || 0) + 1;
    });
    Charts.pie(document.getElementById('cat-chart'), {
      height: 220,
      data: Object.keys(byCategory).map(function (key) {
        return { name: key, value: byCategory[key] };
      }),
    });
  }

  function render() {
    renderStats();
    renderList();
    renderOffline();
    renderAlliance();
  }

  renderCategoryChart();
  render();
})();
