/**
 * 校园实景模块：已融合进数字驾驶舱页面（dashboard.html #campus 区块）
 * - 左上角「更改校园实景」面板选学校，影像实景视图
 * - 湖北师范大学（hbnu）：额外叠加校园矢量图层（道路/宿舍/教学楼/食堂/运动场）
 * - 其他高校：按校园面积估算的范围圈 + 信息卡
 */
(function () {
  var DB = App.DB;
  var state = { selectedId: 'hbnu', keyword: '' };

  var mapBox = document.getElementById('campus-map');
  var hintEl = document.getElementById('campus-hint');
  var infoEl = document.getElementById('campus-info');
  var listEl = document.getElementById('campus-list');
  var filterInput = document.getElementById('campus-filter');
  var foldBtn = document.getElementById('campus-fold');
  var panelEl = document.getElementById('campus-panel');

  /* ---------- 折叠 ---------- */
  foldBtn.addEventListener('click', function () {
    panelEl.classList.toggle('is-folded');
    foldBtn.textContent = panelEl.classList.contains('is-folded') ? '+' : '−';
  });

  /* ---------- 影像地图（惰性初始化） ---------- */

  var map = null;
  var campusLayer = L.layerGroup();
  var hbnuGroups = null;   // 湖北师大矢量图层组 {名称: L.geoJSON}
  var hbnuControl = null;  // 矢量图层勾选控件

  function ensureMap() {
    if (map) return;
    map = MapKit.create(mapBox, { center: [30.9, 112.4], zoom: 7, minZoom: 5 });
    campusLayer.addTo(map);
  }

  function clearHbnu() {
    if (hbnuControl) {
      map.removeControl(hbnuControl);
      hbnuControl = null;
    }
    if (hbnuGroups) {
      Object.keys(hbnuGroups).forEach(function (name) {
        map.removeLayer(hbnuGroups[name]);
      });
      hbnuGroups = null;
    }
  }

  /* ---------- 湖北师范大学：叠加校园矢量图层 ---------- */

  var HBNU_LAYERS = [
    { name: '道路', url: 'campus-web/road.geojson', style: { color: '#ff7700', weight: 3 } },
    { name: '宿舍', url: 'campus-web/dormitory.geojson', style: { color: '#ff6666', fillColor: '#ffaaaa', fillOpacity: 0.6 } },
    { name: '教学楼', url: 'campus-web/TeachingBuildings.geojson', style: { color: '#22aa22', fillColor: '#99ee99', fillOpacity: 0.6 } },
    { name: '食堂', url: 'campus-web/DiningHall.geojson', style: { color: '#dddd22', fillColor: '#ffff99', fillOpacity: 0.6 } },
    { name: '运动场', url: 'campus-web/SportsGround.geojson', style: { color: '#4488dd', fillColor: '#88bbee', fillOpacity: 0.6 } },
  ];

  function loadHbnuVector() {
    clearHbnu();
    hbnuGroups = {};
    var pending = HBNU_LAYERS.length;
    var boundsAll = null;

    HBNU_LAYERS.forEach(function (cfg) {
      fetch(cfg.url)
        .then(function (res) { return res.json(); })
        .then(function (data) {
          var group = L.geoJSON(data, {
            style: cfg.style,
            // geojson 为 WGS-84，高德底图下做正向 GCJ 校正，WGS 底图直出
            coordsToLatLng: function (coords) {
              return window.Geo.wgsToLeaflet(coords[0], coords[1], map.__gcj);
            },
            onEachFeature: function (feature, layer) {
              var p = feature.properties || {};
              var name = p.Name || p.name || '未命名';
              var area = p.Area != null ? p.Area : (p.area != null ? p.area : '—');
              layer.bindPopup('<b>名称：</b>' + App.esc(name) + '<br><b>面积：</b>' + area + ' ㎡');
              layer.bindTooltip(name, { sticky: true, direction: 'top' });
            },
          }).addTo(map);

          hbnuGroups[cfg.name] = group;
          try {
            var b = group.getBounds();
            boundsAll = boundsAll ? boundsAll.extend(b) : b;
          } catch (err) { /* 空图层无 bounds */ }

          pending -= 1;
          if (!pending) {
            // 矢量图层就绪后显示勾选控件
            hbnuControl = L.control.layers(null, hbnuGroups, {
              position: 'topright',
              collapsed: false,
            }).addTo(map);
            if (boundsAll) map.flyToBounds(boundsAll.pad(0.35), { maxZoom: 17, duration: 1.2 });
          }
        })
        .catch(function (err) {
          console.error('校园图层加载失败：' + cfg.url, err);
          pending -= 1;
        });
    });
  }

  /* ---------- 其他高校：范围圈 + 信息卡 ---------- */

  function showGeneric(uni) {
    clearHbnu();
    campusLayer.clearLayers();
    var latlng = window.Geo.toLeaflet(uni.lng, uni.lat, map.__gcj);

    // 校园面积（亩）→ 等效圆半径（米）
    var radius = Math.max(300, Math.sqrt((uni.area || 1000) * 666.7 / Math.PI));

    L.circle(latlng, {
      radius: radius,
      color: '#1d4ed8',
      weight: 2,
      fillColor: '#1d4ed8',
      fillOpacity: 0.15,
    }).addTo(campusLayer);

    L.marker(latlng)
      .bindTooltip(uni.name, { className: 'uni-tooltip', direction: 'top' })
      .addTo(campusLayer);

    map.flyTo(latlng, 15, { duration: 1.2 });

    infoEl.innerHTML =
      '<h4>' + App.esc(uni.name) + '</h4>' +
      '<div class="info-row"><span>层次</span><b>' + App.levelShort(uni.level) + ' · ' + uni.type + '</b></div>' +
      '<div class="info-row"><span>校园面积</span><b>' + App.formatNumber(uni.area) + ' 亩</b></div>' +
      '<div class="info-row"><span>在校学生</span><b>' + App.formatNumber(uni.students) + ' 人</b></div>' +
      '<div class="info-row"><span>地址</span><b style="text-align:right">' + App.esc(uni.address) + '</b></div>' +
      '<div class="info-row" style="padding-top:8px"><a href="university.html?id=' + encodeURIComponent(uni.id) + '" style="color:var(--c-primary);font-weight:600">查看该校档案 →</a></div>';

    hintEl.textContent = uni.name + ' · 影像实景（校园范围按 ' + App.formatNumber(uni.area) + ' 亩估算）';
    hintEl.classList.remove('is-hidden');
    infoEl.classList.remove('is-hidden');
  }

  /* ---------- 学校列表与切换 ---------- */

  function load(id) {
    state.selectedId = id;
    var uni = App.store.byId(id);
    if (!uni) return;

    campusLayer.clearLayers();
    infoEl.classList.add('is-hidden');
    hintEl.classList.add('is-hidden');

    if (id === 'hbnu') {
      hintEl.textContent = '湖北师范大学 · 影像实景 + 校园矢量图层（右上角可勾选道路/宿舍/教学楼/食堂/运动场）';
      hintEl.classList.remove('is-hidden');
      loadHbnuVector();
    } else {
      showGeneric(uni);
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

  renderList();
  load(state.selectedId);
})();
