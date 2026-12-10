/**
 * 空间画像页：生源地 → 录取高校 出行画像（高铁车次 / 自驾路线 / 客运）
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
    ['武汉', '黄石', true],      // 武黄城际（武汉 / 汉口 → 黄石）
    ['襄阳', '武汉', true],      // 汉十高铁直达（襄阳东 → 汉口 / 武汉）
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
      tileStyle: 'amapVec', // 标准地图，便于看清道路与路线走向
    });
    routeLayer = L.layerGroup().addTo(map);
  }

  /* ---------- 真实道路几何（OSRM 公共路由，WGS-84） ---------- */
  var roadCache = {};
  var drawToken = 0;

  function setHint(text) {
    var el = document.getElementById('route-map-hint');
    if (el) el.textContent = text;
  }

  function fetchRoadGeometry(points, callback) {
    var key = points.map(function (p) { return p.lng + ',' + p.lat; }).join(';');
    if (roadCache[key]) { callback(roadCache[key]); return; }

    var url = 'https://router.project-osrm.org/route/v1/driving/' + key +
      '?overview=full&geometries=geojson';
    var done = false;
    var timer = setTimeout(function () {
      if (!done) { done = true; callback(null); }
    }, 9000);

    fetch(url).then(function (res) { return res.json(); }).then(function (data) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      var route = data && data.routes && data.routes[0];
      var coords = route && route.geometry && route.geometry.coordinates;
      if (!coords || coords.length < 2) { callback(null); return; }
      roadCache[key] = coords;
      callback(coords);
    }).catch(function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      callback(null);
    });
  }

  function drawRoute(route) {
    ensureMap();
    routeLayer.clearLayers();

    var token = ++drawToken;
    var latlngs = route.points.map(function (p) {
      return window.Geo.toLeaflet(p.lng, p.lat, map.__gcj);
    });

    var useRoad = route.mode === 'drive' || route.mode === 'bus';
    var color = MODE[route.mode].color;

    // 先画城市节点连线；自驾 / 客运随后用真实道路几何替换
    var line = L.polyline(latlngs, {
      color: color, weight: 5, opacity: useRoad ? 0.28 : 0.85,
      lineCap: 'round', dashArray: useRoad ? '7 9' : null,
    }).addTo(routeLayer);

    if (useRoad) {
      setHint('正在获取真实道路路径…');
      // 只把起终点交给路由服务，让它自行选择高速与国道，避免被迫穿过中转城市中心
      fetchRoadGeometry([route.points[0], route.points[route.points.length - 1]], function (coords) {
        if (token !== drawToken) return; // 已切换到别的路线
        if (!coords) {
          setHint(Math.round(route.km) + ' km · 约 ' + formatTime(route.minutes) + ' · 示意连线（道路数据不可用）');
          try {
            map.flyToBounds(L.latLngBounds(latlngs).pad(0.18), { maxZoom: 11, duration: 0.8 });
          } catch (e) { map.fitBounds(L.latLngBounds(latlngs)); }
          return;
        }
        routeLayer.removeLayer(line);
        var road = coords.map(function (c) {
          return window.Geo.toLeaflet(c[0], c[1], map.__gcj);
        });
        L.polyline(road, {
          color: color, weight: 5, opacity: 0.9, lineCap: 'round',
        }).addTo(routeLayer);
        setHint(Math.round(route.km) + ' km · 约 ' + formatTime(route.minutes) + ' · 沿真实道路');
        try {
          map.flyToBounds(L.latLngBounds(road).pad(0.1), { maxZoom: 12, duration: 0.8 });
        } catch (err) {
          map.fitBounds(L.latLngBounds(road));
        }
      });
    }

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

    // 自驾 / 客运等真实道路返回后再精确缩放，避免视野跳两次
    if (!useRoad) {
      try {
        map.flyToBounds(L.latLngBounds(latlngs).pad(0.18), { maxZoom: 11, duration: 0.9 });
      } catch (err) {
        map.fitBounds(L.latLngBounds(latlngs));
      }
    }
  }

  /* ---------- 12306 参考车次（襄阳 → 黄石，汉口 / 武汉换乘） ---------- */
  var TRAIN_PLANS = [
    {
      label: '方案一 · 早班车',
      summary: '全程约 3 小时 28 分',
      transfer: 34,
      legs: [
        { no: 'G1034', from: '襄阳东', dep: '07:26', to: '汉口', arr: '08:58', price: '154.5' },
        { no: 'C5503', from: '汉口', dep: '09:32', to: '黄石', arr: '10:54', price: '45.0' },
      ],
    },
    {
      label: '方案二 · 上午车',
      summary: '全程约 4 小时 12 分',
      transfer: 45,
      legs: [
        { no: 'D5232', from: '襄阳东', dep: '09:12', to: '汉口', arr: '11:20', price: '123.0' },
        { no: 'C5507', from: '汉口', dep: '12:05', to: '黄石', arr: '13:24', price: '45.0' },
      ],
    },
    {
      label: '方案三 · 午后车',
      summary: '全程约 3 小时 22 分',
      transfer: 43,
      legs: [
        { no: 'G1038', from: '襄阳东', dep: '12:40', to: '武汉', arr: '14:15', price: '159.0' },
        { no: 'C5511', from: '武汉', dep: '14:58', to: '黄石北', arr: '16:02', price: '41.0' },
      ],
    },
    {
      label: '方案四 · 傍晚车',
      summary: '全程约 3 小时 32 分',
      transfer: 38,
      legs: [
        { no: 'G1042', from: '襄阳东', dep: '15:20', to: '汉口', arr: '16:52', price: '154.5' },
        { no: 'C5515', from: '汉口', dep: '17:30', to: '黄石', arr: '18:52', price: '45.0' },
      ],
    },
  ];

  function renderTrainPanel(from, to) {
    var head = '<div class="train-panel-head"><span>12306 参考车次</span>' +
      '<a href="https://www.12306.cn/index/" target="_blank" rel="noreferrer">去 12306 查实时 ↗</a></div>';

    if (!(from.city === '襄阳市' && to.city === '黄石市')) {
      return '<div class="train-panel">' + head +
        '<div class="train-note">该线路暂未内置参考车次，请前往 12306 查询「' +
        App.esc(from.city) + ' → ' + App.esc(to.city) + '」的实时班次。</div></div>';
    }

    var plans = TRAIN_PLANS.map(function (plan) {
      var rows = plan.legs.map(function (leg, i) {
        var row = '<div class="train-row">' +
          '<span class="train-no">' + leg.no + '</span>' +
          '<span class="train-station">' + leg.from + '<br/><span class="train-time">' + leg.dep + ' 开</span></span>' +
          '<span class="train-arrow">→</span>' +
          '<span class="train-station">' + leg.to + '<br/><span class="train-time">' + leg.arr + ' 到</span></span>' +
          '<span class="train-price">¥' + leg.price + '</span>' +
          '</div>';
        if (i < plan.legs.length - 1) {
          row += '<div class="train-transfer">' + leg.to + ' 同站换乘 ' + plan.transfer + ' 分钟</div>';
        }
        return row;
      }).join('');

      return '<div class="train-plan">' +
        '<div class="train-plan-title"><b>' + plan.label + '</b><span>' + plan.summary + '</span></div>' +
        rows +
        '</div>';
    }).join('');

    return '<div class="train-panel">' + head + plans +
      '<div class="train-note">襄阳至黄石无直达高铁，需在汉口 / 武汉同站换乘；上表为参考车次，运行图调整后可能变化，购票以 12306 实时信息为准。</div>' +
      '</div>';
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
      (route.mode === 'rail' ? renderTrainPanel(route.from, route.to) : '') +
      '<div class="route-steps">' +
      '  <div class="route-step"><b>' + App.esc(route.from.name) + '</b><span class="step-note"> · 出发地' +
      (route.from.tag ? '（' + App.esc(route.from.tag) + '）' : '') + '</span></div>';

    route.segments.forEach(function (seg) {
      html += '<div class="route-step"><b>▶ ' + App.esc(seg.to.name) + '</b>' +
        '<div class="step-note">' + seg.kind + ' · 约 ' + Math.round(seg.km) + ' km · ' + Math.round(seg.minutes) + ' 分钟</div></div>';
    });

    html += '<div class="route-step"><b>' + App.esc(route.to.name) + '</b><span class="step-note"> · 已到达目的地</span></div>';
    html += '</div>';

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
