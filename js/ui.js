'use strict';
const $ = (query, node = document) => node.querySelector(query);
const $$ = (query, node = document) => [...node.querySelectorAll(query)];
const notePath='<path d="M9 16V5l12-2v12M9 9l12-2"/><g fill="currentColor"><ellipse cx="6" cy="17.5" rx="3.1" ry="2.5"/><ellipse cx="18" cy="15.5" rx="3.1" ry="2.5"/></g>';
const icons = {
  music:notePath,
  silentMusic:notePath+'<path d="m3 3 18 18" stroke="#11192f" stroke-width="5"/><path d="m3 3 18 18"/>',
  sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5z" fill="currentColor"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
  help:'<path stroke-width="3" d="M7.5 8a4.5 4.5 0 1 1 7 3.7C12.7 12.8 12 13 12 15m0 4.5v.2"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  people:'<g fill="currentColor" stroke="none"><circle cx="9" cy="7" r="4.5"/><path d="M.6 20c0-5 3.8-7.4 8.4-7.4s8.4 2.4 8.4 7.4q0 1-1 1H1.6q-1 0-1-1M14.5 4A4 4 0 1 1 15 11q2-3-.5-7M16 12.4q7-.6 7.4 6.6 0 1-1 1H19q-.2-5.4-4.6-7.3"/></g>',
  timer:'<g stroke-width="2.3"><path d="M10 2h5m-2.5 0v3m6 2 2-2M2 9h4m-5 4h4m-3 4h4M7 7a8.5 8.5 0 1 1 0 12"/><path d="m13 13 3-4" stroke-width="2.7"/></g>',
  book:'<path d="M2 4.5q5-1.3 10 1.7 5-3 10-1.7V19q-5-1.6-10 1.4Q7 17.4 2 19zm10 2v14"/><path stroke-width="1.6" d="M5 9q2-.3 4 .7m-4 3q2-.3 4 .7m6-4.7q2-1 4-.7m-4 4.7q2-1 4-.7"/>',
  scroll:'<path d="M6 19V5a2.5 2.5 0 0 0-5 0v3h4M4 2.5h14a2 2 0 0 1 2 2v12M8 21h11a3 3 0 0 0 3-3v-1H10v2a2 2 0 1 1-4 0M10 8h6m-6 4h4"/>',
  pen:'<path fill="currentColor" stroke-width="1" d="M8 15C5 12 15 5 21.6 1.6c.8-.4 1 .1.6 1C17 13 11 18 8 15Zm-2 1c-4 1-1 4-5 5 6 2 10-1 8-4l-1-1z"/><path d="m10 11 3 3"/>',
  down:'<path d="m5 9 7 7 7-7" stroke-width="2.6"/>',
  go:'<path d="m2 4 8 8-8 8h6l8-8-8-8zm10 0 8 8-8 8h5l8-8-8-8z" fill="currentColor" stroke="none"/>',
  wave:'<path fill="currentColor" stroke="none" d="M1 16C5 5 12 1 18 5c3 2 3 7-1 8 1-3-1-5-4-4-4 1-6 7-12 7Zm1 2c6 0 9-7 12-7 2 0 2 2 2 3-2-2-3 1-2 2 2 2 7 0 9-5-1 8-8 11-14 8l3-1c-3 0-6 4-10 0Z"/>',
  fire:'<path stroke="none" fill="currentColor" d="M12 1c1 5-6 8-5 13-2-1-2-3-2-5-6 9 2 14 6 14-4-4 1-6 1-10 4 3 5 7 1 10 9-1 11-11 5-16q1 3-2 5c3-5-1-9-4-11Z"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  check:'<path d="m4 13 5 5L20 6" stroke-width="3"/>',
  edit:'<path d="M3 6h18M3 12h18M3 18h18"/><g fill="#101a32"><circle cx="9" cy="6" r="2.3"/><circle cx="16" cy="12" r="2.3"/><circle cx="8" cy="18" r="2.3"/></g>',
  undo:'<path d="m9 4-6 6 6 6m-6-6h12a6 6 0 0 1 0 12h-4"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zm1 4h4"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

// Deterministic dry-brush masks with stray bristles, sharp ends and ink skips.
function brushes() {
  let seed = 91;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  function make(name, w, h, edge, offset, fray) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const margin = (1 - y/h) * offset;
      const k = Math.abs(2*y/h-1);
      const x1 = margin + rand()**3 * edge + edge*.26*(1 + Math.sin(y/6));
      const x2 = w - offset + margin - rand()**3*edge - edge*.3*(1 + Math.sin(y/8));
      g.globalAlpha = k > .88 ? .5+rand()*.5 : 1;
      g.fillRect(x1, y, x2 - x1, 2+rand()*7);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation='destination-out';
    for(let i=0; i<w; i++) {
      const x=rand()*w, side = rand() < .5;
      const y = (side ? 0 : h) + (side ? 1 : -1)*fray*(rand()**4 + .32+.23*Math.cos(9*x/w)+.22*Math.cos(19*x/w));
      const length = Math.pow(rand(),2)*w*.13;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+length,y-rand()*fray*.38);
      g.lineTo(x,side ? -4 : h+4); g.fill();
    }
    document.documentElement.style.setProperty(name, 'url('+c.toDataURL()+')');
  }
  make('--brush',870,220,59,62,18);
  make('--swipe',840,210,108,40,22);
  make('--edge',1900,130,0,0,36);
}
brushes();

