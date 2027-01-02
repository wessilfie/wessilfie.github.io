// PLAYWRIGHT_MODULE=/path/to/playwright node tests/passport-sidebar.cjs http://127.0.0.1:4521
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');const BASE=process.argv[2] || 'http://127.0.0.1:4521';
const proof=process.env.PASSPORT_PROOF_DIR;
async function measure(page){return page.evaluate(()=>{const r=c=>{const el=document.querySelector(c),b=el.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height,scrollTop:el.scrollTop,clientHeight:el.clientHeight,scrollHeight:el.scrollHeight}};return {y:scrollY,max:document.documentElement.scrollHeight-innerHeight,header:r('.journey-bar'),body:r('.journey-body'),sidebar:r('.passport-sidebar'),plane:r('.passport-aircraft'),about:r('.about-stop'),contact:r('.about-stop .contact-stops'),footer:r('.theme-footer'),position:document.querySelector('.passport-aircraft').getAttribute('data-flight-position')}})}
async function scroll(page,y){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(65)}
const near=(a,b,t=1.1)=>Math.abs(a-b)<t;
(async()=>{let total=0;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();const errors=[];
 for(const [w,h] of [[1440,980],[1440,900],[1100,650],[941,560]]){
  const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE+'/?theme=passport');await page.locator('.passport-aircraft img').evaluate(img=>img.decode());await page.evaluate(()=>document.fonts.ready);
  const initial=await measure(page);
  const max=initial.max;
  // Exact end-of-main/footer threshold, not an arbitrary middle scroll.
  for(const offset of [350,250,160,80,0]){
   await scroll(page,max-offset);const m=await measure(page);
   assert.equal(m.position,'docked');
   assert(m.plane.top>=m.header.bottom+20,JSON.stringify({w,h,offset,m}));
   assert(m.plane.bottom<=m.about.top+1,JSON.stringify({w,h,offset,m}));
   assert(m.sidebar.bottom<=m.body.bottom+1,JSON.stringify({w,h,offset,m}));
   assert(m.sidebar.bottom<=m.footer.top,JSON.stringify({w,h,offset,m}));
   assert(m.about.clientHeight>60,JSON.stringify({w,h,offset,m}));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),w);
   total++;
   if(proof&&engine===webkit&&offset===250&&w===1440&&h===900) await page.screenshot({path:proof+'/passport-v5-before-footer.png'});
   if(proof&&engine===webkit&&offset===0&&((w===1440&&h===900)||w===1100)) await page.screenshot({path:proof+'/passport-v5-footer-'+w+'-'+h+'.png'});
  }
  // Inner scrolling is explicit when necessary, can reach all biography and
  // contact actions, never changes the page or moves the dock.
  const button=page.locator('.passport-bio-scroll');assert.equal(await button.count(),1);
  const about=page.locator('.about-stop');
  assert.equal(await about.getAttribute('aria-describedby'),'passport-bio-instructions');
  const endBefore=await measure(page);
  const wheelRect=await about.boundingBox();
  await page.mouse.move(wheelRect.x+wheelRect.width*.6,wheelRect.y+wheelRect.height*.5);
  await page.mouse.wheel(0,Math.max(160,wheelRect.height*.7));await page.waitForTimeout(160);
  assert((await measure(page)).about.scrollTop>0,'wheel must scroll the bio');
  await about.evaluate(el=>el.scrollTop=0);await page.waitForTimeout(60);
  await about.focus();await page.keyboard.press('PageDown');await page.waitForTimeout(100);
  assert((await measure(page)).about.scrollTop>0,'keyboard PageDown must scroll the bio');
  await button.focus();
  for(let k=0;k<25&&!(await button.innerText()).includes('Back to start');k++){
   await page.keyboard.press('Enter');await page.waitForTimeout(70);
  }
  assert((await button.innerText()).includes('Back to start'));
  const end=await measure(page);assert(end.about.scrollTop+end.about.clientHeight>=end.about.scrollHeight-3,JSON.stringify(end));
  assert(end.contact.bottom<=end.about.bottom+2&&end.contact.top>=end.about.top-2,JSON.stringify(end));
  assert(near(end.y,endBefore.y,2));assert(near(end.plane.top,endBefore.plane.top));total++;
  await about.locator('.email-reveal-trigger').click();assert.equal(await about.locator('.email-reveal-trigger').getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Escape');assert.equal(await about.locator('.email-reveal-trigger').getAttribute('aria-expanded'),'false');total++;
  if(proof&&engine===webkit&&((w===1440&&h===900)||w===1100)) await page.screenshot({path:proof+'/passport-v5-full-bio-end-'+w+'-'+h+'.png'});
  await button.focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);assert((await measure(page)).about.scrollTop<3);
  await page.keyboard.press('Tab');assert(!(await page.evaluate(()=>document.activeElement.closest('.passport-sidebar'))),'Tab can leave the biography');
  total++;
  // The actual artwork remains interactive at the footer, then flies home.
  const plane=page.locator('.passport-aircraft');const r=await plane.boundingBox();
  await page.mouse.click(r.x+97/1080*r.width,r.y+19/220*r.height);
  assert.equal(await page.locator('.passport-clock-city').innerText(),'Seattle');total++;
  await scroll(page,0);assert.equal(await plane.getAttribute('data-flight-position'),null);assert(near((await plane.boundingBox()).width,initial.plane.width));
  await scroll(page,700);const wheelAt=await about.boundingBox();await page.mouse.move(wheelAt.x+wheelAt.width*.5,wheelAt.y+wheelAt.height*.5);
  await about.evaluate(el=>el.scrollTop=el.scrollHeight);await page.waitForTimeout(50);const pageBeforeWheel=await page.evaluate(()=>scrollY);
  // Chromium may consume the first wheel event rounding a fractional pixel at
  // the scroll boundary. Subsequent wheel input must naturally chain outward.
  for(let i=0;i<3&&await page.evaluate(()=>scrollY)<=pageBeforeWheel;i++){await page.mouse.wheel(0,240);await page.waitForTimeout(240);}
  assert(await page.evaluate(()=>scrollY)>pageBeforeWheel,'wheel at the bio end can scroll the page');total++;
  await scroll(page,max);assert.equal(await plane.getAttribute('data-flight-position'),'docked');
  await scroll(page,0);assert.equal(await plane.getAttribute('data-flight-position'),null);total++;
  await page.close();
 }
 // Very short wide/zoomed windows and narrow phones use natural biography flow.
 for(const [w,h] of [[1100,470],[1440,520],[390,844],[375,812]]){
  const page=await browser.newPage({viewport:{width:w,height:h}});
  await page.goto(BASE+'/?theme=passport');await page.locator('.passport-aircraft img').evaluate(img=>img.decode());
  const about=page.locator('.about-stop');assert.equal(await page.locator('.passport-bio-scroll').count(),0);
  assert(await about.evaluate(el=>el.scrollHeight<=el.clientHeight+2));
  await about.locator('.contact-stops').scrollIntoViewIfNeeded();
  assert(await about.locator('.contact-stops').isVisible());
  const max=(await measure(page)).max;await scroll(page,max);assert.equal(await page.locator('.passport-aircraft').getAttribute('data-flight-position'),null);total++;
  await page.close();
 }
 // Normal-motion path: test exact same scroll coordinates forward and backward.
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE+'/?theme=passport');await page.locator('.passport-aircraft img').evaluate(img=>img.decode());await page.evaluate(()=>document.fonts.ready);
 const sequence=[];
 for(let y=0;y<=300;y+=10){
  await scroll(page,y);const m=await measure(page);
  if(sequence.length){
   const p=sequence.at(-1);
   assert(m.plane.width<=p.plane.width+1,JSON.stringify({y,m,p}));
   assert(p.plane.width-m.plane.width<85,JSON.stringify({y,m,p}));
   assert(Math.abs(m.plane.top-p.plane.top)<25,JSON.stringify({y,m,p}));
  }
  assert(m.plane.top>=m.header.bottom-1,JSON.stringify({y,m}));
  if(m.plane.right>m.about.right+1) assert(m.plane.bottom<=m.about.top+2,JSON.stringify({y,m}));
  sequence.push(m);total++;
  if(proof&&engine===chromium&&[0,50,100,150,200,250,300].includes(y))await page.screenshot({path:proof+'/passport-v5-motion-'+y+'.png'});
 }
 for(let i=sequence.length-1;i>=0;i--){
  await scroll(page,i*10);const m=await measure(page),f=sequence[i];
  assert(near(m.plane.width,f.plane.width)&&near(m.plane.top,f.plane.top)&&near(m.plane.left,f.plane.left),JSON.stringify({i,m,f}));total++;
 }
 await scroll(page,300);await page.setViewportSize({width:1100,height:650});await page.waitForTimeout(100);
 let m=await measure(page);assert.equal(m.position,'docked');assert(m.plane.top>=m.header.bottom+20);assert(m.plane.bottom<=m.about.top);
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);assert.equal(await page.locator('.passport-aircraft').getAttribute('data-flight-position'),null);
 total++;
 await page.close();await browser.close();assert.equal(errors.length,0,errors.join('\n'));console.log(engine.name(),'cumulative',total);
}
console.log('PASS',total)
})().catch(e=>{console.error(e);process.exit(1)})
