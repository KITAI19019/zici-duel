'use strict';
const keys=[['A','S','D','F'],['J','K','L',';']];
const codes=[['KeyA','KeyS','KeyD','KeyF'],['KeyJ','KeyK','KeyL','Semicolon']];
const marks=['aāáǎà','oōóǒò','eēéěè','iīíǐì','uūúǔù','üǖǘǚǜ'];
const shuffle=items=>{
  const arr=items.slice();
  for(let i=arr.length-1;i>0;i--){
    const n=Math.floor(Math.random()*(i+1));
    [arr[n],arr[i]]=[arr[i],arr[n]];
  }
  return arr;
};
function tones(py) {
  const group=marks.find(m=>[...m.slice(1)].some(c=>py.includes(c)));
  if(!group)return [];
  const marked=[...group.slice(1)].find(c=>py.includes(c));
  return [...group.slice(1)].map(c=>py.replace(marked,c));
}
function question(w,type,entries) {
  const {word,py}=w;
  const at=(tones(py[1]).length && Math.random()<.5)?1:0;
  const written=type==='write'||type==='pair';
  let options=[],answer='';
  if(type==='pick') {
    answer=word;
    const others=entries.filter(v=>v.word!==word && v.py.join(' ')!==py.join(' '));
    options=[word,...shuffle(others).slice(0,3).map(v=>v.word)];
  }else if(type==='read'){
    answer=py[at];options=tones(answer);
  }else answer=type==='write'?word[at]:word;
  const seconds=SPEEDS[cfg.speed][type==='write'?1:type==='pair'?2:0];
  return {w,type,at,answer,written,options,seconds};
}
function deck(entries,count) {
  let bag=[];
  return Array.from({length:count},(_,i)=>{
    if(!bag.length)bag=shuffle(entries);
    const type=cfg.type==='mix'?['read','pick','write','pair'][i%4]:
      cfg.type==='choice'?['read','pick'][i%2]:cfg.type;
    return question(bag.pop(),type,entries);
  });
}

