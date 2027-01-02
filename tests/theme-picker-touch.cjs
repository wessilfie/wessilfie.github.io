// Run against a built local or deployed site with an installed Playwright.
// PLAYWRIGHT_MODULE=/path/to/playwright node tests/theme-picker-touch.cjs http://127.0.0.1:3579
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const url = process.argv[2] || 'http://127.0.0.1:3579';
const themes = [
  ['London Underground', 'london'], ['Schiphol', 'ams'],
  ['Sea-Tac Airport', 'sea'], ['Sydney Metro', 'sydney'], ['Passport Stamps', 'passport'], ['NYC Subway', 'nyc'],
];
async function expectTheme(page, label, id) {
  await page.waitForFunction(({label, id}) => {
    const trigger = document.querySelector('.theme-picker-trigger');
    return trigger?.textContent.trim() === label &&
      trigger.getAttribute('aria-expanded') === 'false' &&
      document.documentElement.getAttribute('data-theme') === (id === 'sydney' ? null : id) &&
      new URL(location.href).searchParams.get('theme') === (id === 'nyc' ? null : id);
  }, {label, id});
}
async function touch(browser, deviceName) {
  const p = await browser.newPage({...devices[deviceName]});
  try {
    await p.goto(url); await p.locator('.theme-picker-trigger').waitFor();
    const trigger = p.locator('.theme-picker-trigger');
    for (const [label, id] of themes) {
      await trigger.scrollIntoViewIfNeeded(); await trigger.tap();
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
      // Tap the actual option text, not a synthetic click or programmatic value.
      await p.locator('.journey-theme-options button').filter({hasText:label}).tap();
      await expectTheme(p, label, id);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      console.log(`${browser.browserType().name()} ${deviceName}: ${label} touch passed`);
    }
    await trigger.tap();
    await p.locator('.theme-picker-label').tap(); // inside menu group: not an outside tap
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    await p.locator('.theme-explanation-trigger').tap();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    console.log(`${browser.browserType().name()} ${deviceName}: outside tap closes`);
  } finally { await p.close(); }
}
async function keyboard(browser) {
  const p = await browser.newPage({viewport:{width:1280,height:800}});
  try {
    await p.goto(url); const trigger = p.locator('.theme-picker-trigger'); await trigger.waitFor();
    await trigger.focus(); await trigger.press('Enter');
    await p.waitForFunction(() => document.activeElement?.getAttribute('aria-pressed') === 'true');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    await expectTheme(p, 'Sydney Metro', 'sydney');
    await trigger.focus(); await trigger.press('Enter');
    await p.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert(await trigger.evaluate(el=>el===document.activeElement));
    await trigger.press('Enter'); await p.keyboard.press('End');
    await p.keyboard.press('Tab');
    await p.waitForFunction(() => document.querySelector('.theme-picker-trigger')?.getAttribute('aria-expanded') === 'false');
    console.log(`${browser.browserType().name()} desktop: keyboard selection, Escape, Tab passed`);
  } finally { await p.close(); }
}
(async()=>{for(const engine of [webkit,chromium]) {const b=await engine.launch({headless:true});try{for(const d of ['iPhone 14','iPhone SE'])await touch(b,d);await keyboard(b);}finally{await b.close();}}})().catch(e=>{console.error(e);process.exitCode=1});
