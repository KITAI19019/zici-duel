/* 每行一课，空行分隔单元。每个词的两字和两音按位置对应，轻声不加声调。 */
const CONTENT = [
`小蝌蚪找妈妈 两条liǎng/tiáo 头顶tóu/dǐng 眼睛yǎn/jing 肚皮dù/pí 快活kuài/huo
我是什么 变化biàn/huà 水滴shuǐ/dī 海洋hǎi/yáng 冬天dōng/tiān 工作gōng/zuò
植物妈妈有办法 办法bàn/fǎ 田野tián/yě 知识zhī/shi 种子zhǒng/zi 女孩nǚ/hái

场景歌 花园huā/yuán 石桥shí/qiáo 红旗hóng/qí 队长duì/zhǎng 铜号tóng/hào
树之歌 杨树yáng/shù 木棉mù/mián 松柏sōng/bǎi 枫叶fēng/yè 化石huà/shí
拍手歌 动物dòng/wù 朋友péng/you 丛林cóng/lín 熊猫xióng/māo 伙伴huǒ/bàn
田家四季歌 四季sì/jì 农忙nóng/máng 归来guī/lái 辛苦xīn/kǔ 麦苗mài/miáo

彩虹 彩虹cǎi/hóng 高兴gāo/xìng 千万qiān/wàn 秋千qiū/qiān 浇水jiāo/shuǐ
去外婆家 外婆wài/pó 家乡jiā/xiāng 小路xiǎo/lù 做客zuò/kè 回家huí/jiā
数星星的孩子 夜晚yè/wǎn 天空tiān/kōng 距离jù/lí 北斗běi/dǒu 玉石yù/shí

古诗二首 高楼gāo/lóu 白日bái/rì 黄河huáng/hé 香炉xiāng/lú 大海dà/hǎi
黄山奇石 南部nán/bù 巨石jù/shí 山顶shān/dǐng 奇怪qí/guài 金光jīn/guāng
日月潭 名胜míng/shèng 中央zhōng/yāng 美丽měi/lì 群山qún/shān 展现zhǎn/xiàn
葡萄沟 水果shuǐ/guǒ 丰收fēng/shōu 山坡shān/pō 城市chéng/shì 月份yuè/fèn

坐井观天 井口jǐng/kǒu 回答huí/dá 青蛙qīng/wā 喝水hē/shuǐ 天边tiān/biān
寒号鸟 山脚shān/jiǎo 寒冬hán/dōng 晴朗qíng/lǎng 枯草kū/cǎo 将来jiāng/lái
我要的是葫芦 细长xì/cháng 绿叶lǜ/yè 邻居lín/jū 可爱kě/ài 虫子chóng/zi

八角楼上 楼上lóu/shàng 星星xīng/xing 深夜shēn/yè 文章wén/zhāng 灯光dēng/guāng
朱德的扁担 同志tóng/zhì 带领dài/lǐng 队伍duì/wu 会师huì/shī 生产shēng/chǎn
难忘的泼水节 难忘nán/wàng 年度nián/dù 龙船lóng/chuán 花炮huā/pào 方向fāng/xiàng
刘胡兰 村子cūn/zi 年轻nián/qīng 乡亲xiāng/qīn 广场guǎng/chǎng 光荣guāng/róng

古诗二首 山寺shān/sì 危楼wēi/lóu 星辰xīng/chén 原野yuán/yě 牛羊niú/yáng
雾在哪里 大雾dà/wù 岸边àn/biān 房屋fáng/wū 消失xiāo/shī 散步sàn/bù
雪孩子 出门chū/mén 空地kòng/dì 雪花xuě/huā 白云bái/yún 唱歌chàng/gē

称赞 清晨qīng/chén 板凳bǎn/dèng 认真rèn/zhēn 自信zì/xìn 苹果píng/guǒ
纸船和风筝 纸船zhǐ/chuán 松鼠sōng/shǔ 山顶shān/dǐng 幸福xìng/fú 小溪xiǎo/xī
快乐的小河 快乐kuài/lè 小河xiǎo/hé 河水hé/shuǐ 流动liú/dòng 远方yuǎn/fāng`,
`古诗二首 春风chūn/fēng 细叶xì/yè 乡村xiāng/cūn 剪刀jiǎn/dāo 绿丝lǜ/sī
找春天 春天chūn/tiān 花朵huā/duǒ 桃花táo/huā 柳枝liǔ/zhī 姑娘gū/niang
开满鲜花的小路 鲜花xiān/huā 礼物lǐ/wù 邮局yóu/jú 门前mén/qián 小路xiǎo/lù
邓小平爷爷植树 植树zhí/shù 公园gōng/yuán 满意mǎn/yì 格外gé/wài 树苗shù/miáo

雷锋叔叔，你在哪里 足迹zú/jì 昨天zuó/tiān 温暖wēn/nuǎn 爱心ài/xīn 弯曲wān/qū
千人糕 一定yí/dìng 大米dà/mǐ 劳动láo/dòng 加工jiā/gōng 甘甜gān/tián
我不是最弱小的 弱小ruò/xiǎo 保护bǎo/hù 森林sēn/lín 夏天xià/tiān 雨衣yǔ/yī

神州谣 中国zhōng/guó 神州shén/zhōu 黄河huáng/hé 民族mín/zú 海峡hǎi/xiá
传统节日 春节chūn/jié 热闹rè/nao 龙舟lóng/zhōu 中秋zhōng/qiū 团圆tuán/yuán
“贝”的故事 贝壳bèi/ké 钱币qián/bì 财产cái/chǎn 宝贝bǎo/bèi 购买gòu/mǎi
中国美食 美食měi/shí 烤鸭kǎo/yā 羊肉yáng/ròu 鸡蛋jī/dàn 炒饭chǎo/fàn

彩色的梦 彩色cǎi/sè 草坪cǎo/píng 蓝天lán/tiān 精灵jīng/líng 水果shuǐ/guǒ
一匹出色的马 出色chū/sè 河岸hé/àn 田野tián/yě 波纹bō/wén 景色jǐng/sè
枫树上的喜鹊 枫树fēng/shù 雨伞yǔ/sǎn 字母zì/mǔ 游戏yóu/xì 弟弟dì/di

寓言二则 寓言yù/yán 羊圈yáng/juàn 劝告quàn/gào 明白míng/bai 禾苗hé/miáo
画杨桃 杨桃yáng/táo 讲台jiǎng/tái 座位zuò/wèi 角度jiǎo/dù 图画tú/huà
小马过河 愿意yuàn/yì 麦子mài/zi 河水hé/shuǐ 小马xiǎo/mǎ 办法bàn/fǎ

古诗二首 荷花hé/huā 西湖xī/hú 白鹭bái/lù 东吴dōng/wú 青天qīng/tiān
雷雨 雷雨léi/yǔ 闪电shǎn/diàn 窗户chuāng/hu 彩虹cǎi/hóng 空气kōng/qì
要是你在野外迷了路 野外yě/wài 天然tiān/rán 帮助bāng/zhù 方向fāng/xiàng 积雪jī/xuě
太空生活趣事多 太空tài/kōng 生活shēng/huó 容易róng/yì 杯子bēi/zi 喝水hē/shuǐ

大象的耳朵 大象dà/xiàng 耳朵ěr/duo 头痛tóu/tòng 最后zuì/hòu 毛病máo/bìng
蜘蛛开店 商店shāng/diàn 决定jué/dìng 围巾wéi/jīn 顾客gù/kè 星期xīng/qī
青蛙卖泥塘 泥塘ní/táng 青蛙qīng/wā 野鸭yě/yā 泉水quán/shuǐ 小草xiǎo/cǎo
小毛虫 毛虫máo/chóng 昆虫kūn/chóng 织布zhī/bù 花纹huā/wén 世界shì/jiè

羿射九日 太阳tài/yáng 人类rén/lèi 东边dōng/biān 炎热yán/rè 江河jiāng/hé
黄帝的传说 传说chuán/shuō 发现fā/xiàn 发明fā/míng 车轮chē/lún 木头mù/tou
大禹治水 洪水hóng/shuǐ 灾难zāi/nàn 农业nóng/yè 安居ān/jū 治水zhì/shuǐ`
];

const BOOKS = CONTENT.map((volume, book) => ({
  name: '二年级' + (book ? '下册' : '上册'),
  units: volume.split('\n\n').map((group, unit) => ({
    name: '第' + '一二三四五六七八'[unit] + '单元',
    lessons: group.split('\n').map((row, lesson) => {
      const [name, ...entries] = row.split(' ');
      const words = entries.map(entry => ({
        word: entry.slice(0, 2), py: entry.slice(2).split('/'), book, unit, lesson
      }));
      return { name, words };
    })
  }))
}));
