/**
 * 交通方式页：生源地 → 录取高校 路线规划
 * - 内置湖北城市交通路网（以武汉为枢纽），Dijkstra 求最短时间路径
 * - 支持高铁动车 / 自驾 / 长途汽车三种方式，给出里程、耗时、费用与换乘建议
 * - 路线按当前底图坐标系自动做 GCJ-02 校正后绘制
 */
(function () {
  App.renderHeader('spatial-profile.html');

  var DB = App.DB;

  /* ---------- 城市名归一化 ---------- */
  function cityKey(name) {
    var n = String(name || '').trim();
    if (n.indexOf('恩施') >= 0) return '恩施州';
    if (n.indexOf('神农架') >= 0) return '神农架';
    return n.replace(/市$/, '');
  }

  // 城市中心坐标表（来自 data.js 的 17 个市州）
  var CITY = {};
  DB.cities.forEach(function (c) {
    var k = cityKey(c.name);
    CITY[k] = { name: k, full: c.name, lng: c.lng, lat: c.lat };
  });

  /* ---------- 内置路网：[城市A, 城市B, 是否通铁路] ---------- */
  var EDGES = [
    ['武汉', '孝感', true],      // 京广高铁
    ['孝感', '随州', true],      // 汉十高铁
    ['随州', '襄阳', true],      // 汉十高铁
    ['襄阳', '十堰', true],      // 汉十高铁
    ['武汉', '黄冈', true],      // 武冈城际
    ['武汉', '鄂州', true],      // 武九客专
    ['鄂州', '黄石', true],      // 武九客专
    ['武汉', '咸宁', true],      // 京广高铁
    ['武汉', '仙桃', true],      // 汉宜铁路
    ['仙桃', '潜江', true],      // 汉宜铁路
    ['潜江', '荆州', true],      // 汉宜铁路
    ['荆州', '宜昌', true],      // 汉宜铁路
    ['宜昌', '恩施州', true],    // 宜万铁路
    ['襄阳', '荆门', true],      // 襄荆铁路
    ['荆门', '宜昌', true],      // 焦柳铁路
    ['武汉', '荆门', false],     // 高速
    ['武汉', '天门', false],
    ['天门', '潜江', false],
    ['十堰', '神农架', false],
    ['神农架', '宜昌', false],
    ['荆门', '荆州', false],
    ['武汉', '黄石', false],
  ];

  // 出行方式参数
  var MODE = {
    rail: { label: '高铁动车', speed: 200, factor: 1.12, fare: 0.45, transfer: 15, color: '#c0622c' },
    drive: { label: '自驾', speed: 90, factor: 1.30, fare: 0.62, transfer: 0, color: '#8a9a4e' },
    bus: { label: '长途汽车', speed: 70, factor: 1.35, fare: 0.32, transfer: 20, color: '#d98324' },
  };

  function haversine(a, b) {
    return window.Geo.haversine(a.lng, a.lat, b.lng, b.lat);
  }

  /** 判断两城市是否铁路直达 */
  function isRailEdge(a, b) {
    if (!a || !b || a === b) return false;
    return EDGES.some(function (e) {
      return e[2] && ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    });
  }

  /** 两城市之间的链路是否存在（不论铁路/高速） */
  function hasEdge(a, b) {
    if (!a || !b || a === b) return false;
    return EDGES.some(function (e) {
      return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a);
    });
  }

  /** 按出行方式估算一段的路况参数 */
  function segmentParams(modeKey, sameCity, rail) {
    if (sameCity) return { factor: 1.4, speed: 35, kind: '市内交通' };
    if (modeKey === 'rail') {
      return rail
        ? { factor: MODE.rail.factor, speed: MODE.rail.speed, kind: '高铁/动车' }
        : { factor: 1.3, speed: 85, kind: '高速接驳' };
    }
    if (modeKey === 'drive') return { factor: MODE.drive.factor, speed: MODE.drive.speed, kind: '高速自驾' };
    return { factor: MODE.bus.factor, speed: MODE.bus.speed, kind: '长途客运' };
  }

  /* ---------- Dijkstra：按时间权重求最短路径 ---------- */
  function shortestPath(fromKey, toKey, modeKey) {
    if (!CITY[fromKey] || !CITY[toKey]) return null;
    if (fromKey === toKey) return { path: [fromKey], minutes: 0 };

    var dist = {}, prev = {}, visited = {};
    Object.keys(CITY).forEach(function (k) { dist[k] = Infinity; });
    dist[fromKey] = 0;

    for (;;) {
      var cur = null, best = Infinity;
      Object.keys(dist).forEach(function (k) {
        if (!visited[k] && dist[k] < best) { best = dist[k]; cur = k; }
      });
      if (!cur || cur === toKey || best === Infinity) break;
      visited[cur] = true;

      EDGES.forEach(function (e) {
        var a = e[0], b = e[1], rail = e[2];
        var other = a === cur ? b : (b === cur ? a : null);
        if (!other || visited[other] || !CITY[other]) return;
        var km = haversine(CITY[cur], CITY[other]);
        var p = segmentParams(modeKey, false, rail);
        var minutes = (km * p.factor / p.speed) * 60;
        if (dist[cur] + minutes < dist[other]) {
          dist[other] = dist[cur] + minutes;
          prev[other] = cur;
        }
      });
    }

    if (!isFinite(dist[toKey])) return null;
    var path = [toKey], node = toKey;
    while (node !== fromKey) {
      node = prev[node];
      if (!node) return null;
      path.unshift(node);
    }
    return { path: path, minutes: dist[toKey] };
  }

  /* ---------- 地点解析 ---------- */
  function parsePlace(text) {
    var q = String(text || '').trim().toLowerCase();
    if (!q) return null;

    var uni = DB.universities.filter(function (u) {
      return u.name.toLowerCase().indexOf(q) >= 0 ||
        (u.enName || '').toLowerCase().indexOf(q) >= 0;
    })[0];
    if (uni) {
      return { name: uni.name, lng: uni.lng, lat: uni.lat, city: cityKey(uni.city), tag: '' };
    }

    var hs = DB.highSchools.filter(function (s) {
      return s.name.toLowerCase().indexOf(q) >= 0;
    })[0];
    if (hs) {
      return { name: hs.name, lng: hs.lng, lat: hs.lat, city: cityKey(hs.city), tag: '高中' };
    }

    var c = DB.cities.filter(function (x) {
      var k = cityKey(x.name);
      return k.indexOf(q) >= 0 || q.indexOf(k) >= 0 || x.name.indexOf(q) >= 0;
    })[0];
    if (c) {
      return { name: cityKey(c.name), lng: c.lng, lat: c.lat, city: cityKey(c.name), tag: '城市中心' };
    }
    return null;
  }

  /* ---------- 生成完整路线 ---------- */
  function computeRoute(from, to, modeKey) {
    var result = shortestPath(from.city, to.city, modeKey);
    if (!result) return null;

    var path = result.path;

    // 构造途经点：起点(精确) → 各中转城市中心 → 终点(精确)
    var points = [{ name: from.name, lng: from.lng, lat: from.lat, city: from.city, tag: from.tag }];
    path.forEach(function (k, i) {
      if (i === 0 && k === from.city) return;
      if (i === path.length - 1 && k === to.city) return;
      points.push({ name: CITY[k].name, lng: CITY[k].lng, lat: CITY[k].lat, city: k, tag: '中转' });
    });
    points.push({ name: to.name, lng: to.lng, lat: to.lat, city: to.city, tag: '目的地' });

    if (points.length === 1) {
      points.push({ name: to.name, lng: to.lng, lat: to.lat, city: to.city, tag: '目的地' });
    }

    var m = MODE[modeKey];
    var segments = [];
    var totalKm = 0, totalMinutes = 0, transfers = 0;

    for (var i = 0; i < points.length - 1; i++) {
      var p1 = points[i], p2 = points[i + 1];
      var km = haversine(p1, p2);
      var rail = isRailEdge(p1.city, p2.city);
      var p = segmentParams(modeKey, p1.city === p2.city, rail);
      var roadKm = km * p.factor;
      var minutes = (roadKm / p.speed) * 60;
      totalKm += roadKm;
      totalMinutes += minutes;
      segments.push({ from: p1, to: p2, km: roadKm, minutes: minutes, kind: p.kind });
    }

    // 中转次数 = 途经城市数
    transfers = Math.max(0, path.length - 2);
    if (modeKey === 'rail') totalMinutes += transfers * m.transfer;

    return {
      from: from, to: to, mode: modeKey, modeLabel: m.label,
      points: points, segments: segments,
      km: Math.round(totalKm), minutes: Math.round(totalMinutes),
      fare: Math.round(totalKm * m.fare), transfers: transfers,
    };
  }

  /* ---------- 地图绘制 ---------- */
  var map = null, routeLayer = null;

  function ensureMap() {
    if (map) return;
    map = MapKit.create(document.getElementById('route-map'), {
      center: [31.2, 112.5], zoom: 7, minZoom: 5,
    });
    routeLayer = L.layerGroup().addTo(map);
  }

  function drawRoute(route) {
    ensureMap();
    routeLayer.clearLayers();

    var latlngs = route.points.map(function (p) {
      return window.Geo.toLeaflet(p.lng, p.lat, map.__gcj);
    });

    L.polyline(latlngs, {
      color: MODE[route.mode].color, weight: 5, opacity: 0.85, lineCap: 'round',
    }).addTo(routeLayer);

    // 中转节点
    route.points.forEach(function (p, i) {
      if (i === 0 || i === route.points.length - 1) return;
      L.circleMarker(latlngs[i], {
        radius: 6, color: '#fff', weight: 2,
        fillColor: MODE[route.mode].color, fillOpacity: 1,
      }).addTo(routeLayer).bindTooltip(p.name, { direction: 'top', className: 'uni-tooltip' });
    });

    // 起终点标记
    L.marker(latlngs[0], {
      icon: L.divIcon({
        className: 'route-pin-wrap',
        html: '<div class="route-pin start">起</div>',
        iconSize: [26, 34], iconAnchor: [13, 32],
      }),
    }).addTo(routeLayer).bindPopup('<b>出发地：</b>' + App.esc(route.from.name));

    L.marker(latlngs[latlngs.length - 1], {
      icon: L.divIcon({
        className: 'route-pin-wrap',
        html: '<div class="route-pin end">校</div>',
        iconSize: [26, 34], iconAnchor: [13, 32],
      }),
    }).addTo(routeLayer).bindPopup('<b>目的地：</b>' + App.esc(route.to.name));

    try {
      map.flyToBounds(L.latLngBounds(latlngs).pad(0.18), { maxZoom: 11, duration: 0.9 });
    } catch (err) {
      map.fitBounds(L.latLngBounds(latlngs));
    }
  }

  /* ---------- 结果面板渲染 ---------- */
  function formatTime(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return (h ? h + ' 小时 ' : '') + m + ' 分钟';
  }

  function renderResult(route) {
    var box = document.getElementById('route-result');
    if (!route) {
      box.innerHTML = '<p class="note" style="margin-top:14px;color:var(--c-danger)">未找到可达路线，请检查输入或切换出行方式。</p>';
      return;
    }

    var html =
      '<div class="route-summary">' +
      '  <div class="route-metric"><strong>' + route.km + '</strong><span>全程里程 (km)</span></div>' +
      '  <div class="route-metric"><strong>' + formatTime(route.minutes) + '</strong><span>预计耗时</span></div>' +
      '  <div class="route-metric"><strong>¥' + route.fare + '</strong><span>' + (route.mode === 'drive' ? '油费+过路费' : '预估票价') + '</span></div>' +
      '  <div class="route-metric"><strong>' + route.transfers + '</strong><span>中转次数</span></div>' +
      '</div>' +
      '<div class="route-steps">' +
      '  <div class="route-step"><b>' + App.esc(route.from.name) + '</b><span class="step-note"> · 出发地' +
      (route.from.tag ? '（' + App.esc(route.from.tag) + '）' : '') + '</span></div>';

    route.segments.forEach(function (seg) {
      html += '<div class="route-step"><b>▶ ' + App.esc(seg.to.name) + '</b>' +
        '<div class="step-note">' + seg.kind + ' · 约 ' + Math.round(seg.km) + ' km · ' + Math.round(seg.minutes) + ' 分钟</div></div>';
    });

    html += '<div class="route-step"><b>' + App.esc(route.to.name) + '</b><span class="step-note"> · 已到达目的地</span></div>';
    html += '</div>';

    if (route.mode === 'rail' && route.transfers > 0) {
      html += '<div class="travel-tip">本方案含 ' + route.transfers + ' 次中转，已计入每次约 ' + MODE.rail.transfer +
        ' 分钟的站内换乘时间。可在 12306 查询具体车次。</div>';
    }

    box.innerHTML = html;
    document.getElementById('route-map-title').textContent =
      route.from.name + ' → ' + route.to.name + ' · ' + route.modeLabel;
    document.getElementById('route-map-hint').textContent =
      Math.round(route.km) + ' km · 约 ' + formatTime(route.minutes) + ' · 中转 ' + route.transfers + ' 次';
  }

  /* ---------- 事件绑定 ---------- */
  var fromInput = document.getElementById('from-input');
  var toInput = document.getElementById('to-input');
  var modeKey = 'rail';

  var cityOptions = document.getElementById('city-options');
  var cityNames = DB.cities.map(function (c) { return c.name; })
    .concat(DB.highSchools.map(function (s) { return s.name; }));
  cityOptions.innerHTML = cityNames.map(function (n) {
    return '<option value="' + App.esc(n) + '"></option>';
  }).join('');

  document.getElementById('uni-options').innerHTML = DB.universities.map(function (u) {
    return '<option value="' + App.esc(u.name) + '"></option>';
  }).join('');

  document.getElementById('mode-chips').addEventListener('click', function (event) {
    var chip = event.target.closest('[data-mode]');
    if (!chip) return;
    modeKey = chip.getAttribute('data-mode');
    App.els('#mode-chips .mode-chip').forEach(function (b) { b.classList.toggle('is-active', b === chip); });
    plan();
  });

  document.getElementById('swap-btn').addEventListener('click', function () {
    var tmp = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = tmp;
    plan();
  });

  document.getElementById('plan-btn').addEventListener('click', plan);
  fromInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') plan(); });
  toInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') plan(); });

  function plan() {
    var from = parsePlace(fromInput.value);
    var to = parsePlace(toInput.value);
    if (!from || !to) {
      document.getElementById('route-result').innerHTML =
        '<p class="note" style="margin-top:14px;color:var(--c-danger)">无法识别出发地或目的地，请从下拉建议中选择。</p>';
      return;
    }
    var route = computeRoute(from, to, modeKey);
    renderResult(route);
    if (route) drawRoute(route);
  }

  // 初始展示默认路线：十堰 → 武汉大学
  plan();
})();
