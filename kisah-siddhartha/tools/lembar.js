// Lembar timeline: node tools/lembar.js <out.png> <judul> <folder-potret> "t|label|keterangan" ...
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, judul, dir, ...items] = process.argv.slice(2);
  const kartu = items.map(s => { const [t, lab, ket] = s.split('|');
    return `<figure><img src="file://${path.resolve(dir, 't' + t.replace('.', '_') + '.png')}"><figcaption><b>${lab}</b><span>${(+t).toFixed(1).replace('.', ',')} dtk</span><p>${ket}</p></figcaption></figure>`; }).join('');
  const html = `<html><head><style>
  @font-face{font-family:N;font-weight:900;src:url(file://${path.resolve('vendor/fonts/nunito-latin-900-normal.woff2')})}
  @font-face{font-family:N;font-weight:800;src:url(file://${path.resolve('vendor/fonts/nunito-latin-800-normal.woff2')})}
  body{margin:0;background:#1C120C;font-family:N;color:#FFF1D6;padding:36px 40px 44px;width:max-content}
  h1{margin:0 0 26px;font-size:40px;font-weight:900}h1 small{font-size:24px;font-weight:800;color:#FFB98A;margin-left:16px}
  .row{display:flex;gap:22px}figure{margin:0;width:324px}
  img{width:324px;height:576px;display:block;border-radius:18px;border:3px solid #3A2618}
  figcaption{margin-top:12px;font-weight:800;font-size:20px;line-height:1.3}
  b{display:inline-block;background:#FF7A2F;color:#fff;border-radius:10px;padding:2px 12px;font-size:24px;font-weight:900;margin-right:10px}
  span{color:#FFB98A}p{margin:6px 0 0;color:#E8D8C0}</style></head><body><h1>${judul}</h1><div class="row">${kartu}</div></body></html>`;
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1, viewport: { width: 800, height: 600 } });
  const tmp = path.resolve(out + '.tmp.html'); require('fs').writeFileSync(tmp, html); await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150); await p.screenshot({ path: out, fullPage: true }); await b.close(); require('fs').unlinkSync(tmp); console.log(out);
})();
