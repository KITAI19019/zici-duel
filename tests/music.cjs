// Observe actual decoded audio sources, gain automation and output levels in Chrome.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const pp = require('puppeteer-core');

async function test(browser, autoplay) {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='warning')console.log(m.text())});
  await page.evaluateOnNewDocument(()=>{
    window.plays=[];
    const connect=AudioNode.prototype.connect;
    const start=AudioBufferSourceNode.prototype.start;
    AudioNode.prototype.connect=function(dest,...args){
      if(this instanceof AudioBufferSourceNode)this.bus=dest;
      if(this instanceof GainNode && dest instanceof AudioDestinationNode){
        window.meter??=this.context.createAnalyser();
        connect.call(this,window.meter);
      }
      return connect.call(this,dest,...args);
    };
    AudioBufferSourceNode.prototype.start=function(when,offset,...args){
      const item={source:this,when,offset,ended:false};
      this.addEventListener('ended',()=>item.ended=true);
      window.plays.push(item);
      return start.call(this,when,offset,...args);
    };
    window.peak=()=>{
      const samples=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(samples);
      return Math.max(...samples.map(Math.abs));
    };
  });
  const go=()=>page.goto(process.env.GAME_URL || pathToFileURL(path.resolve(__dirname,'../index.html')).href,
                        {waitUntil:'load',timeout:90000});
  const click=selector=>page.click(selector);
  const wait=f=>page.waitForFunction(f,{timeout:20000});
  await go();
  if(autoplay){
    await wait(()=>plays.length===1 && peak()>.01);
    console.log('Audible lobby music before any interaction');
  }else{
    assert.ok(await page.evaluate(()=>ctx?.state==='suspended' && plays.length===0 &&
      document.querySelector('header .music').getAttribute('aria-pressed')==='false'));
  }
  await click('#sound');
  await wait(()=>plays.length===1 && peak()>.01);
  assert.ok(await page.evaluate(()=>!cfg.sound&&cfg.music&&plays[0].source.loop&&plays[0].source.loopEnd>60));
  await click('[data-action=start]');
  await wait(()=>plays.length===3&&game.phase==='ask'&&plays[0].ended);
  const state = await page.evaluate(()=>{
    const [a,b]=plays.slice(-2);
    return {start:a.when===b.when,align:a.offset===b.offset,length:a.source.loopEnd===b.source.loopEnd,
            gain:b.source.bus.gain.value,peak:peak(),context:ctx.state};
  });
  assert.ok(state.start&&state.align&&state.length&&state.gain===0&&state.peak>0);
  await page.evaluate(()=>{game.hp[1]=1;hp()});
  await wait(()=>plays[2].source.bus.gain.value>.88);
  await click('[data-action=pause]');
  await wait(()=>plays.every(p=>p.ended)&&peak()===0);
  await click('[data-action=resume]');
  await wait(()=>plays.length===5&&peak()>.008);
  assert.ok(await page.evaluate(()=>plays[3].offset>plays[1].offset+.5 && plays[3].offset===plays[4].offset));
  await click('#bar .music');
  await wait(()=>!cfg.music&&plays.every(p=>p.ended)&&peak()===0);
  await click('#bar .music');
  await wait(()=>plays.length===7&&peak()>.008);
  for(const victory of [false,true]){
    await page.evaluate(won=>{game.hp=won?[3,0]:[0,3];finish()},victory);
    await wait(()=>!plays.at(-1).source.loop&&peak()>.01);
    assert.equal(await page.evaluate(()=>document.querySelector('#modal-title').textContent),
                 victory?'挑战成功':'再接再厉');
    if(!victory){
      await click('[data-action=again]');
      await wait(()=>plays.at(-1).source.loop&&game.phase==='ask');
    }
  }
  await click('[data-action=home]');
  await wait(()=>plays.at(-1).source.loopEnd>60&&peak()>.01);
  await click('header .music');
  await go();await click('[data-mode=pvp]');
  assert.ok(await page.evaluate(()=>!cfg.music&&!cfg.sound&&plays.length===0));
  await click('header .music');
  await wait(()=>plays.length===1&&peak()>.015);
  assert.deepEqual(errors,[]);
  console.log('Playback, stem sync, critical HP, pause, resume, both endings and saved mute OK',state);
}
(async()=>{
  const executablePath=process.env.CHROME||[
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome','/usr/bin/chromium'
  ].find(p=>fs.existsSync(p));
  for(const autoplay of [true,false]){
    const policy=autoplay?'no-user-gesture-required':'document-user-activation-required';
    const browser=await pp.launch({executablePath,headless:true,args:['--autoplay-policy='+policy]});
    try{await test(browser,autoplay);}finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
