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
    ['hbnu', '湖北师范大学', 'Hubei Normal University', '黄石市', '黄石港区', '省重点', '师范', 115.056211, 30.232268, 1973, 25000, 2000, 0, 1, 2, 541, 91.6, 'https://www.hbnu.edu.cn', '0714-6515811', '湖北省黄石市黄石港区磁湖路11号'],
    // ---- 武汉公办本科（省属/部委属） ----
    ['scuec', '中南民族大学', 'South-Central Minzu University', '武汉市', '洪山区', '省重点', '民族', 114.3956, 30.4825, 1951, 28000, 1780, 0, 1, 4, 548, 92.3, 'https://www.scuec.edu.cn', '027-67842760', '湖北省武汉市洪山区民族大道182号'],
    ['whsu', '武汉体育学院', 'Wuhan Sports University', '武汉市', '洪山区', '省重点', '体育', 114.3656, 30.5183, 1953, 16000, 1100, 0, 1, 3, 530, 91.2, 'https://www.whsu.edu.cn', '027-87191222', '湖北省武汉市洪山区珞瑜路461号'],
    ['hifa', '湖北美术学院', 'Hubei Institute of Fine Arts', '武汉市', '武昌区', '省重点', '艺术', 114.3063, 30.5438, 1920, 9000, 700, 0, 1, 2, 525, 89.8, 'https://www.hifa.edu.cn', '027-81317222', '湖北省武汉市武昌区中山路374号'],
    ['whcm', '武汉音乐学院', 'Wuhan Conservatory of Music', '武汉市', '武昌区', '省重点', '艺术', 114.3082, 30.5408, 1953, 7000, 600, 0, 1, 2, 528, 90.1, 'https://www.whcm.edu.cn', '027-88065125', '湖北省武汉市武昌区解放路255号'],
    ['hbue', '湖北经济学院', 'Hubei University of Economics', '武汉市', '江夏区', '省属', '财经', 114.3967, 30.4032, 2002, 22000, 1300, 0, 1, 3, 532, 92.8, 'http://www.hbue.edu.cn', '027-81973777', '湖北省武汉市江夏区藏龙岛杨桥湖大道8号'],
    ['hue', '湖北第二师范学院', 'Hubei University of Education', '武汉市', '东湖高新区', '省属', '师范', 114.4266, 30.4487, 1931, 18000, 1000, 0, 0, 2, 512, 90.6, 'https://www.hue.edu.cn', '027-87943388', '湖北省武汉市东湖高新区光谷二路29号'],
    ['wbu', '武汉商学院', 'Wuhan Business University', '武汉市', '汉阳区', '省属', '财经', 114.1783, 30.4983, 1963, 15000, 900, 0, 0, 1, 500, 90.2, 'https://www.wbu.edu.cn', '027-84299886', '湖北省武汉市汉阳区东风大道816号'],
    // ---- 湖北其他市州公办本科 ----
    ['hgnu', '黄冈师范学院', 'Huanggang Normal University', '黄冈市', '黄州区', '省属', '师范', 114.9075, 30.4473, 1935, 20000, 1200, 0, 0, 2, 498, 90.8, 'https://www.hgnu.edu.cn', '0713-8616210', '湖北省黄冈市黄州区新港二路146号'],
    ['hbwl', '湖北文理学院', 'Hubei University of Arts and Science', '襄阳市', '襄城区', '省属', '综合', 112.1333, 32.0021, 1958, 20000, 1200, 0, 0, 3, 502, 91.0, 'https://www.hbuas.edu.cn', '0710-3590777', '湖北省襄阳市襄城区隆中路296号'],
    ['hbmu', '湖北医药学院', 'Hubei University of Medicine', '十堰市', '茅箭区', '省重点', '医药', 110.7980, 32.6285, 1965, 18000, 1100, 0, 1, 3, 522, 93.4, 'https://www.hbmu.edu.cn', '0719-8875000', '湖北省十堰市茅箭区人民南路30号'],
    ['hqau', '湖北汽车工业学院', 'Hubei University of Automotive Technology', '十堰市', '张湾区', '省属', '理工', 110.7806, 32.6526, 1972, 16000, 1000, 0, 0, 3, 498, 92.9, 'https://www.huat.edu.cn', '0719-8249555', '湖北省十堰市张湾区车城西路167号'],
    ['hblg', '湖北理工学院', 'Hubei Polytechnic University', '黄石市', '下陆区', '省属', '理工', 115.020938, 30.210286, 1975, 18000, 1100, 0, 0, 2, 496, 91.4, 'https://www.hbpu.edu.cn', '0714-6358188', '湖北省黄石市下陆区团城山街道桂林北路16号'],
    ['hbkt', '湖北科技学院', 'Hubei University of Science and Technology', '咸宁市', '咸安区', '省属', '综合', 114.3195, 29.8288, 1937, 20000, 1300, 0, 0, 3, 503, 91.8, 'https://www.hbust.edu.cn', '0715-8264666', '湖北省咸宁市咸安区咸宁大道88号'],
    ['hbeu', '湖北工程学院', 'Hubei Engineering University', '孝感市', '孝南区', '省属', '综合', 113.9188, 30.9232, 1943, 18000, 1100, 0, 0, 2, 500, 91.1, 'https://www.hbeu.cn', '0712-2345888', '湖北省孝感市孝南区交通大道272号'],
    ['hjnu', '汉江师范学院', 'Hanjiang Normal University', '十堰市', '张湾区', '省属', '师范', 110.7797, 32.6102, 1954, 13000, 800, 0, 0, 1, 492, 90.4, 'https://www.hjnu.edu.cn', '0719-8895333', '湖北省十堰市张湾区北京南路18号'],
    ['jcut', '荆楚理工学院', 'Jingchu University of Technology', '荆门市', '东宝区', '省属', '理工', 112.2040, 31.0353, 1956, 15000, 900, 0, 0, 1, 494, 90.7, 'https://www.jcut.edu.cn', '0724-2355777', '湖北省荆门市东宝区象山大道33号'],
    ['hbmzu', '湖北民族大学', 'Hubei Minzu University', '恩施土家族苗族自治州', '恩施市', '省重点', '民族', 109.4867, 30.2720, 1938, 22000, 1400, 0, 1, 4, 516, 92.0, 'https://www.hbmzu.edu.cn', '0718-8432366', '湖北省恩施市学院路39号'],
    // ---- 民办本科 / 独立学院转设 ----
    ['wasy', '武昌首义学院', 'Wuchang Shouyi University', '武汉市', '洪山区', '省属', '综合', 114.3355, 30.4902, 2000, 18000, 900, 0, 0, 0, 480, 90.5, 'http://www.wsyu.edu.cn', '027-88426111', '湖北省武汉市洪山区南湖大道178号'],
    ['whwh', '文华学院', 'Wenhua College', '武汉市', '东湖高新区', '省属', '理工', 114.4128, 30.4976, 2003, 15000, 800, 0, 0, 0, 478, 91.0, 'http://www.hustwenhua.net', '027-87538888', '湖北省武汉市东湖高新区文华园路8号'],
    ['wuic', '武汉学院', 'Wuhan College', '武汉市', '江夏区', '省属', '财经', 114.3115, 30.3563, 2003, 14000, 750, 0, 0, 0, 476, 90.2, 'http://www.whxy.edu.cn', '027-81811888', '湖北省武汉市江夏区黄家湖大道333号'],
    ['whhu', '武汉东湖学院', 'Wuhan Donghu University', '武汉市', '江夏区', '省属', '综合', 114.3455, 30.3886, 2000, 17000, 850, 0, 0, 0, 474, 89.9, 'http://www.wdu.edu.cn', '027-81935678', '湖北省武汉市江夏区江夏大道66号'],
    ['hkxy', '汉口学院', 'Hankou University', '武汉市', '江夏区', '省属', '综合', 114.3225, 30.3772, 2000, 16000, 800, 0, 0, 0, 472, 89.6, 'http://www.hkxy.edu.cn', '027-59410088', '湖北省武汉市江夏区文化大道299号'],
    ['wustt', '武昌理工学院', 'Wuchang University of Technology', '武汉市', '江夏区', '省属', '理工', 114.3545, 30.4296, 1997, 17000, 850, 0, 0, 0, 475, 90.3, 'https://www.wut.edu.cn', '027-81652888', '湖北省武汉市江夏区江夏大道16号'],
    ['wtbu', '武汉工商学院', 'Wuhan Technology and Business University', '武汉市', '洪山区', '省属', '财经', 114.2945, 30.3142, 2002, 14000, 700, 0, 0, 0, 470, 89.8, 'http://www.wtbu.edu.cn', '027-88147111', '湖北省武汉市洪山区黄家湖西路3号'],
    ['whxlg', '武汉华夏理工学院', 'Wuhan Huaxia University of Technology', '武汉市', '东湖高新区', '省属', '理工', 114.4370, 30.4388, 2003, 13000, 650, 0, 0, 0, 471, 89.7, 'http://www.whxlg.com', '027-81695777', '湖北省武汉市东湖高新区关山大道489号'],
    ['whsw', '武汉生物工程学院', 'Wuhan Bioengineering Institute', '武汉市', '新洲区', '省属', '理工', 114.5830, 30.6803, 1993, 16000, 800, 0, 0, 0, 469, 89.5, 'http://www.whsw.cn', '027-89649888', '湖北省武汉市新洲区阳逻经济开发区汉施路1号'],
    ['hbsm', '湖北商贸学院', 'Hubei Business College', '武汉市', '洪山区', '省属', '财经', 114.4066, 30.4708, 1995, 11000, 550, 0, 0, 0, 466, 88.9, 'http://www.hbc.edu.cn', '027-87660999', '湖北省武汉市洪山区雄楚大街634号'],
    ['jzxy', '荆州学院', 'Jingzhou College', '荆州市', '荆州区', '省属', '综合', 112.2390, 30.3346, 2004, 10000, 500, 0, 0, 0, 464, 88.6, 'http://www.jzxy.edu.cn', '0716-8067000', '湖北省荆州市荆州区学苑路88号'],
    ['hbes', '湖北恩施学院', 'Hubei Enshi College', '恩施土家族苗族自治州', '恩施市', '省属', '综合', 109.4590, 30.2585, 2003, 12000, 600, 0, 0, 0, 463, 88.4, 'http://www.hbes.edu.cn', '0718-8965888', '湖北省恩施市金桂大道147号'],
    // ---- 武汉公办高职 ----
    ['wtc', '武汉职业技术学院', 'Wuhan Polytechnic', '武汉市', '东湖高新区', '专科（高职）', '综合', 114.4120, 30.4756, 1972, 20000, 1100, 0, 0, 0, 412, 94.5, 'https://www.wtc.edu.cn', '027-87766666', '湖北省武汉市东湖高新区关山大道463号'],
    ['whsp', '武汉船舶职业技术学院', 'Wuhan Institute of Shipbuilding Technology', '武汉市', '汉阳区', '专科（高职）', '理工', 114.2155, 30.5448, 1950, 13000, 700, 0, 0, 0, 402, 93.8, 'http://www.wsp.edu.cn', '027-84803666', '湖北省武汉市汉阳区铁桥村6号'],
    ['wru', '武汉铁路职业技术学院', 'Wuhan Railway Vocational College', '武汉市', '江夏区', '专科（高职）', '理工', 114.3770, 30.4068, 1955, 15000, 800, 0, 0, 0, 418, 94.8, 'http://www.wru.edu.cn', '027-51188188', '湖北省武汉市江夏区藏龙岛大道1号'],
    ['whrj', '武汉软件工程职业学院', 'Wuhan Vocational College of Software and Engineering', '武汉市', '东湖高新区', '专科（高职）', '理工', 114.4382, 30.4670, 2002, 16000, 850, 0, 0, 0, 420, 95.0, 'http://www.whsvc.com.cn', '027-87796777', '湖北省武汉市东湖高新区光谷大道117号'],
    ['whcs', '武汉城市职业学院', 'Wuhan City Vocational College', '武汉市', '洪山区', '专科（高职）', '综合', 114.3180, 30.4795, 1905, 14000, 750, 0, 0, 0, 398, 93.2, 'http://www.whcvc.edu.cn', '027-81805999', '湖北省武汉市洪山区野芷湖西路16号'],
    ['hbjt', '湖北交通职业技术学院', 'Hubei Communications Technical College', '武汉市', '武昌区', '专科（高职）', '理工', 114.3442, 30.5503, 1956, 12000, 650, 0, 0, 0, 405, 93.5, 'http://www.hbct.edu.cn', '027-86801888', '湖北省武汉市武昌区和平大道1048号'],
    ['whjz', '武汉交通职业学院', 'Wuhan Technical College of Communications', '武汉市', '洪山区', '专科（高职）', '理工', 114.2930, 30.3350, 2003, 15000, 800, 0, 0, 0, 396, 93.0, 'http://www.whtcc.edu.cn', '027-88617000', '湖北省武汉市洪山区黄家湖西路6号'],
    ['hbkj', '湖北科技职业学院', 'Hubei Science and Technology College', '武汉市', '东湖高新区', '专科（高职）', '理工', 114.4160, 30.4540, 2007, 9000, 500, 0, 0, 0, 390, 92.6, 'http://www.hbkvc.cn', '027-87552000', '湖北省武汉市东湖高新区软件园路2号'],
    ['hbcj', '湖北城市建设职业技术学院', 'Hubei Urban Construction Vocational and Technical College', '武汉市', '江夏区', '专科（高职）', '理工', 114.3945, 30.3910, 1978, 9000, 500, 0, 0, 0, 385, 92.8, 'http://www.hbjcc.edu.cn', '027-81326888', '湖北省武汉市江夏区藏龙岛科技园'],
    ['hbsw', '湖北生物科技职业学院', 'Hubei Biotechnology Vocational College', '武汉市', '洪山区', '专科（高职）', '农林', 114.3082, 30.3268, 1958, 8000, 450, 0, 0, 0, 380, 92.2, 'http://www.hbswkj.cn', '027-87667111', '湖北省武汉市洪山区野芷湖西路10号'],
    ['cjzy', '长江职业学院', 'Changjiang Polytechnic', '武汉市', '洪山区', '专科（高职）', '综合', 114.4048, 30.4780, 1984, 11000, 550, 0, 0, 0, 372, 91.5, 'http://www.cjxy.edu.cn', '027-87170166', '湖北省武汉市洪山区雄楚大道918号'],
    ['cjgc', '长江工程职业技术学院', 'Changjiang Institute of Technology', '武汉市', '江夏区', '专科（高职）', '理工', 114.3630, 30.3688, 1974, 10000, 550, 0, 0, 0, 384, 92.4, 'http://www.cjxy.com.cn', '027-87933388', '湖北省武汉市江夏区文化大道9号'],
    ['hbsl', '湖北水利水电职业技术学院', 'Hubei Water Resources Technical College', '武汉市', '洪山区', '专科（高职）', '理工', 114.3452, 30.5152, 2002, 9000, 480, 0, 0, 0, 378, 92.0, 'http://www.hbslzy.cn', '027-87378088', '湖北省武汉市洪山区珞狮南路306号'],
    ['hbcs', '湖北财税职业学院', 'Hubei Finance and Taxation Vocational College', '武汉市', '武昌区', '专科（高职）', '财经', 114.3055, 30.4936, 1987, 7000, 400, 0, 0, 0, 390, 91.8, 'http://www.hbcsxy.cn', '027-88115777', '湖北省武汉市武昌区白沙洲大道110号'],
    // ---- 湖北其他市州公办高职 ----
    ['xyzy', '襄阳职业技术学院', 'Xiangyang Polytechnic', '襄阳市', '襄城区', '专科（高职）', '综合', 112.1530, 31.9930, 2000, 18000, 1000, 0, 0, 0, 398, 93.6, 'https://www.xyzy.hb.cn', '0710-3513613', '湖北省襄阳市襄城区大学路1号'],
    ['hbgy', '湖北工业职业技术学院', 'Hubei Industrial Vocational Technical College', '十堰市', '茅箭区', '专科（高职）', '理工', 110.7890, 32.6202, 1976, 14000, 750, 0, 0, 0, 382, 92.5, 'http://www.hbgy.com.cn', '0719-8121999', '湖北省十堰市茅箭区北京中路28号'],
    ['hbsx', '湖北三峡职业技术学院', 'Hubei Three Gorges Polytechnic', '宜昌市', '西陵区', '专科（高职）', '综合', 111.3230, 30.6760, 2002, 13000, 700, 0, 0, 0, 384, 92.3, 'http://www.hbsxzy.cn', '0717-6681999', '湖北省宜昌市西陵区大学路18号'],
    ['jzzy', '荆州职业技术学院', 'Jingzhou Vocational Institute of Technology', '荆州市', '荆州区', '专科（高职）', '综合', 112.2560, 30.3105, 2001, 16000, 850, 0, 0, 0, 378, 92.6, 'http://www.jzit.edu.cn', '0716-8022888', '湖北省荆州市荆州区学苑路66号'],
    ['hbzy', '湖北中医药高等专科学校', 'Hubei College of Chinese Medicine', '荆州市', '荆州区', '专科（高职）', '医药', 112.1760, 30.3495, 2002, 9000, 500, 0, 0, 0, 408, 93.0, 'http://www.hbzyy.edu.cn', '0716-8023501', '湖北省荆州市荆州区学苑路87号'],
    ['hgzy', '黄冈职业技术学院', 'Huanggang Polytechnic College', '黄冈市', '黄州区', '专科（高职）', '综合', 114.9300, 30.4300, 1999, 15000, 800, 0, 0, 0, 380, 93.2, 'http://www.hgpu.edu.cn', '0713-8346666', '湖北省黄冈市黄州区南湖桃园街109号'],
    ['ezzy', '鄂州职业大学', 'Ezhou Vocational University', '鄂州市', '鄂城区', '专科（高职）', '综合', 114.8900, 30.3830, 1984, 11000, 600, 0, 0, 0, 375, 92.0, 'http://www.ezu.net.cn', '0711-3268888', '湖北省鄂州市鄂城区凤凰路77号'],
    ['xnzy', '咸宁职业技术学院', 'Xianning Vocational Technical College', '咸宁市', '咸安区', '专科（高职）', '综合', 114.3330, 29.8560, 1975, 12000, 650, 0, 0, 0, 372, 91.8, 'http://www.xnec.cn', '0715-8211888', '湖北省咸宁市咸安区咸宁大道118号'],
    ['suizy', '随州职业技术学院', 'Suizhou Vocational and Technical College', '随州市', '曾都区', '专科（高职）', '综合', 113.3860, 31.6900, 2002, 10000, 550, 0, 0, 0, 368, 91.2, 'http://www.szy.net.cn', '0722-3806888', '湖北省随州市曾都区迎宾大道38号'],
    ['eszy', '恩施职业技术学院', 'Enshi Polytechnic College', '恩施土家族苗族自治州', '恩施市', '专科（高职）', '综合', 109.5120, 30.2470, 2000, 13000, 700, 0, 0, 0, 366, 90.8, 'http://www.eszy.edu.cn', '0718-8432222', '湖北省恩施市学院路120号'],
    ['xtzy', '仙桃职业学院', 'Xiantao Polytechnic', '仙桃市', '城区', '专科（高职）', '综合', 113.4540, 30.3650, 2002, 11000, 600, 0, 0, 0, 370, 91.5, 'http://www.xtzy.com.cn', '0728-3326888', '湖北省仙桃市纺织大道14号'],
    ['jhys', '江汉艺术职业学院', 'Jianghan Art Vocational College', '潜江市', '城区', '专科（高职）', '艺术', 112.8990, 30.4020, 1959, 8000, 450, 0, 0, 0, 360, 90.5, 'http://www.jhxy.net.cn', '0728-6232777', '湖北省潜江市潜阳大道8号'],
    // ---- 2025 教育部名单补充：本科（民办/独立学院） ----
    ['whpu', '武汉轻工大学', 'Wuhan Polytechnic University', '武汉市', '东西湖区', '省属', '理工', 114.2452, 30.6472, 1951, 17000, 1300, 0, 0, 0, 512, 92.1, 'https://www.whpu.edu.cn', '', '湖北省武汉市东西湖区'],
    ['hbpa', '湖北警官学院', 'Hubei Police Officer Academy', '武汉市', '硚口区', '省属', '政法', 114.2148, 30.5862, 1949, 7000, 500, 0, 0, 0, 498, 94.6, 'http://www.hbpa.edu.cn', '', '湖北省武汉市硚口区'],
    ['whqc', '武汉晴川学院', 'Wuhan Qingchuan University', '武汉市', '江夏区', '省属', '综合', 114.3312, 30.4012, 2006, 11000, 700, 0, 0, 0, 452, 89.4, '', '', '湖北省武汉市江夏区'],
    ['hdzx', '湖北大学知行学院', 'Zhixing College of Hubei University', '武汉市', '江岸区', '省属', '综合', 114.345, 30.638, 2000, 10000, 600, 0, 0, 0, 460, 89.8, '', '', '湖北省武汉市江岸区'],
    ['whcsxy', '武汉城市学院', 'Wuhan City College', '武汉市', '江夏区', '省属', '综合', 114.428, 30.552, 2002, 13000, 800, 0, 0, 0, 466, 90.2, '', '', '湖北省武汉市江夏区'],
    ['ctgukj', '三峡大学科技学院', 'College of Science and Technology of CTGU', '宜昌市', '西陵区', '省属', '综合', 111.309, 30.713, 2000, 9000, 550, 0, 0, 0, 458, 89.6, '', '', '湖北省宜昌市西陵区'],
    ['whwlxy', '武汉文理学院', 'Wuhan University of Arts and Science', '武汉市', '沌口开发区', '省属', '综合', 114.162, 30.508, 2002, 10000, 600, 0, 0, 0, 454, 89.2, '', '', '湖北省武汉市沌口开发区'],
    ['hgdgc', '湖北工业大学工程技术学院', 'Engineering and Technology College of HBUT', '武汉市', '洪山区', '省属', '理工', 114.322, 30.487, 2002, 11000, 650, 0, 0, 0, 462, 89.9, '', '', '湖北省武汉市洪山区'],
    ['witpt', '武汉工程大学邮电与信息工程学院', 'Post and Telecommunication College of WIT', '武汉市', '洪山区', '省属', '理工', 114.404, 30.518, 2002, 10000, 600, 0, 0, 0, 460, 89.7, '', '', '湖北省武汉市洪山区'],
    ['wtuwjm', '武汉纺织大学外经贸学院', 'College of International Economics and Trade of WTU', '武汉市', '江夏区', '省属', '财经', 114.375, 30.395, 2002, 9000, 550, 0, 0, 0, 456, 89.3, '', '', '湖北省武汉市江夏区'],
    ['wcgxy', '武昌工学院', 'Wuchang Institute of Technology', '武汉市', '洪山区', '省属', '理工', 114.295, 30.465, 2002, 11000, 700, 0, 0, 0, 448, 88.8, '', '', '湖北省武汉市洪山区'],
    ['ytwl', '长江大学文理学院', 'College of Arts and Sciences of Yangtze University', '荆州市', '荆州区', '省属', '综合', 112.238, 30.332, 2004, 9000, 550, 0, 0, 0, 452, 89.1, '', '', '湖北省荆州市荆州区'],
    ['hqkj', '湖北汽车工业学院科技学院', 'Science and Technology College of HUAT', '十堰市', '张湾区', '省属', '理工', 110.781, 32.651, 2003, 8000, 500, 0, 0, 0, 450, 89, '', '', '湖北省十堰市张湾区'],
    ['hbmyyh', '湖北医药学院药护学院', 'School of Medicine and Nursing of Hubei University of Medicine', '十堰市', '茅箭区', '省属', '医药', 110.7985, 32.628, 2003, 9000, 550, 0, 0, 0, 462, 89.8, '', '', '湖北省十堰市茅箭区'],
    ['hbfs', '湖北经济学院法商学院', 'Law and Business College of Hubei University of Economics', '武汉市', '江夏区', '省属', '财经', 114.398, 30.402, 2003, 10000, 600, 0, 0, 0, 464, 90, '', '', '湖北省武汉市江夏区'],
    ['whtykj', '武汉体育学院体育科技学院', 'College of Sports Science and Technology of WSU', '武汉市', '洪山区', '省属', '体育', 114.366, 30.518, 2003, 7000, 450, 0, 0, 0, 440, 88.6, '', '', '湖北省武汉市洪山区'],
    ['hbnwl', '湖北师范大学文理学院', 'College of Arts and Sciences of Hubei Normal University', '黄石市', '大冶市（黄石经开区）', '省属', '综合', 115.109966, 30.155895, 2003, 12970, 1018, 0, 0, 0, 470, 90.4, 'https://wlxy.hbnu.edu.cn', '0714-5221122', '湖北省黄石市大冶市黄石经济技术开发区金山大道东666号'],
    ['hbwllg', '湖北文理学院理工学院', 'College of Science and Technology of HBUAS', '襄阳市', '襄城区', '省属', '理工', 112.134, 32.003, 2003, 9000, 550, 0, 0, 0, 452, 89.2, '', '', '湖北省襄阳市襄城区'],
    ['hbexjs', '湖北工程学院新技术学院', 'College of New Technology of Hubei Engineering University', '孝感市', '孝南区', '省属', '理工', 113.919, 30.924, 2003, 8000, 500, 0, 0, 0, 448, 89, '', '', '湖北省孝感市孝南区'],
    ['whgcxy', '武汉工程科技学院', 'Wuhan University of Engineering Science', '武汉市', '江夏区', '省属', '理工', 114.32, 30.358, 2004, 12000, 700, 0, 0, 0, 458, 89.5, '', '', '湖北省武汉市江夏区'],
    ['whcmxy', '武汉传媒学院', 'Wuhan University of Communication', '武汉市', '江夏区', '省属', '艺术', 114.362, 30.418, 2004, 11000, 700, 0, 0, 0, 454, 89.6, 'https://www.whmc.edu.cn', '', '湖北省武汉市江夏区'],
    ['wids', '武汉设计工程学院', 'Wuhan Institute of Design and Sciences', '武汉市', '江夏区', '省属', '艺术', 114.39, 30.41, 2004, 10000, 600, 0, 0, 0, 452, 89.4, 'https://www.wids.edu.cn', '', '湖北省武汉市江夏区'],
    // ---- 2025 教育部名单补充：专科（高职） ----
    ['jzlg', '荆州理工职业学院', 'Jingzhou Institute of Technology', '荆州市', '荆州区', '专科（高职）', '理工', 112.215, 30.33, 1983, 9000, 550, 0, 0, 0, 352, 92.4, '', '', '湖北省荆州市荆州区'],
    ['hbvtc', '湖北职业技术学院', 'Hubei Polytechnic Institute', '孝感市', '孝南区', '专科（高职）', '综合', 113.933, 30.918, 1951, 16000, 1200, 0, 0, 0, 386, 94.1, 'https://www.hbvtc.edu.cn', '', '湖北省孝感市孝南区'],
    ['whgm', '武汉工贸职业学院', 'Wuhan Vocational College of Industry and Trade', '武汉市', '洪山区', '专科（高职）', '综合', 114.406, 30.474, 1998, 7000, 400, 0, 0, 0, 336, 91.2, '', '', '湖北省武汉市洪山区'],
    ['whgczy', '武汉工程职业技术学院', 'Wuhan Engineering Vocational College', '武汉市', '洪山区', '专科（高职）', '理工', 114.393, 30.622, 1980, 9000, 550, 0, 0, 0, 368, 93, '', '', '湖北省武汉市洪山区'],
    ['hbqg', '湖北轻工职业技术学院', 'Hubei Light Industry Vocational College', '武汉市', '洪山区', '专科（高职）', '理工', 114.348, 30.52, 1956, 8000, 480, 0, 0, 0, 372, 93.2, '', '', '湖北省武汉市洪山区'],
    ['whhh', '武汉航海职业技术学院', 'Wuhan Marine Vocational College', '武汉市', '洪山区', '专科（高职）', '理工', 114.406, 30.473, 1955, 7000, 420, 0, 0, 0, 360, 93.4, '', '', '湖北省武汉市洪山区'],
    ['whdl', '武汉电力职业技术学院', 'Wuhan Electric Power Vocational College', '武汉市', '洪山区', '专科（高职）', '理工', 114.356, 30.523, 1953, 8000, 460, 0, 0, 0, 396, 95.2, '', '', '湖北省武汉市洪山区'],
    ['whjg', '武汉警官职业学院', 'Wuhan Police Vocational College', '武汉市', '东西湖区', '专科（高职）', '政法', 114.136, 30.626, 1981, 8000, 500, 0, 0, 0, 380, 94.8, '', '', '湖北省武汉市东西湖区'],
    ['hbkf', '湖北开放职业学院', 'Hubei Open Vocational College', '武汉市', '洪山区', '专科（高职）', '综合', 114.381, 30.489, 1993, 6000, 380, 0, 0, 0, 330, 91, '', '', '湖北省武汉市洪山区'],
    ['whkj', '武汉科技职业学院', 'Wuhan Vocational College of Science and Technology', '武汉市', '洪山区', '专科（高职）', '理工', 114.47, 30.598, 2000, 6000, 380, 0, 0, 0, 334, 91.1, '', '', '湖北省武汉市洪山区'],
    ['whwy', '武汉外语外事职业学院', 'Wuhan Vocational College of Foreign Languages and Foreign Affairs', '武汉市', '江夏区', '专科（高职）', '综合', 114.335, 30.408, 2002, 8000, 500, 0, 0, 0, 342, 91.6, '', '', '湖北省武汉市江夏区'],
    ['whxxcb', '武汉信息传播职业技术学院', 'Wuhan Vocational College of Information Communication', '武汉市', '江夏区', '专科（高职）', '综合', 114.34, 30.405, 2002, 7000, 420, 0, 0, 0, 340, 91.4, '', '', '湖北省武汉市江夏区'],
    ['wczy', '武昌职业学院', 'Wuchang Vocational College', '武汉市', '江夏区', '专科（高职）', '综合', 114.362, 30.348, 2002, 11000, 700, 0, 0, 0, 344, 91.8, '', '', '湖北省武汉市江夏区'],
    ['whsm', '武汉商贸职业学院', 'Wuhan Vocational College of Commerce and Trade', '武汉市', '江夏区', '专科（高职）', '财经', 114.43, 30.455, 2002, 9000, 550, 0, 0, 0, 338, 91.3, '', '', '湖北省武汉市江夏区'],
    ['hbys', '湖北艺术职业学院', 'Hubei Vocational College of Art', '武汉市', '洪山区', '专科（高职）', '艺术', 114.338, 30.531, 1958, 6000, 380, 0, 0, 0, 336, 91, '', '', '湖北省武汉市洪山区'],
    ['whmz', '武汉民政职业学院', 'Wuhan Vocational College of Civil Affairs', '武汉市', '洪山区', '专科（高职）', '综合', 114.366, 30.515, 1986, 6000, 380, 0, 0, 0, 348, 92, '', '', '湖北省武汉市洪山区'],
    ['hgyj', '湖北黄冈应急管理职业技术学院', 'Hubei Huanggang Vocational College of Emergency Management', '黄冈市', '黄州区', '专科（高职）', '综合', 114.9, 30.42, 2020, 6000, 400, 0, 0, 0, 330, 91.5, '', '', '湖北省黄冈市黄州区'],
    ['hgkj', '黄冈科技职业学院', 'Huanggang Vocational College of Science and Technology', '黄冈市', '黄州区', '专科（高职）', '理工', 114.88, 30.46, 2004, 7000, 450, 0, 0, 0, 332, 90.9, '', '', '湖北省黄冈市黄州区'],
    ['hbgt', '湖北国土资源职业学院', 'Hubei Vocational College of Land and Resources', '武汉市', '汉南区', '专科（高职）', '理工', 114.07, 30.31, 1978, 8000, 500, 0, 0, 0, 360, 93.1, '', '', '湖北省武汉市汉南区'],
    ['hbst', '湖北生态工程职业技术学院', 'Hubei Vocational College of Ecological Engineering', '武汉市', '江夏区', '专科（高职）', '农林', 114.316, 30.362, 1952, 9000, 550, 0, 0, 0, 356, 92.8, '', '', '湖北省武汉市江夏区'],
    ['sxdl', '三峡电力职业学院', 'Three Gorges Vocational College of Electric Power', '宜昌市', '西陵区', '专科（高职）', '理工', 111.305, 30.705, 1975, 8000, 480, 0, 0, 0, 374, 94.5, '', '', '湖北省宜昌市西陵区'],
    ['hbqn', '湖北青年职业学院', 'Hubei Youth Vocational College', '武汉市', '洪山区', '专科（高职）', '综合', 114.39, 30.488, 1952, 6000, 380, 0, 0, 0, 334, 91.2, '', '', '湖北省武汉市洪山区'],
    ['hbei', '湖北工程职业学院', 'Hubei Engineering Institute', '黄石市', '大冶市（黄石经开区）', '专科（高职）', '理工', 115.111359, 30.145094, 1964, 14600, 1790, 0, 0, 0, 372, 93.6, 'http://www.hbei.com.cn', '0714-6352686', '湖北省黄石市大冶市汪仁镇大棋大道路东366号'],
    ['sxly', '三峡旅游职业技术学院', 'Three Gorges Vocational College of Tourism', '宜昌市', '西陵区', '专科（高职）', '综合', 111.323, 30.676, 2005, 8000, 500, 0, 0, 0, 346, 92.2, '', '', '湖北省宜昌市西陵区'],
    ['tmzy', '天门职业学院', 'Tianmen Vocational College', '天门市', '城区', '专科（高职）', '综合', 113.17, 30.66, 2010, 7000, 450, 0, 0, 0, 330, 91, '', '', '湖北省天门市'],
    ['hbty', '湖北体育职业学院', 'Hubei Vocational College of Sports', '武汉市', '东湖高新区', '专科（高职）', '体育', 114.43, 30.49, 1978, 5000, 350, 0, 0, 0, 320, 90.5, '', '', '湖北省武汉市东湖高新区'],
    ['xyqc', '襄阳汽车职业技术学院', 'Xiangyang Vocational College of Automobile', '襄阳市', '襄城区', '专科（高职）', '理工', 112.1, 31.97, 1985, 9000, 550, 0, 0, 0, 350, 93, '', '', '湖北省襄阳市襄城区'],
    ['hbyou', '湖北幼儿师范高等专科学校', 'Hubei Preschool Teachers College', '武汉市', '江夏区', '专科（高职）', '师范', 114.335, 30.402, 1951, 9000, 600, 0, 0, 0, 372, 94, '', '', '湖北省武汉市江夏区'],
    ['hbtd', '湖北铁道运输职业学院', 'Hubei Vocational College of Railway Transportation', '武汉市', '洪山区', '专科（高职）', '理工', 114.345, 30.478, 1972, 7000, 420, 0, 0, 0, 366, 94.2, '', '', '湖北省武汉市洪山区'],
    ['whhs', '武汉海事职业学院', 'Wuhan Vocational College of Maritime', '武汉市', '江夏区', '专科（高职）', '理工', 114.338, 30.407, 1979, 6000, 380, 0, 0, 0, 344, 93.2, '', '', '湖北省武汉市江夏区'],
    ['cjys', '长江艺术工程职业学院', 'Changjiang Vocational College of Art Engineering', '荆州市', '荆州区', '专科（高职）', '艺术', 112.22, 30.32, 2007, 7000, 450, 0, 0, 0, 330, 90.8, '', '', '湖北省荆州市荆州区'],
    ['jmzy', '荆门职业学院', 'Jingmen Vocational College', '荆门市', '东宝区', '专科（高职）', '综合', 112.205, 31.03, 2008, 8000, 500, 0, 0, 0, 340, 91.6, '', '', '湖北省荆门市东宝区'],
    ['whql', '武汉铁路桥梁职业学院', 'Wuhan Vocational College of Railway Bridge', '武汉市', '汉阳区', '专科（高职）', '理工', 114.245, 30.55, 1973, 7000, 420, 0, 0, 0, 370, 94.4, '', '', '湖北省武汉市汉阳区'],
    ['whgg', '武汉光谷职业学院', 'Wuhan Optical Valley Vocational College', '武汉市', '东湖高新区', '专科（高职）', '综合', 114.42, 30.47, 2003, 8000, 500, 0, 0, 0, 338, 91.2, '', '', '湖北省武汉市东湖高新区'],
    ['hbjk', '湖北健康职业学院', 'Hubei Vocational College of Health', '咸宁市', '咸安区', '专科（高职）', '医药', 114.33, 29.85, 2020, 6000, 400, 0, 0, 0, 336, 92, '', '', '湖北省咸宁市咸安区'],
    ['hbmj', '湖北孝感美珈职业学院', 'Hubei Xiaogan Meijia Vocational College', '孝感市', '孝南区', '专科（高职）', '综合', 113.94, 30.9, 2021, 5000, 350, 0, 0, 0, 326, 90.6, '', '', '湖北省孝感市孝南区'],
    ['xykl', '襄阳科技职业学院', 'Xiangyang Vocational College of Science and Technology', '襄阳市', '襄城区', '专科（高职）', '理工', 112.14, 31.98, 2021, 6000, 400, 0, 0, 0, 332, 90.8, '', '', '湖北省襄阳市襄城区'],
    ['yckj', '宜昌科技职业学院', 'Yichang Vocational College of Science and Technology', '宜昌市', '夷陵区', '专科（高职）', '理工', 111.32, 30.73, 2021, 6000, 400, 0, 0, 0, 334, 90.9, '', '', '湖北省宜昌市夷陵区'],
    ['jmth', '荆门通用航空职业技术学院', 'Jingmen Vocational College of General Aviation', '荆门市', '东宝区', '专科（高职）', '理工', 112.18, 31.02, 2021, 5000, 350, 0, 0, 0, 330, 90.7, '', '', '湖北省荆门市东宝区'],
  ];

  // 民办院校（依据教育部名单备注「民办」）
  var PRIVATE_NAMES = [
    '武昌首义学院', '文华学院', '武汉学院', '武汉东湖学院', '汉口学院', '武昌理工学院',
    '武汉工商学院', '武汉华夏理工学院', '武汉生物工程学院', '湖北商贸学院', '荆州学院', '湖北恩施学院',
    '武汉晴川学院', '湖北大学知行学院', '武汉城市学院', '三峡大学科技学院', '武汉文理学院',
    '湖北工业大学工程技术学院', '武汉工程大学邮电与信息工程学院', '武汉纺织大学外经贸学院',
    '武昌工学院', '长江大学文理学院', '湖北汽车工业学院科技学院', '湖北医药学院药护学院',
    '湖北经济学院法商学院', '武汉体育学院体育科技学院', '湖北师范大学文理学院',
    '湖北文理学院理工学院', '湖北工程学院新技术学院', '武汉工程科技学院', '武汉传媒学院',
    '武汉设计工程学院', '武汉工贸职业学院', '湖北开放职业学院', '武汉科技职业学院',
    '武汉外语外事职业学院', '武汉信息传播职业技术学院', '武昌职业学院', '武汉商贸职业学院',
    '黄冈科技职业学院', '长江艺术工程职业学院', '武汉光谷职业学院', '湖北健康职业学院',
    '湖北孝感美珈职业学院',
  ];

  var universities = universitySeed.map(function (row, index) {
    var isPrivate = PRIVATE_NAMES.indexOf(row[1]) >= 0;
    var u = {
      id: row[0], name: row[1], enName: row[2], city: row[3], district: row[4],
      level: row[5], type: row[6], lng: row[7], lat: row[8], founded: row[9],
      students: row[10], area: row[11], aPlus: row[12], a: row[13], aMinus: row[14],
      score2024: row[15], employmentRate: row[16], website: row[17], phone: row[18],
      address: row[19],
      affiliation: isPrivate ? '湖北省教育厅' : (row[5].indexOf('985') === 0 || row[5].indexOf('211') === 0 ? '教育部' : '湖北省'),
      isPublic: !isPrivate,
      order: index,
    };
    u.intro = u.name + '位于' + u.city + '，是一所以' + u.type + '学科为特色的' + u.level + '高校，在人才培养、科学研究和区域服务方面具有较强影响力。';
    // 五维综合评分（演示指标，用于雷达图）
    u.radar = {
      学科实力: Math.min(98, 58 + u.aPlus * 8 + u.a * 2 + u.aMinus),
      师资规模: Math.min(96, 52 + Math.round(u.students / 2200)),
      科研产出: Math.min(97, 56 + u.aPlus * 7 + u.a * 2),
      生源质量: Math.max(15, Math.min(98, Math.round((u.score2024 - 480) / 1.75))),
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
    ['whu', '法学', '0301', '法学', 'A'],
    ['whu', '理论经济学', '0201', '经济学', 'A'],
    ['whu', '水利工程', '0815', '工学', 'A'],
    ['whu', '口腔医学', '1003', '医学', 'A'],
    ['whu', '生物学', '0710', '理学', 'A'],
    ['hust', '电气工程', '0808', '工学', 'A'],
    ['hust', '计算机科学与技术', '0812', '工学', 'A'],
    ['hust', '临床医学', '1002', '医学', 'A'],
    ['whut', '交通运输工程', '0823', '工学', 'A-'],
    ['whut', '机械工程', '0802', '工学', 'A-'],
    ['ccnu', '马克思主义理论', '0305', '法学', 'A'],
    ['ccnu', '教育学', '0401', '教育学', 'A'],
    ['ccnu', '政治学', '0302', '法学', 'A'],
    ['ccnu', '中国史', '0602', '历史学', 'A'],
    ['zuel', '应用经济学', '0202', '经济学', 'A-'],
    ['zuel', '法学', '0301', '法学', 'A-'],
    ['hzau', '作物学', '0901', '农学', 'A'],
    ['cug', '环境科学与工程', '0830', '工学', 'A-'],
  ];

  var disciplines = disciplineSeed.map(function (row, index) {
    var uni = universities.filter(function (u) { return u.id === row[0]; })[0];
    return {
      id: index + 1, universityId: row[0], university: uni ? uni.name : '',
      city: uni ? uni.city : '', discipline: row[1], code: row[2],
      category: row[3], grade: row[4], round: '第四轮',
    };
  });

  /* ---------- 本科专业 → 开设院校与专业等级（演示数据） ---------- */
  var majorSeed = [
    ['地理信息科学', '理学', [
      ['whu', 'A+'], ['cug', 'A+'], ['ccnu', 'A-'], ['whut', 'B+'],
      ['hubu', 'B+'], ['yangtzeu', 'B'], ['hbnu', 'B-'], ['hbkt', 'C+'], ['hgnu', 'C'],
    ]],
    ['测绘工程', '工学', [
      ['whu', 'A+'], ['cug', 'A+'], ['whut', 'A-'], ['hubu', 'B+'],
      ['hbut', 'B'], ['hblg', 'B-'], ['hbnu', 'C+'],
    ]],
    ['计算机科学与技术', '工学', [
      ['hust', 'A'], ['whu', 'A-'], ['whut', 'B+'], ['ccnu', 'B+'],
      ['zuel', 'B'], ['hubu', 'B'], ['wust', 'B-'], ['hbut', 'B-'],
      ['wit', 'B-'], ['scuec', 'C+'], ['yangtzeu', 'C+'], ['hbnu', 'C+'], ['jhun', 'C'],
    ]],
    ['软件工程', '工学', [
      ['hust', 'A'], ['whu', 'B+'], ['whut', 'B+'], ['hubu', 'B'],
      ['wit', 'B-'], ['hbut', 'C+'], ['wust', 'C+'], ['hbnu', 'C'],
    ]],
    ['临床医学', '医学', [
      ['hust', 'A'], ['whu', 'A-'], ['whut', 'B'], ['hbmu', 'B-'],
      ['hbucm', 'C+'], ['ctgu', 'C+'], ['hbmzu', 'C'], ['jhun', 'C-'],
    ]],
    ['法学', '法学', [
      ['whu', 'A'], ['zuel', 'A-'], ['hust', 'B+'], ['ccnu', 'B+'],
      ['whut', 'B'], ['scuec', 'B'], ['hubu', 'B-'], ['yangtzeu', 'C+'],
      ['hbnu', 'C+'], ['hbut', 'C'],
    ]],
    ['教育学', '教育学', [
      ['ccnu', 'A'], ['hbnu', 'A-'], ['hue', 'B+'], ['hgnu', 'B'],
      ['hbwl', 'B-'], ['hjnu', 'C+'], ['jcut', 'C'],
    ]],
    ['汉语言文学', '文学', [
      ['whu', 'A-'], ['ccnu', 'A-'], ['hubu', 'B+'], ['scuec', 'B'],
      ['hgnu', 'B-'], ['hbnu', 'B-'], ['hbwl', 'C+'], ['hjnu', 'C'], ['jcut', 'C'],
    ]],
    ['机械工程', '工学', [
      ['hust', 'A+'], ['whut', 'A-'], ['hubu', 'B'], ['wust', 'B'],
      ['hbut', 'B-'], ['wit', 'B-'], ['ctgu', 'C+'], ['hqau', 'C+'],
      ['hbwl', 'C'], ['hblg', 'C'],
    ]],
    ['电气工程及其自动化', '工学', [
      ['hust', 'A'], ['whut', 'B+'], ['ctgu', 'B+'], ['hubu', 'B'],
      ['wust', 'B-'], ['hbut', 'C+'], ['wit', 'C+'], ['hqau', 'C'],
    ]],
    ['会计学', '管理学', [
      ['zuel', 'A-'], ['whu', 'B+'], ['hust', 'B+'], ['whut', 'B'],
      ['hubu', 'B'], ['hbue', 'B-'], ['wust', 'C+'], ['scuec', 'C+'], ['hbnwl', 'C'],
    ]],
    ['土木工程', '工学', [
      ['whut', 'A-'], ['hust', 'B+'], ['whu', 'B+'], ['hubu', 'B'],
      ['wust', 'B-'], ['hbut', 'B-'], ['hblg', 'C+'], ['jcut', 'C'], ['hbeu', 'C'],
    ]],
    ['材料科学与工程', '工学', [
      ['whut', 'A+'], ['hust', 'A-'], ['hubu', 'B+'], ['wust', 'B'],
      ['hbut', 'B'], ['wit', 'B-'], ['hqau', 'C+'], ['hbwl', 'C'],
    ]],
    ['食品科学与工程', '工学', [
      ['hzau', 'A'], ['whpu', 'A-'], ['hubu', 'B'], ['hbut', 'B-'],
      ['wtu', 'C+'], ['hbkt', 'C'],
    ]],
    ['园艺', '农学', [
      ['hzau', 'A+'], ['yangtzeu', 'B'], ['hbeu', 'B-'], ['hbkt', 'C+'],
    ]],
    ['新闻传播学', '文学', [
      ['whu', 'A'], ['hust', 'A-'], ['ccnu', 'B+'], ['zuel', 'B'],
      ['hubu', 'B-'], ['scuec', 'C+'], ['whut', 'C+'],
    ]],
  ];

  var majors = [];
  majorSeed.forEach(function (row, mIndex) {
    row[2].forEach(function (item) {
      var uni = universities.filter(function (u) { return u.id === item[0]; })[0];
      if (!uni) return;
      majors.push({
        id: majors.length + 1,
        major: row[0],
        category: row[1],
        universityId: uni.id,
        university: uni.name,
        city: uni.city,
        uniLevel: uni.level,
        grade: item[1],
        order: mIndex,
      });
    });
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

  // 分数线：以 2024 为基准分前后小幅波动（演示数据）
  var scoreYears = [2021, 2022, 2023, 2024, 2025];
  var scores = [];
  universities.forEach(function (uni) {
    var isVocational = (uni.level || '').indexOf('专科') >= 0;
    var step = uni.score2024 > 600 ? -2 : 3;   // 逐年变化幅度
    var wobble = (uni.order % 3) - 1;          // 稳定抖动，避免纯等差数列
    var historyGap = 10 + (uni.order % 9);     // 历史类比物理类高出的分数

    scoreYears.forEach(function (year, index) {
      var drift = (index - 3) * step + (index % 2 ? wobble : 0);
      var wl = uni.score2024 + drift;
      scores.push({
        universityId: uni.id, university: uni.name, year: year,
        province: '湖北省', subject: '物理类',
        batch: isVocational ? '专科批' : '本科批',
        minScore: wl,
        minRank: Math.max(800, Math.round((700 - wl) * 900)),
      });
      scores.push({
        universityId: uni.id, university: uni.name, year: year,
        province: '湖北省', subject: '历史类',
        batch: isVocational ? '专科批' : '本科批',
        minScore: wl + historyGap,
        minRank: Math.max(600, Math.round((700 - wl - historyGap) * 760)),
      });
    });
  });

  // 逐年分数线汇总到高校对象上，供页面直接消费
  universities.forEach(function (uni) {
    var own = scores.filter(function (s) { return s.universityId === uni.id; });
    uni.scoreHistory = scoreYears.map(function (year) {
      var wl = own.filter(function (r) { return r.year === year && r.subject === '物理类'; })[0];
      var ln = own.filter(function (r) { return r.year === year && r.subject === '历史类'; })[0];
      return { year: year, wl: wl ? wl.minScore : null, ln: ln ? ln.minScore : null };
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
    majors: majors,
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
