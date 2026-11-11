/**
 * 学科联通页：学科 — 高校 — 城市 关系图谱
 */
(function () {
  App.renderHeader('discipline.html');

  var DB = App.DB;
  var state = { category: '', selectedId: null };

  /* ---------- 门类切换 ---------- */

  var categories = [];
  DB.disciplines.forEach(function (d) {
    if (categories.indexOf(d.category) < 0) categories.push(d.category);
  });

  var categoryBox = document.getElementById('category-switch');
  categoryBox.innerHTML =
    '<button type="button" data-value="" class="is-active">全部门类</button>' +
    categories
      .map(function (item) {
        return '<button type="button" data-value="' + item + '">' + item + '</button>';
      })
      .join('');

  categoryBox.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    state.category = button.getAttribute('data-value');
    App.els('#category-switch button').forEach(function (b) {
      b.classList.toggle('is-active', b === button);
    });
    render();
  });

  /* ---------- 数据派生 ---------- */

  function shownDisciplines() {
    if (!state.category) return DB.disciplines;
    return DB.disciplines.filter(function (d) { return d.category === state.category; });
  }

  function linkedUniversities(list) {
    var ids = {};
    list.forEach(function (d) { ids[d.universityId] = true; });
    return DB.universities.filter(function (u) { return ids[u.id]; });
  }

  function selectedDiscipline(list) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === state.selectedId) return list[i];
    }
    return list[0] || null;
  }

  /* ---------- 渲染 ---------- */

  function renderStats(list, unis) {
    var cities = {};
    unis.forEach(function (u) { cities[u.city] = true; });
    var aPlus = list.filter(function (d) { return d.grade === 'A+'; }).length;
    var avg = unis.length ? (list.length / unis.length).toFixed(1) : '0';

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">收录学科</span>' +
      '  <strong class="stat-value">' + list.length + '</strong>' +
      '  <span class="stat-hint">A+ 学科覆盖 ' + aPlus + ' 个</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">关联高校</span>' +
      '  <strong class="stat-value">' + unis.length + '</strong>' +
      '  <span class="stat-hint">分布在 ' + Object.keys(cities).length + ' 个城市</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">学科门类</span>' +
      '  <strong class="stat-value">' + categories.length + '</strong>' +
      '  <span class="stat-hint">' + categories.join(' / ') + '</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">校均优势学科</span>' +
      '  <strong class="stat-value">' + avg + '</strong>' +
      '  <span class="stat-hint">每个高校平均 A+ 学科数</span>' +
      '</div>';
  }

  function renderList(list, selected) {
    document.getElementById('discipline-count').textContent = list.length + ' 项';
    document.getElementById('discipline-empty').style.display = list.length ? 'none' : '';
    document.getElementById('discipline-list').innerHTML = list
      .map(function (item) {
        var active = selected && item.id === selected.id;
        return (
          '<button type="button" class="list-row' + (active ? ' is-active' : '') + '" data-id="' + item.id + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(item.discipline) + '</span>' +
          '    <span class="row-sub">' + App.esc(item.university) + ' · ' + item.category + '</span>' +
          '  </span>' +
          '  <span class="grade-badge" style="color:' + App.gradeColor(item.grade) + '">' + item.grade + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  document.getElementById('discipline-list').addEventListener('click', function (event) {
    var row = event.target.closest('[data-id]');
    if (!row) return;
    state.selectedId = Number(row.getAttribute('data-id'));
    render();
  });

  var graphChart = null;

  function renderGraph(list, unis, selected) {
    if (graphChart && !graphChart.isDisposed()) graphChart.dispose();
    var cityNames = [];
    unis.forEach(function (u) {
      if (cityNames.indexOf(u.city) < 0) cityNames.push(u.city);
    });

    var nodes = []
      .concat(
        list.map(function (d) {
          return {
            id: 'd-' + d.id,
            name: d.discipline,
            category: '学科',
            symbolSize: selected && selected.id === d.id ? 34 : 24,
          };
        }),
      )
      .concat(
        unis.map(function (u) {
          return {
            id: 'u-' + u.id,
            name: u.name,
            category: '高校',
            symbolSize: 24 + Math.min(18, u.aPlus * 5),
            value: u.aPlus,
          };
        }),
      )
      .concat(
        cityNames.map(function (name) {
          return { id: 'c-' + name, name: name, category: '城市', symbolSize: 34 };
        }),
      );

    var links = []
      .concat(
        list.map(function (d) {
          return { source: 'd-' + d.id, target: 'u-' + d.universityId, value: 2 };
        }),
      )
      .concat(
        unis.map(function (u) {
          return { source: 'u-' + u.id, target: 'c-' + u.city, value: 1 };
        }),
      );

    graphChart = Charts.network(document.getElementById('graph'), {
      nodes: nodes,
      links: links,
      categories: [
        { name: '学科', color: '#7c3aed' },
        { name: '高校', color: '#1d4ed8' },
        { name: '城市', color: '#0d9488' },
      ],
      height: 520,
      repulsion: 420,
      onNodeClick: function (node) {
        if (node.id && node.id.indexOf('d-') === 0) {
          state.selectedId = Number(node.id.slice(2));
          render();
        }
      },
    });
  }

  function renderArchive(selected, list) {
    var box = document.getElementById('archive');
    if (!selected) {
      box.innerHTML = '<p class="note">请在左侧选择一个学科</p>';
      return;
    }

    var sameCategory = DB.disciplines.filter(function (d) {
      return d.category === selected.category && d.id !== selected.id;
    }).slice(0, 5);

    box.innerHTML =
      '<div class="archive-head">' +
      '  <h3>' + App.esc(selected.discipline) + '</h3>' +
      '  <span class="grade-badge" style="color:' + App.gradeColor(selected.grade) + '">' + selected.grade + '</span>' +
      '</div>' +
      '<dl class="archive-meta">' +
      '  <div><dt>学科代码</dt><dd class="mono">' + selected.code + '</dd></div>' +
      '  <div><dt>所属门类</dt><dd>' + selected.category + '</dd></div>' +
      '  <div><dt>评估轮次</dt><dd>' + selected.round + '</dd></div>' +
      '</dl>' +
      '<div class="archive-divider"></div>' +
      '<div class="archive-title">承建高校</div>' +
      '<a class="list-row" href="university.html?id=' + encodeURIComponent(selected.universityId) + '">' +
      '  <span class="row-main">' +
      '    <span class="row-title">' + App.esc(selected.university) + '</span>' +
      '    <span class="row-sub">' + App.esc(selected.city) + ' · 查看高校详情</span>' +
      '  </span>' +
      '  <span class="arrow">→</span>' +
      '</a>' +
      '<div class="archive-title" style="margin-top:14px">同门类学科</div>' +
      '<div class="list">' +
      sameCategory
        .map(function (item) {
          return (
            '<a class="list-row" href="university.html?id=' + encodeURIComponent(item.universityId) + '">' +
            '  <span class="row-main">' +
            '    <span class="row-title">' + App.esc(item.discipline) + '</span>' +
            '    <span class="row-sub">' + App.esc(item.university) + '</span>' +
            '  </span>' +
            '  <span class="grade-badge" style="color:' + App.gradeColor(item.grade) + '">' + item.grade + '</span>' +
            '</a>'
          );
        })
        .join('') +
      '</div>';
  }

  function render() {
    var list = shownDisciplines();
    var unis = linkedUniversities(list);
    var selected = selectedDiscipline(list);
    if (selected) state.selectedId = selected.id;
    renderStats(list, unis);
    renderList(list, selected);
    renderGraph(list, unis, selected);
    renderArchive(selected, list);
  }

  render();
})();
