// Rakit beberapa episode jadi SATU video dengan satu backsound yang menyambung.
// pakai: node tools/rakit.js <keluar.mp4> "eps3.html?chip=BAGIAN 2/4" "eps4.html?lanjut&chip=BAGIAN 2/4" \
//          --musik audio/backsound-B-bagian2.wav [--musik-vol .17] [--naik 53.0:.5] [--fps 30]
// Voiceover & efek suara diambil dari AUDIO_PLAN tiap halaman (waktunya digeser sesuai urutan).
// Musik halaman diabaikan; backsound dari --musik dipakai untuk seluruh video (mengecil saat narator bicara).
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const arg = process.argv.slice(2);
const opsi = {}, halaman = [];
for (let i = 1; i < arg.length; i++) { if (arg[i].startsWith('--')) { opsi[arg[i].slice(2)] = arg[i + 1]; i++; } else halaman.push(arg[i]); }
const out = arg[0], FPS = +(opsi.fps || 30);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGEERROR', e.message));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const silent = out.replace(/\.mp4$/, '.tanpa-suara.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const vo = [], sfx = []; let offset = 0, dir = null; const t0 = Date.now();
  for (const h of halaman) {
    const [file, q = ''] = h.split('?');
    dir = dir || path.dirname(path.resolve(file));
    await p.goto('file://' + path.resolve(file) + '?render=1' + (q ? '&' + q : ''));
    await p.waitForFunction(() => window.OPENER && window.OPENER.ready, null, { timeout: 20000 });
    const { D, plan } = await p.evaluate(() => ({ D: window.OPENER.DURATION, plan: window.AUDIO_PLAN }));
    const n = Math.round(D * FPS);
    (plan.vo || []).forEach(v => vo.push(Object.assign({}, v, { at: v.at + offset })));
    (plan.sfx || []).filter(s => s.at < D).forEach(s => sfx.push(Object.assign({}, s, { at: s.at + offset })));
    for (let f = 0; f < n; f++) {
      await p.evaluate(t => window.OPENER.seek(t), f / FPS);
      const buf = await p.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    console.log(`${file}: ${D.toFixed(2)} dtk (mulai di ${offset.toFixed(2)})  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    offset += n / FPS;
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  const dur = offset;

  // ---- audio ----
  const ins = [], flt = [], mix = [];
  const masuk = src => { ins.push('-i', path.join(dir, src)); return ins.length / 2 - 1; };
  vo.forEach((v, i) => { const k = masuk(v.src), ms = Math.round(v.at * 1000);
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${v.vol},adelay=${ms}|${ms},apad=whole_dur=${dur},atrim=0:${dur}[v${i}]`); });
  if (vo.length) { flt.push(`${vo.map((_, i) => `[v${i}]`).join('')}amix=inputs=${vo.length}:normalize=0,asplit[vo][vosc]`); mix.push('[vo]'); }
  if (opsi.musik) {
    const k = masuk(path.relative(dir, path.resolve(opsi.musik))), v = +(opsi['musik-vol'] || .17);
    let vol = String(v);
    if (opsi.naik) { const [ta, va] = opsi.naik.split(':'); vol = `'${v}+(${va}-${v})*clip((t-${ta})/0.8\\,0\\,1)'`; }
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${dur},volume=${vol}:eval=frame[m0]`);
    flt.push(vo.length ? '[m0][vosc]sidechaincompress=threshold=0.02:ratio=4:attack=40:release=500:makeup=1[m]' : '[m0]anull[m]');
    mix.push('[m]');
  }
  sfx.forEach((s, i) => { const k = masuk(s.src), ms = Math.round(s.at * 1000);
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${s.vol},adelay=${ms}|${ms}[s${i}]`); mix.push(`[s${i}]`); });
  const audio = out.replace(/\.mp4$/, '.audio.wav');
  flt.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:dropout_transition=0,atrim=0:${dur},loudnorm=I=-14:TP=-1.5:LRA=11[a]`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', flt.join(';'), '-map', '[a]', '-ar', '48000', audio]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.unlinkSync(silent); fs.unlinkSync(audio);
  console.log('selesai', out, dur.toFixed(2) + ' dtk', `${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
