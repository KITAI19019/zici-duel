'use strict';

// Each scene owns one gain bus. The battle and percussion stems always use
// the same Web Audio clock, so increasing the tension never restarts a phrase.
const music = (() => {
  const labels = {lobby:'云起山门', fight:'风火擂台', victory:'得胜', retry:'再出发'};
  const controls = $$('.music');
  const decoded = new Map();
  let scene='lobby', unlocked=false, paused=false, failed=false, active=null;
  let revision=0, offset=0, intensity=0, focus=1, pending=false;
  function loadBank(){
    return new Promise(resolve=>{
    const script=document.createElement('script');
    script.src='music/tracks.js';
    script.onload=()=>resolve(true);
    script.onerror=()=>resolve(false);
    document.head.append(script);
    });
  }
  let bank=loadBank();

  function refresh() {
    for(const button of controls) {
      const playing=cfg.music && unlocked && !failed;
      button.title=failed?'背景音乐载入失败，点击重试':
        (playing?'关闭背景音乐':'播放背景音乐')+' · '+labels[scene];
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed',String(playing));
      button.innerHTML=icon(cfg.music&&!failed?'music':'silentMusic');
    }
  }

  function decode(key) {
    if (!decoded.has(key)) {
      const raw=atob(SCORE[key].mp3);
      const bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      decoded.set(key,ctx.decodeAudioData(bytes.buffer));
    }
    return decoded.get(key);
  }

  function fade(param,value,seconds) {
    const now=ctx.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else {
      const level=param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(level,now);
    }
    param.linearRampToValueAtTime(value,now+seconds);
  }

  function stop(seconds,remember) {
    revision++;
    pending=false;
    if(!active)return;
    const {bus,sources,start}=active;
    if(remember) {
      const elapsed=Math.max(0,ctx.currentTime-start);
      offset=sources[0].loop ? elapsed%SCORE[scene].length : elapsed;
    }
    fade(bus.gain,0,seconds);
    for(const source of sources)source.stop(ctx.currentTime+seconds+.01);
    active=null;
  }

  function volume() {
    if(scene==='fight')return .34*focus;
    return scene==='lobby'?.38:.45;
  }

  async function play() {
    if(!unlocked||!cfg.music||paused||document.hidden||active||pending||failed)return;
    const rev=++revision;
    pending=true;
    try {
      if(!await bank)throw Error('Music bank unavailable');
      if(rev!==revision)return;
      const keys=scene==='fight'?['fight','rush']:[scene];
      const buffers=await Promise.all(keys.map(decode));
      if(rev!==revision)return;
      const spec=SCORE[scene];
      if(!spec.offset && offset>=spec.length)return;
      const bus=ctx.createGain(), layer=ctx.createGain();
      const when=ctx.currentTime+.025;
      bus.connect(ctx.destination);
      layer.connect(bus);
      layer.gain.value=intensity;
      bus.gain.setValueAtTime(0,when);
      bus.gain.linearRampToValueAtTime(volume(),when+(spec.offset?.29:.07));
      const sources=buffers.map((buffer,i)=>{
        const source=ctx.createBufferSource();
        source.buffer=buffer;
        source.loop=spec.offset>0;
        source.loopStart=spec.offset;
        source.loopEnd=spec.offset+spec.length;
        source.connect(i?layer:bus);
        source.start(when,spec.offset+offset);
        return source;
      });
      active={bus,layer,sources,start:when-offset};
      pending=false;
    } catch(error) {
      if(rev!==revision)return;
      console.warn('背景音乐无法播放',error);
      pending=false;failed=true;refresh();
    }
  }

  function unlock() {
    if(!cfg.music||!window.AudioContext)return;
    ctx ??= new AudioContext();
    if(ctx.state!=='running'){
      // Autoplay may leave resume pending until a user gesture.
      ctx.resume().then(startIfRunning).catch(()=>{});
    }else startIfRunning();
  }

  function startIfRunning() {
    if(!cfg.music||ctx.state!=='running')return;
    if(!unlocked){unlocked=true;refresh();}
    play();
  }

  function enter(name) {
    stop(.38,false);
    scene=name;offset=0;paused=false;intensity=0;focus=1;
    refresh();play();
  }
  function pause(on) {
    paused=on;
    if(on||document.hidden)stop(.08,true);
    else play();
  }
  function follow(s) {
    if(scene!=='fight')return;
    const lowest=Math.min(s.hp[0]/s.max[0],s.hp[1]/s.max[1]);
    const combo=Math.max(...s.combo);
    const urgent=s.phase==='ask' && s.duration-s.elapsed<=3000;
    const asking=s.phase==='ask' && s.q.written;
    const heat=Math.max(lowest<=.4?.94:lowest<=.6?.46:0,
      combo>=3?.71:combo>=2?.4:0, urgent?.74:0,
      s.phase==='attack'?(s.level===3?1:.36):0);
    const gain=s.fatal?.06:urgent?.74:asking?.71:s.phase==='impact'?.68:1;
    if(intensity!==heat){
      intensity=heat;
      if(active)fade(active.layer.gain,heat,heat>.6?.25:.66);
    }
    if(focus!==gain){
      focus=gain;
      if(active)fade(active.bus.gain,volume(),s.fatal?.81:.23);
    }
  }
  for(const btn of controls)btn.addEventListener('click',()=>{
    if(failed){
      if(typeof SCORE==='undefined')bank=loadBank();
      decoded.clear();failed=false;unlocked=false;
    }
    if(unlocked && cfg.music){
      cfg.music=false;stop(.1,true);
    }else{
      cfg.music=true;unlock();
    }
    save();refresh();
  });
  // Mobile browsers require a trusted tap or keypress for the initial resume.
  for(const type of ['pointerdown','click','keydown']) {
    document.addEventListener(type,e=>{
      if(e.target.closest?.('.music') || e.ctrlKey || e.metaKey || e.altKey)return;
      if(!unlocked||ctx?.state!=='running')unlock();
    },true);
  }
  document.addEventListener('visibilitychange',()=>pause(paused));
  window.addEventListener('pagehide',()=>stop(.04,true));
  window.addEventListener('pageshow',unlock);
  refresh();
  return {enter,pause,follow};
})();