const modal = $('#modal');
const MODES = {pve:'限时训练',pvp:'双人对决'};
const TYPES = {shape:'形近字辨析',group:'字组专练',ladder:'闯关挑战',single:'看音选字',context:'语境选字',fix:'火眼金睛',sound:'同音字辨析',notebook:'我的错题',mix:'混合题型',choice:'混合选择题',read:'生字注音',pick:'看音选词',write:'手写生字',pair:'手写词语'};
const descriptions={shape:'形近字二选一',group:'自选一组反复练',ladder:'五关 · 难度递增',single:'看拼音，选对应字',context:'读短句，补上缺字',fix:'先找错字，再改正',sound:'同音不同字',notebook:'单人错题按范围复习',mix:'辨析、拼音和手写',choice:'辨析与拼音轮换',read:'选标记字的读音',pick:'按拼音选择词语',write:'看拼音补一个字',pair:'看拼音写两个字'};
const combined={name:'一二年级复习',units:[]};
const currentBook=()=>BOOKS[cfg.book]||combined;
const SPEEDS = {slow:[15,45,70],normal:[10,30,50],fast:[6,20,35]};
const cfg = {mode:'pve',book:0,unit:-1,lesson:-1,stage:0,group:'晴睛',type:'shape',pveType:'shape',
  pvpType:'shape',count:10,speed:'normal',hits:5,sound:true,music:true};
