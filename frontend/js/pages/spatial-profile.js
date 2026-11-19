/**
 * 空间画像页：生活圈 POI 画像 + Voronoi 辐射范围（半平面裁剪）+ 可达性分析
 */
(function () {
  App.renderHeader('spatial-profile.html');

  var DB = App.DB;
  var state = { profileId: DB.universities[0].id, schoolId: DB.highSchools[0].id, mode: 'voronoi' };

  /* ---------- Voronoi：半平面裁剪 ---------- */

  function voronoiCells(sites, bbox) {
    // bbox: [minLng, minLat, maxLng, maxLat]
    return sites.map(function (site) {
      var polygon = [
        [bbox[0], bbox[1]], [bbox[2], bbox[1]], [bbox[2], bbox[3]], [bbox[0], bbox[3]],
      ];
      sites.forEach(function (other) {
        if (other === site) return;
        polygon = clipHalfPlane(polygon, site, other);
      });
      return { site: site, polygon: polygon };
    });

    // 保留距 site 较近一侧：n·(p - mid) <= 0，n = other - site
    function clipHalfPlane(polygon, site, other) {
      var dx = other.lng - site.lng;
      var dy = other.lat - site.lat;
      var mx = (site.lng + other.lng) / 2;
      var my = (site.lat + other.lat) / 2;
      var output = [];
      for (var i = 0; i < polygon.length; i += 1) {
        var current = polygon[i];
        var next = polygon[(i + 1) % polygon.length];
        var sideCurrent = dx * (current[0] - mx) + dy * (current[1] - my);
        var sideNext = dx * (next[0] - mx) + dy * (next[1] - my);
        if (sideCurrent <= 0) output.push(current);
        if ((sideCurrent < 0 && sideNext > 0) || (sideCurrent > 0 && sideNext < 0)) {
          var t = sideCurrent / (sideCurrent - sideNext);
          output.push([
            current[0] + (next[0] - current[0]) * t,
            current[1] + (next[1] - current[1]) * t,
          ]);
        }
      }
      return output;
    }
  }

  /* ---------- 可达性 ---------- */

  function accessTime(school, uni) {
    var km = window.Geo.haversine(school.lng, school.lat, uni.lng, uni.lat);
    var highwayKm = km * 1.25; // 高速绕行系数
    var minutes = Math.round((highwayKm / 80) * 60 + 25);
    return { km: km, minutes: minutes, highwayKm: highwayKm };
  }

  /* ---------- 面板控件 ---------- */

  var profileSelect = document.getElementById('profile-select');
  DB.universities.forEach(function (u) {
    var option = document.createElement('option');
    option.value = u.id;
    option.textContent = u.name + '（' + u.city + '）';
    profileSelect.appendChild(option);
  });
  profileSelect.addEventListener('change', function () {
    state.profileId = profileSelect.value;
    renderPoiPanel();
    renderMap();
  });

  var schoolSelect = document.getElementById('school-select');
  DB.highSchools.forEach(function (school) {
    var option = document.createElement('option');
    option.value = school.id;
    option.textContent = school.name + '（' + school.city + '）';
    schoolSelect.appendChild(option);
  });
  schoolSelect.addEventListener('change', function () {
    state.schoolId = schoolSelect.value;
    renderAccess();
    renderMap();
  });

  document.getElementById('map-mode').addEventListener('click', function (event) {
    var button = event.target.closest('[data-mode]');
    if (!button) return;
    state.mode = button.getAttribute('data-mode');
    App.els('#map-mode button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    renderMap();
  });

  /* ---------- 渲染 ---------- */

  function renderStats() {
    var avgScore = 0;
    DB.poiProfiles.forEach(function (p) { avgScore += p.score; });
    avgScore = Math.round(avgScore / DB.poiProfiles.length);
    var best = DB.poiProfiles.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var school = DB.highSchools.filter(function (s) { return s.id === state.schoolId; })[0];
    var nearest = nearestSchoolUni(school);

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">平均生活便利度</span>' +
      '  <strong class="stat-value">' + avgScore + '</strong>' +
      '  <span class="stat-hint">全省高校 3km 生活圈（0-100）</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">便利度最高</span>' +
      '  <strong class="stat-value">' + App.esc(best.university) + '</strong>' +
      '  <span class="stat-hint">得分 ' + best.score + ' · ' + best.city + '</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">示范高中</span>' +
      '  <strong class="stat-value">' + DB.highSchools.length + '</strong>' +
      '  <span class="stat-hint">覆盖 ' + new Set(DB.highSchools.map(function (s) { return s.city; })).size + ' 个地市</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">' + App.esc(school.name) + ' 最近高校</span>' +
      '  <strong class="stat-value">' + nearest.minutes + ' min</strong>' +
      '  <span class="stat-hint">' + App.esc(nearest.uni.name) + ' · ' + nearest.km.toFixed(0) + ' km</span>' +
      '</div>';
  }

  function nearestSchoolUni(school) {
    var best = null;
    DB.universities.forEach(function (uni) {
      var t = accessTime(school, uni);
      if (!best || t.minutes < best.minutes) best = Object.assign({ uni: uni }, t);
    });
    return best;
  }

  function renderPoiPanel() {
    var profile = DB.poiProfiles.filter(function (p) { return p.universityId === state.profileId; })[0];
    if (!profile) return;
    var maxCount = 1;
    profile.items.forEach(function (item) { if (item.count > maxCount) maxCount = item.count; });

    document.getElementById('poi-panel').innerHTML =
      '<div class="life-score"><strong>' + profile.score + '</strong><span>生活便利度 · ' +
      profile.radiusKm + 'km 生活圈 · ' + App.esc(profile.city) + '</span></div>' +
      profile.items
        .map(function (item) {
          return (
            '<div class="poi-row">' +
            '  <span>' + App.esc(item.type) + '</span>' +
            '  <span class="poi-count">' + item.count + ' 处</span>' +
            '</div>'
          );
        })
        .join('') +
      '<div class="heat-bar" style="margin-top: 12px"><i style="width:' + profile.score + '%"></i></div>' +
      '<p class="note" style="margin-top: 6px">共 ' + profile.items.reduce(function (a, b) { return a + b.count; }, 0) + ' 个设施 POI 参与评分</p>';
  }

  function renderAccess() {
    var school = DB.highSchools.filter(function (s) { return s.id === state.schoolId; })[0];
    var rows = DB.universities
      .map(function (uni) {
        return Object.assign({ uni: uni }, accessTime(school, uni));
      })
      .sort(function (a, b) { return a.minutes - b.minutes; });

    document.getElementById('access-list').innerHTML = rows.slice(0, 8)
      .map(function (row, index) {
        var top = index < 3 ? ' is-top' : '';
        return (
          '<a class="access-row' + top + '" href="university.html?id=' + encodeURIComponent(row.uni.id) + '">' +
          '  <span class="access-rank">' + (index + 1) + '</span>' +
          '  <span>' + App.esc(row.uni.name) + '</span>' +
          '  <span class="access-km">' + row.highwayKm.toFixed(0) + ' km</span>' +
          '  <span class="access-min">' + row.minutes + ' 分钟</span>' +
          '</a>'
        );
      })
      .join('');
  }

  /* ---------- 地图 ---------- */

  var map = MapKit.create(document.getElementById('map'), {
    center: [30.9, 112.4],
    zoom: 6,
    minZoom: 5,
  });
  var cellLayer = L.layerGroup().addTo(map);
  var clusterLayer = MapKit.cluster(map, {
    onSelect: function (point) {
      state.profileId = point.id;
      profileSelect.value = point.id;
      renderPoiPanel();
    },
  });
  var pathLayer = L.layerGroup().addTo(map);

  var BBOX = [108.4, 28.9, 116.9, 33.6];
  var CELL_COLORS = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed', '#0891b2', '#dc2626', '#16a34a', '#6366f1'];

  function colorOf(index) { return CELL_COLORS[index % CELL_COLORS.length]; }

  function renderMap() {
    if (state.mode === 'voronoi') {
      document.getElementById('map-title').textContent = '招生辐射范围（Voronoi）';
      document.getElementById('map-hint').textContent = '色块内任意位置到对应高校距离最近';
      pathLayer.clearLayers();
      renderVoronoi();
    } else {
      document.getElementById('map-title').textContent = '高中 — 高校可达路径';
      document.getElementById('map-hint').textContent = '按时间成本排序的前 5 条路径';
      cellLayer.clearLayers();
      renderPaths();
    }
    document.getElementById('voronoi-legend').innerHTML =
      '<span style="width:100%">图例：色块 = 主导辐射区 · 圆点大小 = 在校生规模 · ' +
      (state.mode === 'voronoi' ? '点击色块查看生活圈画像' : '连线 = 最短公路估算') + '</span>';
  }

  function renderVoronoi() {
    cellLayer.clearLayers();
    var sites = DB.universities.map(function (u) {
      return { lng: u.lng, lat: u.lat, ref: u };
    });
    voronoiCells(sites, BBOX).forEach(function (cell, index) {
      var uni = cell.site.ref;
      var color = colorOf(index);
      if (cell.polygon.length >= 3) {
        L.polygon(
          cell.polygon.map(function (p) { return window.Geo.toLeaflet(p[0], p[1], map.__gcj); }),
          {
            color: color,
            weight: 1.2,
            opacity: 0.7,
            fillColor: color,
            fillOpacity: 0.08,
          },
        )
          .on('click', function () {
            state.profileId = uni.id;
            profileSelect.value = uni.id;
            renderPoiPanel();
          })
          .bindTooltip(uni.name, { className: 'uni-tooltip', direction: 'top' })
          .addTo(cellLayer);
      }
    });

    clusterLayer.update(
      DB.universities.map(function (u, index) {
        return {
          id: u.id, name: u.name, lng: u.lng, lat: u.lat, level: u.level,
          size: 12 + Math.min(10, u.students / 8000),
          color: colorOf(index),
        };
      }),
      state.profileId,
    );
    map.fitBounds([[BBOX[1], BBOX[0]], [BBOX[3], BBOX[2]]]);
  }

  function renderPaths() {
    cellLayer.clearLayers();
    pathLayer.clearLayers();
    var school = DB.highSchools.filter(function (s) { return s.id === state.schoolId; })[0];

    L.circleMarker(window.Geo.toLeaflet(school.lng, school.lat, map.__gcj), {
      radius: 9, color: '#fff', weight: 3,
      fillColor: '#f59e0b', fillOpacity: 1,
    })
      .bindTooltip(school.name, { className: 'uni-tooltip', direction: 'top' })
      .addTo(pathLayer);

    var rows = DB.universities
      .map(function (uni) { return Object.assign({ uni: uni }, accessTime(school, uni)); })
      .sort(function (a, b) { return a.minutes - b.minutes; })
      .slice(0, 5);

    rows.forEach(function (row, index) {
      var color = colorOf(index);
      var from = window.Geo.toLeaflet(school.lng, school.lat, map.__gcj);
      var to = window.Geo.toLeaflet(row.uni.lng, row.uni.lat, map.__gcj);
      // 中点弯曲的弧线，模拟公路走向
      var mid = [(from[0] + to[0]) / 2 + 0.18, (from[1] + to[1]) / 2 + 0.18];
      L.polyline([from, mid, to], {
        color: color, weight: 2.4 + (5 - index) * 0.5, opacity: 0.75,
        dashArray: index === 0 ? null : '7 7',
      })
        .bindTooltip(row.uni.name + ' · ' + row.minutes + ' 分钟', { className: 'uni-tooltip' })
        .addTo(pathLayer);

      L.circleMarker(to, { radius: 6, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }).addTo(pathLayer);
    });

    clusterLayer.update(
      DB.universities.map(function (u, index) {
        var isTop = rows.some(function (row) { return row.uni.id === u.id; });
        return {
          id: u.id, name: u.name, lng: u.lng, lat: u.lat, level: u.level,
          color: isTop ? colorOf(rows.findIndex(function (row) { return row.uni.id === u.id; })) : '#94a3b8',
          size: isTop ? 20 : 14,
        };
      }),
      '',
    );
    map.fitBounds([[BBOX[1], BBOX[0]], [BBOX[3], BBOX[2]]]);
  }

  /* ---------- 初始化 ---------- */

  renderStats();
  renderPoiPanel();
  renderAccess();
  renderMap();
})();
