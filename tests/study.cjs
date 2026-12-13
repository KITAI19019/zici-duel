'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const pp=require('puppeteer-core');
async function test(browser){
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const run=fn=>page.evaluate(fn);
  await page.setViewport({width:1366,height:768});
  await page.goto(process.env.GAME_URL || pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await page.waitForFunction(()=>typeof game!=='undefined');
  console.log(await run(()=>{
    const check=(ok,why)=>{if(!ok)throw Error(why)};
    const words=[...firstWords,...allWords];
    check(firstWriting.length===300&&new Set(firstWriting).size===300,'first grade');
    for(const [dictionary,type] of [[shapes,'shape'],[sounds,'sound']]){
      for(const [word,card] of dictionary){
        const refs=words.filter(w=>w.word===word);
        check(refs.length&&card.hint&&card.line.split('*').length===2,word);
        for(const w of refs){
          const {read}=scopes.get(w);
          check(word.includes(card.chars[0])&&new Set(card.chars).size===card.chars.length,word);
          for(const ch of card.chars+card.line)if(/[一-龥]/.test(ch))check(read.has(ch),word+' unlearned '+ch);
          check(eligible(w,type),word);
        }
      }
    }
    check(!scopes.get(allWords.find(w=>w.word==='眼睛')).write.has('睛'),'睛');
    check(!scopes.get(allWords.find(w=>w.word==='晴朗')).write.has('朗'),'朗');
    check(!scopes.get(allWords[0]).read.has('昨'),'early distractor');
    for(const w of words){
      check(w.py.length===2&&w.py.every(Boolean)&&w.word.length===2,w.word);
      for(const c of w.word)if(scopes.get(w).write.has(c))check(MEDIANS[c],c);
    }
    const old={...cfg};
    for(const {pair,words:items} of groupsFor(words)){
      cfg.type='group';cfg.group=pair;
      const qs=deck(words,10);
      check(qs.length===10&&qs.every(q=>items.includes(q.w)&&q.options.length===2&&q.options.every(c=>pair.includes(c))),pair);
    }
    let count=0;
    for(const b of BOOKS)for(const u of b.units)for(const l of u.lessons){
      const ws=l.words;
      for(const type of [...Object.keys(TYPES),...tasks]){
        if(['ladder','notebook','group'].includes(type))continue;
        cfg.type=type;
        const qs=deck(ws,15);
        if(type!=='sound')check(qs.length===15,type+' '+l.name);
        for(const q of qs){
          count++;
          check(ws.includes(q.w),l.name);
          if(q.written){
            for(const c of q.answer)check(scopes.get(q.w).write.has(c)&&MEDIANS[c],l.name+c);
          }else{
            check(q.options.length>1&&q.options.length<=4&&new Set(q.options).size===q.options.length&&q.options.includes(q.answer),type+q.w.word);
            if(q.hint)check(q.answer===q.w.word[q.at],q.w.word);
            if(q.type==='fix')check(q.broken[0]!==q.broken[1]&&q.broken[q.at]!==q.answer,q.broken);
          }
        }
      }
    }
    Object.assign(cfg,old);
    return {words:allWords.length,shape:available(words,'shape').length,sound:sounds.size,count};
  }));
  const click=s=>page.click(s);
  const act=k=>click('[data-action="'+k+'"]');
  const set=(k,v)=>click('[data-key="'+k+'"][data-value="'+v+'"]');
  const advance=()=>run(()=>{game.elapsed=game.duration;tick(performance.now());});
  const answer=(side,correct)=>page.evaluate(({side,correct})=>{
    const panel=$('#p'+side);
    const options=$$('.answer',panel);
    const i=panel.dataset.locate?game.q.at:options.findIndex(b=>b.value===game.q.answer);
    options[correct?i:(i+1)%options.length].click();
  },{side,correct});
  await act('types');await set('type','group');await set('group','晴睛');
  await act('start');await advance();
  assert.ok(await run(()=>game.q.answer!==game.queue[0].answer&&game.queue.every(q=>q.options.every(c=>'晴睛'.includes(c)))));
  await act('pause');await act('home');
  await act('types');await set('type','shape');
  await act('units');await set('unit',4);await set('lesson',1);await act('close');
  await act('start');await advance();
  await answer(0,false);
  assert.ok(await run(()=>game.phase==='attack'&&game.attacker===1&&game.queue[3].retry&&!!$('.solution small')));
  await advance();await advance();await act('pause');await act('home');
  await page.reload();
  assert.equal(await run(()=>available(pool(),'notebook').length),1);
  await act('types');await set('type','notebook');await act('start');await advance();
  await answer(0,true);await advance();await advance();
  assert.ok(await run(()=>game.phase==='end'&&game.bonus===5));
  await act('again');
  assert.ok(await run(()=>!game&&modal.open));
  await act('close');
  await act('types');await set('type','ladder');await set('stage',0);
  await act('start');await advance();
  for(let i=0;i<10;i++){await answer(0,true);await advance();await advance();}
  await act('promote');await advance();
  assert.ok(await run(()=>game.q.type==='shape'&&cfg.stage===1));
  await act('pause');await act('home');
  await click('[data-mode=pvp]');
  await act('types');await set('type','fix');await act('start');await advance();
  await answer(0,true);
  assert.ok(await run(()=>game.phase==='ask'&&!$('#p0').dataset.locate&&$('#p1').dataset.locate));
  await answer(0,true);await answer(1,true);await answer(1,true);
  assert.ok(await run(()=>game.blocked));
  await advance();await advance();
  await answer(0,false);await answer(1,false);
  assert.ok(await run(()=>game.phase==='draw'&&$$('.solution').length===2));
  await advance();
  assert.ok(await run(()=>game.phase==='ask'&&game.hp.every(h=>h===cfg.hits)));
  await answer(1,false);await answer(0,true);await answer(0,true);
  assert.ok(await run(()=>!canAnswer(1)&&game.phase==='attack'));
  await advance();assert.ok(await run(()=>game.hp[1]===cfg.hits-1));
  await run(()=>home());
  await act('books');await set('book',2);
  assert.equal(await run(()=>pool().length),371);
  await page.reload();
  assert.equal(await run(()=>pool().length),371);
  for(const [width,height] of [[1366,768],[1024,768],[390,844],[844,390],[360,740],[768,1024]]){
    await page.setViewport({width,height});
    for(const mode of ['pve','pvp']){
      for(const type of ['shape','context','fix','single','sound']){
        await page.evaluate(({mode,type})=>{
          cfg.mode=mode;cfg.type=type;
          const w=allWords.find(w=>w.word==='晴朗');
          const q=question(w,type,pool());
          start([q]);next();
        },{mode,type});
        if(type==='fix'){await answer(0,true);if(mode==='pvp')await answer(1,true);}
        const overflow=await run(()=>$$('.answer,.prompt,.instruction').some(el=>{
          const r=el.getBoundingClientRect(),p=el.closest('.quiz').getBoundingClientRect();
          return r.bottom>innerHeight+1||r.left<p.left-1||r.right>p.right+1||r.top<$('#bar').getBoundingClientRect().bottom-2;
        }));
        assert.ok(!overflow,[mode,type,width,height].join('/'));
        if(process.env.DUEL_SHOTS&&[1366,390].includes(width)&&['shape','context','fix'].includes(type)){
          await page.screenshot({path:path.join(process.env.DUEL_SHOTS,mode+width+type+'.jpg'),quality:86});
        }
        await run(()=>home());
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Review, progression, correction, lockout, draw and responsive layouts passed');
}
(async()=>{
  const executablePath=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p));
  const browser=await pp.launch({executablePath,headless:true});
  try{await test(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
