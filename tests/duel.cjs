// Browser acceptance tests. Run with Node and an existing puppeteer-core + Chrome.
const path = require('node:path');
const url = require('node:url');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const pp = require('puppeteer-core');

async function test(browser) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  const run = fn => page.evaluate(fn);
  const click = selector=>page.click(selector);
  const wait = fn=>page.waitForFunction(fn,{timeout:12000});
  const set = (key,v)=>click('[data-key="'+key+'"][data-value="'+v+'"]');
  const action = key=>click('[data-action="'+key+'"]');
  const ask = ()=>wait(()=>game.phase==='ask');
  const key = async(side,right=true)=>{
    const code = await page.evaluate(({side,right})=>{
      const index=$$('#p'+side+' .answer').findIndex(b=>(b.value===game.q.answer)===right);
      return codes[side][index];
    },{side,right});
    await page.keyboard.press(code);
  };
  async function advance(){
    await run(()=>{game.elapsed=game.duration;tick(performance.now());});
  }
  await page.setViewport({width:1366,height:768});
  await page.goto(process.env.GAME_URL || url.pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await run(()=>Promise.all([stage.decode(),sprites.decode(),spirits.decode(),document.fonts.ready]));
  const report = await run(()=>{
    const all=BOOKS.flatMap(b=>b.units.flatMap(u=>u.lessons));
    const entries=all.flatMap(l=>l.words);
    for (const l of all){
      for (const word of l.words){
        for (const type of ['read','pick','write','pair']){
          if(!eligible(word,type))continue;
          const q=question(word,type,l.words);
          if(q.written){
            if(![...q.answer].every(c=>MEDIANS[c]))throw Error(q.answer);
          }else if(new Set(q.options).size!==(type==='pick'?Math.min(l.words.length,4):4) || !q.options.includes(q.answer))throw Error(word.word);
        }
      }
    }
    let count=0;
    for(const c of Object.keys(MEDIANS)) {
      for(const line of template(c)){
        const noisy=line.map(([x,y],i)=>[.91*x+.04+Math.sin(i)*.004,y*.92+.04]);
        if(!matches(noisy,line))throw Error(c+' failed stroke '+count);
        count++;
      }
    }
    const horizontal=[[.2,.5],[.75,.5]];
    if(matches([[.8,.5],[.2,.5]],horizontal)||matches([[.5,.2],[.5,.8]],horizontal)||
      matches([[.5,.5]],horizontal))throw Error('Bad stroke accepted');
    return [BOOKS.length,all.length,entries.length,Object.keys(MEDIANS).length,count];
  });
  console.log('Books, lessons, words, glyphs, strokes',report);
  assert.deepEqual(report.slice(0,3),[2,55,361]);

  await action('books');await set('book',1);
  await action('units');await set('unit',7);await set('lesson',2);
  await action('close');
  await action('types');await set('type','read');
  await action('rules');await set('count',5);await set('speed','fast');await action('close');
  await page.reload();
  assert.equal(await run(()=>$('#unit-label').textContent),'大禹治水');
  await action('start');await ask();
  assert.equal(await run(()=>$$('.quiz').length),1);
  assert.equal(await run(()=>game.queue.every(q=>q.w.lesson===2 && q.w.book===1 && q.w.unit===7)),true);
  await key(0,false);
  assert.equal(await run(()=>$$('.wrong').length),1);
  await page.keyboard.press('Escape');
  const paused = await run(()=>game.elapsed);
  await new Promise(r=>setTimeout(r,230));
  assert.equal(await run(()=>game.elapsed),paused);
  await action('resume');
  const missed=await run(()=>game.q.w.word);
  await wait(()=>game.phase==='attack'&&game.attacker===1);
  await ask();
  assert.deepEqual(await run(()=>game.hp),[4,5]);
  assert.equal(await run(()=>game.queue.at(-1).w.word),missed);
  for(let i=0;i<5;i++){
    await key(0); assert.equal(await run(()=>game.phase),'attack');
    await advance();await advance();
  }
  assert.deepEqual(await run(()=>game.hp),[4,0]);
  assert.equal(await run(()=>game.phase),'end');
  await action('review');await ask();
  assert.equal(await run(()=>game.q.w.word),missed);
  for(let i=0;i<5;i++){await advance();await advance();await advance();}
  assert.deepEqual(await run(()=>game.hp),[0,1]);
  assert.equal(await run(()=>game.phase),'end');
  await action('home');
  console.log('PVE timeout, queue, win, loss, review, pause, scope and persistence passed');

  await click('[data-mode=pvp]');await action('rules');await set('hits',3);await action('close');
  await action('types');await set('type','choice');await action('start');await ask();
  assert.equal(await run(()=>$$('.quiz').length),2);
  await key(1);await key(0);
  assert.equal(await run(()=>game.blocked),true);
  await ask();assert.deepEqual(await run(()=>game.hp),[3,3]);
  await key(0);assert.equal(await run(()=>$$('.answer.right').length),0);
  await wait(()=>game.phase==='impact');await key(1);
  assert.equal(await run(()=>$$('.answer.right').length),2);
  assert.deepEqual(await run(()=>game.hp),[3,2]);
  await ask();
  for(let i=0;i<3;i++){ await key(1);await advance();await advance(); }
  assert.deepEqual(await run(()=>game.hp),[0,2]);
  assert.equal(await run(()=>$('#modal-title').textContent),'红方胜利');
  await action('home');
  console.log('PVP keyboard guard, late response, damage and knockout passed');

  await page.setViewport({width:1024,height:768,hasTouch:true});
  await action('types');await set('type','pick');await action('start');await ask();
  const session=await page.createCDPSession();
  const both=await run(()=>[0,1].map(id=>{
    const r=$$('#p'+id+' .answer').find(b=>b.value===game.q.answer).getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,id};
  }));
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
  await touch('touchStart',both);await touch('touchEnd',[]);
  await wait(()=>game.blocked);
  assert.deepEqual(await run(()=>game.hp),[3,3]);
  await action('pause');await action('home');
  await action('types');await set('type','pair');await action('start');await ask();
  const handwriting=await run(()=>[0,1].map(id=>$$('#p'+id+' canvas').flatMap((c,i)=>{
    const rect=c.getBoundingClientRect();
    return template(game.q.answer[i]).map(s=>s.map(([x,y])=>({
      id,x:rect.x+rect.width*x,y:rect.y+rect.height*y
    })));
  })));
  await click('#p0 .hint');
  const pt=handwriting[0][0][0];
  await touch('touchStart',[pt]);await touch('touchMove',[{...pt,x:pt.x+230,y:pt.y+100}]);await touch('touchEnd',[]);
  await wait(()=>game.missed[0]);
  for(let i=0;i<handwriting[0].length;i++){
    const stroke=handwriting.map(hand=>hand[i]);
    await touch('touchStart',stroke.map(s=>s[0]));
    for(let j=1;j<stroke[0].length;j++)await touch('touchMove',stroke.map(s=>s[j]));
    await touch('touchEnd',[]);
  }
  await wait(()=>game.blocked);
  assert.deepEqual(await run(()=>game.hp),[3,3]);
  assert.equal(await run(()=>$$('.written').length),4);
  console.log('Simultaneous two-finger choice and two-word handwriting, bad stroke and guard passed');

  await action('pause');await action('home');
  await click('[data-mode=pve]');await action('types');await set('type','write');await action('start');await ask();
  const one=await run(()=>{
    const r=$('#p0 canvas').getBoundingClientRect();
    return template(game.q.answer).map(s=>s.map(([x,y])=>[r.x+x*r.width,r.y+y*r.height]));
  });
  async function draw(line) {
    await page.mouse.move(...line[0]);await page.mouse.down();
    for(const point of line.slice(1))await page.mouse.move(...point);
    await page.mouse.up();
  }
  await draw(one[0]);
  await click('.undo');
  assert.ok(await run(()=>$('.writing-status').textContent.includes('0 /')));
  for(const stroke of one)await draw(stroke);
  await wait(()=>game.phase==='attack');
  assert.equal(await run(()=>game.attacker),0);
  await advance();await advance();await advance();
  assert.equal(await run(()=>game.attacker),1);
  assert.ok(await run(()=>$('.writing-status').textContent.includes('红色')));
  assert.deepEqual(errors,[]);
  console.log('Mouse handwriting, undo and successful attack passed. No browser errors.');
}
(async()=>{
  const executablePath=process.env.CHROME||[
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome','/usr/bin/chromium'
  ].find(p=>fs.existsSync(p));
  const browser=await pp.launch({executablePath,headless:true});
  try{await test(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
