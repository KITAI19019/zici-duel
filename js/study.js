'use strict';
// 词、目标字及人工挑选的干扰字、短句、辨字提示。* 表示整个目标词。
// 同一词可以在不同课出现，须按各课的范围独立过滤。
function parseCards(text){
  return new Map(text.trim().split('\n').filter(Boolean).map(row=>{
    const [word,chars,line,hint]=row.split(' ');
    return [word,{chars,line,hint}];
  }));
}
const shapes=parseCards(`眼睛 睛晴清情请 他的*真大 睛是目字旁，用眼看。
晴朗 晴睛情清请 今天天气* 晴有日，天上有太阳。
晴天 晴睛清情请 明天是* 晴天能看见太阳。
清水 清晴情睛请 用*洗手 清有三点水。
请问 请清晴情睛 *，你叫什么 请人说话，用言字旁。
心情 情睛晴清请 我的*很好 心情和心有关。
青草 青清晴情睛 牛爱吃* 青草的青，没有偏旁。
青蛙 蛙娃 河里有* 蛙有虫字旁。
妈妈 妈马吗 我爱* 妈是女字旁。
身子 身自 他动了动* 身字有一撇穿出来。
雪白 白自日目 云朵是*的 白比日多一撇。
看见 见贝 你*小鸟了吗 见的末笔弯起来。
哪里 哪那 你住在*？ 问哪里，加个口。
那边 那哪 看，小鸟飞到*去了！ 指那边，不加口。
池子 池地他她 *里有鱼 池里有水，左边是氵。
田地 地池他她 爷爷在*里 田地和土有关。
太阳 太大天 *出来了 太字下面有一点。
海洋 洋羊样 *里有鱼 洋是三点水。
江河 江工 家乡有* 江有三点水。
冬天 天太大 *下雪了 天字下边是大。
办法 办力 我有好* 办比力多两点。
已经 已己 春天*来了 已字半开口。
自己 己已 我能*来 己字上面开口。
那里 那哪 我的书放在*。 指那里，不加口。
肚子 肚土 *圆圆的 肚是月字旁。
花园 园圆 *里有花 花园里面是元。
飞鸟 鸟乌 天上有* 鸟比乌多一点。
树叶 叶叫 *是绿的 叶是口字旁加十。
松柏 柏拍怕白 树林里有* 柏是木字旁。
杨树 树对 *长高了 树有木字旁。
化石 化他 *在山里 化的右边是匕。
拍手 拍怕白柏 大家一起* 拍手用提手旁。
丛林 丛从 小鸟飞入* 丛字下面有一横。
朋友 友又 我有好* 友字左上有横和撇。
竹林 林休 树后有一片* 两个木，合成林。
身体 体休 多跑跑，*好 体的右边是本。
四季 季李 一年有* 季上面是禾。
秋千 千干十 我在玩* 千字第一笔是撇。
哥哥 哥可 *在看书 哥有两个口。
彩云 云去 天上有* 云上面是二。
宝贝 贝见 这是我的* 贝的末笔是点。
出门 门问间 *要小心 门里面是空的。
星星 星生 天上有* 星是日字头。
中间 间问门 我站在* 间的门里是日。
勺子 勺句 我用*吃米 勺里面是一点。
白日 白自目百 *依山尽 白字顶上有一撇。
香炉 炉户 *里有火 炉是火字旁。
仙人 仙山 *能飞上天 仙字左边是人。
山顶 顶页 我们到了* 顶左边是丁。
前方 方万 *有座山 方字上面有点。
中午 午牛干千 *回家 午字一竖不出头。
树木 木本禾 山上有* 木字下面没有横。
细雨 细田 风中有* 细的右边是田。
中外 外处 这座山在*有名 外字右边是卜。
枝叶 枝支 *长出来了 枝叶长在树上。
城市 市巾 这座*很美 市字上面有点横。
水果 果里 我爱吃* 果下面像木，竖穿田。
口渴 渴喝 我*了 渴了想找水，用氵。
抬头 抬台 *看天 抬是提手旁。
大话 话活 不说* 说话用言字旁。
清早 清晴情睛请 *，小鸟叫了 清早的清用三点水。
好像 像象 白云*小羊 好像的像有单人旁。
明天 明朋 *去学校 明是日和月。
从前 从丛 *有座山 从字下面没有横。
虫子 虫中 叶子上有* 虫字最后有一点。
中国 国园圆团 我爱* 国里面是玉。
明亮 明朋 灯光很* 明左边是日。
年代 代他 在那个* 代的右边是弋。
战士 士土 他是* 士上横长，下横短。
白天 白目自 *有太阳 白有一撇。
生产 生牛 工厂*雨衣 生的下面有一横。
人民 人入 大家为*做事 人字一撇在前。
开心 开井 我很* 开口向下，两横在上。
人群 群羊 *中有妈妈 群字右边是羊。
由于 由田 *下雨，我没去 由字竖向上出头。
现在 在左 我*就去 在字右下是土。
年轻 轻经 他还很* 轻字左边是车。
牛羊 牛午 草地上有* 牛字一竖出头。
四野 野里 天空下是* 野的左边是里。
江雪 雪雨 我会读《*》 雪下面多了三笔。
船只 只贝 河上来往的* 只上面是口。
行人 人入 路上有* 人字先撇后捺。
消失 失先牛 小鸟*了 失的末笔是捺。
水汽 汽气 《雪孩子》里写“*” 水汽的汽有三点水。
伙伴 伴半 他是我的* 伙伴是人，用单人旁。
白云 云去 天上有* 云上面是二。
树林 林休体 我走进* 两个木合成林。
木工 木本禾 爷爷是* 木没有下面的一横。
仔细 仔子 看得真* 仔有单人旁。
果子 果里 树上有* 果的竖穿过田。
自信 自白目 我很* 自字里面有两横。
但是 但胆 *我不怕 但是的但用单人旁。
纸船 纸低 河上有* 纸右边是氏，没有点。
眼泪 泪目 眼里有* 泪从眼里流出，左边有水。
大地 地池他她 春天来了，*变绿了 地是提土旁。
远方 远运 朋友在* 远的里面是元。
剪刀 刀力 用*剪纸 刀的撇不出头。
儿童 儿几 *爱读书 儿字两笔不相连。
寻找 找我 我在*春天 找有提手旁。
桃花 桃跳 春天，*开了 桃树用木字旁。
柳枝 枝支 *在风中动 枝是木字旁。
大叔 大太天 这位*在种树 大字中间没有点。

礼物 物牛 我有一份* 物的左边是牛。
鲜花 鲜鱼 *开了 鲜左鱼，右羊。
休息 休体 坐下来* 休的右边是木。
笔直 直真 路很* 直下面没有两点。
昨天 昨作 *下雨了 昨天是时间，用日字旁。
温暖 暖爱 春天很* 暖的左边是日。
工具 具真 *在桌上 具的上面没有十。
加工 工土士 王爷爷在*木头 工字竖不出头。
平时 时村 *我爱看书 时间的时有日。
父母 母每 我爱* 母字里面有两点。
周末 末木本 *去公园 末的上横长。
山川 川州 这里的*真美 川字只有三笔。
神州 州川 *大地真美 州比川多三点。
长城 城成 我爱* 城墙用提土旁。
情谊 情晴清睛请 朋友间的* 朋友有情，用竖心旁。
团圆 圆园 一家人*了 圆的里面是员。
节日 日目白自 春节是个* 日字里面只有一横。
花灯 灯打 *真美 灯有火字旁。
钱币 币巾 我手里有* 币的第一笔是撇。
样子 样洋羊 他的*真可爱 样的左边是木。
生活 活话 我们的*很快乐 活用三点水。
羊肉 羊洋样 我爱吃* 羊字没有三点水。
美食 美羊 我爱吃* 美字下边是大。
茄子 茄加 *长大了 茄是草字头。
精灵 精晴清情睛 森林里有小* 精是米字旁。
森林 森林 我走进* 森有三个木。
流动 动云 水在* 动字右边是力。
季节 季李 春天是个好* 季上面是禾。
波纹 纹文 水面上有* 纹左边有绞丝旁。
柳树 树村 河边有* 树的中间是又。
出色 色巴 他做得真* 色的上面有刀字头。
童话 话活 我爱读* 话是言字旁。
弟弟 弟第 *在画画 弟弟没有竹字头。
字母 字子 *写好了 字有宝盖头。
上升 升开 太阳在* 升第一笔是撇。
禾苗 禾木本 *长高了 禾比木多一撇。
力气 力刀 他很有* 力字撇出头。
明白 白自目 我听*了 白字里面只有一横。
杨桃 桃跳 *是水果 桃字左边是木。
座位 座坐 这是我的* 座位的座有广字头。
神情 情晴清睛请 他的*很认真 情是竖心旁。
认真 真直 *看书 真下面有两点。
吃惊 惊京 我很* 惊表示心里一动。
飞快 快块 他跑得* 快字左边是竖心旁。
青天 青清睛情 白鸟飞上* 青天的青没有偏旁。
东吴 吴天 船从*来 吴字上面是口。
西湖 湖胡 我去过* 湖的左边有三点水。
乌云 乌鸟 天上有* 乌比鸟少一点。
清新 清晴情睛请 空气很* 清用三点水。
闪电 闪问间门 天上有* 闪是门里一个人。
野外 外处 我们去* 外的右边是卜。
方向 方万 他走对了* 方上面有一点。
忠实 忠中 他很* 忠的下面有心。
帮助 助劝 大家来*他 助的左边是且。
主要 主王玉 这是*的事 主字的点在上面。
直接 直真 我*回家 直下边没有两点。
清理 清晴情睛请 大家一起*桌子 清理用三点水。
大象 象像 *的耳朵大 动物大象没有单人旁。
每天 每母 我*读书 每字上面有撇和横。
决定 决快块 我*去看书 决是两点水。
河马 马吗妈 *在水里 马字没有口字旁。
工夫 夫天大 下了不少* 夫字的撇出头。
游泳 泳永 我在水里* 泳有三点水。
泉水 泉白 山上流下* 泉是白下有水。
花丛 丛从 小鸟飞进* 丛下有一横。
尽情 情晴清睛请 大家*地唱 情是竖心旁。
目光 目自白 他的*很亮 目有两横，和眼有关。
纺织 纺方 妈妈在* 纺的左边是绞丝旁。
花纹 纹文 叶子上有* 纹用绞丝旁。
事情 情晴清睛请 这是我的* 事情的情用竖心旁。
值日 值植直 今天我* 人来值日，用单人旁。
决心 决快块 我下了* 决的左边有两点。
从此 从丛 *我爱上读书 从字下边少一横。
自由 由田甲 小鸟很* 由字竖上面出头。
根本 本木禾 他*没来 本比木多一横。
民众 众从 这里有很多* 众是三个人。
必须 必心 我们*认真 必比心多一撇。
洪水 洪共 *来了 洪有三点水。
百姓 百白自 这里的*爱唱歌 百字顶上有一横。`);
// 换字后仍可能成词，必须附上语境，且不把这些写法判作错别字。
const needsContext=new Set('哪里 那里 那边 勺子 仙人 水果 大话 白日 大叔 水汽 节日 眼泪 江雪 泉水 四野 竹林 果子 好像 青天 字母 目光 白天 明白 长城 流动 树木 木工 抬头 上升'.split(' '));
const sounds=parseCards(`晴朗 晴情 今天天气* 日字旁，和太阳有关。
清早 清青 *，小鸟叫了 清早用三点水。
花园 园圆元 *里有花 花园里有个元。
自己 己几 我能*来 自己的己，开口。
树木 木目 山上有很多* 木的下边有撇和捺。
中午 午五 *回家 午字一竖不出头。
座位 座坐 这是我的* 座位有广字头。
团圆 圆园元 大家*了 圆里面是员。
童话 童同 我爱读* 童下边是里。
值日 值植直 今天我* 单人旁，人来值日。
青天 青清 白鸟飞上* 青天的青没有偏旁。
方向 向像象 我们走对了* 方向的向里面有口。
大象 象像向 *耳朵大 动物大象没有单人旁。
情谊 情晴 朋友间的* 情字用竖心旁。
神情 情晴 他的*很认真 和心有关，用竖心旁。
决定 决绝 我*去看书 决是两点水。
目光 目木 他的*很亮 目和眼有关。
花纹 纹文 纸上有* 纹字用绞丝旁。
力气 力立 他的*真大 力字的撇出头。`);

