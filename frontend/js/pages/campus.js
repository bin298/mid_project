/**
 * 校园实景底图：作为数字驾驶舱（dashboard.html）的全屏底图
 * - 全屏卫星影像实景 + 湖北师范大学校园矢量图层（道路/宿舍/教学楼/食堂/运动场）
 * - 左侧「校园实景切换」插件切换学校，标题栏同步更新
 * - 「校园要素图层」插件勾选矢量图层（替代 Leaflet 图层控件）
 * - 「底图样式」插件切换卫星影像 / Esri 影像 / 标准地图
 * - 「当前视图信息」插件展示学校概况或点击的校园要素属性
 */
(function () {
  var DB = App.DB;
  var state = { selectedId: 'hbnu', keyword: '', tile: 'amapSat' };

  var mapBox = document.getElementById('campus-map');
  var listEl = document.getElementById('campus-list');
  var filterInput = document.getElementById('campus-filter');
  var infoEl = document.getElementById('campus-info');
  var layerListEl = document.getElementById('layer-list');
  var layerSummaryEl = document.getElementById('layer-summary');
  var segEl = document.getElementById('basemap-seg');
  var titleEl = document.getElementById('campus-title');
  var subtitleEl = document.getElementById('campus-subtitle');

  /* ---------- 地图实例（惰性初始化） ---------- */

  var map = null;
  var campusLayer = L.layerGroup(); // 非 HBNU 学校：范围圈 + 标注
  var vectorGroups = {};            // {key: L.geoJSON}
  var vectorMeta = {};              // {key: {count}}

  function ensureMap() {
    if (map) return;
    map = MapKit.create(mapBox, {
      center: [30.2245, 115.0696],
      zoom: 15,
      minZoom: 3,
      maxZoom: 19,
      zoomControl: false,
    });
    campusLayer.addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);
  }

  /* ---------- 校园矢量图层配置 ---------- */

  var HBNU_LAYERS = [
    { key: 'road', name: '道路', url: 'campus-web/road.geojson', color: '#ff7700', style: { color: '#ff7700', weight: 3 } },
    { key: 'dormitory', name: '宿舍', url: 'campus-web/dormitory.geojson', color: '#ffaaaa', style: { color: '#ff6666', fillColor: '#ffaaaa', fillOpacity: 0.6 } },
    { key: 'teach', name: '教学楼', url: 'campus-web/TeachingBuildings.geojson', color: '#99ee99', style: { color: '#22aa22', fillColor: '#99ee99', fillOpacity: 0.6 } },
    { key: 'dining', name: '食堂', url: 'campus-web/DiningHall.geojson', color: '#ffff99', style: { color: '#dddd22', fillColor: '#ffff99', fillOpacity: 0.6 } },
    { key: 'sport', name: '运动场', url: 'campus-web/SportsGround.geojson', color: '#88bbee', style: { color: '#4488dd', fillColor: '#88bbee', fillOpacity: 0.6 } },
  ];

  var visibleLayers = {};
  HBNU_LAYERS.forEach(function (cfg) { visibleLayers[cfg.key] = true; });

  function clearVector() {
    Object.keys(vectorGroups).forEach(function (key) {
      map.removeLayer(vectorGroups[key]);
    });
    vectorGroups = {};
    vectorMeta = {};
    lastHighlight = null;
    hideHoverCard();
  }

  /** 高亮选中要素（鼠标悬停 / 点击） */
  var lastHighlight = null;
  function highlight(layer) {
    if (lastHighlight && lastHighlight !== layer) {
      var prev = lastHighlight;
      if (prev.__group && vectorGroups[prev.__group]) vectorGroups[prev.__group].resetStyle(prev);
    }
    lastHighlight = layer;
    if (!layer || typeof layer.setStyle !== 'function') return;
    layer.setStyle({ weight: 5, color: '#ff00ff' });
    if (layer.bringToFront) layer.bringToFront();
  }

  function clearHighlight() {
    if (lastHighlight && lastHighlight.__group && vectorGroups[lastHighlight.__group]) {
      vectorGroups[lastHighlight.__group].resetStyle(lastHighlight);
    }
    lastHighlight = null;
  }

  function featureName(props) {
    props = props || {};
    return props.Name || props.name || '未命名';
  }

  function featureArea(props) {
    props = props || {};
    var area = props.Area != null ? props.Area : (props.area != null ? props.area : null);
    return area === null || area === '' ? null : area;
  }

  /* ---------- 建筑内部图片：悬停预览 ---------- */

  // 将图片放到 frontend/campus-web/interior/ 下，文件名与这里一致即可自动替换占位图
  var INTERIOR_IMAGE_DIR = 'campus-web/interior/';
  var INTERIOR_IMAGES = {
    科技大楼: '科技大楼.jpg',
    信息大楼: '信息大楼.jpg',
    资环大楼: '资环大楼.jpg',
    艺术设计大楼: '艺术设计大楼.jpg',
    教育大楼: '教育大楼.jpg',
    产教融合中心: '产教融合中心.jpg',
    生科院: '生科院.jpg',
    化学化工楼: '化学化工楼.jpg',
    重点实验室: '重点实验室.jpg',
    体育馆: '体育馆.jpg',
    艺体馆: '艺体馆.jpg',
    电工楼: '电工楼.jpg',
    '25栋': '25栋.png',
    '6栋': '6栋.png',
    田径场: '田径场.png',
    若水轩: '若水轩.png',
    集贤阁: '集贤阁.png',
    图书馆: '图书馆.png',
  };

  // 食堂美食数据：按档口整理，后续可直接替换成实地搜集结果
  var FOOD_DATA = {
    若水轩: [
      { name: '大众套餐', dishes: ['红烧肉', '番茄炒蛋', '清炒时蔬'] },
      { name: '风味面馆', dishes: ['牛肉面', '炸酱面', '酸辣粉'] },
      { name: '轻食窗口', dishes: ['鸡胸沙拉', '杂粮粥', '蒸饺'] },
    ],
    琼林苑: [
      { name: '米饭套餐', dishes: ['宫保鸡丁', '鱼香肉丝', '干煸豆角'] },
      { name: '特色小吃', dishes: ['锅贴', '豆腐脑', '鸡蛋灌饼'] },
      { name: '汤粉窗口', dishes: ['牛肉粉', '三鲜粉', '酸辣汤'] },
    ],
    集贤阁: [
      { name: '家常菜', dishes: ['土豆炖牛腩', '麻婆豆腐', '蒜蓉青菜'] },
      { name: '面点档口', dishes: ['小笼包', '花卷', '手抓饼'] },
      { name: '饮品甜品', dishes: ['豆浆', '绿豆沙', '银耳汤'] },
    ],
    问山居: [
      { name: '快餐窗口', dishes: ['卤鸡腿饭', '红烧鱼块', '青椒肉丝'] },
      { name: '热汤档口', dishes: ['排骨汤', '紫菜蛋花汤', '萝卜牛腩汤'] },
      { name: '夜宵小吃', dishes: ['炒饭', '炒面', '烤肠'] },
    ],
  };

  var hoverCard = null;

  function placeholderImage(name) {
    var safeName = App.esc(name || '未命名');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300">' +
      '<rect width="480" height="300" fill="#eef2f7"/>' +
      '<rect x="12" y="12" width="456" height="276" rx="14" fill="#fff" stroke="#d9e2ec"/>' +
      '<text x="240" y="128" text-anchor="middle" font-size="26" font-family="sans-serif" fill="#52627a">内部图片待补充</text>' +
      '<text x="240" y="170" text-anchor="middle" font-size="18" font-family="sans-serif" fill="#8a97a8">' + safeName + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function interiorImageUrl(name) {
    return INTERIOR_IMAGES[name] ? INTERIOR_IMAGE_DIR + INTERIOR_IMAGES[name] : placeholderImage(name);
  }

  function ensureHoverCard() {
    if (hoverCard) return hoverCard;
    hoverCard = document.createElement('div');
    hoverCard.className = 'campus-hover-card';
    hoverCard.style.display = 'none';
    document.body.appendChild(hoverCard);
    return hoverCard;
  }

  function clientPoint(event) {
    var e = (event && event.originalEvent) || event || {};
    return { x: e.clientX || 0, y: e.clientY || 0 };
  }

  function moveHoverCard(event) {
    if (!hoverCard || hoverCard.style.display === 'none' || !event) return;
    var point = clientPoint(event);
    var pad = 18;
    var width = hoverCard.offsetWidth || 264;
    var height = hoverCard.offsetHeight || 210;
    var x = point.x + pad;
    var y = point.y + pad;
    if (x + width > window.innerWidth - 8) x = point.x - width - pad;
    if (y + height > window.innerHeight - 8) y = point.y - height - pad;
    hoverCard.style.left = Math.max(8, x) + 'px';
    hoverCard.style.top = Math.max(8, y) + 'px';
  }

  function showHoverCard(name, groupName, event) {
    var card = ensureHoverCard();
    var fallback = placeholderImage(name);
    var url = interiorImageUrl(name);
    card.innerHTML =
      '<div class="chc-title">' + App.esc(name) + '</div>' +
      '<img class="chc-img" src="' + App.esc(url) + '" alt="' + App.esc(name) + ' 内部图片" ' +
      'data-fallback="' + App.esc(fallback) + '" onerror="this.onerror=null;this.src=this.dataset.fallback;" />' +
      '<div class="chc-foot">' + App.esc(groupName || '校园要素') + ' · 悬停预览</div>';
    card.style.display = 'block';
    moveHoverCard(event);
  }

  function hideHoverCard() {
    if (hoverCard) hoverCard.style.display = 'none';
  }

  /* ---------- 食堂美食插件 ---------- */

  var foodPanel = document.getElementById('plugin-food');
  var foodBody = document.getElementById('food-panel');
  var foodClose = document.getElementById('food-close');

  function hideFoodPanel() {
    if (foodPanel) foodPanel.hidden = true;
  }

  function showFoodPanel(name) {
    if (!foodPanel || !foodBody) return;
    var stalls = FOOD_DATA[name] || [];
    foodBody.innerHTML =
      '<div class="food-hall-name">' + App.esc(name) + ' · 档口美食（示例数据）</div>' +
      (stalls.length
        ? stalls.map(function (stall) {
            return (
              '<div class="food-stall">' +
              '<b>' + App.esc(stall.name) + '</b>' +
              '<div class="food-tags">' + stall.dishes.map(function (dish) {
                return '<span class="food-tag">' + App.esc(dish) + '</span>';
              }).join('') + '</div>' +
              '</div>'
            );
          }).join('')
        : '<div class="food-empty">暂无该食堂的美食数据</div>');
    foodPanel.hidden = false;
  }

  if (foodClose) foodClose.addEventListener('click', hideFoodPanel);

  /** 点击校园要素 → 写入「当前视图信息」插件 */
  function showFeature(cfg, feature, layer) {
    var p = feature.properties || {};
    var uni = App.store.byId(state.selectedId);
    var area = featureArea(p);

    infoEl.innerHTML =
      '<div class="info-row" style="padding-top:0"><span>要素类型</span><b>' + cfg.name + '</b></div>' +
      '<div class="info-row"><span>名称</span><b>' + App.esc(featureName(p)) + '</b></div>' +
      '<div class="info-row"><span>面积</span><b>' + (area === null ? '—' : App.formatNumber(area) + ' ㎡') + '</b></div>' +
      '<div class="info-row"><span>所属校园</span><b>' + App.esc(uni ? uni.name : '—') + '</b></div>' +
      '<div style="margin-top:6px"><span class="poi-chip">点击底图空白处恢复学校概况</span></div>';

    highlight(layer);
    if (typeof layer.openPopup === 'function') layer.openPopup();
  }

  /** 加载湖北师范大学校园矢量图层 */
  function loadHbnuVector() {
    clearVector();
    var pending = HBNU_LAYERS.length;
    var boundsAll = null;

    HBNU_LAYERS.forEach(function (cfg) {
      fetch(cfg.url)
        .then(function (res) { return res.json(); })
        .then(function (data) {
          var group = L.geoJSON(data, {
            style: cfg.style,
            // geojson 为 WGS-84；高德底图下做 GCJ 正向校正，WGS 底图直出
            coordsToLatLng: function (coords) {
              return window.Geo.wgsToLeaflet(coords[0], coords[1], map.__gcj);
            },
            onEachFeature: function (feature, layer) {
              var p = feature.properties || {};
              var name = featureName(p);
              var area = featureArea(p);
              layer.__group = cfg.key;
              layer.bindPopup('<b>名称：</b>' + App.esc(name) + '<br><b>面积：</b>' + (area === null ? '—' : area + ' ㎡'));
              layer.on('mouseover', function (event) {
                highlight(layer);
                showHoverCard(name, cfg.name, event);
              });
              layer.on('mousemove', moveHoverCard);
              layer.on('mouseout', function () {
                if (lastHighlight === layer) { group.resetStyle(layer); lastHighlight = null; }
                hideHoverCard();
              });
              layer.on('click', function (event) {
                L.DomEvent.stopPropagation(event);
                showFeature(cfg, feature, layer);
                if (cfg.key === 'dining') showFoodPanel(name);
                else hideFoodPanel();
              });
            },
          });

          vectorGroups[cfg.key] = group;
          if (visibleLayers[cfg.key]) group.addTo(map);

          try {
            var b = group.getBounds();
            if (b && b.isValid()) boundsAll = boundsAll ? boundsAll.extend(b) : b;
          } catch (err) { /* 空图层无 bounds */ }
          vectorMeta[cfg.key] = { count: (data.features || []).length };

          pending -= 1;
          if (!pending) {
            if (boundsAll && !window.__campusFlyed) {
              map.flyToBounds(boundsAll.pad(0.18), { maxZoom: 17, duration: 1.1 });
              window.__campusFlyed = true;
            }
            renderLayerList();
          }
        })
        .catch(function (err) {
          console.error('校园图层加载失败：' + cfg.url, err);
          pending -= 1;
          if (!pending) renderLayerList();
        });
    });
  }

  /* ---------- 其他高校：校园范围圈 + 标注 ---------- */

  function showGeneric(uni) {
    clearVector();
    campusLayer.clearLayers();
    var latlng = window.Geo.toLeaflet(uni.lng, uni.lat, map.__gcj);

    // 校园面积（亩）→ 等效圆半径（米）
    var radius = Math.max(300, Math.sqrt((uni.area || 1000) * 666.7 / Math.PI));

    L.circle(latlng, {
      radius: radius,
      color: '#22d3ee',
      weight: 2,
      fillColor: '#0071e3',
      fillOpacity: 0.2,
    }).addTo(campusLayer);

    L.marker(latlng)
      .bindTooltip(uni.name, { className: 'uni-tooltip', direction: 'top', permanent: true })
      .addTo(campusLayer);

    map.flyTo(latlng, 15, { duration: 1.1 });
  }

  /* ---------- 「当前视图信息」插件：学校概况 ---------- */

  function showSchoolInfo(uni, extras) {
    var disc = App.store.disciplinesOf(uni.id).filter(function (d) {
      return d.grade === 'A+' || d.grade === 'A' || d.grade === 'A-';
    }).slice(0, 3);

    infoEl.innerHTML =
      '<div class="info-row" style="padding-top:0"><span>层次</span><b>' + App.levelShort(uni.level) + ' · ' + App.esc(uni.type) + '</b></div>' +
      '<div class="info-row"><span>城市</span><b>' + App.esc(uni.city) + ' · ' + App.esc(uni.district || '—') + '</b></div>' +
      '<div class="info-row"><span>校园面积</span><b>' + App.formatNumber(uni.area) + ' 亩</b></div>' +
      '<div class="info-row"><span>在校学生</span><b>' + App.formatNumber(uni.students) + ' 人</b></div>' +
      '<div class="info-row"><span>2024 参考线</span><b>' + uni.score2024 + ' 分</b></div>' +
      '<div class="info-row"><span>就业率</span><b>' + uni.employmentRate + '%</b></div>' +
      (disc.length
        ? '<div class="info-row"><span>优势学科</span><b>' + disc.map(function (d) {
            return App.esc(d.discipline) + '（' + d.grade + '）';
          }).join('、') + '</b></div>'
        : '') +
      (extras ? '<div style="margin-top:6px">' + extras + '</div>' : '') +
      '<a class="info-link" href="university.html?id=' + encodeURIComponent(uni.id) + '">查看该校档案 →</a>';
  }

  /* ---------- 「校园要素图层」插件 ---------- */

  function renderLayerList() {
    if (state.selectedId !== 'hbnu') {
      layerListEl.innerHTML = '<p class="note" style="font-size:11px;line-height:1.65">当前学校暂无校园矢量数据，<br/>仅展示校园范围估算与实景底图。</p>';
      layerSummaryEl.textContent = '无矢量';
      return;
    }
    var total = 0;
    layerListEl.innerHTML = HBNU_LAYERS.map(function (cfg) {
      var meta = vectorMeta[cfg.key] || { count: 0 };
      total += meta.count;
      return (
        '<label class="layer-row">' +
        '  <input type="checkbox" data-layer="' + cfg.key + '"' + (visibleLayers[cfg.key] ? ' checked' : '') + ' />' +
        '  <span class="swatch" style="background:' + cfg.color + '"></span>' +
        '  <span class="layer-name">' + cfg.name + '</span>' +
        '  <span class="layer-count">' + meta.count + '</span>' +
        '</label>'
      );
    }).join('');
    layerSummaryEl.textContent = total + ' 个要素';
  }

  layerListEl.addEventListener('change', function (event) {
    var input = event.target.closest('input[data-layer]');
    if (!input) return;
    var key = input.getAttribute('data-layer');
    visibleLayers[key] = input.checked;
    var group = vectorGroups[key];
    if (!group) return;
    if (input.checked) group.addTo(map);
    else map.removeLayer(group);
  });

  /* ---------- 「底图样式」插件 ---------- */

  segEl.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-tile]');
    if (!btn) return;
    var style = btn.getAttribute('data-tile');
    if (style === state.tile) return;
    state.tile = style;
    App.els('button', segEl).forEach(function (item) {
      item.classList.toggle('is-active', item === btn);
    });
    MapKit.setTile(map, style);
    // 底图坐标系变化（GCJ / WGS 对齐）需重绘校园矢量
    if (state.selectedId === 'hbnu') loadHbnuVector();
    else showGeneric(App.store.byId(state.selectedId));
  });

  /* ---------- 学校列表与切换 ---------- */

  function setTitle(uni, hint) {
    titleEl.textContent = uni ? uni.name : '数字驾驶舱';
    subtitleEl.textContent = hint;
  }

  function load(id) {
    ensureMap();
    state.selectedId = id;
    var uni = App.store.byId(id);
    if (!uni) return;

    campusLayer.clearLayers();
    infoEl.innerHTML = '';
    hideFoodPanel();

    if (id === 'hbnu') {
      setTitle(uni, '校园实景底图 · 校园矢量图层（道路 / 宿舍 / 教学楼 / 食堂 / 运动场）');
      showSchoolInfo(uni, '<span class="poi-chip">已叠加校园矢量</span>');
      loadHbnuVector();
    } else {
      setTitle(uni, '校园实景底图 · 校园范围按面积估算');
      showGeneric(uni);
      showSchoolInfo(uni);
      renderLayerList();
    }
    renderList();
  }

  function renderList() {
    var keyword = state.keyword.toLowerCase();
    var items = DB.universities
      .filter(function (u) {
        return !keyword || (u.name + u.city).toLowerCase().indexOf(keyword) >= 0;
      })
      .map(function (u) {
        var active = u.id === state.selectedId ? ' is-active' : '';
        return (
          '<button type="button" class="campus-item' + active + '" data-id="' + u.id + '">' +
          '  <span class="ci-dot"></span>' +
          '  <span class="ci-name">' + App.esc(u.name) + '</span>' +
          (u.id === 'hbnu' ? '<span class="ci-tag tag is-985">矢量</span>' : '') +
          '</button>'
        );
      });
    listEl.innerHTML = items.join('') || '<p class="note">未找到匹配学校</p>';
  }

  listEl.addEventListener('click', function (event) {
    var item = event.target.closest('[data-id]');
    if (item) load(item.getAttribute('data-id'));
  });

  filterInput.addEventListener('input', function () {
    state.keyword = filterInput.value.trim();
    renderList();
  });

  /* ---------- 点击底图空白：恢复学校概况 ---------- */

  function bindMapClick() {
    map.on('click', function () {
      var uni = App.store.byId(state.selectedId);
      if (!uni) return;
      clearHighlight();
      hideFoodPanel();
      showSchoolInfo(uni, state.selectedId === 'hbnu' ? '<span class="poi-chip">已叠加校园矢量</span>' : '');
    });
  }

  /* ---------- 启动 ---------- */

  renderList();
  load(state.selectedId);
  bindMapClick();

  // 插件栏展开/折叠后地图容器尺寸可能变化
  window.addEventListener('resize', function () {
    if (map) window.setTimeout(function () { map.invalidateSize(); }, 200);
  });
})();
