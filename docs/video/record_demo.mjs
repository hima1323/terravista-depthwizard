// Records docs/video/depthwizard_walkthrough.mp4: a captioned tour of every page of DepthWizard.
// usage: start the app (python SynRS3D/app.py --port 8093), then
//   PLAYWRIGHT_CORE=/path/to/playwright-core/index.mjs node docs/video/record_demo.mjs [http://127.0.0.1:8093] [out_dir]
// Then: ffmpeg -i <out_dir>/*.webm -c:v libx264 -crf 23 -pix_fmt yuv420p -movflags +faststart depthwizard_walkthrough.mp4
const { webkit } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const URL = process.argv[2] || 'http://127.0.0.1:8093';
const OUT = process.argv[3] || './video_out';
// the scenes on the hosted demo; a local install may have more
const LIVE = ['bengaluru_electronic_city', 'brazil_canoas_before', 'brazil_porto_alegre_centre_before', 'chandigarh_sector17',
  'delhi_central', 'guwahati_riverside', 'iit_ropar', 'mumbai_highrise', 'shimla_hill_town', 'teesta_lachen_2022'];
const W = 1440, H = 900;

const browser = await webkit.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
await ctx.route('**/api/scenes', async r => {
  const res = await r.fetch();
  await r.fulfill({ response: res, json: (await res.json()).filter(s => LIVE.includes(s.name)) });
});
// caption bar + a visible cursor (the recorder does not draw the real one)
await ctx.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const cap = Object.assign(document.createElement('div'), { id: '__cap' });
    cap.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;max-width:900px;' +
      'padding:12px 22px;border-radius:14px;background:rgba(20,20,24,.82);color:#fff;font:500 19px/1.4 system-ui,sans-serif;' +
      'text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.25);transition:opacity .4s;opacity:0;pointer-events:none';
    const cur = Object.assign(document.createElement('div'), { id: '__cur' });
    cur.style.cssText = 'position:fixed;z-index:100000;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;' +
      'background:rgba(255,80,40,.55);border:2px solid #fff;pointer-events:none;left:-40px;top:-40px';
    document.body.append(cap, cur);
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, true);
    window.__cap = t => { cap.textContent = t; cap.style.opacity = t ? 1 : 0; };
  });
});
const page = await ctx.newPage();
const wait = ms => page.waitForTimeout(ms);
const cap = t => page.evaluate(t => window.__cap && window.__cap(t), t);
async function open(hash, ms = 2500) {
  // a hash-only change would not reload, and the app reads ?scene= and the demo-link options once per load
  await page.goto('about:blank');
  await page.goto(URL + '/#' + hash, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});   // the app may keep polling
  await wait(ms);
}
async function drag(x1, y1, x2, y2, steps = 60) {   // orbit the 3D view
  await page.mouse.move(x1, y1); await page.mouse.down();
  await page.mouse.move(x2, y2, { steps }); await page.mouse.up();
}
const click = async (text, ms = 1500) => {
  await page.locator('button:visible').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) }).first().click({ timeout: 5000 }).catch(e => console.log('skip click', text, e.message.split('\n')[0]));
  await wait(ms);
};

// 1. Home
await open('/', 1500);
await cap('DepthWizard: one satellite image → the height of every pixel → a 3D scene you can fly through and check');
await wait(4500);
await page.mouse.move(720, 500); await page.mouse.wheel(0, 700); await wait(2500);
await cap('Live demo: terravista-depthwizard.onrender.com · runs fully on your own computer too');
await page.mouse.wheel(0, 900); await wait(3500);

// 2. Scenes
await open('/scenes', 1000);
await cap('Scenes: 10 processed demo scenes: Indian cities, a Himalayan valley and a Brazilian flood zone');
await page.mouse.move(400, 400, { steps: 20 }); await page.mouse.move(1000, 600, { steps: 40 }); await wait(4000);

// 3. Explore
await open('/explore?scene=mumbai_highrise', 1500);
await cap('Explore: Mumbai high-rises in 3D, built from heights the model estimated from the image alone');
await drag(560, 520, 820, 480); await wait(1200);
await drag(820, 480, 600, 560); await wait(1000);
await click('Height', 1000);
await cap('Colour by height: red is tall, blue is ground. Each building gets a height with a 90% error range');
await drag(600, 500, 760, 470); await wait(1500);
await page.mouse.click(560, 520); await wait(2500);
await click('Photo', 500);
await cap('Downloads: DSM and terrain GeoTIFFs, a 3D model (.glb), building footprints and CityJSON for QGIS or Bhuvan');
await page.locator('text=DSM, m a.s.l.').first().scrollIntoViewIfNeeded().catch(() => {}); await wait(3500);

// 4. Tool finder
await cap('Ctrl K searches every tool on every page');
await page.keyboard.press('Meta+k'); await wait(800);
await page.keyboard.type('solar', { delay: 120 }); await wait(2200);
await page.keyboard.press('Escape'); await wait(500);

// 5. Validate
await open('/validate?scene=delhi_central', 1500);
await cap('Validate: compare heights with LiDAR, survey points or NASA ICESat-2 and GEDI lasers (RMSE, MAE, r)');
await drag(560, 520, 760, 500); await wait(2500);
await cap('Ground control points: 1 point fixes the level, 2+ the scale, 4+ the tilt, with leave-one-out error');
await wait(3500);

// 6. Prepare
await open('/prepare?scene=shimla_hill_town', 1500);
await cap('Prepare (before a disaster): landslide-prone slopes in Shimla, with the BIS IS 14496 slope classes');
await drag(500, 560, 800, 520); await wait(1500); await drag(800, 520, 620, 600); await wait(2500);

// 7. Respond
await open('/respond?scene=brazil_canoas_before&flood=3&timeline=1&t=12&route=1', 2000);
await cap('Respond (during): a 3 m flood in Canoas, Brazil: water, flooded buildings, people affected, and an hour-by-hour rain timeline');
await drag(520, 520, 820, 500); await wait(2000); await drag(820, 500, 600, 560); await wait(2500);
await cap('Canoas flooded for real in May 2024; a flood test against that event is in the README');
await wait(3500);

// 8. Relief
await open('/relief?scene=guwahati_riverside&sites=1', 1500);
await cap('Relief (shelter): flat, open, dry places for helicopter landing and relief camps, with road access');
await drag(560, 540, 800, 500); await wait(3500);

// 9. Assess
await open('/assess?scene=brazil_canoas_before&flood=3', 1500);
await cap('Assess (after): what the scenario affects, block by block, exported as a report, GeoTIFFs and 3D');
await drag(560, 540, 760, 520); await wait(3500);

// 10. End
await open('/', 800);
await cap('DepthWizard · terravista-depthwizard.onrender.com · github.com/hima1323/terravista-depthwizard');
await wait(4500);

await ctx.close(); await browser.close();
console.log('video in', OUT);
