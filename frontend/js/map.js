/**
 * Leaflet 地图封装（window.MapKit）
 *
 * 底图源：高德（GCJ-02，默认，免 key）/ Esri 卫星 / OSM（均免 key）；
 * 天地图需要"浏览器端"类型的 tk（console.tianditu.gov.cn 申请），key 无效时自动降级。
 * 切换底图时自动标记 map.__gcj：项目数据统一 WGS-84，
 * 高德底图下绘制时自动做 WGS-84 → GCJ-02 正向偏移校正，其余底图直出。
 */
(function () {
  // 天地图 key：必须是天地图控制台申请的 tk，高德/其他平台的 key 用在这里会 403
  var TDT_KEY = '65f9ae09b1fc2dc143e1276b081e961f';

  function tdtLayer(type) {
    return L.tileLayer(
      'https://t{s}.tianditu.gov.cn/DataServer?T=' + type + '&x={x}&y={y}&l={z}&tk=' + TDT_KEY,
      {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        maxZoom: 18,
        attribution: '高德',
      },
    );
  }

  function amapLayer(styleId) {
    return L.tileLayer(
      'https://webst0{s}.is.autonavi.com/appmaptile?style=' + styleId + '&x={x}&y={y}&z={z}',
      { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' },
    );
  }

  function esriLayer(path) {
    return L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/' + path + '/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18, attribution: '© Esri' },
    );
  }

  var TILES = {
    // 默认：高德卫星影像（无需 key，国内访问快；GCJ-02，数据绘制时自动偏移校正）
    amapSat: { name: '卫星影像', gcj: true, layers: function () { return [amapLayer('6')]; } },
    // 高德标准矢量（线划 + 中文注记）
    amapVec: { name: '标准地图', gcj: true, layers: function () { return [amapLayer('7')]; } },
    // Esri 全球卫星影像 + 地名注记（WGS-84 对齐，无需 key）
    esriImg: {
      name: '影像底图',
      layers: function () {
        return [
          esriLayer('World_Imagery'),
          esriLayer('Reference/World_Boundaries_and_Places'),
        ];
      },
    },
    // 天地图影像（影像 + 影像注记）
    tdtImg: { name: '天地图影像', layers: function () { return [tdtLayer('img_w'), tdtLayer('cia_w')]; } },
    // 天地图矢量（矢量线划 + 矢量注记）
    tdtVec: { name: '天地图矢量', layers: function () { return [tdtLayer('vec_w'), tdtLayer('cva_w')]; } },
    osm: {
      name: 'OSM',
      layers: function () {
        return [
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors',
          }),
        ];
      },
    },
  };

  var STYLE_MAP = {
    '985': { size: 22, color: '#0071e3' },
    '211': { size: 19, color: '#34c759' },
    省重点: { size: 17, color: '#af52de' },
    省属: { size: 15, color: '#8e8e93' },
  };

  function styleOf(level, point) {
    var preset;
    level = level || '';
    if (level.indexOf('985') >= 0) preset = STYLE_MAP['985'];
    else if (level.indexOf('211') >= 0) preset = STYLE_MAP['211'];
    else if (level.indexOf('省重点') >= 0) preset = STYLE_MAP['省重点'];
    else preset = STYLE_MAP['省属'];
    return {
      size: (point && point.size) || preset.size,
      color: (point && point.color) || preset.color,
    };
  }

  function createIcon(point, convert) {
    var style = styleOf(point.level, point);
    return L.divIcon({
      className: 'uni-marker',
      html: '<span class="uni-dot" style="width:' + style.size + 'px;height:' + style.size + 'px;background:' + style.color + '"></span>',
      iconSize: [style.size, style.size],
      iconAnchor: [style.size / 2, style.size / 2],
    });
  }

  /** 创建地图实例 */
  function create(el, opts) {
    opts = opts || {};
    var map = L.map(el, {
      center: opts.center || [30.59, 114.28],
      zoom: opts.zoom === undefined ? 8 : opts.zoom,
      minZoom: opts.minZoom === undefined ? 4 : opts.minZoom,
      maxZoom: opts.maxZoom === undefined ? 18 : opts.maxZoom,
      zoomControl: false,
      preferCanvas: true,
    });
    setTile(map, opts.tileStyle || 'amapSat');
    // 传入的 center 是 WGS-84，按当前底图坐标系校正后重新定位
    if (opts.center) {
      var c = opts.center;
      map.setView(toLatLng({ lat: c[0], lng: c[1] }, map.__gcj), opts.zoom === undefined ? 8 : opts.zoom);
    }
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    window.setTimeout(function () { map.invalidateSize(); }, 200);
    return map;
  }

  /** 切换底图（天地图底图为一组瓦片：线划 + 注记），触发 basemapchange 事件 */
  function setTile(map, style) {
    if (map.__tileGroup) map.removeLayer(map.__tileGroup);
    var config = TILES[style] || TILES.amapSat;
    map.__tileGroup = L.layerGroup(config.layers()).addTo(map);
    // 高德底图为 GCJ-02，标记后所有 WGS-84 数据绘制时自动正向偏移校正
    map.__gcj = !!config.gcj;
    attachFallback(map, style);
    map.fire('basemapchange', { style: style, name: config.name });
  }

  /**
   * 底图瓦片连续 4 次加载失败时自动降级：天地图 → Esri 影像 → OSM。
   */
  function attachFallback(map, style) {
    var next = style.indexOf('tdt') === 0 ? 'esriImg' : style === 'esriImg' ? 'osm' : style === 'amapSat' || style === 'amapVec' ? 'esriImg' : null;
    if (!next) return;
    var errors = 0;
    var fired = false;
    map.__tileGroup.getLayers().forEach(function (layer) {
      layer.on('tileerror', function () {
        if (fired) return;
        errors += 1;
        if (errors >= 4) {
          fired = true;
          setTile(map, next);
          map.fire('basemapfallback');
        }
      });
    });
  }

  /** 数据坐标(WGS-84) -> [lat, lng]；高德底图(gcj=true)时正向偏移校正 */
  function toLatLng(point, gcj) {
    return window.Geo.toLeaflet(point.lng, point.lat, gcj);
  }

  /** 聚合标注图层：update(points, activeId) 全量重建 */
  function cluster(map, opts) {
    opts = opts || {};
    var group = L.markerClusterGroup({
      maxClusterRadius: 52,
      iconCreateFunction: function (cluster) {
        var count = cluster.getChildCount();
        var size = count >= 10 ? 46 : count >= 5 ? 40 : 34;
        return L.divIcon({
          className: 'uni-cluster-wrap',
          html: '<div class="uni-cluster" style="width:' + size + 'px;height:' + size + 'px">' + count + '</div>',
          iconSize: [size, size],
        });
      },
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 13,
    });
    map.addLayer(group);

    var markers = {};

    function highlight(activeId) {
      Object.keys(markers).forEach(function (id) {
        var element = markers[id].getElement && markers[id].getElement();
        if (!element) return;
        var dot = element.querySelector('.uni-dot');
        if (dot) dot.classList.toggle('is-active', id === String(activeId));
      });
    }

    var currentPoints = [];
    var currentActive = null;
    var LABEL_ZOOM = 12;
    var labelOn = map.getZoom() >= LABEL_ZOOM;

    function update(points, activeId) {
      currentPoints = points || [];
      currentActive = activeId;
      labelOn = map.getZoom() >= LABEL_ZOOM;
      group.clearLayers();
      markers = {};
      currentPoints.forEach(function (point) {
        if (!isFinite(point.lng) || !isFinite(point.lat)) return;
        var latlng = toLatLng(point, map.__gcj);
        var style = styleOf(point.level, point);
        var marker = L.marker(latlng, {
          icon: createIcon(point),
          title: point.name,
          riseOnHover: true,
          zIndexOffset: (point.level || '').indexOf('985') >= 0 ? 400 : 200,
        });
        marker.bindTooltip(point.name || point.title || '', {
          permanent: labelOn,
          interactive: false,
          direction: labelOn ? 'right' : 'top',
          offset: labelOn ? [style.size / 2 + 3, 0] : [0, -style.size / 2 - 4],
          className: 'uni-tooltip' + (labelOn ? ' is-label' : ''),
        });
        marker.on('click', function () {
          if (opts.onSelect) opts.onSelect(point);
        });
        markers[String(point.id)] = marker;
        group.addLayer(marker);
      });
      highlight(activeId);
    }

    // 缩放到一定级别后常驻显示校名，缩小则恢复悬浮提示
    map.on('zoomend', function () {
      var next = map.getZoom() >= LABEL_ZOOM;
      if (next === labelOn) return;
      labelOn = next;
      if (currentPoints.length) update(currentPoints, currentActive);
    });

    return {
      update: update,
      highlight: highlight,
    };
  }

  /** 热力图图层 */
  function heat(map) {
    var layer = null;

    function remove() {
      if (layer) map.removeLayer(layer);
      layer = null;
    }

    return {
      setPoints: function (points, visible) {
        remove();
        if (!visible || !points || !points.length) return;
        var latlngs = points
          .filter(function (p) { return isFinite(p.lng) && isFinite(p.lat); })
          .map(function (p) {
            var ll = toLatLng(p, map.__gcj);
            return [ll[0], ll[1], p.weight === undefined ? 0.8 : p.weight];
          });
        layer = L.heatLayer(latlngs, {
          radius: 34,
          blur: 22,
          maxZoom: 12,
          minOpacity: 0.22,
          gradient: {
            0.2: '#e0b06a',
            0.45: '#d9924a',
            0.65: '#c0622c',
            0.82: '#a94b22',
            1.0: '#8c2f1e',
          },
        }).addTo(map);
      },
      remove: remove,
    };
  }

  /** 等时圈图层（按平均车速估算） */
  function isochrone(map, opts) {
    opts = opts || {};
    var COLORS = ['#d9924a', '#a94b22', '#c0622c'];
    var layers = [];

    function clear() {
      layers.forEach(function (layer) { map.removeLayer(layer); });
      layers = [];
    }

    return {
      update: function (center, times, speed) {
        clear();
        if (!center) return;
        var latlng = toLatLng(center, map.__gcj);
        var sorted = (times || [5, 10, 15]).slice().sort(function (a, b) { return b - a; });

        sorted.forEach(function (minutes, index) {
          var radius = (((speed || 30) * minutes) / 60) * 1000;
          var color = COLORS[index % COLORS.length];
          layers.push(
            L.circle(latlng, {
              radius: radius,
              color: color,
              weight: 1.6,
              opacity: 0.9,
              fillColor: color,
              fillOpacity: 0.1,
              dashArray: index === 0 ? '6 6' : '4 5',
              interactive: false,
            }).addTo(map),
          );
        });

        layers.push(
          L.circleMarker(latlng, {
            radius: 6,
            color: '#ffffff',
            weight: 2.5,
            fillColor: '#c0622c',
            fillOpacity: 1,
            interactive: false,
          }).addTo(map),
        );
      },
      clear: clear,
    };
  }

  window.MapKit = {
    create: create,
    setTile: setTile,
    cluster: cluster,
    heat: heat,
    isochrone: isochrone,
  };
})();
