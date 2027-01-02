// PLAYWRIGHT_MODULE=/path/to/playwright node tests/passport-stamps.cjs http://127.0.0.1:4521
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
// Frozen label-center fixtures independently measured from donor artwork.
const geometry=[{"name":"ACCRA / Front","label":{"center":[97,51]}},{"name":"NEW YORK / Front","label":{"center":[199,49]}},{"name":"HANEDA / Front","label":{"center":[294,56]}},{"name":"CAPE TOWN / Front","label":{"center":[397,69]}},{"name":"PARIS / Front","label":{"center":[489,86]}},{"name":"DUBAI / Engine","label":{"center":[396,138]}},{"name":"LONDON / Midbody","label":{"center":[585,96]}},{"name":"CIUDAD DE MÃXICO / Aft","label":{"center":[684,159]}},{"name":"JOHANNESBURG / Aft","label":{"center":[770,139]}},{"name":"CIUDAD DE PANAMÃ / Aft","label":{"center":[856,165]}},{"name":"SEOUL / Tail","label":{"center":[926,122]}},{"name":"MILANO / Tail","label":{"center":[961,90]}},{"name":"KOLKATA / Tail","label":{"center":[993,44]}},{"name":"SEATTLE / Full secondary impression","label":{"center":[97,19]}},{"name":"SAN FRANCISCO / Full secondary impression","label":{"center":[194,25]}},{"name":"ATLANTA / Full secondary impression","label":{"center":[31,53]}},{"name":"JFK / Full secondary impression","label":{"center":[124,86]}},{"name":"LOS ANGELES / Full secondary impression","label":{"center":[161,95]}},{"name":"MIAMI / Full secondary impression","label":{"center":[214,99]}},{"name":"DULLES / Full secondary impression","label":{"center":[250,110]}},{"name":"TAIPEI / Full secondary impression","label":{"center":[291,113]}},{"name":"BEIJING / Full secondary impression","label":{"center":[381,118]}},{"name":"MARRAKECH / Full secondary impression","label":{"center":[482,153]}},{"name":"STOCKHOLM / Full secondary impression","label":{"center":[537,149]}},{"name":"GUANGZHOU / Full secondary impression","label":{"center":[549,170]}},{"name":"SYDNEY / Full secondary impression","label":{"center":[604,159]}},{"name":"EDINBURGH / Full secondary impression","label":{"center":[764,181]}},{"name":"AUCKLAND / Full secondary impression","label":{"center":[841,185]}},{"name":"LIMA / Full secondary impression","label":{"center":[492,137]}},{"name":"ROMA / Full secondary impression","label":{"center":[507,128]}},{"name":"AMSTERDAM / Full secondary impression","label":{"center":[609,132]}},{"name":"FIRENZE / Full secondary impression","label":{"center":[687,105]}},{"name":"COPENHAGEN / Full secondary impression","label":{"center":[760,95]}},{"name":"LIMA / Full secondary impression_2","label":{"center":[852,136]}},{"name":"ROMA / Full secondary impression_2","label":{"center":[878,151]}},{"name":"AMSTERDAM / Full secondary impression_2","label":{"center":[907,158]}},{"name":"LONDON / Full secondary impression","label":{"center":[938,69]}},{"name":"DOHA / Full secondary impression","label":{"center":[865,100]}},{"name":"aft-paris-complete","label":{"center":[961,169]}},{"name":"aft-heathrow-complete","label":{"center":[1010,162]}}];
const BASE=process.argv[2] || 'http://127.0.0.1:4521';
const cities=[
['Accra','12:00','12:00'],['New York','07:00','08:00'],['Tokyo','21:00','21:00'],['Cape Town','14:00','14:00'],['Paris','13:00','14:00'],['Dubai','16:00','16:00'],['London','12:00','13:00'],['Mexico City','06:00','06:00'],['Johannesburg','14:00','14:00'],['Panama City','07:00','07:00'],['Seoul','21:00','21:00'],['Milan','13:00','14:00'],['Kolkata','17:30','17:30'],
['Seattle','04:00','05:00'],['San Francisco','04:00','05:00'],['Atlanta','07:00','08:00'],['New York','07:00','08:00'],['Los Angeles','04:00','05:00'],['Miami','07:00','08:00'],['Washington, DC','07:00','08:00'],['Taipei','20:00','20:00'],['Beijing','20:00','20:00'],['Marrakech','12:00','12:00'],['Stockholm','13:00','14:00'],['Guangzhou','20:00','20:00'],['Sydney','23:00','22:00'],['Edinburgh','12:00','13:00'],['Auckland','01:00','00:00'],['Lima','07:00','07:00'],['Rome','13:00','14:00'],['Amsterdam','13:00','14:00'],['Florence','13:00','14:00'],['Copenhagen','13:00','14:00'],['Lima','07:00','07:00'],['Rome','13:00','14:00'],['Amsterdam','13:00','14:00'],['London','12:00','13:00'],['Doha','15:00','15:00'],['Paris','13:00','14:00'],['London','12:00','13:00']
];
const close=(a,b,tol=1)=>Math.abs(a-b)<tol;
async function scroll(page,y){await page.evaluate(y=>window.scrollTo(0,y),y); await page.waitForTimeout(60)}
async function clickAt(page,index,touch=false,point=geometry[index].label.center){
 const plane=page.locator('.passport-aircraft');const r=await plane.boundingBox();
 const x=r.x+point[0]/1080*r.width,y=r.y+point[1]/220*r.height;
 if(touch) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y);
 await page.waitForTimeout(24);
 let pressed=await page.locator('.passport-hotspot').nth(index).getAttribute('aria-pressed');
 const city=await page.locator('.passport-clock-city').innerText();
 return {pressed,city,x,y,r};
}
(async()=>{
let count=0;const failures=[];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true}); const errors=[];
 for(const [w,h,month] of [[1440,980,1],[1440,980,7],[390,844,1],[375,812,7],[320,750,1]]){
  const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<700,colorScheme:'light'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(Date.UTC(2027,month-1,15,12)));
  await page.goto(BASE+'/?theme=passport');
  await page.locator('.passport-aircraft img').evaluate(img=>img.decode()); await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.passport-hotspot').count(),40);
  assert.equal(await page.locator('.passport-flight select').count(),0);
  assert.equal(await page.locator('.passport-flight').getByText('A world of work & ideas').count(),0);
  for(let i=0;i<cities.length;i++){
   let result=await clickAt(page,i,w<700);
   const time=await page.locator('.passport-clock time').innerText();
   const expected=cities[i][month===1?1:2];
   const width=await page.evaluate(()=>document.documentElement.scrollWidth);
   if(result.pressed!=='true'||result.city!==cities[i][0]||time!==expected||width!==w) failures.push({engine:engine.name(),w,month,stamp:geometry[i].name,result,time,expected,width});
   else count++;
  }
  await page.waitForTimeout(400);
  const scrollWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
  if(scrollWidth!==w) failures.push({engine:engine.name(),w,scrollWidth});
  const old=await page.locator('.passport-clock-city').innerText();const r=await page.locator('.passport-aircraft').boundingBox();
  // Empty top-right of canvas is deliberately not a pretend city.
  if(w<700) await page.touchscreen.tap(r.x+r.width*.99,r.y+r.height*.03); else await page.mouse.click(r.x+r.width*.99,r.y+r.height*.03);
  assert.equal(await page.locator('.passport-clock-city').innerText(),old);
  count++;
  await page.close();
 }
 for(const [w,h] of [[1440,980],[1100,800],[941,760]]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE+'/?theme=passport');const plane=page.locator('.passport-aircraft');await plane.locator('img').evaluate(img=>img.decode());await page.evaluate(()=>document.fonts.ready);
  const initial=await plane.boundingBox();
  const aboutTop=await page.locator('.about-stop').boundingBox();const workTop=await page.locator('.journal').boundingBox();
  assert(Math.abs(aboutTop.y-workTop.y)<8,JSON.stringify({w,aboutTop,workTop}));
  for(const y of [60,120,180,240,300,700]){
   await scroll(page,y);const p=await plane.boundingBox(),about=await page.locator('.about-stop').boundingBox(),journal=await page.locator('.journal').boundingBox();
   if(p.y+p.height>about.y+2&&p.y<about.y+about.height&&p.x<about.x+about.width&&p.x+p.width>about.x) failures.push({engine:engine.name(),w,y,overlap:'about',p,about});
   if(p.y+p.height>journal.y+2&&p.y<journal.y+journal.height&&p.x<journal.x+journal.width&&p.x+p.width>journal.x) failures.push({engine:engine.name(),w,y,overlap:'work',p,journal});
   count++;
  }
  assert.equal(await plane.getAttribute('data-flight-position'),'docked');
  let d=await page.locator('.passport-dock').boundingBox(),p=await plane.boundingBox();assert(close(d.x,p.x)&&close(d.y,p.y)&&close(d.width,p.width));count++;
  for(let i=0;i<cities.length;i++){let result=await clickAt(page,i);if(result.pressed!=='true'||result.city!==cities[i][0])failures.push({engine:engine.name(),w,stamp:geometry[i].name,docked:true,result});else count++;}
  await page.setViewportSize({width:w+40,height:h-40});await page.waitForTimeout(100);
  d=await page.locator('.passport-dock').boundingBox();p=await plane.boundingBox();assert(close(d.x,p.x)&&close(d.y,p.y)&&close(d.width,p.width));count++;
  // Return flight repeats exactly and retains a single set of accessible buttons.
  for(let k=0;k<2;k++){
   await scroll(page,0);assert.equal(await plane.getAttribute('data-flight-position'),null);
   assert.equal(await page.locator('.passport-aircraft').count(),1);
   assert.equal(await page.locator('.passport-hotspot[tabindex="0"]').count(),1);
   await scroll(page,700);assert.equal(await plane.getAttribute('data-flight-position'),'docked'); count++;
  }
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);
  assert.equal(await plane.getAttribute('data-flight-position'),null);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390); count++;
  await page.close();
 }
 for(const [instant,expected] of [
  ["2026-09-20T00:59:00Z","01:59"], ["2026-09-20T01:00:00Z","01:00"], ["2027-03-01T12:00:00Z","12:00"]
 ]) {
  const boundary=await browser.newPage({viewport:{width:1440,height:900}});
  await boundary.clock.setFixedTime(new Date(instant));
  await boundary.goto(BASE+'/?theme=passport');
  await boundary.locator('.passport-aircraft img').evaluate(img=>img.decode());
  const result=await clickAt(boundary,22);
  assert.equal(result.city,'Marrakech');
  assert.equal(await boundary.locator('.passport-clock time').innerText(),expected);
  count++;await boundary.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE+'/?theme=passport');
 const focus=page.locator('.passport-hotspot[tabindex="0"]');assert.equal(await focus.count(),1);
 await focus.focus();await page.keyboard.press('Home');await page.keyboard.press('Enter');
 assert.equal(await page.locator('.passport-clock-city').innerText(),'Accra');
 assert.equal(await page.locator('.passport-hotspot').first().evaluate(el=>getComputedStyle(el,'::after').content),'"Accra"');
 await page.keyboard.press('End');await page.keyboard.press('Enter');assert.equal(await page.locator('.passport-clock-city').innerText(),'London');
 assert.equal(await page.locator('.passport-clock-press').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); assert.equal(await page.locator('.passport-clock-city').innerText(),'Accra');
 await page.keyboard.press('Tab');assert(!await page.evaluate(()=>document.activeElement.classList.contains('passport-hotspot')));
 count++;
 // Mobile navigation active marks, contact panel, carousel controls.
 const nav=page.locator('.station-map a[href="#ai-projects"]');await nav.tap();await page.waitForFunction(()=>document.querySelector('.station-map a[href="#ai-projects"]').getAttribute('aria-current')==='location');
 assert(await nav.evaluate(el=>getComputedStyle(el,'::before').maskImage.includes('nav-rounded.webp')));
 assert(await nav.evaluate(el=>Number(getComputedStyle(el,'::before').opacity)>.7));count++;
 const contact=page.locator('.about-stop .email-reveal-trigger');await contact.click();assert.equal(await contact.getAttribute('aria-expanded'),'true');count++;
 const carousel=page.locator('.project-carousel').first();const slide=carousel.locator('.carousel-stage');const before=await slide.getAttribute('aria-label');await carousel.getByRole('button',{name:'Next screenshot'}).click();assert.notEqual(await slide.getAttribute('aria-label'),before);count++;
 // A reload restores the selected destination and its single keyboard entry point.
 await page.reload();
 await page.waitForFunction(()=>document.querySelector('.passport-clock-city')?.textContent==='Accra');
 const restored=page.locator('.passport-hotspot[aria-pressed="true"]');
 assert.equal(await restored.getAttribute('tabindex'),'0');
 count++;
 await page.close();
 const reduced=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 await reduced.goto(BASE+'/?theme=passport');await scroll(reduced,150);const motion=await reduced.locator('.passport-aircraft').getAttribute('data-flight-position');assert(motion===null||motion==='docked');await scroll(reduced,700);assert.equal(await reduced.locator('.passport-aircraft').getAttribute('data-flight-position'),'docked');await scroll(reduced,0);assert.equal(await reduced.locator('.passport-aircraft').getAttribute('data-flight-position'),null);count++;
 await reduced.close();await browser.close();
 console.log(engine.name(),'passes',count,'errors',errors.length,'failures',failures.length);assert.equal(errors.length,0,errors.join('\n'));
}
console.log('PASS',count,'FAILURES',failures.length,JSON.stringify(failures,null,2));if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
