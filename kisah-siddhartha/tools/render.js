// Render epsN.html frame demi frame, lalu campur voiceover + backsound (backsound mengecil saat narator bicara).
// pakai: node tools/render.js eps1.html hasil/eps1-9x16.mp4 [--fps 30] [--sampai 5] [--musik-vol .3]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const arg = process.argv.slice(2);
const opt = (k, d) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : d; };
const [file, out] = arg;
const FPS = +opt('--fps', 30);

(async () => {
  const dir = path.dirname(path.resolve(file));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(file) + '?render=1');
  await p.waitForFunction(() => window.OPENER && window.OPENER.ready, null, { timeout: 20000 });
  const { D, plan } = await p.evaluate(() => ({ D: window.OPENER.DURATION, plan: window.AUDIO_PLAN }));
  const dur = Math.min(D, +opt('--sampai', D)), n = Math.round(dur * FPS);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const silent = out.replace(/\.mp4$/, '.tanpa-suara.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await p.evaluate(t => window.OPENER.seek(t), f / FPS);
    const buf = await p.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();

  // ---- audio ----
  const ins = [], flt = [], mix = [];
  const tambahInput = src => { ins.push('-i', path.join(dir, src)); return ins.length / 2 - 1; };
  const vo = plan.vo || [];
  vo.forEach((v, i) => {
    const k = tambahInput(v.src), ms = Math.round(v.at * 1000);
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${v.vol},adelay=${ms}|${ms},apad=whole_dur=${dur},atrim=0:${dur}[v${i}]`);
  });
  if (vo.length) {
    flt.push(`${vo.map((_, i) => `[v${i}]`).join('')}amix=inputs=${vo.length}:normalize=0,asplit[vo][vosc]`); mix.push('[vo]');
  }
  // music.naik = { at, vol }: musik naik pelan (0,8 dtk) mulai detik `at`, mis. untuk kartu penutup tanpa narasi
  const volMusik = m => { const v = +opt('--musik-vol', m.vol); if (!m.naik) return v;
    return `'${v}+(${m.naik.vol}-${v})*clip((t-${m.naik.at})/0.8\\,0\\,1)'`; };
  if (plan.music) {
    const k = tambahInput(plan.music.src);
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${dur},volume=${volMusik(plan.music)}:eval=frame[m0]`);
    if (vo.length) flt.push('[m0][vosc]sidechaincompress=threshold=0.02:ratio=4:attack=40:release=500:makeup=1[m]');
    else flt.push('[m0]anull[m]');
    mix.push('[m]');
  }
  (plan.sfx || []).filter(s => s.at < dur).forEach((s, i) => {
    const k = tambahInput(s.src), ms = Math.round(s.at * 1000);
    flt.push(`[${k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${s.vol},adelay=${ms}|${ms}[s${i}]`); mix.push(`[s${i}]`);
  });
  const audio = out.replace(/\.mp4$/, '.audio.wav');
  flt.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:dropout_transition=0,atrim=0:${dur},loudnorm=I=-14:TP=-1.5:LRA=11[a]`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', flt.join(';'), '-map', '[a]', '-ar', '48000', audio]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.unlinkSync(silent); fs.unlinkSync(audio);
  console.log('selesai', out, `${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
