'use strict';
// 年级起点取自一上 p108、一下 p117–119。只认不写的字另列，不能进入书写白名单。
const firstWriting = '一二三上口耳目手日火田禾六七八十九王午下个去了子大人可叶东西竹马牙用几四小鸟是天女开关先云雨虫山水力男土木心尺本刀不少中五风立正工厂门卫月儿头里见在我左右和也又才爸妈比巴长公只办多石出来半你有牛羊爪白春冬吹花飞入什么古胡双言青清晴苗请生字红动万无明文卡片合共产党太阳光井主江住方后告的会北京广写认走河说让自己从好们叫他回快乐当书画毛止斤寸丁千元思床前地故乡色把讲样笑再节米间分吃肉册支电衣物造运欢房网对今雪细夕语打皮跑足沙包近习远学玉义饱抱首池采尖角早玩眼泪它贝气机台唱伞朵美这看鱼面问加豆斗笔知道放平安灯车站课坐老师国都百听时点林高兴着往瓜兔进巾洗她空还干身星久吓为怕家象没到向边行草赶过找页户交父';
const firstReading = '睛情团圆娃吗低纸原事姓李喜果外处真冰跳桃句弟姐读狗鸭绿很船秋树友黑答体凉今作业泡炮羽朋拍怕爬种想乌常座钟母哪照美戏哥园名声爱爷能要年校';
// 形近、同音选项额外用到的会认字，来自对应课的识字表。
const readingExtras={'0:3':'植','0:识2':'枫','0:11':'喝渴','0:15':'队','1:1':'裁醉'};

