/**
 * Leaflet 地图封装（window.MapKit）
 *
 * 提供底图创建、聚合标注、热力图、等时圈三类图层的高层接口，
 * 页面只关心数据，不直接操作 Leaflet 细节。
 */
(function () {
  var TILES = {
    amap: {
      url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      options: { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' },
    },
    amapSatellite: {
      url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      options: { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' },
    },
    osm: {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: { maxZoom: 19, attribution: '© OpenStreetMap contributors' },
    },
  };

  var STYLE_MAP = {
    '985': { size: 22, color: '#1d4ed8' },
    '211': { size: 19, color: '#0d9488' },
    省重点: { size: 17, color: '#7c3aed' },
    省属: { size: 15, color: '#64748b' },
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
    setTile(map, opts.tileStyle || 'amap');
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    window.setTimeout(function () { map.invalidateSize(); }, 200);
    return map;
  }

  function setTile(map, style) {
    if (map.__tileLayer) map.removeLayer(map.__tileLayer);
    var config = TILES[style] || TILES.amap;
    map.__tileLayer = L.tileLayer(config.url, config.options).addTo(map);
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

    return {
      update: function (points, activeId) {
        group.clearLayers();
        markers = {};
        (points || []).forEach(function (point) {
          if (!isFinite(point.lng) || !isFinite(point.lat)) return;
          var latlng = window.Geo.toLeaflet(point.lng, point.lat, point.convert !== false);
          var style = styleOf(point.level, point);
          var marker = L.marker(latlng, {
            icon: createIcon(point),
            title: point.name,
            riseOnHover: true,
            zIndexOffset: (point.level || '').indexOf('985') >= 0 ? 400 : 200,
          });
          marker.bindTooltip(point.name || point.title || '', {
            direction: 'top',
            offset: [0, -style.size / 2 - 4],
            className: 'uni-tooltip',
          });
          marker.on('click', function () {
            if (opts.onSelect) opts.onSelect(point);
          });
          markers[String(point.id)] = marker;
          group.addLayer(marker);
        });
        highlight(activeId);
      },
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
            var ll = window.Geo.toLeaflet(p.lng, p.lat, p.convert !== false);
            return [ll[0], ll[1], p.weight === undefined ? 0.8 : p.weight];
          });
        layer = L.heatLayer(latlngs, {
          radius: 34,
          blur: 22,
          maxZoom: 12,
          minOpacity: 0.22,
          gradient: {
            0.2: '#4f46e5',
            0.45: '#1d4ed8',
            0.65: '#0d9488',
            0.82: '#f59e0b',
            1.0: '#dc2626',
          },
        }).addTo(map);
      },
      remove: remove,
    };
  }

  /** 等时圈图层（按平均车速估算） */
  function isochrone(map, opts) {
    opts = opts || {};
    var COLORS = ['#f59e0b', '#0d9488', '#1d4ed8'];
    var layers = [];

    function clear() {
      layers.forEach(function (layer) { map.removeLayer(layer); });
      layers = [];
    }

    return {
      update: function (center, times, speed) {
        clear();
        if (!center) return;
        var latlng = window.Geo.toLeaflet(center.lng, center.lat, center.convert !== false);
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
            fillColor: '#1d4ed8',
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