try {
  const prev = JSON.parse(localStorage.getItem('word-duel.v1'));
  if (prev && prev.mode in MODES && prev.type in TYPES && prev.speed in SPEEDS &&
      (BOOKS[prev.book]||prev.book===2) && (prev.unit === -1 || BOOKS[prev.book].units[prev.unit]) &&
      (prev.lesson === -1 || BOOKS[prev.book].units[prev.unit]?.lessons[prev.lesson]) &&
      [5,10,15].includes(prev.count) && [3,5,7].includes(prev.hits))
    Object.assign(cfg, prev, {music:prev.music ?? true});
} catch {}
if(!Number.isInteger(cfg.stage)||!tasks[cfg.stage])cfg.stage=0;
if(!focusGroups.includes(cfg.group))cfg.group='晴睛';
if(cfg.book===2)cfg.unit=cfg.lesson=-1;
function save() {
  cfg[cfg.mode+'Type']=cfg.type;
  try { localStorage.setItem('word-duel.v1',JSON.stringify(cfg)); } catch {}
}
function pool() {
  if(cfg.book===2)return [...firstWords,...allWords];
  const list = allWords.filter(w=>w.book===cfg.book)
    .filter(w=>(cfg.unit<0 || w.unit===cfg.unit) && (cfg.lesson<0 || w.lesson===cfg.lesson));
  return [...new Map(list.map(w=>[w.word,w])).values()];
}
const pvp = () => cfg.mode==='pvp';
function sync() {
  const book = currentBook(), unit = book.units[cfg.unit];
  $('#book-label').textContent = book.name;
  $('#unit-label').textContent = unit?.lessons[cfg.lesson]?.name ?? unit?.name ?? (cfg.book===2?'综合复习':'全部单元');
  $('#type-label').textContent = cfg.type==='group'?[...cfg.group].join(' / ')+' 专练':cfg.type==='ladder'?stages[cfg.stage]:TYPES[cfg.type];
  const count=available(pool(),selection()).length;
  const go=$('[data-action=start] span');
  go.textContent=count?'开始挑战':'调整范围';
  $('#opponent').textContent = pvp() ? '2P' : 'CPU';
  $$('[data-mode]').forEach(el=>el.setAttribute('aria-pressed', el.dataset.mode===cfg.mode));
  const limit = SPEEDS[cfg.speed][cfg.type==='pair'?2:cfg.type==='write'?1:0];
  const hint = pvp() ? '同屏抢答　·　率先命中 '+cfg.hits+' 次获胜' :
    '每局 '+ (cfg.type==='notebook'?Math.min(count,cfg.count):cfg.count) +' 题　·　'+ (['mix','ladder','notebook'].includes(cfg.type)?'选择题 ':'每题 ')+ limit +' 秒'+(['mix','ladder','notebook'].includes(cfg.type)?'，手写题加时':'');
  $('#details').innerHTML = icon(pvp()?'people':'time')+'<span>'+hint+'</span>'+icon('edit');
  $('#details').title='对战设置';
  $$('#sound,.mute').forEach(btn=>{
    btn.title = cfg.sound?'关闭音效':'打开音效';
    btn.setAttribute('aria-label',btn.title);
    btn.innerHTML = icon(cfg.sound?'sound':'mute');
  });
  save();
}
let ctx;
function tone(from,to,len=.15,volume=.07,type='sine',delay=0) {
  if(!cfg.sound || !window.AudioContext) return;
  ctx ??= new AudioContext();
  if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  const wave=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+delay;
  wave.type=type;
  wave.frequency.setValueAtTime(from,t);
  wave.frequency.exponentialRampToValueAtTime(to,t+len);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.linearRampToValueAtTime(volume,t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  wave.connect(gain).connect(ctx.destination);
  wave.start(t); wave.stop(t+len+.01);
}
function show(title, body, close=true) {
  modal.innerHTML = (close?'<button class="close" data-action="close" aria-label="关闭">'+icon('close')+'</button>':'') +
    '<h2 id="modal-title">'+title+'</h2>'+body;
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function choice(group,v,text,on,sub='') {
  return '<button class="option" data-key="'+group+'" data-value="'+v+'" aria-pressed="'+(v===on)+'"><span>'+text+
    (sub?'<small>'+sub+'</small>':'')+'</span>'+(v===on?icon('check'):'')+'</button>';
}
function grid(list,cols=2) {
  return '<div class="grid" style="--cols:'+cols+'">'+list.join('')+'</div>';
}
const done = '<button class="confirm" data-action="close">确定</button>';
function settings(page) {
  const book=currentBook(), unit=book.units[cfg.unit];
  switch(page) {
    case 'books':
      show('选择教材','<p>人教版 · 小学语文</p>'+grid([...BOOKS,combined].map((b,i)=>choice('book',i,b.name,cfg.book,i===2?'一下复习选词与二年级上下册':'8 个单元 · '+b.units.flatMap(u=>u.lessons).length+' 课')),1));
      break;
    case 'units':
      if(cfg.book===2){settings('books');break;}
      show('选择章节','<p>'+book.name+' · '+pool().length+' 个选词 · '+TYPES[cfg.type]+'可练 '+available(pool(),selection()).length+' 个</p>'+
        grid([choice('unit',-1,'全部单元',cfg.unit),...book.units.map((u,i)=>choice('unit',i,u.name,cfg.unit))],3)+
        (unit?'<h3>'+unit.name+' · 选择课文</h3>'+grid([choice('lesson',-1,'本单元全部',cfg.lesson),...unit.lessons.map((l,i)=>choice('lesson',i,l.name,cfg.lesson))],2):'')+done);
      break;
    case 'types':
      show('挑战题型',grid(Object.entries(TYPES).map(([key,name])=>choice('type',key,name,cfg.type,
        descriptions[key]+(key==='notebook'?' · '+available(pool(),key).length+' 词':'')))));
      break;
    case 'groups': {
      const groups=groupsFor(pool());
      if(!groups.length){settings('empty');break;}
      show('字组专练','<p>只练已选章节中的词。选好字组后，回大厅开始挑战。</p>'+
        grid(groups.map(({pair,words})=>choice('group',pair,[...pair].join('　'),cfg.type==='group'?cfg.group:'',
          [...new Set(words.map(w=>w.word))].slice(0,3).join(' · ')))));
      break;
    }
    case 'stages':
      show('选择关卡','<p>单人获胜可继续闯关，也可以直接选关。用时在大厅底部设置。</p>'+
        grid(stages.map((name,i)=>choice('stage',i,(i+1)+' · '+name,cfg.stage,
          [TYPES.single,'形近字二选一','语境辨析，最多三选一','找错再改，最多四选一','语境、纠错与学过的字手写'][i])),1));
      break;
    case 'empty':
      show('换个范围试试','<p>'+(cfg.type==='notebook'?'这个范围还没有待练错题。':'当前范围没有适合这类练习的词。可以扩大到本单元或本册，或换个题型。')+'</p>'+
        '<button class="confirm" data-action="units">选择章节</button><button class="back" data-action="types">换个题型</button>');
      break;
    case 'rules':
      show('对战设置',pvp()?'<h3>获胜需要命中几次？</h3>'+grid([3,5,7].map(n=>choice('hits',n,n+' 次',cfg.hits)),3)+
        '<p>先答对就出招。对手在命中前答对，可格挡这次攻击。格挡不扣血。</p>'+done :
        '<h3>训练题数</h3>'+grid([5,10,15].map(n=>choice('count',n,n+' 题',cfg.count)),3)+
        '<h3>每题用时 · 选择 / 手写字 / 手写词</h3>'+grid(Object.entries(SPEEDS).map(([k,t],i)=>choice('speed',k,['轻松','标准','极速'][i],cfg.speed,t.join(' / ')+' 秒')),3)+
        '<p>辨析题答错或超时会扣一格血，稍后再练。其他题答错可以重试。失误扣满五格则结束。</p>'+done);
      break;
    case 'help':
      show('玩法说明','<article><h3>限时训练</h3><p>你是蓝方凌风。辨析、选字和纠错只有一次机会。答错或超时扣一格血，稍后再练。其他题可重试。连对三次可出绝招。错题保存在本机，答对可逐步消除。</p>'+
        '<h3>双人对决</h3><p>同屏两人同时答同一道题，选项顺序各自打乱。先答对的人发起攻击，对方在招式命中前答对就能格挡。命中或格挡后一起进入下一题。先把对方血条清空的人获胜。</p>'+
        '<h3>操作方法</h3><p>点选答案，或用键盘。蓝方用 A S D F，红方用 J K L 和分号键。按 Esc 暂停。手写题按笔顺在田字格里书写，写完自动判断。双人手写推荐多点触控屏。用“提示”查看下一笔。</p>'+
        '<p>大厅底部可调整题量、时间或获胜条件。题目按人教版课次选词。双方辨析都答错则本轮不扣血，公布正解后换题。</p></article>'+done);
      break;
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if (!btn || btn.disabled) return;
  const {mode,action,key,value} = btn.dataset;
  if(btn.id==='sound'||btn.classList.contains('mute')) {cfg.sound=!cfg.sound;sync();}
  if (!btn.matches('.answer,.music')) tone(560,810,.08,.04);
  if(mode){cfg.mode=mode;cfg.type=cfg[mode+'Type'];sync();}
  if (action==='close') modal.close();
  else if (action) settings(action);
  if(key){
    if(key==='type'&&value==='group'){settings('groups');return;}
    if(key==='group')cfg.type='group';
    if(key==='book' && cfg.book!==Number(value)) cfg.unit=cfg.lesson=-1;
    if(key==='unit') cfg.lesson=-1;
    cfg[key]=['speed','type','group'].includes(key)?value:Number(value);
    if(['book','unit','lesson'].includes(key)&&cfg.type==='group'&&!pool().some(w=>focused(w,cfg.group)))cfg.type='shape';
    sync();
    if(key==='type'&&value==='ladder')settings('stages');
    else if(['type','book','stage','group'].includes(key)) modal.close();
    else settings(['lesson','unit'].includes(key)?'units':'rules');
  }
});
modal.addEventListener('click',e=>{
  if(e.target!==modal || !$('#battle').hidden)return;
  const r = modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
if(!document.fullscreenEnabled) $('#fullscreen').hidden=true;
$('#fullscreen').onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { show('全屏提示','<p>此浏览器暂不支持全屏。可以使用浏览器菜单进入全屏模式。</p>'); }
};
document.addEventListener('fullscreenchange',()=>{
  const btn=$('#fullscreen'), on=!!document.fullscreenElement;
  btn.title=on?'退出全屏':'进入全屏';btn.setAttribute('aria-label',btn.title);
  btn.innerHTML=icon(on?'shrink':'expand');
});
sync();