// 每行  单元 课号 课名 该课写字表 双字选词。@ 后面是课文的印刷页码，其他词均取自课后词语表。
const selected = `1 1 小蝌蚪找妈妈 两条哪宽那短孩成 哪里nǎ/lǐ 那边nà/biān 孩子hái/zi 身子shēn/zi 雪白xuě/bái 看见kàn/jiàn 妈妈mā/ma 眼睛yǎn/jing@2 青蛙qīng/wā@2
1 2 我是什么 升连起海洋许作办法 池子chí/zi 田地tián/dì 海洋hǎi/yáng 工作gōng/zuò 太阳tài/yáng 冬天dōng/tiān 江河jiāng/hé 花朵huā/duǒ 办法bàn/fǎ
1 3 植物妈妈有办法 如已经别轻发胆肚更识 已经yǐ/jīng 自己zì/jǐ 那里nà/lǐ 出发chū/fā 动物dòng/wu 告别gào/bié 肚子dù/zi 胆子dǎn/zi 知识zhī/shi
2 识1 场景歌 处块座园群队领 花园huā/yuán 飞鸟fēi/niǎo 欢笑huān/xiào
2 识2 树之歌 树之杨松柏化金桂 杨树yáng/shù 树叶shù/yè 松柏sōng/bǎi 化石huà/shí 开花kāi/huā
2 识3 拍手歌 拍世界彩丛休朋友保护 拍手pāi/shǒu 朋友péng/you 丛林cóng/lín 竹林zhú/lín 云彩yún/cǎi 保护bǎo/hù
2 识4 田家四季歌 季肥农事谷体虽辛苦初 身体shēn/tǐ 四季sì/jì 月光yuè/guāng 辛苦xīn/kǔ 春风chūn/fēng 农事nóng/shì
3 4 彩虹 丽提吗圆哥秋挂啊 美丽měi/lì 哥哥gē/ge 秋千qiū/qiān 高兴gāo/xìng 彩云cǎi/yún 天上tiān/shàng
3 5 去外婆家 宝活些总给诉曲名香 宝贝bǎo/bèi 干活gàn/huó 天气tiān/qì 欢快huān/kuài 出门chū/mén 回来huí/lái
3 6 数星星的孩子 数晚奶您爷很变勺张汉 星星xīng/xing 晚上wǎn/shang 奶奶nǎi/nai 爷爷yé/ye 勺子sháo/zi 北边běi/biān 中间zhōng/jiān
4 7 古诗二首 依尽穷层照炉烟川直银 白日bái/rì@39 黄河huáng/hé@39 香炉xiāng/lú@40 银河yín/hé@40 瀑布pù/bù@40
4 8 黄山奇石 仙顶巨位闪狗形状 仙人xiān/rén 仙女xiān/nǚ 山顶shān/dǐng 云海yún/hǎi 前方qián/fāng 山头shān/tóu
4 9 日月潭 湖区胜岛弯现就外 中午zhōng/wǔ 树木shù/mù 细雨xì/yǔ 风光fēng/guāng 群山qún/shān 山区shān/qū 中外zhōng/wài
4 10 葡萄沟 份枝客城市孔钉味 城市chéng/shì 枝叶zhī/yè 水果shuǐ/guǒ 月份yuè/fèn 好客hào/kè 空气kōng/qì 老乡lǎo/xiāng 水分shuǐ/fèn
5 11 坐井观天 观呀答话抬能信 回答huí/dá 大话dà/huà 抬头tái/tóu 那么nà/me 口渴kǒu/kě@54
5 12 寒号鸟 阵做冻第像冷冰亮 清早qīng/zǎo 好像hǎo/xiàng 天亮tiān/liàng 明天míng/tiān 正好zhèng/hǎo 过冬guò/dōng 赶快gǎn/kuài 晴朗qíng/lǎng@56
5 13 我要的是葫芦 种棵以次想邻居吧奇怪 从前cóng/qián 以后yǐ/hòu 叶子yè/zi 虫子chóng/zi 邻居lín/jū 奇怪qí/guài
6 14 八角楼上 楼代穿视利路 明亮míng/liàng 中国zhōng/guó 道路dào/lù 年代nián/dài 胜利shèng/lì 更加gèng/jiā
6 15 朱德的扁担 同志军敌常非每战士戴 战士zhàn/shì 红军hóng/jūn 同志tóng/zhì 生产shēng/chǎn 白天bái/tiān 非常fēi/cháng 来回lái/huí
6 16 难忘的泼水节 难忘民因理串裤令 人民rén/mín 开心kāi/xīn 难忘nán/wàng 人群rén/qún 欢乐huān/lè 总理zǒng/lǐ 火红huǒ/hóng
6 17 刘胡兰 反村由于员被声岁消息 由于yóu/yú 年轻nián/qīng 现在xiàn/zài 消息xiāo/xi
7 18 古诗二首 绝灭舟独阴似野低 江雪jiāng/xuě@81 孤舟gū/zhōu@81 寒江hán/jiāng@81 四野sì/yě@82 牛羊niú/yáng@82
7 19 雾在哪里 论船猫切该散步失 散步sàn/bù 消失xiāo/shī 无论wú/lùn 船只chuán/zhī 于是yú/shì 行人xíng/rén 出现chū/xiàn
7 20 雪孩子 要伙伴歌得闭忙谁汽 水汽shuǐ/qì 伙伴huǒ/bàn 白云bái/yún 树林shù/lín 唱歌chàng/gē 连忙lián/máng 空地kòng/dì 回家huí/jiā
8 21 称赞 拿仔极送椅怎拉收接 仔细zǐ/xì 木工mù/gōng 果子guǒ/zi 椅子yǐ/zi 自信zì/xìn 身边shēn/biān 能干néng/gàn
8 22 纸船和风筝 纸抓线吵但受句哭 快乐kuài/lè 但是dàn/shì 上面shàng/miàn 难过nán/guò 和好hé/hǎo 纸船zhǐ/chuán@98
8 23 快乐的小河 游戏爱呢跳咱 眼泪yǎn/lèi 青草qīng/cǎo 游戏yóu/xì 田野tián/yě 大地dà/dì 远方yuǎn/fāng 水花shuǐ/huā 可爱kě/ài

1 1 古诗二首 诗碧妆绿丝剪童归 春风chūn/fēng@1 剪刀jiǎn/dāo@1 绿丝lǜ/sī@1 儿童ér/tóng@2 杨柳yáng/liǔ@2
1 2 找春天 冲寻眉吐闻柳荡桃 春天chūn/tiān 寻找xún/zhǎo 野花yě/huā 柳枝liǔ/zhī 桃花táo/huā
1 3 开满鲜花的小路 鲜原叔通巧惊礼 鲜花xiān/huā 原来yuán/lái 礼物lǐ/wù 大叔dà/shū 做客zuò/kè 正巧zhèng/qiǎo 美好měi/hǎo
1 4 邓小平爷爷植树 邓植格引注满 植树zhí/shù 休息xiū/xi 格外gé/wài 小心xiǎo/xīn 笔直bǐ/zhí
2 5 雷锋叔叔，你在哪里 雷锋昨背洒汗温暖 雷锋léi/fēng 叔叔shū/shu 昨天zuó/tiān 温暖wēn/nuǎn 爱心ài/xīn
2 6 千人糕 桌尝买具甘汁甜菜劳应 桌子zhuō/zi 平时píng/shí 农民nóng/mín 农具nóng/jù 工具gōng/jù 甜菜tián/cài 劳动láo/dòng 加工jiā/gōng
2 7 我不是最弱小的 弱周末母吸芬芳递勇敢 周末zhōu/mò 父母fù/mǔ 弱小ruò/xiǎo 芬芳fēn/fāng 雨衣yǔ/yī 勇敢yǒng/gǎn 吸引xī/yǐn
3 识1 神州谣 神州华各族情谊齐 神州shén/zhōu 山川shān/chuān 中华zhōng/huá 长江cháng/jiāng 长城cháng/chéng 民族mín/zú 情谊qíng/yì
3 识2 传统节日 传统贴街扫龙艾全团真 团圆tuán/yuán 春节chūn/jié 节日jié/rì 中秋zhōng/qiū 花灯huā/dēng 龙舟lóng/zhōu 传统chuán/tǒng
3 识3 “贝”的故事 甲骨觉品钱币与财 故事gù/shi 生活shēng/huó 样子yàng/zi 钱币qián/bì 钱财qián/cái 有关yǒu/guān
3 识4 中国美食 食茄烤鸭煮鸡蛋饭 美食měi/shí 烤鸭kǎo/yā 茄子qié/zi 羊肉yáng/ròu
4 8 彩色的梦 梦硬铅盒森结苹精灵流 精灵jīng/líng 森林sēn/lín 雪松xuě/sōng 苹果píng/guǒ 彩色cǎi/sè 流动liú/dòng 季节jì/jié
4 9 一匹出色的马 匹妹波纹恋舍求奔 妹妹mèi/mei 波纹bō/wén 碧绿bì/lǜ 枝条zhī/tiáo 柳树liǔ/shù 出色chū/sè
4 10 枫树上的喜鹊 旁阿姨弟便教拼音 童话tóng/huà 弟弟dì/di 字母zì/mǔ 上升shàng/shēng 说话shuō/huà 拼音pīn/yīn 发现fā/xiàn 发明fā/míng
5 11 寓言二则 亡补牢劝丢助坏死 禾苗hé/miáo 劝告quàn/gào 力气lì/qi 明白míng/bai
5 12 画杨桃 室排而实候班哈举 杨桃yáng/táo 画纸huà/zhǐ 神情shén/qíng 讲桌jiǎng/zhuō 座位zuò/wèi 教室jiào/shì 图画tú/huà 时候shí/hou
5 13 小马过河 愿意麦伯刻突然掉 愿意yuàn/yì 飞快fēi/kuài 为难wéi/nán 立刻lì/kè 突然tū/rán 吃惊chī/jīng 认真rèn/zhēn
6 14 古诗二首 窗含岭泊吴净莲映 青天qīng/tiān@69 西岭xī/lǐng@69 东吴dōng/wú@69 西湖xī/hú@70 荷花hé/huā@70 风光fēng/guāng@70
6 15 雷雨 乌黑沉压响新迎扑 雷雨léi/yǔ 乌云wū/yún 闪电shǎn/diàn 雷声léi/shēng 窗户chuāng/hu 清新qīng/xīn 迎面yíng/miàn
6 16 要是你在野外迷了路 指南针帮忠导永夜特积 野外yě/wài 天然tiān/rán 方向fāng/xiàng 忠实zhōng/shí 帮助bāng/zhù 永远yǒng/yuǎn 黑夜hēi/yè 积雪jī/xuě
6 17 太空生活趣事多 航宇宙或浴桶 活动huó/dòng 主要zhǔ/yào 方便fāng/biàn 直接zhí/jiē 清理qīng/lǐ 浴桶yù/tǒng 通常tōng/cháng
7 18 大象的耳朵 扇慢遇定病睡根痛 大象dà/xiàng 耳朵ěr/duo 扇子shàn/zi 慢慢màn/màn 遇到yù/dào 每天měi/tiān 睡觉shuì/jiào 经常jīng/cháng
7 19 蜘蛛开店 店决需付夫终期 决定jué/dìng 商店shāng/diàn 河马hé/mǎ 终于zhōng/yú 星期xīng/qī 工夫gōng/fu
7 20 青蛙卖泥塘 蛙卖搬倒泉砍破泳 青蛙qīng/wā 野鸭yě/yā 泉水quán/shuǐ 花丛huā/cóng 尽情jìn/qíng 游泳yóu/yǒng
7 21 小毛虫 仿佛并任何纺织迟 目光mù/guāng 仿佛fǎng/fú 纺织fǎng/zhī 周游zhōu/yóu 花纹huā/wén 灵巧líng/qiǎo 事情shì/qing 以前yǐ/qián
8 22 羿射九日 射最始换值弓炎此 开始kāi/shǐ 光明guāng/míng 值日zhí/rì 决心jué/xīn 最后zuì/hòu 从此cóng/cǐ 生机shēng/jī
8 23 黄帝的传说 忽件启召众完却供 传说chuán/shuō 首领shǒu/lǐng 步行bù/xíng 忽然hū/rán 自由zì/yóu 根本gēn/běn 民众mín/zhòng 启发qǐ/fā
8 24 大禹治水 治洪姓带必须仍继续业 洪水hóng/shuǐ 痛苦tòng/kǔ 百姓bǎi/xìng 必须bì/xū 仍然réng/rán 带领dài/lǐng 农业nóng/yè 继续jì/xù`;
const foundation = [
  ['春夏秋冬','春风chūn/fēng@2 冬雪dōng/xuě@2 青草qīng/cǎo@3 飞鸟fēi/niǎo@3'],
  ['小青蛙','清水qīng/shuǐ@7 晴天qíng/tiān@7 眼睛yǎn/jing@7 请问qǐng/wèn@7 心情xīn/qíng@7 禾苗hé/miáo@6']
];

