// PLAYWRIGHT_MODULE=/path/to/playwright node tests/bio-logos.cjs http://127.0.0.1:3579
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:3579';
const phone = devices['iPhone 14'];
const mobile = {
  ...phone,
  userAgent: phone.userAgent.split(' Version/')[0] + ' Mobile/15E148 [FBAN/MessengerForiOS;]',
};

async function checkBio() {
  await document.fonts.ready;
  const errors = [];
  const bio = document.querySelector('.about-stop');
  const marks = [...bio.querySelectorAll('.via-mark')];
  if (marks.length !== 7) errors.push('missing marks');
  if (bio.scrollWidth > bio.clientWidth + 1) errors.push('bio overflow');

  for (const mark of marks) {
    const link = mark.parentElement;
    const text = [...link.firstElementChild.getClientRects()].at(-1);
    const icon = mark.getBoundingClientRect();
    const style = getComputedStyle(link);
    const em = parseFloat(style.fontSize);
    const line = parseFloat(style.lineHeight);
    const fail = reason => errors.push(link.textContent + ' ' + reason);

    if (icon.width < .7 * em || icon.width > 2 * em || icon.height < .7 * em || icon.height > em)
      fail('unexpected size');
    if (icon.left < text.right || icon.left - text.right > .5 * em ||
        Math.abs(icon.y + icon.height / 2 - text.y - text.height / 2) > .2 * em)
      fail('detached icon');
    const unit = link.closest('.via-unit') || link;
    if (!link.classList.contains('via-wrap') && unit.getBoundingClientRect().height > line + 1) fail('tall link');
    // A clipped image can look correct even when it has a huge layout box.
    for (const child of mark.children) {
      const box = child.getBoundingClientRect();
      if (box.height > icon.height + 1 || box.width > icon.width + 1) fail('oversized artwork');
    }
    if (unit !== link) {
      const range = document.createRange();
      range.selectNodeContents(link.nextSibling);
      const suffix = range.getBoundingClientRect();
      if (Math.abs(suffix.top - text.top) > 1 || Math.abs(suffix.left - icon.right) > 1)
        fail('detached punctuation');
    }
    const src = mark.querySelector('img')?.src || getComputedStyle(mark).backgroundImage.match(/url\("(.+)"\)/)?.[1];
    if (!src) {
      fail('missing artwork');
      continue;
    }
    const image = new Image();
    image.src = src;
    await image.decode().catch(() => fail('missing artwork'));
  }

  // Check actual paragraph line spacing, including the lines around each link.
  for (const p of bio.querySelectorAll('p')) {
    const line = parseFloat(getComputedStyle(p).lineHeight);
    const range = document.createRange();
    const nodes = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    let previous;
    while (nodes.nextNode()) {
      range.selectNodeContents(nodes.currentNode);
      for (const rect of range.getClientRects()) {
        if (!rect.width) continue;
        if (previous !== undefined && rect.top - previous > line + 1) errors.push('extra line gap');
        previous = rect.top;
      }
    }
  }
  return errors;
}

(async () => {
  for (const engine of [webkit, chromium]) {
    const browser = await engine.launch();
    try {
      for (const [profile, widths] of [[mobile, [320, 360, 375, 390, 430]], [devices['iPad Mini'], [768]], [{}, [1024, 1440]]]) {
        const page = await browser.newPage(profile);
        for (const theme of ['nyc', 'london', 'ams', 'sea', 'sydney', 'passport']) {
          const url = new URL(base);
          if (theme !== 'nyc') url.searchParams.set('theme', theme);
          await page.goto(url.href, {waitUntil: 'domcontentloaded'});
          await page.locator('.about-stop .via').first().waitFor();
          assert.equal(await page.locator('html').getAttribute('data-theme'), theme === 'sydney' ? null : theme);
          for (const width of widths) {
            await page.setViewportSize({width, height: profile.viewport?.height || 800});
            const errors = await page.evaluate(checkBio);
            assert.deepEqual(errors, [], engine.name() + ' ' + theme + ' ' + width + ' ' + errors.join(', '));
          }
          console.log(engine.name(), theme, widths.join(', '), 'passed');
        }
        await page.close();
      }
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
