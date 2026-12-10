/**
 * 首页：地图总览（聚合标注 / 热力图 / 等时圈 / 3D 场景）
 */
(function () {
  App.renderHeader('map.html');

  var DB = App.DB;
  var state = {
    keyword: '',
    city: '',
    level: '',
    type: '',
    layers: { markers: true, heat: false, isochrone: false },
    tileStyle: 'amapSat',
    viewMode: '2d',
    selected: null,
  };

  var map = MapKit.create(document.getElementById('map'), {
    center: [30.72, 114.0],
    zoom: 7,
    minZoom: 5,
  });
  map.fitBounds([[29.2, 108.5], [33.2, 116.1]]);

  var clusterLayer = MapKit.cluster(map, {
    onSelect: function (point) {
      selectUniversity(DB.universities.filter(function (u) { return u.id === point.id; })[0]);
    },
  });
  var heatLayer = MapKit.heat(map);
  var isochroneLayer = MapKit.isochrone(map);

  /* ---------- 数据与筛选 ---------- */

  function filtered() {
    return DB.universities.filter(function (u) {
      if (state.keyword) {
        var kw = state.keyword.trim().toLowerCase();
        var hay = (u.name + (u.enName || '') + u.city + (u.district || '')).toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      if (state.city && u.city !== state.city) return false;
      if (state.level && u.level.indexOf(state.level) < 0) return false;
      if (state.type && u.type !== state.type) return false;
      return true;
    });
  }

  function renderStats() {
    var list = filtered();
    document.getElementById('filter-count').textContent = list.length;
    document.getElementById('filter-total').textContent = DB.universities.length;

    var citySet = {};
    var aPlus = 0;
    DB.universities.forEach(function (u) {
      citySet[u.city] = true;
      aPlus += u.aPlus;
    });
    document.getElementById('stat-mini').innerHTML =
      '<div><strong>' + DB.universities.length + '</strong><span>高校</span></div>' +
      '<div><strong>' + Object.keys(citySet).length + '</strong><span>城市</span></div>' +
      '<div><strong>' + aPlus + '</strong><span>A+ 学科</span></div>';
  }

  function renderMapLayers() {
    var list = filtered();
    clusterLayer.update(state.layers.markers ? list : [], state.selected ? state.selected.id : '');
    heatLayer.setPoints(
      list.map(function (u) {
        return { lng: u.lng, lat: u.lat, weight: 0.3 + Math.min(0.7, u.aPlus * 0.14 + u.students / 120000) };
      }),
      state.layers.heat,
    );
    if (state.layers.isochrone && state.selected) {
      isochroneLayer.update({ lng: state.selected.lng, lat: state.selected.lat }, [5, 10, 15], 30);
    } else {
      isochroneLayer.clear();
    }
  }

  /* ---------- 筛选面板 ---------- */

  function renderFilterPanel() {
    var groups = [
      { key: 'city', label: '城市', options: App.store.cityOptions() },
      { key: 'level', label: '层次', options: App.store.levelOptions.map(function (o) { return o.value; }) },
      { key: 'type', label: '类型', options: App.store.typeOptions() },
    ];

    var container = document.getElementById('filter-panel');
    container.innerHTML = groups
      .map(function (group) {
        var chips =
          chipHtml(group.key, '', '全部', !state[group.key]) +
          group.options
            .map(function (option) {
              return chipHtml(group.key, option, option, state[group.key] === option);
            })
            .join('');
        var reset = state[group.key]
          ? '<button type="button" class="group-reset" data-reset="' + group.key + '">清除</button>'
          : '';
        return (
          '<div class="filter-group">' +
          '<div class="group-title"><span>' + group.label + '</span>' + reset + '</div>' +
          '<div class="chips">' + chips + '</div>' +
          '</div>'
        );
      })
      .join('');

    function chipHtml(key, value, label, active) {
      return (
        '<button type="button" class="chip' + (active ? ' is-active' : '') + '" data-filter="' + key +
        '" data-value="' + App.esc(value) + '">' + label + '</button>'
      );
    }
  }

  document.getElementById('filter-panel').addEventListener('click', function (event) {
    var chip = event.target.closest('[data-filter]');
    if (chip) {
      state[chip.getAttribute('data-filter')] = chip.getAttribute('data-value');
      renderFilterPanel();
      renderStats();
      renderMapLayers();
      return;
    }
    var resetBtn = event.target.closest('[data-reset]');
    if (resetBtn) {
      state[resetBtn.getAttribute('data-reset')] = '';
      renderFilterPanel();
      renderStats();
      renderMapLayers();
    }
  });

  /* ---------- 搜索 ---------- */

  var input = document.getElementById('search-input');
  var suggestionBox = document.getElementById('search-suggestions');
  var suggestions = [];

  function buildSuggestions(keyword) {
    var pool = []
      .concat(
        DB.universities.map(function (u) {
          return { id: u.id, label: u.name, sub: u.city + ' · ' + App.levelShort(u.level), kind: 'university' };
        }),
      )
      .concat(
        DB.cities.map(function (c) {
          return { id: c.name, label: c.name, sub: '城市', kind: 'city' };
        }),
      );
    var kw = (keyword || '').trim().toLowerCase();
    if (!kw) return pool.slice(0, 6);
    return pool
      .filter(function (item) { return (item.label + item.sub).toLowerCase().indexOf(kw) >= 0; })
      .slice(0, 6);
  }

  function renderSuggestions() {
    suggestions = buildSuggestions(input.value);
    if (!suggestions.length) {
      suggestionBox.classList.remove('is-open');
      return;
    }
    suggestionBox.innerHTML = suggestions
      .map(function (item) {
        return (
          '<li data-id="' + App.esc(item.id) + '" data-kind="' + item.kind + '">' +
          '<span class="sug-label">' + App.esc(item.label) + '</span>' +
          '<span class="sug-sub">' + App.esc(item.sub) + '</span></li>'
        );
      })
      .join('');
    suggestionBox.classList.add('is-open');
  }

  input.addEventListener('input', function () {
    state.keyword = input.value;
    renderSuggestions();
    renderStats();
    renderMapLayers();
  });
  input.addEventListener('focus', renderSuggestions);
  input.addEventListener('blur', function () {
    window.setTimeout(function () { suggestionBox.classList.remove('is-open'); }, 150);
  });
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') suggestionBox.classList.remove('is-open');
  });

  suggestionBox.addEventListener('mousedown', function (event) {
    var li = event.target.closest('li');
    if (!li) return;
    event.preventDefault();
    var id = li.getAttribute('data-id');
    var kind = li.getAttribute('data-kind');
    input.value = li.querySelector('.sug-label').textContent;
    state.keyword = input.value;
    suggestionBox.classList.remove('is-open');

    if (kind === 'university') {
      selectUniversity(App.store.byId(id));
    } else {
      state.city = id;
      renderFilterPanel();
      renderStats();
      renderMapLayers();
      var city = DB.cities.filter(function (c) { return c.name === id; })[0];
      if (city) map.flyTo(window.Geo.toLeaflet(city.lng, city.lat, map.__gcj), 9, { duration: 0.9 });
    }
  });

  document.getElementById('search-clear').addEventListener('click', function () {
    input.value = '';
    state.keyword = '';
    renderStats();
    renderMapLayers();
  });

  /* ---------- 选中高校抽屉 ---------- */

  function selectUniversity(uni) {
    if (!uni) return;
    state.selected = uni;
    document.getElementById('layer-isochrone').disabled = false;
    document.getElementById('layer-isochrone').checked = true;
    state.layers.isochrone = true;

    renderMapLayers();
    map.flyTo(window.Geo.toLeaflet(uni.lng, uni.lat, map.__gcj), Math.max(11, map.getZoom()), { duration: 0.9 });

    var drawer = document.getElementById('drawer');
    drawer.classList.remove('is-hidden');
    drawer.innerHTML =
      '<div class="info-card">' +
      '  <div class="card-head">' +
      '    <div>' +
      '      <div class="head-meta">' +
      '        <span class="' + App.levelClass(uni.level) + '">' + App.levelShort(uni.level) + '</span>' +
      '        <span class="subtitle">' + App.esc(uni.enName) + '</span>' +
      '      </div>' +
      '      <h3 class="card-title">' + App.esc(uni.name) + '</h3>' +
      '    </div>' +
      '    <button type="button" class="close-btn" data-close aria-label="关闭">×</button>' +
      '  </div>' +
      '  <dl class="card-items">' +
      '    <div><dt>所在城市</dt><dd>' + App.esc(uni.city + ' · ' + (uni.district || '')) + '</dd></div>' +
      '    <div><dt>办学类型</dt><dd>' + uni.type + ' · ' + (uni.isPublic ? '公办' : '民办') + '</dd></div>' +
      '    <div><dt>在校学生</dt><dd>' + App.formatNumber(uni.students) + ' 人</dd></div>' +
      '    <div><dt>校园面积</dt><dd>' + App.formatNumber(uni.area) + ' 亩</dd></div>' +
      '    <div><dt>建校年份</dt><dd>' + uni.founded + ' 年</dd></div>' +
      '    <div><dt>就业率</dt><dd>' + uni.employmentRate + '%</dd></div>' +
      '  </dl>' +
      '  <div class="drawer-extra">' +
      '    <div class="extra-row"><span>学科评估</span><span class="mono">A+ ' + uni.aPlus + ' · A ' + uni.a + ' · A- ' + uni.aMinus + '</span></div>' +
      '    <div class="extra-row"><span>2024 物理类参考线</span><span class="mono">' + uni.score2024 + ' 分</span></div>' +
      '    <div class="extra-row"><span>等时圈覆盖</span><span class="mono">5 / 10 / 15 分钟（30km/h 估算）</span></div>' +
      '  </div>' +
      '  <div class="card-foot">' +
      '    <a class="btn is-primary is-sm" href="university.html?id=' + encodeURIComponent(uni.id) + '">进入高校详情</a>' +
      (uni.website
        ? '    <a class="btn is-sm" href="' + App.esc(uni.website) + '" target="_blank" rel="noreferrer">学校官网 ↗</a>'
        : '') +
      '  </div>' +
      '</div>';
  }

  document.getElementById('drawer').addEventListener('click', function (event) {
    if (event.target.closest('[data-close]')) {
      document.getElementById('drawer').classList.add('is-hidden');
      state.selected = null;
      document.getElementById('layer-isochrone').checked = false;
      document.getElementById('layer-isochrone').disabled = true;
      state.layers.isochrone = false;
      renderMapLayers();
    }
  });

  /* ---------- 图层 / 底图 / 视角切换 ---------- */

  [['layer-markers', 'markers'], ['layer-heat', 'heat'], ['layer-isochrone', 'isochrone']].forEach(
    function (pair) {
      document.getElementById(pair[0]).addEventListener('change', function (event) {
        state.layers[pair[1]] = event.target.checked;
        renderMapLayers();
      });
    },
  );

  document.getElementById('tile-switch').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-tile]');
    if (!button) return;
    state.tileStyle = button.getAttribute('data-tile');
    App.els('#tile-switch button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    MapKit.setTile(map, state.tileStyle);
  });

  var cesiumStarted = false;

  document.getElementById('view-2d').addEventListener('click', function () {
    switchView('2d');
  });
  document.getElementById('view-3d').addEventListener('click', function () {
    switchView('3d');
    if (!cesiumStarted) {
      cesiumStarted = true;
      startCesium();
    }
  });

  function switchView(mode) {
    state.viewMode = mode;
    document.getElementById('view-2d').classList.toggle('is-active', mode === '2d');
    document.getElementById('view-3d').classList.toggle('is-active', mode === '3d');
    document.getElementById('map-container').style.display = mode === '2d' ? '' : 'none';
    document.getElementById('cesium-wrap').classList.toggle('is-visible', mode === '3d');
    if (mode === '2d') window.setTimeout(function () { map.invalidateSize(); }, 120);
  }

  /* ---------- Cesium 3D（懒加载本地 vendor/cesium） ---------- */

  function startCesium() {
    var mask = document.getElementById('cesium-mask');
    var body = document.getElementById('cesium-body');

    function loadCss(href) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }

    function loadScript(src, onSuccess, onError) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = onSuccess;
      script.onerror = onError;
      document.head.appendChild(script);
    }

    function fail(message) {
      mask.innerHTML =
        '<p class="cesium-error">' + message +
        '<br/><small>3D 场景依赖 vendor/cesium 目录（可从 node_modules/cesium/Build/Cesium 复制）。</small></p>';
    }

    loadCss('vendor/cesium/Widgets/widgets.css');
    window.CESIUM_BASE_URL = 'vendor/cesium/';

    loadScript(
      'vendor/cesium/Cesium.js',
      function () {
        try {
          var viewer = new Cesium.Viewer(body, {
            baseLayer: new Cesium.ImageryLayer(
              new Cesium.OpenStreetMapImageryProvider({ url: 'https://tile.openstreetmap.org/' }),
            ),
            terrainProvider: new Cesium.EllipsoidTerrainProvider(),
            baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false,
            navigationHelpButton: false, animation: false, timeline: false,
            fullscreenButton: false, infoBox: false, selectionIndicator: false,
          });
          viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#dfe7f3');

          var colors = { '985': '#0071e3', '211': '#34c759', 省重点: '#af52de', 省属: '#8e8e93' };
          filtered().forEach(function (u) {
            if (!isFinite(u.lng) || !isFinite(u.lat)) return;
            var color = Cesium.Color.fromCssColorString(colors[App.levelShort(u.level)] || '#64748b');
            viewer.entities.add({
              name: u.name,
              position: Cesium.Cartesian3.fromDegrees(u.lng, u.lat, 300),
              point: {
                pixelSize: 9, color: color,
                outlineColor: Cesium.Color.WHITE, outlineWidth: 2,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
              },
              label: {
                text: u.name,
                font: '12px "PingFang SC","Microsoft YaHei",sans-serif',
                fillColor: Cesium.Color.WHITE,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                outlineColor: Cesium.Color.fromCssColorString('#0f172a'),
                outlineWidth: 3,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                pixelOffset: new Cesium.Cartesian2(0, -16),
                distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1200000),
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
              },
            });
          });

          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(112.27, 30.98, 820000),
            duration: 1.8,
          });
          mask.classList.add('is-hidden');
        } catch (error) {
          fail('3D 场景初始化失败：' + error.message);
        }
      },
      function () {
        fail('Cesium 脚本加载失败。');
      },
    );
  }

  /* ---------- 初始化 ---------- */

  App.initQA();
  renderFilterPanel();
  renderStats();
  renderMapLayers();
})();
