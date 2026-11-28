// Renders a 1200x630 social share image for every page listed in _build/og-pages.json
// (written by build.py). Output: assets/og/<key>.jpg, plus /og-image.jpg (the home image)
// as the site-wide default.
//
// Run from the repo root after `python3 _build/build.py`:
//   node _build/og.js
// Requires Playwright with Chromium (`npm i -D playwright && npx playwright install chromium`).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'og-pages.json'), 'utf8'));
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const css = `
@font-face{font-family:'Bricolage';src:url(data:font/woff2;base64,${b64('_build/fonts/bricolage-grotesque-latin-wght-normal.woff2')}) format('woff2');font-weight:200 800}
@font-face{font-family:'Figtree';src:url(data:font/woff2;base64,${b64('_build/fonts/figtree-latin-500-normal.woff2')}) format('woff2');font-weight:500}
@font-face{font-family:'Figtree';src:url(data:font/woff2;base64,${b64('_build/fonts/figtree-latin-600-normal.woff2')}) format('woff2');font-weight:600}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:Figtree,sans-serif;color:#fff;
 background:radial-gradient(700px 420px at 100% 0%,rgba(43,196,224,.55),transparent 60%),linear-gradient(120deg,#0E4FB8 0%,#1E6FD9 55%,#2390DE 100%);position:relative}
.wave{position:absolute;left:-5%;right:-5%;bottom:-170px;height:260px;border-radius:50%;background:rgba(255,255,255,.12)}
.wave2{bottom:-200px;height:250px;left:-20%;background:rgba(12,35,64,.18)}
.l{position:absolute;left:72px;top:62px;width:720px;height:506px;display:flex;flex-direction:column}
.logo{height:86px;width:auto;align-self:flex-start}
.hl{margin-top:34px;font:800 100px/0.98 Bricolage,sans-serif;letter-spacing:-.035em;max-height:250px}
.hl em{font-style:normal;color:#9BE7F7}
.sub{margin-top:22px;font:500 27px/1.38 Figtree,sans-serif;color:#E4F1FD}
.pills{margin-top:auto;display:flex;gap:16px}
.pill{font:600 25px/1 Figtree,sans-serif;padding:19px 28px;border-radius:999px;white-space:nowrap}
.p1{background:#fff;color:#0C2340}
.p2{border:2px solid rgba(255,255,255,.45);background:rgba(255,255,255,.12)}
.bag{position:absolute;right:92px;top:108px;width:220px}
`;

const bag = `<svg class="bag" viewBox="0 0 220 380" fill="none">
 <rect x="104" y="0" width="12" height="40" rx="6" fill="#fff" opacity=".85"/>
 <rect x="8" y="40" width="204" height="268" rx="30" fill="#F3F9FE" stroke="#fff" stroke-width="6"/>
 <clipPath id="c"><rect x="11" y="43" width="198" height="262" rx="27"/></clipPath>
 <g clip-path="url(#c)"><path d="M0 140c40-16 80 10 120-4s70-12 100 0V320H0z" fill="#9BE7F7"/><path d="M0 158c40-14 80 8 120-4s70-10 100 0V320H0z" fill="#2B8FE0"/></g>
 <image href="data:image/png;base64,${b64('assets/logo-mark.png')}" x="80" y="66" width="60" height="67"/>
 <rect x="86" y="308" width="48" height="34" rx="8" fill="#fff" opacity=".9"/>
 <rect x="98" y="342" width="24" height="38" rx="8" fill="#E1F1FC"/>
</svg>`;

(async () => {
  fs.mkdirSync(path.join(ROOT, 'assets/og'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const logo = `data:image/png;base64,${b64('assets/logo-white.png')}`;
  for (const [key, o] of Object.entries(pages)) {
    await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>
      <div class="wave"></div><div class="wave wave2"></div>
      <div class="l"><img class="logo" src="${logo}" alt="">
        <div class="hl">${o.headline}</div><div class="sub">${o.sub}</div>
        <div class="pills"><span class="pill p1">Text +1 (561) 503-0046</span><span class="pill p2">${o.pill}</span></div>
      </div>${bag}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    // shrink the headline until it fits its box (long drip names, guide titles)
    await page.evaluate(() => {
      const h = document.querySelector('.hl'); let s = 100;
      while ((h.scrollWidth > 720 || h.scrollHeight > 250) && s > 40) { s -= 2; h.style.fontSize = s + 'px'; }
      const l = document.querySelector('.l');
      if (l.scrollHeight > l.clientHeight) document.querySelector('.sub').style.display = 'none';
    });
    await page.screenshot({ path: path.join(ROOT, 'assets/og', key + '.jpg'), type: 'jpeg', quality: 86 });
    if (key === 'home') fs.copyFileSync(path.join(ROOT, 'assets/og/home.jpg'), path.join(ROOT, 'og-image.jpg'));
  }
  await browser.close();
  console.log(`Rendered ${Object.keys(pages).length} share images into assets/og/`);
})();
