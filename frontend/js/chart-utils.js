/**
 * ECharts 封装（window.Charts）：统一配色、tooltip、自适应
 */
(function () {
  var PALETTE = ['#1d4ed8', '#0d9488', '#f59e0b', '#7c3aed', '#0891b2', '#dc2626'];

  var TOOLTIP = {
    backgroundColor: 'rgba(15,23,42,.92)',
    borderWidth: 0,
    padding: [8, 12],
    textStyle: { color: '#fff', fontSize: 12 },
  };

  var instances = [];

  function init(el, height) {
    if (height) el.style.height = height + 'px';
    var chart = echarts.init(el);
    instances.push(chart);
    return chart;
  }

  function watchResize() {
    window.addEventListener('resize', function () {
      instances.forEach(function (chart) {
        if (!chart.isDisposed()) chart.resize();
      });
    });
  }

  function categoryAxis(data) {
    return {
      type: 'category',
      data: data,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#8894a8', fontSize: 11, interval: 0, hideOverlap: true },
    };
  }

  function valueAxis() {
    return {
      type: 'value',
      splitLine: { lineStyle: { color: '#eef2f8' } },
      axisLabel: { color: '#8894a8', fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    };
  }

  /** 柱状图 */
  function bar(el, opts) {
    var chart = init(el, opts.height || 280);
    var multi = opts.series.length > 1;
    chart.setOption({
      color: PALETTE,
      grid: { left: 8, right: 14, top: multi ? 34 : 16, bottom: 4, containLabel: true },
      tooltip: Object.assign({ trigger: 'axis', axisPointer: { type: 'shadow' } }, TOOLTIP, {
        valueFormatter: function (value) { return value + (opts.unit || ''); },
      }),
      legend: multi
        ? {
            top: 0, right: 0, icon: 'roundRect', itemWidth: 9, itemHeight: 9, itemGap: 12,
            textStyle: { color: '#64748b', fontSize: 11 },
          }
        : { show: false },
      xAxis: opts.horizontal
        ? Object.assign(valueAxis(), { splitLine: { show: false } })
        : categoryAxis(opts.categories),
      yAxis: opts.horizontal ? categoryAxis(opts.categories) : valueAxis(),
      series: opts.series.map(function (item, index) {
        return {
          name: item.name,
          type: 'bar',
          data: item.data,
          barMaxWidth: opts.maxBarWidth || 22,
          itemStyle: {
            color: item.color || PALETTE[index % PALETTE.length],
            borderRadius: opts.horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0],
          },
          label: opts.showLabel
            ? {
                show: true,
                position: opts.horizontal ? 'right' : 'top',
                fontSize: 10.5,
                color: '#475569',
                formatter: function (p) { return p.value + (opts.unit || ''); },
              }
            : { show: false },
        };
      }),
    });
    return chart;
  }

  /** 雷达图 */
  function radar(el, opts) {
    var chart = init(el, opts.height || 280);
    var showLegend = opts.showLegend !== false;

    function hexToRgba(hex, alpha) {
      var bigint = parseInt(hex.replace('#', ''), 16);
      return (
        'rgba(' + ((bigint >> 16) & 255) + ',' + ((bigint >> 8) & 255) + ',' + (bigint & 255) + ',' + alpha + ')'
      );
    }

    chart.setOption({
      color: PALETTE,
      tooltip: TOOLTIP,
      legend: showLegend
        ? {
            bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: 14,
            textStyle: { color: '#64748b', fontSize: 11 },
          }
        : { show: false },
      radar: {
        indicator: opts.indicators,
        radius: '62%',
        center: ['50%', showLegend ? '47%' : '52%'],
        splitNumber: 4,
        axisName: { color: '#64748b', fontSize: 11 },
        axisLine: { lineStyle: { color: '#e6ecf6' } },
        splitLine: { lineStyle: { color: '#e6ecf6' } },
        splitArea: { areaStyle: { color: ['rgba(248,250,255,.9)', 'rgba(255,255,255,0)'] } },
      },
      series: [
        {
          type: 'radar',
          symbolSize: 4,
          emphasis: { lineStyle: { width: 3 } },
          data: opts.values.map(function (item, index) {
            var color = item.color || PALETTE[index % PALETTE.length];
            return {
              name: item.name,
              value: item.data,
              lineStyle: { width: 2, color: color },
              itemStyle: { color: color },
              areaStyle: { color: hexToRgba(color, 0.14) },
            };
          }),
        },
      ],
    });
    return chart;
  }

  /** 力导向关系图 */
  function network(el, opts) {
    var chart = init(el, opts.height || 460);
    var categoryNames = opts.categories.map(function (c) { return c.name; });

    function categoryColor(index) {
      return (opts.categories[index] && opts.categories[index].color) || PALETTE[index % PALETTE.length];
    }

    var nodes = opts.nodes.map(function (node) {
      var categoryIndex = categoryNames.indexOf(node.category);
      if (categoryIndex < 0) categoryIndex = 0;
      return {
        id: String(node.id),
        name: node.name,
        category: categoryIndex,
        value: node.value === undefined ? 1 : node.value,
        symbolSize: node.symbolSize || 26,
        meta: node.meta,
        itemStyle: {
          color: categoryColor(categoryIndex),
          borderColor: '#fff',
          borderWidth: 1.5,
          shadowBlur: 8,
          shadowColor: 'rgba(15,23,42,.14)',
        },
        label: { fontSize: node.symbolSize > 30 ? 12 : 10.5 },
      };
    });

    chart.setOption({
      color: PALETTE,
      tooltip: Object.assign({}, TOOLTIP, {
        formatter: function (params) {
          if (params.dataType === 'edge') {
            return (params.data.sourceName || '') + ' — ' + (params.data.targetName || '') + '<br/>权重 ' + (params.data.value || '');
          }
          return params.name + '<br/>类别：' + (categoryNames[params.data.category] || '—');
        },
      }),
      legend:
        opts.showLegend !== false && categoryNames.length
          ? [
              {
                data: categoryNames, bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: 14,
                textStyle: { color: '#64748b', fontSize: 11 },
              },
            ]
          : [{ show: false }],
      series: [
        {
          type: 'graph',
          layout: opts.layout || 'force',
          roam: true,
          draggable: true,
          data: nodes,
          links: opts.links.map(function (link) {
            return Object.assign({}, link, {
              source: String(link.source),
              target: String(link.target),
              lineStyle: { width: Math.min(4, 0.6 + (link.value || 1) / 40) },
            });
          }),
          categories: categoryNames.map(function (name, index) {
            return { name: name, itemStyle: { color: categoryColor(index) } };
          }),
          force: {
            repulsion: opts.repulsion || 320,
            edgeLength: [60, (opts.edgeLength || 110) * 1.6],
            gravity: 0.08,
            friction: 0.16,
          },
          label: { show: true, position: 'right', color: '#334155', fontSize: 11 },
          labelLayout: { hideOverlap: true },
          lineStyle: { color: 'source', curveness: 0.12, opacity: 0.38 },
          emphasis: {
            focus: 'adjacency',
            lineStyle: { width: 2.6, opacity: 0.85 },
            label: { fontWeight: 'bold' },
          },
        },
      ],
    });

    if (opts.onNodeClick) {
      chart.on('click', function (params) {
        if (params && params.dataType === 'node') opts.onNodeClick(params.data);
      });
    }
    return chart;
  }

  /** 时间趋势图 */
  function timeline(el, opts) {
    var chart = init(el, opts.height || 280);
    var multi = opts.series.length > 1;

    function gradient(color) {
      return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: color + '33' },
        { offset: 1, color: color + '00' },
      ]);
    }

    chart.setOption({
      color: PALETTE,
      grid: { left: 8, right: 16, top: multi ? 34 : 18, bottom: 6, containLabel: true },
      tooltip: Object.assign({ trigger: 'axis' }, TOOLTIP, {
        valueFormatter: function (value) { return value + (opts.unit || ''); },
      }),
      legend: multi
        ? {
            top: 0, right: 0, icon: 'roundRect', itemWidth: 9, itemHeight: 9, itemGap: 12,
            textStyle: { color: '#64748b', fontSize: 11 },
          }
        : { show: false },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: opts.categories,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { show: false },
        axisLabel: { color: '#8894a8', fontSize: 11 },
      },
      yAxis: valueAxis(),
      series: opts.series.map(function (item, index) {
        var color = item.color || PALETTE[index % PALETTE.length];
        return {
          name: item.name,
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: opts.categories.length <= 12,
          data: item.data,
          lineStyle: { width: 2.4, color: color },
          itemStyle: { color: color, borderColor: '#fff', borderWidth: 1.5 },
          areaStyle: item.area === false ? undefined : { color: gradient(color) },
          emphasis: { focus: 'series' },
        };
      }),
    });
    return chart;
  }

  watchResize();

  /** 环形占比图 */
  function pie(el, opts) {
    var chart = init(el, opts.height || 280);
    chart.setOption({
      color: PALETTE,
      tooltip: Object.assign({ trigger: 'item' }, TOOLTIP, {
        formatter: '{b}<br/>{c}（{d}%）',
      }),
      legend: opts.showLegend === false
        ? { show: false }
        : {
            orient: opts.orient || 'vertical', right: opts.legendRight || 10,
            top: 'middle', icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: 8,
            textStyle: { color: '#64748b', fontSize: 11 },
          },
      series: [
        {
          type: 'pie',
          radius: ['46%', '72%'],
          center: ['38%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 6 },
          label: { show: false },
          emphasis: { label: { show: false }, scaleSize: 4 },
          data: opts.data,
        },
      ],
    });
    return chart;
  }

  window.Charts = { init: init, bar: bar, radar: radar, network: network, timeline: timeline, pie: pie };
})();