function wordEntry(entry,location) {
  const [pair,page]=entry.split('@');
  return {...location,word:pair.slice(0,2),py:pair.slice(2).split('/'),page:Number(page)||null};
}
const BOOKS = selected.split('\n\n').map((volume,book)=>{
  const units=[];
  for(const line of volume.split('\n')){
    const [number,no,name,write,...items]=line.split(' ');
    const unit=Number(number)-1;
    const {lessons}=units[unit]??={name:'第'+'一二三四五六七八'[unit]+'单元',lessons:[]};
    const location={book,unit,lesson:lessons.length,no,name};
    const words=items.map(item=>wordEntry(item,location));
    lessons.push({name,write,no,words});
  }
  return {name:book?'二年级下册':'二年级上册',units};
});
const firstWords=foundation.flatMap(([name,items],lesson)=>items.split(' ').map(item=>
  wordEntry(item,{book:-1,unit:0,lesson,name,no:lesson?'识3':'识1'})));
const allWords=BOOKS.flatMap(b=>b.units.flatMap(u=>u.lessons.flatMap(l=>l.words)));
function origin(w){
  return ['一下','二上','二下'][w.book+1]+' · '+w.name+' · '+(w.page?'第 '+w.page+' 页':'词语表');
}
// 全册和综合复习也按每一题的课次限制字形选项。语文园地的字不提前解锁。
const scopes=new Map();
{
  const writing=new Set(firstWriting), reading=new Set(firstWriting+firstReading);
  function record(words,write){
    for(const c of readingExtras[words[0].book+':'+words[0].no]||'')reading.add(c);
    for(const c of write)writing.add(c);
    for(const c of write+words.map(w=>w.word).join(''))reading.add(c);
    const scope={write:new Set(writing),read:new Set(reading)};
    words.forEach(w=>scopes.set(w,scope));
  }
  record(firstWords,'');
  for(const b of BOOKS)for(const u of b.units)for(const l of u.lessons)record(l.words,l.write);
}
