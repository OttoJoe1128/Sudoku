import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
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
      assert.deepEqual(errors,[]);
    } catch(e) { failures++; console.error(width,e.message,errors); }
    finally {await page.close();}
  }
} finally {await browser.close();}
assert.equal(failures,0);
