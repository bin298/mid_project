/**
 * 合作网络页：高校 — 国家 — 机构 论文合作图谱 + 年度趋势
 */
(function () {
  App.renderHeader('cooperation.html');

  var DB = App.DB;
  var state = { selectedCountry: '' };

  var graphChart = null;
  var barChart = null;

  /* ---------- 国家下拉与排行 ---------- */

  function countryRank() {
    var map = {};
    DB.cooperation.forEach(function (row) {
      if (!map[row.country]) {
        map[row.country] = { country: row.country, papers: 0, institutions: {} };
      }
      map[row.country].papers += row.papers;
      map[row.country].institutions[row.partner] = true;
    });
    return Object.keys(map)
      .map(function (key) {
        var item = map[key];
        return {
          country: item.country,
          papers: item.papers,
          institutionCount: Object.keys(item.institutions).length,
        };
      })
      .sort(function (a, b) { return b.papers - a.papers; });
  }

  var rank = countryRank();

  var select = document.getElementById('country-select');
  rank.forEach(function (item) {
    var option = document.createElement('option');
    option.value = item.country;
    option.textContent = item.country;
    select.appendChild(option);
  });
  select.addEventListener('change', function () {
    state.selectedCountry = select.value;
    renderDynamic();
  });

  function rows() {
    if (!state.selectedCountry) return DB.cooperation;
    return DB.cooperation.filter(function (row) { return row.country === state.selectedCountry; });
  }

  /* ---------- 渲染 ---------- */

  function renderStats() {
    var list = rows();
    var totalPapers = 0;
    var uniIds = {};
    list.forEach(function (row) {
      totalPapers += row.papers;
      uniIds[row.universityId] = true;
    });
    var institutions = {};
    DB.cooperation.forEach(function (row) { institutions[row.partner] = true; });

    document.getElementById('stat-grid').innerHTML =
      '<div class="stat-card is-accent">' +
      '  <span class="stat-label">合作论文</span>' +
      '  <strong class="stat-value">' + App.formatNumber(totalPapers) + '</strong>' +
      '  <span class="stat-hint">2022 — 2024 年累计（演示）</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">合作国家 / 地区</span>' +
      '  <strong class="stat-value">' + rank.length + '</strong>' +
      '  <span class="stat-hint">涉及 ' + Object.keys(institutions).length + ' 个海外机构</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">参与高校</span>' +
      '  <strong class="stat-value">' + Object.keys(uniIds).length + '</strong>' +
      '  <span class="stat-hint">湖北省内高校</span>' +
      '</div>' +
      '<div class="stat-card">' +
      '  <span class="stat-label">校均合作论文</span>' +
      '  <strong class="stat-value">' +
      (Object.keys(uniIds).length ? Math.round(totalPapers / Object.keys(uniIds).length) : 0) +
      '</strong>' +
      '  <span class="stat-hint">篇 / 校</span>' +
      '</div>';
  }

  function renderGraph() {
    if (graphChart && !graphChart.isDisposed()) graphChart.dispose();

    var list = rows();
    var uniIds = {};
    var countries = {};
    var partners = {};
    list.forEach(function (row) {
      uniIds[row.universityId] = true;
      countries[row.country] = true;
      partners[row.partner] = true;
    });

    var nodes = []
      .concat(
        DB.universities
          .filter(function (u) { return uniIds[u.id]; })
          .map(function (u) {
            return {
              id: 'u-' + u.id,
              name: u.name,
              category: '高校',
              symbolSize: 20 + Math.min(12, u.aPlus * 3),
              value: u.aPlus,
            };
          }),
      )
      .concat(
        Object.keys(countries).map(function (country) {
          return { id: 'n-' + country, name: country, category: '国家', symbolSize: 24 };
        }),
      )
      .concat(
        Object.keys(partners).map(function (partner) {
          return { id: 'p-' + partner, name: partner, category: '机构', symbolSize: 16 };
        }),
      );

    var uniCountry = {};
    var countryPartner = {};
    list.forEach(function (row) {
      var key1 = 'u-' + row.universityId + '|n-' + row.country;
      uniCountry[key1] = (uniCountry[key1] || 0) + row.papers;
      var key2 = 'n-' + row.country + '|p-' + row.partner;
      countryPartner[key2] = (countryPartner[key2] || 0) + row.papers;
    });

    var links = Object.keys(uniCountry).map(function (key) {
      var parts = key.split('|');
      return { source: parts[0], target: parts[1], value: uniCountry[key] };
    });
    Object.keys(countryPartner).forEach(function (key) {
      var parts = key.split('|');
      links.push({ source: parts[0], target: parts[1], value: countryPartner[key] });
    });

    graphChart = Charts.network(document.getElementById('graph'), {
      nodes: nodes,
      links: links,
      categories: [
        { name: '高校', color: '#1d4ed8' },
        { name: '国家', color: '#f59e0b' },
        { name: '机构', color: '#0d9488' },
      ],
      height: 520,
      repulsion: 420,
    });
  }

  function renderCountryList() {
    document.getElementById('country-list').innerHTML = rank
      .map(function (item, index) {
        var active = state.selectedCountry === item.country;
        return (
          '<button type="button" class="list-row' + (active ? ' is-active' : '') + '" data-country="' + item.country + '">' +
          '  <span class="rank mono">' + String(index + 1).padStart(2, '0') + '</span>' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + App.esc(item.country) + '</span>' +
          '    <span class="row-sub">' + item.institutionCount + ' 个机构</span>' +
          '  </span>' +
          '  <span class="mono papers">' + item.papers + ' 篇</span>' +
          '</button>'
        );
      })
      .join('');
  }

  document.getElementById('country-list').addEventListener('click', function (event) {
    var row = event.target.closest('[data-country]');
    if (!row) return;
    var country = row.getAttribute('data-country');
    state.selectedCountry = state.selectedCountry === country ? '' : country;
    select.value = state.selectedCountry;
    renderDynamic();
  });

  function renderTrend() {
    Charts.timeline(document.getElementById('trend-chart'), {
      categories: DB.cooperationTrend.map(function (item) { return String(item.year); }),
      series: [
        { name: '合作论文数', data: DB.cooperationTrend.map(function (item) { return item.papers; }) },
        {
          name: '合作国家数',
          data: DB.cooperationTrend.map(function (item) { return item.countries; }),
          area: false,
        },
      ],
      height: 228,
    });
  }

  function renderBar() {
    if (barChart && !barChart.isDisposed()) barChart.dispose();
    document.getElementById('bar-sub').textContent = state.selectedCountry || '全部国家';

    var map = {};
    rows().forEach(function (row) {
      map[row.university] = (map[row.university] || 0) + row.papers;
    });

    var ranked = Object.keys(map)
      .map(function (name) { return [name, map[name]]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .slice(0, 12);

    barChart = Charts.bar(document.getElementById('bar-chart'), {
      categories: ranked.map(function (item) { return item[0]; }),
      series: [{ name: '合作论文数', data: ranked.map(function (item) { return item[1]; }) }],
      horizontal: true,
      showLabel: true,
      unit: ' 篇',
      height: 330,
      maxBarWidth: 14,
    });
  }

  function renderCentrality() {
    // 度中心性：一所高校的合作国家数；联盟成员加星标
    var byUni = {};
    DB.cooperation.forEach(function (row) {
      if (!byUni[row.universityId]) {
        byUni[row.universityId] = { id: row.universityId, name: row.university, countries: {} };
      }
      byUni[row.universityId].countries[row.country] = true;
    });

    function allianceCount(id) {
      var count = 0;
      DB.alliances.forEach(function (a) {
        if (a.members.indexOf(id) >= 0) count += 1;
      });
      return count;
    }

    var ranked = Object.keys(byUni)
      .map(function (key) {
        var item = byUni[key];
        return {
          id: item.id, name: item.name,
          degree: Object.keys(item.countries).length,
          alliances: allianceCount(item.id),
        };
      })
      .sort(function (a, b) {
        return b.degree + b.alliances * 0.5 - (a.degree + a.alliances * 0.5);
      });

    var max = ranked.length ? ranked[0].degree : 1;

    document.getElementById('centrality-list').innerHTML = ranked
      .map(function (item, index) {
        var role = index < 3 ? '核心节点' : index < ranked.length - 3 ? '中间节点' : '边缘节点';
        var roleTag = index < 3 ? 'tag is-985' : index < ranked.length - 3 ? 'tag is-211' : 'tag is-ghost';
        return (
          '<a class="list-row' + (index < 3 ? ' is-active' : '') + '" href="university.html?id=' + encodeURIComponent(item.id) + '">' +
          '  <span class="row-main">' +
          '    <span class="row-title">' + (item.alliances ? '★ ' : '') + App.esc(item.name) + '</span>' +
          '    <span class="row-sub">' + role + ' · ' + (item.alliances ? '参与 ' + item.alliances + ' 个联盟' : '暂无联盟') + '</span>' +
          '  </span>' +
          '  <span class="rec-right">' +
          '    <span class="' + roleTag + '">' + item.degree + ' 国</span>' +
          '  </span>' +
          '</a>'
        );
      })
      .join('');
  }

  function renderDynamic() {
    renderStats();
    renderGraph();
    renderCountryList();
    renderCentrality();
    renderBar();
  }

  renderTrend();
  renderDynamic();
})();