let game=null;
const battle=$('#battle'), board=$('#board'), info=$('#round-info'), callout=$('#call');
const timeline=$('#timeline div');
function start(review) {
  modal.close();
  $('#lobby').hidden=true;battle.hidden=false;
  battle.classList.toggle('dual',pvp());
  const words=pool(), queue=review?.length ? review.slice() : deck(words,cfg.count);
  const max=pvp()?[cfg.hits,cfg.hits]:[5,queue.length];
  game={max,hp:max.slice(),words,queue,round:0,phase:'intro',duration:950,elapsed:0,
    time:0,stamp:performance.now(),level:1,attacker:0,blocked:false,fatal:false,paused:false,
    faults:new Map(),combo:[0,0],best:[0,0],blocks:[0,0],correct:[0,0]};
  $('#player2').textContent=pvp()?'2P':'CPU';
  $('#questions').innerHTML='';
  info.textContent=BOOKS[cfg.book].name+' · '+$('#unit-label').textContent+' · '+TYPES[cfg.type];
  $('#round').textContent='VS';
  timeline.style.transform='scaleX(1)';timeline.className='';
  music.enter('fight');
  announcement('准备','intro');hp();
  tone(220,440,.4);tone(330,660,.4,.07,'triangle',.4);
}
function hp(){
  $$('.player').forEach((player,i)=>{
    const ratio=game.hp[i]/game.max[i];
    $('.status output',player).textContent=game.hp[i]+' / '+game.max[i];
    $('.hp',player).style.setProperty('--segments',game.max[i]);
    $('.hp',player).style.setProperty('--life',ratio*100+'%');
    player.classList.toggle('low',ratio<=.4);
  });
}
function announcement(text,cls='') {
  callout.textContent=text;callout.className=cls;
  if(text)callout.animate([{opacity:.25,scale:'1.6'},{opacity:1,scale:'1'}],{duration:175,easing:'ease-out'});
}
function next() {
  const s=game;
  if(!s.queue.length) s.queue=deck(s.words,cfg.count);
  s.q=s.queue.shift();
  s.round++;s.phase='ask';s.elapsed=0;
  s.duration=pvp()?Infinity:s.q.seconds*1000;
  s.blocked=false;s.level=1;s.fatal=false;
  s.disabled=[0,0];s.missed=[false,false];s.lastTick=0;
  board.classList.toggle('hand',s.q.written);
  $('#round').innerHTML='<small>回合</small>'+s.round;
  $('#questions').replaceChildren();
  panelFor(0);
  if(pvp())panelFor(1);
  announcement('');
  updateInfo();tone(850,1060,.1,.035);
}
function panelFor(side) {
  const {w,type,at,written,answer,options}=game.q;
  const panel=document.createElement('section');
  panel.id='p'+side;
  panel.setAttribute('aria-label',side?'红方答题':'蓝方答题');
  panel.className='quiz '+(side?'red':'blue');
  $('#questions').append(panel);
  const label=pvp()?'<b class="side-label">'+(side?'2P 赤焰':'1P 凌风')+'</b>':'';
  const prompt={read:'选出标记字的读音',pick:'看拼音选词语',write:'看拼音补生字',pair:'看拼音写词语'}[type];
  const title='<div class="instruction">'+label+'<span>'+prompt+'</span></div>';
  if(written){
    panel.innerHTML=title+'<div class="squares">'+[...w.word].map((ch,i)=>
      '<div><b>'+w.py[i]+'</b>'+(type==='pair'||i===at?
      '<canvas aria-label="手写 '+w.py[i]+'" width="480" height="480"></canvas>':'<span>'+ch+'</span>')+'</div>'
    ).join('')+'</div><div class="tools"><button class="undo">'+icon('undo')+'撤销</button><small class="writing-status"></small><button class="hint">'+icon('hint')+'提示</button></div>';
    writingPad(panel,answer,()=>canAnswer(side)&&!game.paused,()=>submit(side,true),()=>mistake(side));
  }else{
    const questionText=type==='read'?[...w.word].map((c,i)=>i===at?'<mark>'+c+'</mark>':c).join(''):w.py.join(' ');
    const values=shuffle(options);
    if(side && values.indexOf(answer)===$$('#p0 .answer').findIndex(b=>b.value===answer))values.push(values.shift());
    panel.innerHTML=title+'<div class="prompt '+type+'">'+questionText+'</div><div class="choices">'+
      values.map((v,i)=>'<button class="answer" value="'+v+'"><kbd>'+keys[side][i]+'</kbd>'+v+'</button>').join('')+'</div>';
    $$('.answer',panel).forEach(button=>{
      const choose=()=>submit(side,button.value===answer,button);
      // A second finger does not necessarily produce a compatibility click.
      button.addEventListener('pointerdown',e=>{
        if(e.pointerType==='touch'){e.preventDefault();choose();}
      });
      button.onclick=e=>{if(e.pointerType!=='touch')choose();};
    });
  }

}
function canAnswer(side) {
  return !!game && !game.paused && (game.phase==='ask' ||
    (pvp() && game.phase==='attack' && game.attacker!==side && !game.blocked));
}
function mistake(side) {
  game.missed[side]=true;
  game.faults.set(game.q.w.word, game.q);
  tone(240,115,.16,.073,'triangle');
}
function submit(side,correct,button) {
  const s=game;
  if(!canAnswer(side)||s.time<s.disabled[side])return;
  const q=s.q;
  // Resolve an expired clock before judging input between two animation frames.
  tick(performance.now());
  if(!canAnswer(side)||game.q!==q)return;
  const panel=$('#p'+side);
  if(!correct){
    mistake(side);s.disabled[side]=s.time+520;
    button.disabled=true;button.classList.add('wrong');
    panel.classList.add('retry');
    $('.instruction span',panel).textContent='再想一想，试试其他答案';
    return;
  }
  panel.classList.remove('retry');
  if(button&&(!pvp()||s.phase==='attack'))button.classList.add('right');
  s.correct[side]++;
  if(s.phase==='attack'){
    s.blocked=true;s.blocks[side]++;
    s.duration=Math.min(s.duration,s.elapsed+420);
    announcement('格挡成功','block');
    banner(side,'格挡成功');
    tone(900,1600,.32,.11);tone(1250,2000,.25,.055,'sine',.08);
  } else launch(side);
}
function banner(side,txt) {
  const panel=$('#p'+side);
  if(!panel)return;
  panel.classList.add('locked');
  $('.instruction span',panel).textContent=txt;
  panel.classList.toggle('charging',pvp()&&game.phase==='attack'&&!game.blocked);
  if (game.phase==='impact'||!pvp()) {
    const right=$$('.answer',panel).find(b=>b.value===game.q.answer);
    if(right)right.classList.add('right');
    if(game.q.written)panel.dispatchEvent(new Event('reveal'));
  }
  $$('button',panel).forEach(b=>b.disabled=true);
}
function launch(side) {
  const s=game,def=1-side;
  s.attacker=side;s.phase='attack';s.elapsed=0;
  s.duration=pvp()?(s.q.written?2600:1500):840;
  const critical=s.hp[side]/s.max[side]<=.4;
  s.level=s.hp[def]===1 || critical || s.combo[side]%4===3?3:
    s.hp[def]/s.max[def]<=.6 || s.combo[side]>=1?2:1;
  if(s.level===3 && !pvp())s.duration=1340;
  const move=[['疾风拳','破浪连击','苍龙破'],['烈火拳','爆炎冲击','火凤天翔']][side][s.level-1];
  announcement(move,(side?'red':'blue')+(s.level===3?' ultimate':''));
  if(!pvp()&&side===1){
    mistake(0);
    s.queue.push(s.q);
    banner(0,'超时！这道题稍后再练');
  }else banner(side,'答对了，出招！');
  if(pvp()){
    const panel=$('#p'+def);
    panel.classList.add('defending');
    $('.instruction span',panel).textContent='快答对，挡住这一招！';
  }
  tone(170,890,s.duration*.00086,.082,'triangle');tone(535,1075,.23,.07);
  updateInfo();
}
function impact() {
  const s=game,a=s.attacker,d=1-a;
  s.phase='impact';s.elapsed=0;
  if(pvp())banner(a,s.blocked?'被格挡了':'成功命中！');
  if(s.blocked) {
    s.combo=[0,0];
    announcement('格挡成功','block');
    banner(d,'格挡成功');
    tone(780,280,.28,.08,'triangle');
  }else{
    s.hp[d]--;s.fatal=s.hp[d]===0;
    s.combo[a]++;s.combo[d]=0;
    s.best[a]=Math.max(s.best[a],s.combo[a]);hp();
    if(pvp()){
      s.faults.set(s.q.w.word,s.q);
      banner(d,'没挡住！');
    }
    announcement(s.fatal?'决胜一击':s.combo[a]>=2?s.combo[a]+' 连击':'命中',a?'red':'blue');
    tone(176,31,.38,.26,'triangle');tone(860,90,.17,.075,'sawtooth');
    if(s.level>1)tone(189,39,.38,.14,'triangle',.115);
  }
  s.duration=s.fatal?1450:s.blocked?870:1150;
  updateInfo();
}
function updateInfo(){
  const s=game;
  if(!s||s.phase==='intro'||s.phase==='end')return;
  music.follow(s);
  const asking=s.phase==='ask',attacking=s.phase==='attack';
  const remaining=(s.duration-s.elapsed)/1000;
  let label,progress=1,style='';
  if(asking && pvp()) label='同时抢答 · 率先命中 '+cfg.hits+' 次获胜';
  else if(asking) {
    const n=Math.ceil(remaining);
    label='已完成 '+(s.max[1]-s.hp[1])+' / '+s.max[1]+'　·　剩余 '+n+' 秒';
    progress=remaining/s.q.seconds;
    if(remaining<=3) {
      style='urgent';
      if(n!==s.lastTick){tone(560,410,.1,.04);s.lastTick=n;}
    }
  }else if(attacking && pvp() && !s.blocked) {
    progress=remaining*1000/s.duration;style='urgent';
    label=(s.attacker?'蓝':'红')+'方防御　'+Math.max(0,remaining).toFixed(1)+' 秒';
  }else {
    label=s.q.w.word+'　·　'+s.q.w.py.join(' ');
    style='complete';
  }
  if(info.textContent!==label)info.textContent=label;
  timeline.className=style;
  timeline.style.transform='scaleX('+Math.min(1,Math.max(0,progress))+')';
}
function finish(){
  const s=game;s.phase='end';
  const blue=s.hp[0]>0,win=blue?0:1;
  const title=pvp()?(blue?'蓝方胜利':'红方胜利'):blue?'挑战成功':'再接再厉';
  const stats=pvp()?['双方命中','蓝方格挡','红方格挡']:['完成题数','最高连击','超时次数'];
  const values=pvp()?[s.max[1]-s.hp[1]+' ∶ '+(s.max[0]-s.hp[0]),...s.blocks]:
    [(s.max[1]-s.hp[1])+' / '+s.max[1],s.best[0],s.max[0]-s.hp[0]];
  const mistakes=Array.from(s.faults.values());
  const review=mistakes.length?'<h3>'+(pvp()?'对战回顾':'再记一记')+'</h3><div class="review">'+mistakes.map(q=>'<span><b>'+q.w.word+'</b> '+q.w.py.join(' ')+'</span>').join('')+'</div>':'';
  show(title,'<p>'+(pvp()?(win?'赤焰':'凌风')+'赢得了这场对决':blue?'你完成了全部训练！':'休息一下，再试一次吧！')+'</p><div class="stats">'+
    stats.map((k,i)=>'<span><b>'+values[i]+'</b>'+k+'</span>').join('')+'</div>'+review+
    '<div class="result-actions"><button class="back" data-action="home">返回大厅</button><button class="confirm" data-action="again">再来一局</button></div>'+
    (!pvp() && mistakes.length?'<button class="practice" data-action="review">重练错题（'+mistakes.length+'）</button>':''),false);
  music.enter(blue||pvp()?'victory':'retry');
  if(!cfg.music) {
    const tune=(blue||pvp())?[440,554,660,880]:[440,330,294];
    tune.forEach((f,i)=>tone(f,f,.48,.09,'triangle',.13*i));
  }
}
function pause() {
  if(!game || game.paused || game.phase==='end')return;
  game.paused=true;music.pause(true);
  show('已暂停','<p>'+MODES[cfg.mode]+' · '+BOOKS[cfg.book].name+' · '+$('#unit-label').textContent+'</p>'+
    '<button class="confirm" data-action="resume">继续对战</button><button class="back" data-action="again">重新开始</button><button class="back" data-action="home">返回大厅</button>',false);
}
function resume(){
  if(!game?.paused)return;
  game.stamp=performance.now();game.paused=false;modal.close();music.pause(false);
}
function home(){
  game=null;modal.close();battle.hidden=true;$('#lobby').hidden=false;
  $('#questions').replaceChildren();sync();music.enter('lobby');
}
document.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action;
  if(action==='start'||action==='again')start();
  if(action==='pause')pause();
  if(action==='resume')resume();
  if(action==='home')home();
  if(action==='review')start([...game.faults.values()]);
});
document.addEventListener('keydown',e=>{
  if(e.repeat || e.ctrlKey || e.altKey || e.metaKey || !game)return;
  if(e.key==='Escape'){
    e.preventDefault();
    if(game.phase!=='end')game.paused?resume():pause();
    return;
  }
  if(game.paused||game.phase==='end')return;
  for(let side=0; side<=(pvp()?1:0);side++){
    const i=codes[side].indexOf(e.code);
    if(i!==-1){e.preventDefault();$$('#p'+side+' .answer')[i]?.click();}
  }
});
modal.addEventListener('cancel',e=>{if(game){e.preventDefault();resume();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function tick(now){
  const s=game;
  if(!s || s.paused || s.phase==='end')return;
  const dt=Math.max(0,now-s.stamp);s.stamp=Math.max(now,s.stamp);
  s.time+=dt;s.elapsed+=dt;
  if(s.elapsed>=s.duration){
    if(s.phase==='intro')next();
    else if(s.phase==='ask')launch(1);
    else if(s.phase==='attack')impact();
    else if(s.fatal)finish();
    else next();
  }
  updateInfo();
}
function frame(now){
  if(!game)menuBreeze(now);
  else if(!game.paused && game.phase!=='end'){
    tick(now);renderArena(game);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
