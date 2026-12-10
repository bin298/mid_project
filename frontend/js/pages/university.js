/**
 * 高校详情页：区位可达性、优势学科、实力雷达、录取分数、同城高校
 */
(function () {
  App.renderHeader('');

  document.getElementById('back-btn').addEventListener('click', function () {
    if (document.referrer && document.referrer.indexOf(location.origin) === 0) history.back();
    else location.href = 'map.html';
  });

  var DB = App.DB;
  var id = new URLSearchParams(location.search).get('id') || 'whu';
  var uni = App.store.byId(id);

  var root = document.getElementById('detail-root');
  if (!uni) {
    root.innerHTML =
      '<div class="panel"><div class="panel-body">' +
      '<p class="note">未找到该高校档案，可回到<a href="map.html">地图总览</a>重新选择。</p>' +
      '</div></div>';
    return;
  }

  document.title = uni.name + ' · 荆楚学苑';
  var subjects = App.store.disciplines(uni.id);
  var scoreRows = App.store.scores(uni.id);
  var nearby = DB.universities
    .filter(function (u) { return u.city === uni.city && u.id !== uni.id; })
    .sort(function (a, b) { return b.aPlus - a.aPlus; })
    .slice(0, 4);

  /* ---------- 静态结构 ---------- */

  root.innerHTML =
    '<section class="hero">' +
    '  <div class="hero-main">' +
    '    <div class="hero-tags">' +
    '      <span class="' + App.levelClass(uni.level) + '">' + App.levelShort(uni.level) + '</span>' +
    '      <span class="tag is-ghost">' + uni.type + '</span>' +
    '      <span class="tag is-ghost">' + App.esc(uni.city) + ' · ' + App.esc(uni.district) + '</span>' +
    '      <span class="tag is-ghost">' + uni.affiliation + '</span>' +
    '    </div>' +
    '    <h1 class="hero-title">' + App.esc(uni.name) + '</h1>' +
    '    <p class="hero-en">' + App.esc(uni.enName) + '</p>' +
    '    <p class="hero-intro">' + App.esc(uni.intro) + '</p>' +
    '  </div>' +
    '  <div class="hero-side">' +
    (uni.website
      ? '    <a class="btn is-primary" href="' + App.esc(uni.website) + '" target="_blank" rel="noreferrer">访问学校官网 ↗</a>'
      : '') +
    (uni.id === 'hbnu'
      ? '    <a class="btn" href="dashboard.html#campus">进入校园实景（驾驶舱） ↗</a>'
      : '') +
    '    <span class="mono hero-code">院校代码 ' + (uni.code || '—') + '</span>' +
    '  </div>' +
    '</section>' +

    '<div class="stat-grid">' +
    '  <div class="stat-card is-accent"><span class="stat-label">A+ 学科</span><strong class="stat-value">' + uni.aPlus + '</strong><span class="stat-hint">A ' + uni.a + ' · A- ' + uni.aMinus + '</span></div>' +
    '  <div class="stat-card"><span class="stat-label">在校学生</span><strong class="stat-value">' + App.formatNumber(uni.students) + '</strong><span class="stat-hint">人</span></div>' +
    '  <div class="stat-card"><span class="stat-label">校园面积</span><strong class="stat-value">' + App.formatNumber(uni.area) + '</strong><span class="stat-hint">亩</span></div>' +
    '  <div class="stat-card"><span class="stat-label">就业率</span><strong class="stat-value">' + uni.employmentRate + '%</strong><span class="stat-hint">毕业生就业质量报告</span></div>' +
    '</div>' +

    '<div class="detail-grid">' +
    '  <div class="left-col">' +
    '    <section class="panel">' +
    '      <div class="panel-head">' +
    '        <span class="panel-title">区位与可达性</span>' +
    '        <span class="muted" style="font-size: 11.5px">' + uni.lng.toFixed(4) + ', ' + uni.lat.toFixed(4) + '</span>' +
    '      </div>' +
    '      <div class="map-box"><div id="map" style="flex: 1"></div></div>' +
    '      <div class="map-foot">等时圈按平均车速 30km/h 估算，可用于分析校园周边 15 分钟服务范围</div>' +
    '    </section>' +
    '    <section class="panel">' +
    '      <div class="panel-head"><span class="panel-title">优势学科</span><span class="muted" style="font-size: 11.5px">' + subjects.length + ' 个</span></div>' +
    '      <div class="panel-body">' +
    (subjects.length
      ? '<div class="list">' +
        subjects
          .map(function (item) {
            return (
              '<a class="list-row" href="discipline.html">' +
              '  <span class="row-main">' +
              '    <span class="row-title">' + App.esc(item.discipline) + '</span>' +
              '    <span class="row-sub">' + item.code + ' · ' + item.category + ' · ' + item.round + '</span>' +
              '  </span>' +
              '  <span class="grade-badge" style="color:' + App.gradeColor(item.grade) + '">' + item.grade + '</span>' +
              '</a>'
            );
          })
          .join('') +
        '</div>'
      : '<p class="note">该校暂未收录 A+ 学科，可在「学科联通」页面查看完整学科评估数据。</p>') +
    '      </div>' +
    '    </section>' +
    '    <section class="panel">' +
    '      <div class="panel-head"><span class="panel-title">基本信息</span></div>' +
    '      <div class="panel-body">' +
    '        <dl class="base-info">' +
    '          <div><dt>办学层次</dt><dd>' + uni.level + '</dd></div>' +
    '          <div><dt>办学类型</dt><dd>' + (uni.isPublic ? '公办' : '民办') + '</dd></div>' +
    '          <div><dt>主管部门</dt><dd>' + uni.affiliation + '</dd></div>' +
    '          <div><dt>建校年份</dt><dd>' + uni.founded + ' 年</dd></div>' +
    '          <div><dt>通信地址</dt><dd>' + App.esc(uni.address) + '</dd></div>' +
    '          <div><dt>招生电话</dt><dd>' + (uni.phone ? App.esc(uni.phone) : '详见学校官网') + '</dd></div>' +
    '        </dl>' +
    '      </div>' +
    '    </section>' +
    '  </div>' +
    '  <div class="right-col">' +
    '    <section class="panel">' +
    '      <div class="panel-head"><span class="panel-title">综合实力画像</span><span class="muted" style="font-size: 11.5px">演示评分</span></div>' +
    '      <div class="panel-body"><div id="radar-chart" style="height: 300px"></div></div>' +
    '    </section>' +
    '    <section class="panel">' +
    '      <div class="panel-head"><span class="panel-title">近年录取分数</span><span class="muted" style="font-size: 11.5px">' +
    (scoreRows.length ? scoreRows[0].subject : '物理类') + '</span></div>' +
    '      <div class="panel-body"><div id="score-chart" style="height: 238px"></div></div>' +
    '    </section>' +
    '    <section class="panel">' +
    '      <div class="panel-head"><span class="panel-title">同城高校</span><span class="muted" style="font-size: 11.5px">' + App.esc(uni.city) + '</span></div>' +
    '      <div class="panel-body">' +
    '        <div class="nearby">' +
    (nearby.length
      ? nearby
          .map(function (item) {
            return (
              '<a class="nearby-card" href="university.html?id=' + encodeURIComponent(item.id) + '">' +
              '  <span class="' + App.levelClass(item.level) + '">' + App.levelShort(item.level) + '</span>' +
              '  <strong>' + App.esc(item.name) + '</strong>' +
              '  <span class="nearby-score mono">参考线 ' + item.score2024 + ' 分</span>' +
              '</a>'
            );
          })
          .join('')
      : '<p class="note">同城暂无其他收录高校</p>') +
    '        </div>' +
    '      </div>' +
    '    </section>' +
    '  </div>' +
    '</div>';

  /* ---------- 地图 ---------- */

  var map = MapKit.create(document.getElementById('map'), {
    center: window.Geo.toLeaflet(uni.lng, uni.lat),
    zoom: 13,
    minZoom: 10,
  });
  var clusterLayer = MapKit.cluster(map, {});
  clusterLayer.update([Object.assign({}, uni, { id: uni.id })], uni.id);
  MapKit.isochrone(map).update({ lng: uni.lng, lat: uni.lat }, [5, 10, 15], 30);

  /* ---------- 图表 ---------- */

  Charts.radar(document.getElementById('radar-chart'), {
    indicators: [
      { name: '学科实力', max: 100 },
      { name: '师资规模', max: 100 },
      { name: '科研产出', max: 100 },
      { name: '生源质量', max: 100 },
      { name: '就业质量', max: 100 },
    ],
    values: [
      {
        name: uni.name,
        color: '#1d4ed8',
        data: [
          uni.radar['学科实力'], uni.radar['师资规模'], uni.radar['科研产出'],
          uni.radar['生源质量'], uni.radar['就业质量'],
        ],
      },
    ],
    height: 300,
  });

  Charts.timeline(document.getElementById('score-chart'), {
    categories: scoreRows.map(function (row) { return String(row.year); }),
    series: [{ name: '最低分', data: scoreRows.map(function (row) { return row.minScore; }) }],
    unit: ' 分',
    height: 238,
  });
})();
