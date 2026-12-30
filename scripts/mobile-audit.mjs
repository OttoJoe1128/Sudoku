import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN});
let failures = 0;
try {
  for (const [width,height,short,lang] of [[320,568,230,'tr'],[360,800,310,'en'],[412,915,355,'tr'],[768,1024,500,'en']]) {
    const page = await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:lang});
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', e=>errors.push(e.name));
    await page.route('**/*',r => new URL(r.request().url()).origin==='http://127.0.0.1:4173' ? r.continue() : r.abort());
    try {
      await page.goto('http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
      await page.locator('#username-input').waitFor();
      console.log('welcome', width, await page.evaluate(()=>Math.round(performance.now())), 'ms');
      await page.locator('#welcome-lang-'+lang).tap();
      for (const [id,value] of [['username-input','Çağrı42'],['auth-email-input','test@example.org'],['auth-password-input','DummyOnly42']]) {
        if(id==='auth-email-input') await page.locator('#btn-welcome-open-auth').tap();
        const field=page.locator('#'+id);
        await field.tap();
        await page.setViewportSize({width,height:short});
        await page.keyboard.insertText(value);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        const state=await field.evaluate(el=>{
          const b=el.getBoundingClientRect();
          return [document.activeElement===el,el.value.length,b.top>=0&&b.bottom<=innerHeight,
            document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el];
        });
        console.log('input',width,id,state);
        assert.deepEqual(state,[true,value.length,true,true]);
        await page.setViewportSize({width,height});
      }
      await page.locator('#btn-close-auth').tap();
      await page.locator('#username-input').waitFor();
      assert.equal(await page.locator('#username-input').inputValue(),'Çağrı42');
      await page.evaluate(()=>{
        localStorage.setItem('sudoku_username','TestGuest');
        for(const k of ['sudoku_notify_prompted','sudoku_app_tour_done','sudoku_onboarding_done']) localStorage.setItem(k,'1');
      });
      await page.reload({waitUntil:'domcontentloaded'});
      const tap = async id=>page.locator('#'+id).tap({timeout:5000});
      const check = async id=>page.locator('#'+id).waitFor({state:'visible',timeout:5000});
      await check('btn-new-game');
      await tap('btn-new-game');
      await check('btn-custom-usta');
      for(const v of ['samurai','irregular','wordoku','killer','classic']) {
        await tap('btn-variant-'+v);
        assert.equal(await page.locator('#btn-variant-'+v).getAttribute('aria-pressed'),'true');
      }
      await tap('btn-custom-time-3m');
      assert.equal(await page.locator('#btn-custom-usta').isVisible(),false);
      await tap('btn-custom-time-no-limit');
      await check('btn-custom-usta');
      console.log('tiers',width,await page.locator('#view-custom').evaluate(e=>[e.scrollHeight,e.clientHeight]));
      await tap('btn-back-custom');
      await tap('btn-open-profile');
      await tap('profile-tab-settings');
      await check('profile-panel-settings');
      await tap('close-profile');
      await tap('btn-open-multiplayer');
      await tap('btn-open-match');
      await tap('tab-arena-bots');
      await tap('btn-diff-uzman');
      await tap('btn-diff-usta');
      await tap('close-match-search');
      if(await page.locator('#btn-close-multiplayer').isVisible()) await tap('btn-close-multiplayer');
      await tap('btn-open-map');
      await tap('btn-map-start-current');
      await check('btn-prep-start-game');
      console.log('prep',width,await page.locator('#prep-crystal-progress').evaluate(e=>[e.scrollWidth,e.clientWidth]));
      await tap('btn-prep-start-game');
      await check('btn-toggle-notes');
      await tap('btn-academy-got-it');
      assert.equal(await page.locator('#academy-modal').isVisible(),false);
      const before=await page.locator('#notes-status-text').innerText();
      await tap('btn-toggle-notes');
      assert.notEqual(await page.locator('#notes-status-text').innerText(),before);
      await tap('btn-erase');
      console.log('game',width,'ok');
      assert.deepEqual(errors,[]);
    } catch(e) { failures++; console.error(width,e.message,errors); }
    finally {await page.close();}
  }
} finally {await browser.close();}
assert.equal(failures,0);
