/* Kit bersama serial Kisah Siddhartha (GSAP, satu timeline, deterministik → render frame demi frame selalu sama).
   Dipakai epsN.html: KIT.mulai({ DURASI, NARASI, KUNCI, adegan, audio }). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const KIT = {};

  /* ---------- angka acak yang selalu sama (seed) ---------- */
  KIT.acak = function (seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  KIT.el = function (parent, tag, attrs, html) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    (typeof parent === 'string' ? document.querySelector(parent) : parent).appendChild(e);
    return e;
  };

  /* ---------- gerak hidup ---------- */
  // ulang yoyo dalam rentang waktu [t0, t1]
  KIT.ulang = function (tl, sel, t0, t1, vars, per) {
    const n = Math.max(1, Math.floor((t1 - t0) / (per / 2)));
    tl.to(sel, Object.assign({ duration: per / 2, ease: 'sine.inOut', yoyo: true, repeat: n - 1 }, vars), t0);
  };
  KIT.napas = (tl, sel, t0, t1, amp = .018, per = 2.6) => KIT.ulang(tl, sel, t0, t1, { scaleY: 1 + amp, scaleX: 1 - amp / 3, transformOrigin: '50% 100%' }, per);
  KIT.angguk = (tl, sel, t0, t1, deg = 4, per = 3.2) => {
    tl.set(sel, { rotation: -deg / 2, transformOrigin: '50% 100%' }, t0);
    KIT.ulang(tl, sel, t0, t1, { rotation: deg / 2, transformOrigin: '50% 100%' }, per);
  };
  KIT.kedip = (tl, sel, times) => times.forEach(t =>
    tl.to(sel, { scaleY: .08, transformOrigin: '50% 50%', duration: .06, ease: 'power1.in' }, t).to(sel, { scaleY: 1, duration: .09, ease: 'power1.out' }, t + .07));
  KIT.melayang = (tl, sel, t0, t1, dy = 14, per = 2.4) => KIT.ulang(tl, sel, t0, t1, { y: '-=' + dy }, per);
  KIT.kibar = (tl, sel, t0, t1, deg = 6, per = 1.1, origin = '0% 50%') => {
    tl.set(sel, { rotation: -deg / 2, transformOrigin: origin }, t0);
    KIT.ulang(tl, sel, t0, t1, { rotation: deg / 2, transformOrigin: origin }, per);
  };

  /* ---------- partikel ---------- */
  // bintang berkerlip
  KIT.bintang = function (tl, wadah, n, area, t0, t1, seed = 1) {
    const r = KIT.acak(seed), g = typeof wadah === 'string' ? document.querySelector(wadah) : wadah;
    for (let i = 0; i < n; i++) {
      const s = KIT.el(g, 'circle', { cx: area[0] + r() * area[2], cy: area[1] + r() * area[3], r: 1.5 + r() * 3.5, fill: '#FFF6D6' });
      const per = 1.2 + r() * 1.8; tl.set(s, { opacity: .3 + r() * .4 }, t0);
      KIT.ulang(tl, s, t0 + r() * .8, t1, { opacity: 1, scale: 1.5, transformOrigin: '50% 50%' }, per);
    }
  };
  // kelopak / daun jatuh berputar
  KIT.kelopak = function (tl, wadah, n, t0, t1, opsi = {}, seed = 2) {
    const r = KIT.acak(seed), g = typeof wadah === 'string' ? document.querySelector(wadah) : wadah;
    const warna = opsi.warna || ['#FFB3C9', '#FFD1DF', '#FFE08A'];
    for (let i = 0; i < n; i++) {
      const e = KIT.el(g, 'ellipse', { cx: 0, cy: 0, rx: 10 + r() * 6, ry: 16 + r() * 8, fill: warna[i % warna.length], opacity: .92 });
      const x0 = r() * 1080, mulai = t0 + r() * (t1 - t0) * .7, d = 3 + r() * 3;
      tl.fromTo(e, { x: x0, y: (opsi.y0 || -40) - r() * 300, rotation: r() * 360 },
        { x: x0 + (r() - .5) * 260, y: opsi.y1 || 1500, rotation: '+=' + (200 + r() * 300), duration: d, ease: 'none' }, mulai);
    }
  };
  // kupu-kupu: n ekor terbang di sepanjang titik-titik acak
  KIT.kupu = function (tl, wadah, n, area, t0, t1, seed = 3, besar = 1) {
    const r = KIT.acak(seed), g = typeof wadah === 'string' ? document.querySelector(wadah) : wadah;
    const warna = [['#FF9DBA', '#FFD54A'], ['#8FD3F4', '#FFF1D6'], ['#FFB45C', '#FF7A2F']];
    for (let i = 0; i < n; i++) {
      const [w1, w2] = warna[i % warna.length];
      const k = KIT.el(g, 'g', {});
      const sayap = KIT.el(k, 'g', {}, `<ellipse cx="-14" cy="-6" rx="16" ry="12" fill="${w1}"/><ellipse cx="14" cy="-6" rx="16" ry="12" fill="${w1}"/>` +
        `<ellipse cx="-10" cy="9" rx="10" ry="8" fill="${w2}"/><ellipse cx="10" cy="9" rx="10" ry="8" fill="${w2}"/>`);
      KIT.el(k, 'rect', { x: -3, y: -14, width: 6, height: 28, rx: 3, fill: '#3A1D12' });
      let x = area[0] + r() * area[2], y = area[1] + r() * area[3];
      tl.set(k, { x, y, scale: besar * (.9 + r() * .5) }, t0);
      KIT.ulang(tl, sayap, t0, t1, { scaleX: .25, transformOrigin: '50% 50%' }, .22);
      for (let t = t0; t < t1; t += 1.4) {
        x = Math.min(area[0] + area[2], Math.max(area[0], x + (r() - .5) * 320)); y = Math.min(area[1] + area[3], Math.max(area[1], y + (r() - .5) * 200));
        tl.to(k, { x, y, duration: 1.4, ease: 'sine.inOut' }, t);
      }
    }
  };
  // burung (huruf V) melintas
  KIT.burung = function (tl, wadah, n, t0, dur, y, arah = 1, seed = 4) {
    const r = KIT.acak(seed), g = typeof wadah === 'string' ? document.querySelector(wadah) : wadah;
    for (let i = 0; i < n; i++) {
      const b = KIT.el(g, 'g', {});
      const s = KIT.el(b, 'path', { d: 'M-20 0 Q-10 -12 0 0 Q10 -12 20 0', stroke: '#3A2A4A', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
      const yy = y + (r() - .5) * 160, sc = .7 + r() * .6, mulai = t0 + i * .25;
      tl.fromTo(b, { x: arah > 0 ? -80 - i * 60 : 1160 + i * 60, y: yy, scale: sc }, { x: arah > 0 ? 1200 : -120, y: yy - 120, duration: dur, ease: 'none' }, mulai);
      KIT.ulang(tl, s, mulai, mulai + dur, { scaleY: -.5, transformOrigin: '50% 50%' }, .36);
    }
  };
  // kilau bintang 4 sudut di sekitar titik
  KIT.kilau = function (tl, wadah, cx, cy, rad, n, t, seed = 5, warna = '#FFF3B0') {
    const r = KIT.acak(seed), g = typeof wadah === 'string' ? document.querySelector(wadah) : wadah;
    for (let i = 0; i < n; i++) {
      const s = KIT.el(g, 'path', { d: 'M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z', fill: warna });
      const a = r() * Math.PI * 2, d = rad * (.4 + r() * .6), tt = t + r() * .5;
      tl.fromTo(s, { x: cx, y: cy, scale: 0, rotation: 0 }, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, scale: .6 + r() * .8, rotation: 90, duration: .5, ease: 'back.out(2)' }, tt)
        .to(s, { scale: 0, duration: .35, ease: 'power2.in' }, tt + .7);
    }
  };

  /* ---------- kamera: zoom in / zoom out / geser ke titik penting ----------
     langkah: [{ t, f: [x, y], s, d, ease }] → pada detik t, kamera bergerak (selama d) sehingga titik f
     tampil di tengah area visual (540, 760) dengan perbesaran s. Langkah pertama langsung dipasang.
     Tidak pernah memperlihatkan tepi kosong: posisi dibatasi oleh `batas` gambar [x0, y0, x1, y1]. */
  KIT.kamera = function (tl, sel, langkah, opsi = {}) {
    const b = opsi.batas || [0, 0, 1080, 1920], c = opsi.tengah || [540, 760];
    const hitung = ({ f, s }) => {
      let x = c[0] - s * f[0], y = c[1] - s * f[1];
      x = Math.min(-s * b[0], Math.max(1080 - s * b[2], x));
      y = Math.min(-s * b[1], Math.max(1920 - s * b[3], y));
      return `matrix(${s.toFixed(4)},0,0,${s.toFixed(4)},${x.toFixed(2)},${y.toFixed(2)})`;
    };
    // ditulis langsung sebagai atribut transform (svgOrigin GSAP menambah geseran saat dipasang ulang)
    langkah.forEach((k, i) => {
      const attr = { transform: hitung(k) };
      if (i === 0) tl.set(sel, { attr }, k.t);
      else tl.to(sel, { attr, duration: k.d || 1, ease: k.ease || 'sine.inOut' }, k.t);
    });
  };

  /* ---------- pergantian adegan ---------- */
  KIT.pudar = (tl, dari, ke, t, d = .4) => tl.to(dari, { opacity: 0, duration: d }, t).to(ke, { opacity: 1, duration: d }, t);
  // tiga pita warna menyapu layar; adegan berganti saat layar tertutup (t + .32)
  KIT.sapu = function (tl, dari, ke, t) {
    const pita = ['#tr1', '#tr2', '#tr3'];
    pita.forEach((p, i) => tl.fromTo(p, { x: 2700 }, { x: 0, duration: .34, ease: 'power3.in' }, t + i * .04)
      .to(p, { x: -2700, duration: .4, ease: 'power3.out' }, t + .46 + i * .05));
    tl.set(dari, { opacity: 0 }, t + .42).set(ke, { opacity: 1 }, t + .42);
    if (KIT._audio) KIT._audio.sfx.push({ at: t, src: 'sfx/whoosh-cepat.mp3', vol: .35 });
  };
  // kamera menembus: adegan lama membesar & memudar, adegan baru mengecil ke ukuran normal
  KIT.tembus = function (tl, dari, ke, t, asal = '540px 900px') {
    tl.to(dari, { scale: 1.6, opacity: 0, transformOrigin: asal, duration: .55, ease: 'power2.in' }, t)
      .fromTo(ke, { scale: 1.25, opacity: 0, transformOrigin: '540px 900px' }, { scale: 1, opacity: 1, duration: .6, ease: 'power2.out' }, t + .25);
    if (KIT._audio) KIT._audio.sfx.push({ at: t, src: 'sfx/swoosh-naik.mp3', vol: .3 });
  };
  KIT.sfx = (at, nama, vol = .4) => KIT._audio && KIT._audio.sfx.push({ at, src: 'sfx/' + nama + '.mp3', vol });

  /* ---------- caption per kata ---------- */
  KIT.potong = function (kalimat) {
    const [a, b, teks] = kalimat, kata = teks.split(/\s+/);
    const bobot = kata.map(k => k.replace(/[^\p{L}\d]/gu, '').length + 2), total = bobot.reduce((x, y) => x + y, 0);
    let t = a; const ws = kata.map((k, i) => { const d = (b - a) * bobot[i] / total, w = { k, a: t, b: t + d }; t += d; return w; });
    const out = []; let cur = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const huruf = cur.map(x => x.k).join(' ').length, akhir = /[.,!?…":]$/.test(w.k), nx = ws[i + 1];
      if (!nx || cur.length >= 3 || akhir || huruf + 1 + nx.k.length > 18) { out.push(cur); cur = []; }
    });
    return out;
  };
  KIT.caption = function (tl, NARASI, KUNCI) {
    const wadah = document.getElementById('cap'), semua = NARASI.flatMap(KIT.potong);
    semua.forEach((grp, gi) => {
      const el = document.createElement('div'); el.className = 'cap';
      grp.forEach(w => {
        const s = document.createElement('span'), bersih = w.k.replace(/[^\p{L}]/gu, '');
        s.textContent = w.k; s.dataset.c = 'w' + (KUNCI.includes(bersih) ? ' kw' : ''); s.className = s.dataset.c;
        el.appendChild(s); w.el = s;
      });
      wadah.appendChild(el);
      el.style.visibility = 'visible'; let fs = 92;
      while ((el.scrollHeight > 200 || el.scrollWidth > 830) && fs > 60) { fs -= 4; el.style.fontSize = fs + 'px'; }
      el.style.visibility = '';
      const mulai = grp[0].a, nxt = semua[gi + 1], akhir = grp[grp.length - 1].b;
      const selesai = nxt && nxt[0].a - akhir < .35 ? nxt[0].a : akhir + .25;
      tl.set(el, { autoAlpha: 1 }, mulai).fromTo(el, { scale: .82, y: 18 }, { scale: 1, y: 0, duration: .16, ease: 'back.out(3)' }, mulai).set(el, { autoAlpha: 0 }, selesai);
      grp.forEach(w => tl.set(w.el, { attr: { class: w.el.dataset.c + ' on' } }, w.a).set(w.el, { attr: { class: w.el.dataset.c } }, w.b));
    });
  };

  /* ---------- mulai ---------- */
  KIT.mulai = function (o) {
    const Q0 = new URLSearchParams(location.search);
    if (Q0.has('potong')) o.DURASI = Math.min(o.DURASI, +Q0.get('potong'));   // mis. buang kartu "Bersambung"
    window.OPENER = { ready: false, W: 1080, H: 1920 };
    window.AUDIO_PLAN = KIT._audio = Object.assign({ vo: [], sfx: [], music: null }, o.audio || {});
    KIT._audio.sfx = (KIT._audio.sfx || []).slice();
    document.fonts.ready.then(() => {
      const Q = new URLSearchParams(location.search);
      if (Q.has('aman')) document.getElementById('aman').classList.add('on');
      const tl = gsap.timeline({ paused: true });
      o.adegan(tl);
      KIT.caption(tl, o.NARASI, o.KUNCI || []);
      tl.set({}, {}, o.DURASI);
      const seek = t => { tl.time(Math.min(t, o.DURASI), false); };
      Object.assign(window.OPENER, { tl, DURATION: o.DURASI, seek, ready: true });
      if (Q.has('t')) seek(+Q.get('t')); else if (!Q.has('render')) { tl.play(0); tl.eventCallback('onComplete', () => tl.play(0)); }
      if (!Q.has('render')) { const s = Math.min(innerWidth / 1080, innerHeight / 1920); document.getElementById('stage').style.transform = `scale(${s})`; }
    });
  };

  /* lapisan HTML standar: judul, label, caption, kartu, cek safe area */
  KIT.lapisan = function (o) {
    // parameter URL: ?chip=BAGIAN 2  ?lanjut (tanpa judul pembuka)  ?kartuEps=BAGIAN 3&kartuJudul=Menjadi Buddha
    const Q = new URLSearchParams(location.search);
    o = Object.assign({}, o, { judulEps: Q.get('judulEps') || o.judulEps, chip: Q.get('chip') || o.chip, kartuEps: Q.get('kartuEps') || o.kartuEps, kartuJudul: Q.get('kartuJudul') || o.kartuJudul, kartuB1: Q.get('kartuB1') || o.kartuB1 || 'Bersambung…', kartuB4: Q.get('kartuB4') || o.kartuB4 || 'Follow biar nggak ketinggalan!' });
    const st = document.getElementById('stage');
    st.insertAdjacentHTML('beforeend', `
<div id="judul" class="lapis"><div class="kecil">KISAH</div><div class="besar">SIDDHARTHA</div><div class="eps">${o.judulEps}</div></div>
<div id="chip" class="lapis"><span>KISAH SIDDHARTHA</span><span class="eps">${o.chip}</span></div>
<div id="lokasi" class="lapis"></div>
<div id="cap"></div>
<div id="kartu" class="lapis"><div class="b1">${o.kartuB1}</div><div class="b2">${o.kartuEps}</div><div class="b3">${o.kartuJudul}</div><div class="b4">${o.kartuB4}</div></div>
<div id="aman">
  <div class="z" style="left:0;top:0;width:1080px;height:270px"></div><div class="z" style="left:0;top:1248px;width:1080px;height:672px"></div>
  <div class="z" style="left:0;top:270px;width:65px;height:978px"></div><div class="z" style="left:1015px;top:270px;width:65px;height:978px"></div>
  <div class="kotak"></div><div class="ui-atas">Reels</div>
  <div class="ket" style="left:80px;top:200px">tertutup UI atas (14%)</div><div class="ket" style="left:80px;top:1262px">tertutup caption &amp; tombol (35%)</div>
  <div class="ik" style="top:1300px"></div><div class="ik" style="top:1420px"></div><div class="ik" style="top:1540px"></div><div class="ik" style="top:1660px"></div>
  <div class="baris" style="top:1700px;width:300px"></div><div class="baris" style="top:1750px;width:700px"></div><div class="baris" style="top:1800px;width:560px"></div>
</div>`);
    gsap.set(['#kartu', '#chip', '#lokasi'], { opacity: 0 });
    if (Q.has('lanjut')) document.getElementById('judul').style.display = 'none';
    KIT.lanjut = Q.has('lanjut');
  };

  window.KIT = KIT;
})();