// 只显示本次选课范围内实际能出的对比组，含两种方向的优先。
const focusGroups=['晴睛','已己','池地','休体','园圆','鸟乌','午牛','从丛','刀力','情晴','清晴','第弟','渴喝','像象','纸低','座坐','话活','拍怕','白自','土士','跳桃','木本','找我','气汽','值植','州川','那哪'];
function focused(w,pair){
  const card=cardFor(w,'shape');
  return card && pair?.includes(card.answer) && card.distractors.some(c=>pair.includes(c));
}
function groupsFor(words){
  return focusGroups.map(pair=>({pair,words:words.filter(w=>focused(w,pair))})).filter(g=>g.words.length);
}
const stages=['初入江湖','小试身手','融会贯通','火眼金睛','一代宗师'];
const tasks=['single','shape','context','fix','master'];
const memoryKey='word-duel.practice.v2';
let notes={};
try{notes=JSON.parse(localStorage.getItem(memoryKey))||{};}catch{}
function identifier(w){return [w.book,w.unit,w.lesson,w.word].join('.');}
function remember(w,wrong){
  const key=identifier(w);
  if(wrong)notes[key]=Math.min(99,(Number(notes[key])||0)+1);
  else if(notes[key] && --notes[key]<=0)delete notes[key];
  try{localStorage.setItem(memoryKey,JSON.stringify(notes));}catch{}
}
function cardFor(w,type){
  const card=(type==='sound'?sounds:shapes).get(w.word);
  if(!card)return null;
  const {read}=scopes.get(w);
  const [answer,...others]=card.chars;
  const distractors=others.filter(c=>read.has(c));
  if(!distractors.length)return null;
  return {...card,at:w.word.indexOf(answer),answer,distractors};
}
function positions(w){
  return [0,1].filter(i=>scopes.get(w).write.has(w.word[i])&&MEDIANS[w.word[i]]);
}
function eligible(w,type){
  switch(type){
    case 'group':return focused(w,cfg.group);
    case 'write':return positions(w).length>0;
    case 'pair':return positions(w).length===2;
    case 'single':return w.word[0]!==w.word[1] && w.py[0]!==w.py[1];
    case 'notebook':return !!notes[identifier(w)];
    case 'fix':return !!cardFor(w,type)&&!needsContext.has(w.word)&&w.word!=='森林';
    case 'shape':case 'context':case 'sound':case 'master':
      return !!cardFor(w,type);
    default:return true;
  }
}
function selection(){
  return cfg.type==='ladder'?tasks[cfg.stage]:cfg.type;
}
function available(entries,type){
  return entries.filter(w=>eligible(w,type)&&(type!=='pick'||entries.some(v=>
    v.py.join(' ')!==w.py.join(' ')&&[...v.word].every(c=>scopes.get(w).read.has(c)))));
}
function drill(w,type){
  const {at,answer,distractors,hint,line}=cardFor(w,type);
  const max=type==='shape'?2:type==='context'?3:4;
  const wrong=type==='group'?[distractors.find(c=>cfg.group.includes(c))]:
    type==='shape'?[distractors[0]]:shuffle(distractors).slice(0,max-1);
  const gap=w.word.replace(answer,'<mark class="blank">?</mark>');
  const sentence=type==='context'||type==='sound'||needsContext.has(w.word);
  const broken=w.word.replace(answer,wrong.find(c=>!w.word.includes(c))||wrong[0]);
  return {at,answer,options:[answer,...wrong],hint,broken,
    prompt:sentence?line.replace('*',gap):gap,sentence};
}
