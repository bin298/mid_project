/**
 * 学科联通页：学科 — 高校 — 城市 关系图谱
 */
(function () {
  App.renderHeader('discipline.html');

  var DB = App.DB;
  var state = { category: '', selectedId: null };

  /* ---------- 学科列表收起 / 展开 ---------- */
  var listPanel = document.getElementById('list-panel');
  var listToggle = document.getElementById('list-toggle');

  if (listPanel && listToggle) {
    listToggle.addEventListener('click', function () {
      var collapsed = listPanel.classList.toggle('is-collapsed');
      listToggle.textContent = collapsed ? '展开' : '收起';
      listToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
  }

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

  /* ---------- 结果浮层（百度式下拉 + 遮罩） ---------- */
  var SCORE_YEARS = [2022, 2023, 2024, 2025];

  var overlay = document.getElementById('major-overlay');
  var dropdown = document.getElementById('major-dropdown');
  var ddTitle = document.getElementById('major-dd-title');
  var ddBody = document.getElementById('major-dd-body');
  var ddClose = document.getElementById('major-dd-close');

  function positionDropdown() {
    var bar = document.getElementById('major-bar');
    if (!bar || !dropdown) return;
    var rect = bar.getBoundingClientRect();
    var width = Math.min(Math.max(rect.width, 720), window.innerWidth - 24);
    var left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);
    var top = rect.bottom + 10;
    dropdown.style.width = width + 'px';
    dropdown.style.left = left + 'px';
    dropdown.style.top = top + 'px';
    dropdown.style.maxHeight = Math.max(240, window.innerHeight - top - 24) + 'px';
  }

  function openOverlay(title, html) {
    if (!overlay) return;
    if (ddTitle) ddTitle.textContent = title;
    if (ddBody) ddBody.innerHTML = html;
    overlay.hidden = false;
    positionDropdown();
    document.body.classList.add('major-lock');
    requestAnimationFrame(function () {
      overlay.classList.add('is-open');
    });
  }

  function closeOverlay() {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('major-lock');
    setTimeout(function () {
      if (!overlay.classList.contains('is-open')) overlay.hidden = true;
    }, 180);
  }

  if (overlay) {
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeOverlay();
    });
    window.addEventListener('resize', function () {
      if (!overlay.hidden) positionDropdown();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeOverlay();
    });
  }
  if (ddClose) ddClose.addEventListener('click', closeOverlay);

  function render() {
    var list = shownDisciplines();
    var unis = linkedUniversities(list);
    var selected = selectedDiscipline(list);
    if (selected) state.selectedId = selected.id;
    renderStats(list, unis);
    renderList(list, selected);
    renderArchive(selected, list);
    try {
      renderGraph(list, unis, selected);
    } catch (err) {
      var graphBox = document.getElementById('graph');
      if (graphBox) graphBox.innerHTML = '<p class="note">图谱渲染失败，可改用上方专业搜索查看院校数据。</p>';
    }
  }

  render();

  /* ---------- 专业搜索 ---------- */
  var MAJOR_DB = DB.majors || [];
  var MAJOR_NAMES = MAJOR_DB.reduce(function (acc, m) {
    if (acc.indexOf(m.major) < 0) acc.push(m.major);
    return acc;
  }, []);

  var GRADE_RANK = { 'A+': 0, 'A': 1, 'A-': 2, 'B+': 3, 'B': 4, 'B-': 5, 'C+': 6, 'C': 7, 'C-': 8 };
  var HOT_MAJORS = ['地理信息科学', '计算机科学与技术', '临床医学', '法学', '会计学', '机械工程'];

  var majorInput = document.getElementById('major-input');
  var majorBtn = document.getElementById('major-btn');
  var majorQuick = document.getElementById('major-quick');
  var majorHint = document.getElementById('major-hint');
  var searchTimer = null;

  function matchMajors(keyword) {
    var q = String(keyword || '').trim();
    if (!q) return [];
    return MAJOR_DB.filter(function (m) {
      return m.major.indexOf(q) >= 0 || q.indexOf(m.major) >= 0;
    });
  }

  function runMajorSearch() {
    if (!majorInput) return;
    var kw = String(majorInput.value || '').trim();

    if (!kw) {
      if (majorHint) majorHint.textContent = '输入专业名，弹出省内开设院校 · 专业等级 · 近年录取分';
      closeOverlay();
      return;
    }

    var rows = matchMajors(kw);

    if (!rows.length) {
      if (majorHint) majorHint.textContent = '未收录「' + kw + '」';
      openOverlay(
        '未收录「' + kw + '」',
        '<p class="major-empty">没有找到该专业的开设记录。<br/>当前已收录 ' + MAJOR_NAMES.length +
          ' 个专业：' + MAJOR_NAMES.join('、') + '。</p>'
      );
      return;
    }

    var sorted = rows.slice().sort(function (a, b) {
      var ga = GRADE_RANK[a.grade], gb = GRADE_RANK[b.grade];
      var diff = (ga === undefined ? 9 : ga) - (gb === undefined ? 9 : gb);
      if (diff) return diff;
      return String(a.university).localeCompare(String(b.university), 'zh');
    });

    if (majorHint) {
      majorHint.textContent = '共 ' + sorted.length + ' 所高校 · 匹配「' + kw + '」';
    }

    var head =
      '<div class="ut-head">' +
      '<span>高校</span>' +
      '<span>专业 · 等级</span>' +
      SCORE_YEARS.map(function (y) { return '<span class="ut-year">' + y + '</span>'; }).join('') +
      '<span class="ut-trend">趋势</span>' +
      '</div>';

    var body = sorted
      .map(function (m) {
        var uni = App.store.byId(m.universityId);
        var hist = (uni && uni.scoreHistory) || [];
        var byYear = {};
        hist.forEach(function (h) { byYear[h.year] = h.wl; });
        var values = SCORE_YEARS.map(function (y) { return byYear[y]; })
          .filter(function (v) { return typeof v === 'number'; });
        var trend = values.length >= 2 ? values[values.length - 1] - values[0] : 0;
        var trendClass = trend > 0 ? ' is-up' : (trend < 0 ? ' is-down' : '');

        return (
          '<a class="ut-row" href="university.html?id=' + encodeURIComponent(m.universityId) + '">' +
          '  <span class="ut-uni"><strong>' + App.esc(m.university) + '</strong><small>' +
          App.esc(m.city) + ' · ' + App.levelShort(m.uniLevel) + '</small></span>' +
          '  <span class="ut-disc"><span class="ut-chip"><b style="--g:' + App.gradeColor(m.grade) + '">' +
          App.esc(m.grade) + '</b>' + App.esc(m.major) + '</span></span>' +
          SCORE_YEARS
            .map(function (y) {
              var v = byYear[y];
              return '<span class="ut-score">' + (typeof v === 'number' ? v : '—') + '</span>';
            })
            .join('') +
          '  <span class="ut-trend' + trendClass + '">' + (trend > 0 ? '+' + trend : trend) + '</span>' +
          '</a>'
        );
      })
      .join('');

    openOverlay(
      '共 ' + sorted.length + ' 所 · ' + sorted[0].major,
      '<div class="ut-table">' + head + body + '</div>' +
        '<p class="note" style="margin-top:10px">专业等级为该校该专业的学科实力评级（演示数据）；分数为物理类最低分参考值，点击行进入高校详情。</p>'
    );
  }

  if (majorQuick) {
    majorQuick.innerHTML = HOT_MAJORS
      .filter(function (n) { return MAJOR_NAMES.indexOf(n) >= 0; })
      .map(function (n) {
        return '<button type="button" class="major-tag" data-major="' + n + '">' + n + '</button>';
      })
      .join('');

    majorQuick.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-major]');
      if (!btn) return;
      majorInput.value = btn.getAttribute('data-major');
      runMajorSearch();
    });
  }

  if (majorBtn) majorBtn.addEventListener('click', runMajorSearch);

  if (majorInput) {
    majorInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        clearTimeout(searchTimer);
        runMajorSearch();
      }
    });
    // 边输入边出结果（百度式），带防抖
    majorInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(runMajorSearch, 260);
    });
  }
})();
