/**
 * 内置演示数据（window.DB）
 *
 * 说明：
 * - 高校坐标、城市人口为公开资料整理值，可直接用于地图展示；
 * - 学科评估仅收录第四轮 A+ 学科；分数线、就业率、合作论文数为演示值，
 *   后续接入后端时替换本文件即可。
 */
(function () {
  var universitySeed = [
    // id, 校名, 英文名, 城市, 区, 层次, 类型, 经度, 纬度, 建校年, 学生数, 面积(亩), A+, A, A-, 2024物理类, 就业率, 官网, 电话, 地址
    ['whu', '武汉大学', 'Wuhan University', '武汉市', '武昌区', '985/211/双一流', '综合', 114.3616, 30.5394, 1893, 58000, 5195, 4, 9, 12, 649, 96.4, 'https://www.whu.edu.cn', '027-68754231', '湖北省武汉市武昌区八一路299号'],
    ['hust', '华中科技大学', 'Huazhong University of Science and Technology', '武汉市', '洪山区', '985/211/双一流', '理工', 114.4218, 30.5124, 1952, 60000, 7170, 4, 8, 11, 645, 96.8, 'https://www.hust.edu.cn', '027-87542228', '湖北省武汉市洪山区珞喻路1037号'],
    ['whut', '武汉理工大学', 'Wuhan University of Technology', '武汉市', '洪山区', '211/双一流', '理工', 114.3562, 30.5199, 1946, 56000, 4000, 1, 3, 8, 601, 95.2, 'https://www.whut.edu.cn', '027-87859018', '湖北省武汉市洪山区珞狮路122号'],
    ['cug', '中国地质大学(武汉)', 'China University of Geosciences (Wuhan)', '武汉市', '洪山区', '211/双一流', '理工', 114.4041, 30.5167, 1952, 30000, 1500, 2, 5, 7, 598, 95.6, 'https://www.cug.edu.cn', '027-67883041', '湖北省武汉市洪山区鲁磨路388号'],
    ['ccnu', '华中师范大学', 'Central China Normal University', '武汉市', '洪山区', '211/双一流', '师范', 114.3656, 30.5269, 1903, 35000, 2000, 0, 4, 9, 612, 94.8, 'https://www.ccnu.edu.cn', '027-67867995', '湖北省武汉市洪山区珞喻路152号'],
    ['zuel', '中南财经政法大学', 'Zhongnan University of Economics and Law', '武汉市', '洪山区', '211/双一流', '财经', 114.3796, 30.4756, 1948, 28000, 2800, 0, 2, 6, 605, 94.1, 'https://www.zuel.edu.cn', '027-88386296', '湖北省武汉市东湖新技术开发区南湖大道182号'],
    ['hzau', '华中农业大学', 'Huazhong Agricultural University', '武汉市', '洪山区', '211/双一流', '农林', 114.3539, 30.4776, 1898, 27000, 7500, 3, 5, 6, 590, 95.1, 'https://www.hzau.edu.cn', '027-87282027', '湖北省武汉市洪山区狮子山街1号'],
    ['hubu', '湖北大学', 'Hubei University', '武汉市', '武昌区', '省重点', '综合', 114.3237, 30.5766, 1931, 30000, 1500, 0, 0, 2, 566, 93.2, 'https://www.hubu.edu.cn', '027-88664176', '湖北省武汉市武昌区友谊大道368号'],
    ['wust', '武汉科技大学', 'Wuhan University of Science and Technology', '武汉市', '青山区', '省重点', '理工', 114.3868, 30.6284, 1898, 32000, 2500, 0, 1, 3, 570, 93.6, 'https://www.wust.edu.cn', '027-68862888', '湖北省武汉市青山区和平大道947号'],
    ['hbut', '湖北工业大学', 'Hubei University of Technology', '武汉市', '洪山区', '省重点', '理工', 114.3211, 30.4883, 1952, 24000, 1600, 0, 0, 1, 555, 92.4, 'https://www.hbut.edu.cn', '027-59750222', '湖北省武汉市洪山区南李路28号'],
    ['wit', '武汉工程大学', 'Wuhan Institute of Technology', '武汉市', '洪山区', '省重点', '理工', 114.4034, 30.5196, 1972, 22000, 1500, 0, 0, 1, 549, 92.1, 'https://www.wit.edu.cn', '027-87195649', '湖北省武汉市洪山区雄楚大街693号'],
    ['wtu', '武汉纺织大学', 'Wuhan Textile University', '武汉市', '洪山区', '省属', '理工', 114.3906, 30.4844, 1958, 21000, 2000, 0, 0, 1, 538, 91.7, 'https://www.wtu.edu.cn', '027-59367511', '湖北省武汉市洪山区纺织路1号'],
    ['jhun', '江汉大学', 'Jianghan University', '武汉市', '沌口开发区', '省属', '综合', 114.1599, 30.5211, 2001, 20000, 2100, 0, 0, 0, 532, 90.9, 'https://www.jhun.edu.cn', '027-84237298', '湖北省武汉市经济技术开发区三角湖路8号'],
    ['hbucm', '湖北中医药大学', 'Hubei University of Chinese Medicine', '武汉市', '洪山区', '省属', '医药', 114.2946, 30.4536, 1958, 16000, 1600, 0, 0, 1, 528, 91.2, 'https://www.hbucm.edu.cn', '027-68890000', '湖北省武汉市洪山区黄家湖西路16号'],
    ['yangtzeu', '长江大学', 'Yangtze University', '荆州市', '荆州区', '省重点', '综合', 112.2406, 30.3397, 1950, 38000, 5118, 0, 1, 2, 531, 91.5, 'https://www.yangtzeu.edu.cn', '0716-8060550', '湖北省荆州市荆州区南环路1号'],
    ['ctgu', '三峡大学', 'China Three Gorges University', '宜昌市', '西陵区', '省重点', '综合', 111.3081, 30.7148, 1923, 35000, 3000, 0, 1, 2, 542, 92.6, 'https://www.ctgu.edu.cn', '0717-6392282', '湖北省宜昌市西陵区大学路8号'],
    ['hbnu', '湖北师范大学', 'Hubei Normal University', '黄石市', '黄石港区', '省重点', '师范', 115.0696, 30.2245, 1973, 25000, 2000, 0, 1, 2, 541, 91.6, 'https://www.hbnu.edu.cn', '0714-6515811', '湖北省黄石市黄石港区磁湖路11号'],
  ];

  var universities = universitySeed.map(function (row, index) {
    var u = {
      id: row[0], name: row[1], enName: row[2], city: row[3], district: row[4],
      level: row[5], type: row[6], lng: row[7], lat: row[8], founded: row[9],
      students: row[10], area: row[11], aPlus: row[12], a: row[13], aMinus: row[14],
      score2024: row[15], employmentRate: row[16], website: row[17], phone: row[18],
      address: row[19],
      affiliation: row[5].indexOf('985') === 0 || row[5].indexOf('211') === 0 ? '教育部' : '湖北省',
      isPublic: true,
      order: index,
    };
    u.intro = u.name + '位于' + u.city + '，是一所以' + u.type + '学科为特色的' + u.level + '高校，在人才培养、科学研究和区域服务方面具有较强影响力。';
    // 五维综合评分（演示指标，用于雷达图）
    u.radar = {
      学科实力: Math.min(98, 58 + u.aPlus * 8 + u.a * 2 + u.aMinus),
      师资规模: Math.min(96, 52 + Math.round(u.students / 2200)),
      科研产出: Math.min(97, 56 + u.aPlus * 7 + u.a * 2),
      生源质量: Math.min(98, Math.round((u.score2024 - 480) / 1.75)),
      就业质量: Math.round(u.employmentRate),
    };
    return u;
  });

  var disciplineSeed = [
    ['whu', '测绘科学与技术', '0816', '工学', 'A+'],
    ['whu', '地球物理学', '0708', '理学', 'A+'],
    ['whu', '马克思主义理论', '0305', '法学', 'A+'],
    ['whu', '图书情报与档案管理', '1205', '管理学', 'A+'],
    ['hust', '机械工程', '0802', '工学', 'A+'],
    ['hust', '光学工程', '0803', '工学', 'A+'],
    ['hust', '生物医学工程', '0831', '工学', 'A+'],
    ['hust', '公共卫生与预防医学', '1004', '医学', 'A+'],
    ['whut', '材料科学与工程', '0805', '工学', 'A+'],
    ['cug', '地质学', '0709', '理学', 'A+'],
    ['cug', '地质资源与地质工程', '0818', '工学', 'A+'],
    ['hzau', '园艺学', '0902', '农学', 'A+'],
    ['hzau', '畜牧学', '0905', '农学', 'A+'],
    ['hzau', '兽医学', '0906', '农学', 'A+'],
    ['hbnu', '教育学', '0401', '教育学', 'A-'],
  ];

  var disciplines = disciplineSeed.map(function (row, index) {
    var uni = universities.filter(function (u) { return u.id === row[0]; })[0];
    return {
      id: index + 1, universityId: row[0], university: uni ? uni.name : '',
      city: uni ? uni.city : '', discipline: row[1], code: row[2],
      category: row[3], grade: row[4], round: '第四轮',
    };
  });

  var cities = [
    { name: '武汉市', lng: 114.3055, lat: 30.5928, population: 1232.65, area: 8569 },
    { name: '黄石市', lng: 115.0389, lat: 30.2000, population: 246.91, area: 4583 },
    { name: '十堰市', lng: 110.7980, lat: 32.6469, population: 320.98, area: 23680 },
    { name: '宜昌市', lng: 111.2865, lat: 30.6919, population: 401.76, area: 21084 },
    { name: '襄阳市', lng: 112.1224, lat: 32.0090, population: 526.10, area: 19725 },
    { name: '鄂州市', lng: 114.8948, lat: 30.3914, population: 107.94, area: 1596 },
    { name: '荆门市', lng: 112.1994, lat: 31.0354, population: 259.69, area: 12193 },
    { name: '孝感市', lng: 113.9268, lat: 30.9242, population: 427.04, area: 8910 },
    { name: '荆州市', lng: 112.2397, lat: 30.3352, population: 523.12, area: 14067 },
    { name: '黄冈市', lng: 114.8723, lat: 30.4537, population: 588.27, area: 17446 },
    { name: '咸宁市', lng: 114.3226, lat: 29.8413, population: 265.83, area: 9751 },
    { name: '随州市', lng: 113.3824, lat: 31.6902, population: 204.79, area: 9636 },
    { name: '恩施土家族苗族自治州', lng: 109.4880, lat: 30.2720, population: 345.61, area: 24061 },
    { name: '仙桃市', lng: 113.4539, lat: 30.3649, population: 138.00, area: 2538 },
    { name: '潜江市', lng: 112.8991, lat: 30.4021, population: 90.70, area: 2004 },
    { name: '天门市', lng: 113.1661, lat: 30.6634, population: 115.50, area: 2622 },
    { name: '神农架林区', lng: 110.6757, lat: 31.7446, population: 6.66, area: 3253 },
  ];

  // 分数线：以 2024 为基准分向前小幅波动（演示数据）
  var scoreYears = [2021, 2022, 2023, 2024];
  var scores = [];
  universities.forEach(function (uni) {
    scoreYears.forEach(function (year, index) {
      var drift = (index - 3) * (uni.score2024 > 600 ? -2 : 3);
      scores.push({
        universityId: uni.id, university: uni.name, year: year,
        province: '湖北省', subject: '物理类', batch: '本科批',
        minScore: uni.score2024 + drift,
        minRank: Math.max(800, Math.round((700 - uni.score2024) * 900)),
      });
    });
  });

  // 合作网络（演示数据）
  var partners = [
    ['美国', 'University of California'],
    ['英国', 'University of Manchester'],
    ['德国', 'Technical University of Munich'],
    ['日本', 'University of Tokyo'],
    ['澳大利亚', 'University of Melbourne'],
    ['加拿大', 'University of Toronto'],
    ['新加坡', 'National University of Singapore'],
    ['法国', 'Sorbonne University'],
  ];

  var cooperation = [];
  universities.forEach(function (uni) {
    partners.slice(0, 4 + (uni.order % 4)).forEach(function (partner, index) {
      cooperation.push({
        universityId: uni.id, university: uni.name,
        country: partner[0], partner: partner[1],
        papers: 18 + ((uni.order * 7 + index * 13) % 120),
        year: 2024 - (index % 3),
      });
    });
  });

  var cooperationTrend = [2018, 2019, 2020, 2021, 2022, 2023, 2024].map(function (year, index) {
    return { year: year, papers: 480 + index * 96 + (index % 2 === 0 ? 32 : 0), countries: 26 + index * 3 };
  });

  /* ---------- 高校周边 POI 生活圈画像（演示数据，按城市规模加权） ---------- */

  var CITY_TIER = { 武汉市: 1.25, 宜昌市: 0.85, 荆州市: 0.8, 其他: 0.72 };
  var POI_TYPES = [
    ['地铁站', 1, 14], ['公交枢纽', 4, 18], ['商业综合体', 3, 16],
    ['连锁餐饮', 40, 240], ['医疗机构', 4, 20], ['公园绿地', 2, 10],
    ['药店便利店', 12, 80], ['体育健身场馆', 3, 18],
  ];

  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var poiProfiles = universities.map(function (uni, index) {
    var rand = mulberry32(index * 7919 + 41);
    var tier = CITY_TIER[uni.city] || CITY_TIER['其他'];
    var items = POI_TYPES.map(function (type) {
      var count = Math.round((type[1] + rand() * (type[2] - type[1])) * tier);
      return { type: type[0], count: count };
    });
    // 生活便利度：按各类 POI 归一化加权（演示权重）
    var weights = [0.18, 0.14, 0.16, 0.2, 0.12, 0.08, 0.07, 0.05];
    var maxes = POI_TYPES.map(function (type) { return type[2] * tier; });
    var score = 0;
    items.forEach(function (item, i) {
      score += (item.count / (maxes[i] || 1)) * weights[i];
    });
    return {
      universityId: uni.id,
      university: uni.name,
      city: uni.city,
      radiusKm: 3,
      items: items,
      score: Math.round(55 + score * 45),
    };
  });

  /* ---------- 示范高中（可达性分析起点） ---------- */

  var highSchools = [
    { id: 'hbjz', name: '华中师大一附中', city: '武汉市', lng: 114.305, lat: 30.495 },
    { id: 'whwy', name: '武汉外国语学校', city: '武汉市', lng: 114.28, lat: 30.55 },
    { id: 'hgzx', name: '黄冈中学', city: '黄冈市', lng: 114.87, lat: 30.45 },
    { id: 'xysx', name: '襄阳四中', city: '襄阳市', lng: 112.12, lat: 32.01 },
    { id: 'ycyz', name: '宜昌一中', city: '宜昌市', lng: 111.29, lat: 30.69 },
    { id: 'esgz', name: '恩施高中', city: '恩施州', lng: 109.49, lat: 30.27 },
    { id: 'jzzx', name: '荆州中学', city: '荆州市', lng: 112.24, lat: 30.34 },
    { id: 'xggz', name: '孝感高中', city: '孝感市', lng: 113.93, lat: 30.92 },
    { id: 'syyz', name: '十堰一中', city: '十堰市', lng: 110.80, lat: 32.65 },
  ];

  /* ---------- 时空演变：建校 / 合并 / 更名 / 新校区（公开资料整理） ---------- */

  var mergeSeed = [
    [2000, 'whu', '合并', '武汉测绘科技大学、武汉水利电力大学并入武汉大学'],
    [2000, 'whut', '合并', '武汉汽车工业大学、武汉交通科技大学合并组建武汉理工大学'],
    [2000, 'ctgu', '合并', '武汉水利电力大学（宜昌）与湖北三峡学院合并组建三峡大学'],
    [2001, 'jhun', '合并', '四所院校合并组建新江汉大学'],
    [2003, 'yangtzeu', '合并', '四所院校合并组建长江大学'],
    [1953, 'hzau', '建立', '华中农学院在狮子山正式建校'],
    [1953, 'zuel', '建立', '中南财经学院成立（中原大学财经学院为基础）'],
    [1952, 'cug', '建立', '北京地质学院创办，1975 年迁址武汉'],
    [2005, 'hbucm', '新校区', '黄家湖校区建成启用'],
    [2012, 'wit', '新校区', '流芳校区扩建为光谷校区群'],
    [1985, 'ccnu', '更名', '华中师范学院更名为华中师范大学'],
    [1998, 'hubu', '更名', '湖北大学进入省属重点建设行列'],
    [1958, 'wtu', '建立', '武汉纺织工学院创办'],
    [1972, 'wit', '建立', '湖北化工石油学院（武汉工程大学前身）成立'],
  ];

  var history = [];
  universities.forEach(function (uni) {
    history.push({ year: uni.founded, universityId: uni.id, type: '建立', title: uni.name + '建校（前身为' + uni.founded + '年创办院校）' });
  });
  mergeSeed.forEach(function (row) {
    history.push({ year: row[0], universityId: row[1], type: row[2], title: row[3] });
  });
  history.sort(function (a, b) { return a.year - b.year; });

  /* ---------- 跨校课程 / MOOC 共享 ---------- */

  var courseSeed = [
    ['whu', '测绘学概论', '测绘遥感', '线下旁听', '周二'],
    ['whu', '遥感原理与应用', '测绘遥感', 'MOOC'],
    ['whu', 'GPS 原理及其应用', '测绘遥感', '线下旁听', '周四'],
    ['hust', '数据结构与算法', '计算机', 'MOOC'],
    ['hust', '机械设计基础', '机械工程', '线下旁听', '周三'],
    ['hust', '公共卫生概论', '医学', 'MOOC'],
    ['whut', '材料科学基础', '材料科学', 'MOOC'],
    ['whut', '土木工程施工', '土木建筑', '线下旁听', '周一'],
    ['cug', '地质学基础', '地球科学', '线下旁听', '周五'],
    ['cug', '地理信息系统原理', '测绘遥感', 'MOOC'],
    ['ccnu', '教育学原理', '师范教育', 'MOOC'],
    ['ccnu', '中国近现代史纲要', '人文社科', '线下旁听', '周三'],
    ['zuel', '微观经济学', '经济管理', 'MOOC'],
    ['zuel', '会计学原理', '经济管理', '线下旁听', '周二'],
    ['hzau', '普通生态学', '生命科学', 'MOOC'],
    ['hzau', '园艺植物栽培学', '农林园艺', '线下旁听', '周四'],
    ['hubu', '中国古代文学', '人文社科', 'MOOC'],
    ['wust', '钢铁冶金概论', '冶金材料', '线下旁听', '周一'],
    ['hbut', '电路分析基础', '电子信息', 'MOOC'],
    ['wit', '化工原理', '化学化工', '线下旁听', '周五'],
    ['ctgu', '水工建筑物', '水利电力', '线下旁听', '周二'],
    ['yangtzeu', '石油工程概论', '石油地质', 'MOOC'],
    ['wtu', '纺织材料学', '纺织科学', 'MOOC'],
    ['hbucm', '中医基础理论', '中医药', '线下旁听', '周三'],
  ];

  var courses = courseSeed.map(function (row, index) {
    var uni = universities.filter(function (u) { return u.id === row[0]; })[0];
    return {
      id: index + 1,
      universityId: row[0],
      university: uni ? uni.name : '',
      city: uni ? uni.city : '',
      name: row[1],
      category: row[2],
      mode: row[3],
      weekday: row[4] || null,
      seats: row[3] === '线下旁听' ? 20 + (index % 4) * 15 : null,
      credit: 1 + (index % 3),
    };
  });

  /* ---------- 校际联盟 ---------- */

  var alliances = [
    {
      name: '武汉七校联合办学',
      since: 2001,
      desc: '武汉大学、华中科技大学等七所部属高校互相开放选修课程、共享师资与图书馆资源',
      members: ['whu', 'hust', 'whut', 'cug', 'ccnu', 'zuel', 'hzau'],
    },
    {
      name: '地学学科创新联盟',
      since: 2016,
      desc: '依托中国地质大学（武汉）等地学优势学科组建的学科协作平台',
      members: ['cug', 'whu', 'hust', 'yangtzeu'],
    },
  ];

  /* ---------- 城市宜居指数（演示） ---------- */

  var livabilitySeed = {
    武汉市: [86, 92, 88, 74],
    宜昌市: [82, 74, 78, 82],
    荆州市: [74, 68, 72, 86],
  };

  var livability = {};
  cities.forEach(function (city) {
    var s = livabilitySeed[city.name] || [70, 62, 66, 84];
    livability[city.name] = {
      environment: s[0], transport: s[1], medical: s[2], friendly: s[3],
      overall: Math.round((s[0] * 0.3 + s[1] * 0.3 + s[2] * 0.2 + s[3] * 0.2)),
    };
  });

  /* ---------- 高校新闻热度（舆情演示） ---------- */

  var newsHeat = universities.map(function (uni, index) {
    var rand = mulberry32(index * 104729 + 17);
    var count = Math.round(120 + uni.aPlus * 45 + rand() * 260);
    return { universityId: uni.id, university: uni.name, newsCount: count, heat: Math.min(99, Math.round(count / 9)) };
  });

  window.DB = {
    universities: universities,
    disciplines: disciplines,
    cities: cities,
    scores: scores,
    cooperation: cooperation,
    cooperationTrend: cooperationTrend,
    poiProfiles: poiProfiles,
    highSchools: highSchools,
    history: history,
    courses: courses,
    alliances: alliances,
    livability: livability,
    newsHeat: newsHeat,
  };
})();
