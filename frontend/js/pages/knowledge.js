/**
 * 知识图谱页：高校 — 学科 — 城市 — 产业 四类实体
 */
(function () {
  App.renderHeader('knowledge-graph.html');

  var DB = App.DB;

  var TYPE_OPTIONS = [
    { name: '高校', color: '#1d4ed8' },
    { name: '学科', color: '#7c3aed' },
    { name: '城市', color: '#0d9488' },
    { name: '产业', color: '#f59e0b' },
  ];

  var INDUSTRY = {
    武汉市: ['光电子信息', '汽车制造', '生物医药'],
    荆州市: ['石油装备', '农产品加工'],
    宜昌市: ['清洁能源', '精细化工'],
  };

  var state = { keyword: '', selectedNodeId: null, activeTypes: ['高校', '学科', '城市', '产业'] };

  /* ---------- 构建实体 ---------- */

  function colorOf(type) {
    for (var i = 0; i < TYPE_OPTIONS.length; i += 1) {
      if (TYPE_OPTIONS[i].name === type) return TYPE_OPTIONS[i].color;
    }
    return '#64748b';
  }

  function buildNodes() {
    var nodes = [];

    DB.universities.forEach(function (u) {
      nodes.push({
        id: 'u-' + u.id,
        name: u.name,
        category: '高校',
        symbolSize: 22 + Math.min(10, u.aPlus * 3),
        value: u.aPlus,
        meta: { type: '高校', refId: u.id, city: u.city, level: u.level, aPlus: u.aPlus },
      });
    });

    DB.disciplines.forEach(function (d) {
      nodes.push({
        id: 'd-' + d.id,
        name: d.discipline,
        category: '学科',
        symbolSize: 20,
        value: 1,
        meta: { type: '学科', refId: d.id, universityId: d.universityId, grade: d.grade, code: d.code },
      });
    });

    var citySeen = {};
    DB.universities.forEach(function (u) {
      if (citySeen[u.city]) return;
      citySeen[u.city] = true;
      nodes.push({
        id: 'c-' + u.city,
        name: u.city,
        category: '城市',
        symbolSize: 32,
        value: 1,
        meta: { type: '城市', refId: u.city },
      });
    });

    Object.keys(INDUSTRY).forEach(function (city) {
      INDUSTRY[city].forEach(function (name) {
        nodes.push({
          id: 'i-' + city + '-' + name,
          name: name,
          category: '产业',
          symbolSize: 22,
          value: 1,
          meta: { type: '产业', refId: name, city: city },
        });
      });
    });

    return nodes;
  }

  function buildLinks() {
    var links = [];

    DB.disciplines.forEach(function (d) {
      links.push({ source: 'd-' + d.id, target: 'u-' + d.universityId, value: 2, relation: '承建' });
    });

    DB.universities.forEach(function (u) {
      links.push({ source: 'u-' + u.id, target: 'c-' + u.city, value: 1, relation: '坐落于' });
    });

    Object.keys(INDUSTRY).forEach(function (city) {
      INDUSTRY[city].forEach(function (name) {
        links.push({ source: 'c-' + city, target: 'i-' + city + '-' + name, value: 1, relation: '主导产业' });
      });
    });

    return links;
  }

  var nodes = buildNodes();
  var links = buildLinks();

  function nodeById(id) {
    for (var i = 0; i < nodes.length; i += 1) {
      if (nodes[i].id === id) return nodes[i];
    }
    return null;
  }

  function degreeOf(id) {
    var count = 0;
    links.forEach(function (link) {
      if (link.source === id || link.target === id) count += 1;
    });
    return count;
  }

  function neighborsOf(id) {
    var result = [];
    links.forEach(function (link) {
      var otherId = null;
      if (link.source === id) otherId = link.target;
      else if (link.target === id) otherId = link.source;
      if (!otherId) return;
      var node = nodeById(otherId);
      if (node) result.push({ node: node, relation: link.relation });
    });
    return result.slice(0, 12);
  }

  /* ---------- 渲染 ---------- */

  function renderStats() {
    var cityCount = 0;
    var industryCount = 0;
    nodes.forEach(function (node) {
      if (node.category === '城市') cityCount += 1;
      if (node.category === '产业') industryCount += 1;
    });

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">实体总数</span>' +
      '  <strong class="stat-value">' + nodes.length + '</strong>' +
      '  <span class="stat-hint">' + state.activeTypes.length + ' 类实体参与建模</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">关系数量</span>' +
      '  <strong class="stat-value">' + links.length + '</strong>' +
      '  <span class="stat-hint">承建 / 坐落 / 产业关联</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">覆盖城市</span>' +
      '  <strong class="stat-value">' + cityCount + '</strong>' +
      '  <span class="stat-hint">湖北省内已收录高校的城市</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">产业节点</span>' +
      '  <strong class="stat-value">' + industryCount + '</strong>' +
      '  <span class="stat-hint">城市主导产业（演示数据）</span>' +
      '</div>';
  }

  function renderTypeFilter() {
    document.getElementById('type-filter').innerHTML = TYPE_OPTIONS.map(function (type) {
      var active = state.activeTypes.indexOf(type.name) >= 0;
      return (
        '<button type="button" class="type-chip' + (active ? ' is-active' : '') + '" data-type="' + type.name + '"' +
        (active ? ' style="border-color:' + type.color + ';color:' + type.color + ';background:' + type.color + '14"' : '') +
        '><i class="type-dot" style="background:' + type.color + '"></i>' + type.name + '</button>'
      );
    }).join('');
  }

  document.getElementById('type-filter').addEventListener('click', function (event) {
    var chip = event.target.closest('[data-type]');
    if (!chip) return;
    var type = chip.getAttribute('data-type');
    var index = state.activeTypes.indexOf(type);
    if (index >= 0) {
      if (state.activeTypes.length === 1) return;
      state.activeTypes.splice(index, 1);
    } else {
      state.activeTypes.push(type);
    }
    renderAll();
  });

  function visibleNodes() {
    return nodes.filter(function (node) { return state.activeTypes.indexOf(node.category) >= 0; });
  }

  function renderEntityList() {
    document.getElementById('entity-list').innerHTML = visibleNodes()
      .map(function (node) {
        var active = state.selectedNodeId === node.id;
        return (
          '<button type="button" class="list-row' + (active ? ' is-active' : '') + '" data-node="' + App.esc(node.id) + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(node.name) + '</span>' +
          '    <span class="row-sub">' + node.category + '</span>' +
          '  </span>' +
          '  <span class="entity-degree mono">' + degreeOf(node.id) + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  document.getElementById('entity-list').addEventListener('click', function (event) {
    var row = event.target.closest('[data-node]');
    if (!row) return;
    selectNode(row.getAttribute('data-node'));
  });

  var graphChart = null;

  function renderGraph() {
    if (graphChart && !graphChart.isDisposed()) graphChart.dispose();

    var ids = {};
    var visible = visibleNodes();
    visible.forEach(function (node) { ids[node.id] = true; });

    var graphNodes = visible.map(function (node) {
      var size = node.symbolSize;
      if (state.selectedNodeId === node.id) size *= 1.35;
      else if (state.keyword && node.name.indexOf(state.keyword.trim()) >= 0) size *= 1.25;
      return Object.assign({}, node, { symbolSize: size });
    });

    var graphLinks = links.filter(function (link) {
      return ids[link.source] && ids[link.target];
    });

    graphChart = Charts.network(document.getElementById('graph'), {
      nodes: graphNodes,
      links: graphLinks,
      categories: TYPE_OPTIONS,
      height: 540,
      repulsion: 360,
      onNodeClick: function (node) { selectNode(node.id); },
    });
  }

  function renderArchive() {
    var box = document.getElementById('archive');
    var node = state.selectedNodeId ? nodeById(state.selectedNodeId) : null;

    if (!node) {
      box.innerHTML = '<p class="note">点击图谱节点或左侧列表查看实体档案</p>';
      document.getElementById('detail-btn').classList.remove('is-visible');
      return;
    }

    var color = colorOf(node.category);
    var neighbors = neighborsOf(node.id);

    box.innerHTML =
      '<div class="entity-head">' +
      '  <span class="tag" style="background:' + color + '18;color:' + color + '">' + node.category + '</span>' +
      '  <h3>' + App.esc(node.name) + '</h3>' +
      '</div>' +
      '<dl class="entity-meta">' +
      '  <div><dt>关联实体</dt><dd class="mono">' + neighbors.length + '</dd></div>' +
      '  <div><dt>关系强度</dt><dd class="mono">' + degreeOf(node.id) + '</dd></div>' +
      '</dl>' +
      '<div class="archive-divider"></div>' +
      '<div class="archive-title">关联关系</div>' +
      '<div class="list">' +
      (neighbors.length
        ? neighbors
            .map(function (item) {
              return (
                '<div class="list-row neighbor-row">' +
                '  <span class="row-main">' +
                '    <span class="row-title">' + App.esc(item.node.name) + '</span>' +
                '    <span class="row-sub">' + item.relation + '</span>' +
                '  </span>' +
                '  <span class="tag is-ghost">' + item.node.category + '</span>' +
                '</div>'
              );
            })
            .join('')
        : '<p class="note">该实体暂无关联</p>') +
      '</div>' +
      (node.category === '高校'
        ? '<a id="detail-btn" class="btn is-primary is-sm detail-btn is-visible" href="university.html?id=' +
          encodeURIComponent(node.meta.refId) + '">查看高校详情</a>'
        : '<a id="detail-btn" class="detail-btn"></a>');
  }

  function selectNode(id) {
    state.selectedNodeId = id;
    renderEntityList();
    renderGraph();
    renderArchive();
  }

  /* ---------- 检索 ---------- */

  var input = document.getElementById('search-input');
  var suggestionBox = document.getElementById('search-suggestions');

  input.addEventListener('input', function () {
    state.keyword = input.value;
    var kw = state.keyword.trim().toLowerCase();
    if (!kw) {
      suggestionBox.classList.remove('is-open');
      renderGraph();
      return;
    }
    var matches = nodes
      .filter(function (node) { return node.name.toLowerCase().indexOf(kw) >= 0; })
      .slice(0, 8);

    suggestionBox.innerHTML = matches
      .map(function (node) {
        return (
          '<li data-node="' + App.esc(node.id) + '">' +
          '<span class="sug-label">' + App.esc(node.name) + '</span>' +
          '<span class="sug-sub">' + node.category + '</span></li>'
        );
      })
      .join('');
    suggestionBox.classList.toggle('is-open', matches.length > 0);
    renderGraph();
  });

  input.addEventListener('blur', function () {
    window.setTimeout(function () { suggestionBox.classList.remove('is-open'); }, 150);
  });

  suggestionBox.addEventListener('mousedown', function (event) {
    var li = event.target.closest('li');
    if (!li) return;
    event.preventDefault();
    input.value = li.querySelector('.sug-label').textContent;
    suggestionBox.classList.remove('is-open');
    selectNode(li.getAttribute('data-node'));
  });

  /* ---------- 意向专业推荐 ---------- */

  var interestInput = document.getElementById('interest-input');
  var interestList = document.getElementById('interest-list');
  var interestEmpty = document.getElementById('interest-empty');

  interestInput.addEventListener('input', function () {
    var keyword = interestInput.value.trim().toLowerCase();
    if (!keyword) {
      interestList.innerHTML = '';
      interestEmpty.style.display = 'none';
      return;
    }
    var matched = DB.disciplines.filter(function (d) {
      return (d.discipline + d.category + d.code).toLowerCase().indexOf(keyword) >= 0;
    });

    interestEmpty.style.display = matched.length ? 'none' : '';
    interestList.innerHTML = matched
      .map(function (item) {
        return (
          '<a class="list-row" href="university.html?id=' + encodeURIComponent(item.universityId) + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(item.discipline) + '</span>' +
          '    <span class="row-sub">' + App.esc(item.university) + ' · ' + item.category + ' · ' + item.code + '</span>' +
          '  </span>' +
          '  <span class="grade-badge" style="color:' + App.gradeColor(item.grade) + '">' + item.grade + '</span>' +
          '</a>'
        );
      })
      .join('');
  });

  /* ---------- 初始化 ---------- */

  function renderAll() {
    renderStats();
    renderTypeFilter();
    renderEntityList();
    renderGraph();
    renderArchive();
  }

  renderAll();
  selectNode('u-' + DB.universities[0].id);
})();
