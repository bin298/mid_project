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

  window.DB = {
    universities: universities,
    disciplines: disciplines,
    cities: cities,
    scores: scores,
    cooperation: cooperation,
    cooperationTrend: cooperationTrend,
  };
})();
