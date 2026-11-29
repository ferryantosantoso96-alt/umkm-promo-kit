/* Pustaka tokoh serial Kisah Siddhartha. Tiap fungsi mengembalikan markup SVG (string).
   Titik (0,0) = telapak kaki / dasar tokoh. Bagian yang bisa digerakkan diberi id:
     <id>-napas, <id>-kepala, <id>-mata, <id>-alis, <id>-senyum, <id>-kaget, <id>-sedih,
     <id>-lenganKi, <id>-lenganKa, <id>-sanggul, <id>-kakiB/-kakiD (samping), dst.
   Pakai: KIT.el('#wadah', 'g', { transform: 'translate(540 1060) scale(.9)' }, TOKOH.orang('sd', {...})) */
(function () {
  const KULIT = '#E9B48A', GELAP = '#1E1210', EMAS = '#F2B33D', MERAH = '#C8372D';
  const T = {};

  /* ---------- kepala tampak depan (pusat (0,-574), r 62) ---------- */
  T.kepala = function (id, o = {}) {
    const k = o.kulit || KULIT, cy = -574, wr = o.warnaRambut || GELAP;
    const topi = w => `<path d="M-64 ${cy - 10} Q-56 ${cy - 66} 0 ${cy - 66} Q56 ${cy - 66} 64 ${cy - 10} Q40 ${cy - 38} 0 ${cy - 38} Q-40 ${cy - 38} -64 ${cy - 10}Z" fill="${w}"/>`;
    let belakang = '', depan = '';
    if (o.rambut === 'sanggul') belakang = `<g id="${id}-sanggul"><circle cx="0" cy="${cy - 66}" r="26" fill="${wr}"/></g>`;
    if (['sanggul', 'panjang', 'pendek'].includes(o.rambut)) depan += topi(wr);
    if (o.rambut === 'ikal') { depan += `<circle cx="0" cy="${cy - 80}" r="24" fill="#2A1A3A"/>` + topi('#2A1A3A');
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; depan += `<circle cx="${Math.cos(a) * 56}" cy="${cy - 22 + Math.sin(a) * 42}" r="9" fill="#3A2A4E"/>`; } }
    if (o.rambut === 'putih') depan += `<ellipse cx="-58" cy="${cy - 6}" rx="16" ry="24" fill="#F4F1EA"/><ellipse cx="58" cy="${cy - 6}" rx="16" ry="24" fill="#F4F1EA"/><path d="M-40 ${cy - 52} Q0 ${cy - 66} 40 ${cy - 52}" stroke="#F4F1EA" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    if (o.rambut === 'serban') depan += `<path d="M-68 ${cy - 4} Q-74 ${cy - 82} 0 ${cy - 90} Q74 ${cy - 82} 68 ${cy - 4} Q42 ${cy - 40} 0 ${cy - 40} Q-42 ${cy - 40} -68 ${cy - 4}Z" fill="${o.warnaSerban || '#D96C2C'}"/><path d="M-60 ${cy - 30} Q0 ${cy - 60} 60 ${cy - 30}" stroke="rgba(0,0,0,.15)" stroke-width="8" fill="none"/><circle cx="0" cy="${cy - 64}" r="11" fill="${EMAS}"/>`;
    if (o.ikatKepala) depan += `<g id="${id}-ikat"><path d="M-58 ${cy - 30} Q0 ${cy - 54} 58 ${cy - 30}" stroke="${EMAS}" stroke-width="10" fill="none"/><circle cx="0" cy="${cy - 43}" r="7" fill="${MERAH}"/></g>`;
    if (o.tiara) depan += `<path d="M-28 ${cy - 54} L-14 ${cy - 74} L0 ${cy - 60} L14 ${cy - 74} L28 ${cy - 54}Z" fill="${EMAS}"/>`;
    if (o.bungaRambut) depan += `<circle cx="-50" cy="${cy - 44}" r="11" fill="#FFFFFF"/><circle cx="-62" cy="${cy - 28}" r="9" fill="#FF9DBA"/><circle cx="-40" cy="${cy - 56}" r="8" fill="#FFD54A"/>`;
    const mataBuka = `<ellipse cx="-21" cy="${cy + 4}" rx="6.5" ry="8.5" fill="#2A1A12"/><ellipse cx="21" cy="${cy + 4}" rx="6.5" ry="8.5" fill="#2A1A12"/>`;
    const mataTutup = `<path d="M-30 ${cy + 4} Q-21 ${cy + 12} -12 ${cy + 4} M12 ${cy + 4} Q21 ${cy + 12} 30 ${cy + 4}" stroke="#3A1F14" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const warnaAlis = o.rambut === 'putih' ? '#F4F1EA' : '#2A1A12';
    const janggut = o.janggut === 'putih' ? `<path d="M-50 ${cy + 14} Q-44 ${cy + 100} -10 ${cy + 150} Q0 ${cy + 160} 10 ${cy + 150} Q44 ${cy + 100} 50 ${cy + 14} Q30 ${cy + 50} 0 ${cy + 50} Q-30 ${cy + 50} -50 ${cy + 14}Z" fill="#F4F1EA"/>` : '';
    const kumis = o.kumis ? `<path d="M-30 ${cy + 26} Q-14 ${cy + 16} 0 ${cy + 24} Q14 ${cy + 16} 30 ${cy + 26} Q14 ${cy + 34} 0 ${cy + 28} Q-14 ${cy + 34} -30 ${cy + 26}Z" fill="${o.rambut === 'putih' ? '#F4F1EA' : GELAP}"/>` : '';
    const anting = o.perhiasan ? `<circle cx="-62" cy="${cy + 14}" r="7" fill="${EMAS}"/><circle cx="62" cy="${cy + 14}" r="7" fill="${EMAS}"/>` : '';
    const tilaka = o.tilaka ? `<circle cx="0" cy="${cy - 26}" r="5" fill="${MERAH}"/>` : '';
    const urna = o.urna ? `<circle cx="0" cy="${cy - 22}" r="5" fill="#F7E3B0"/>` : '';
    return `<g id="${id}-kepala">${belakang}
      <circle cx="0" cy="${cy}" r="62" fill="${k}"/>${depan}${tilaka}${urna}
      <g id="${id}-alis"><path d="M-32 ${cy - 14} Q-21 ${cy - 20} -10 ${cy - 14} M10 ${cy - 14} Q21 ${cy - 20} 32 ${cy - 14}" stroke="${warnaAlis}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <g id="${id}-mata">${o.mataTutup ? mataTutup : mataBuka}</g>
      <circle cx="-35" cy="${cy + 26}" r="10" fill="#F08A80" opacity=".5"/><circle cx="35" cy="${cy + 26}" r="10" fill="#F08A80" opacity=".5"/>
      ${janggut}${kumis}
      <g id="${id}-senyum"><path d="M-13 ${cy + 32} Q0 ${cy + 44} 13 ${cy + 32}" stroke="#9A3A2A" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <g id="${id}-kaget" opacity="0"><ellipse cx="0" cy="${cy + 38}" rx="9" ry="12" fill="#7A2A1A"/></g>
      <g id="${id}-sedih" opacity="0"><path d="M-13 ${cy + 42} Q0 ${cy + 31} 13 ${cy + 42}" stroke="#9A3A2A" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      ${anting}</g>`;
  };

  /* ---------- orang tampak depan, tinggi ±680 ---------- */
  // o: kulit, baju, bawah, sabuk, selempang, wanita, selendang, jubah:'pertapa', perhiasan, rambut, ..., tanganKa (markup di tangan kanan penonton)
  T.orang = function (id, o = {}) {
    const k = o.kulit || KULIT;
    let s = '';
    if (o.rambut === 'panjang') s += `<path d="M-50 -600 Q-110 -480 -86 -380 L86 -380 Q110 -480 50 -600Z" fill="${o.warnaRambut || GELAP}"/>`;
    if (o.jubah === 'pertapa') {
      const j = o.warnaJubah || '#E8902E';
      s += `<path d="M-70 -470 Q0 -492 70 -470 L84 0 L-84 0Z" fill="${j}"/>
        <path d="M-70 -468 Q10 -300 60 -40" stroke="rgba(0,0,0,.14)" stroke-width="12" fill="none"/>
        <path d="M-84 -30 L84 -30" stroke="rgba(0,0,0,.12)" stroke-width="8"/>
        <path d="M26 -480 Q64 -480 70 -440 L66 -400 Q44 -430 20 -440Z" fill="${k}"/>`;
    } else if (o.wanita) {
      s += `<path d="M-70 -470 Q-120 -220 -130 0 L130 0 Q120 -220 70 -470Z" fill="${o.baju || '#2E8F8A'}"/>
        <path d="M-130 -34 L130 -34 L130 0 L-130 0Z" fill="${EMAS}"/>`;
      if (o.selendang) s += `<g id="${id}-selendang"><path d="M70 -470 Q130 -320 96 -120 Q70 -300 24 -460Z" fill="${o.selendang}"/></g>`;
    } else {
      s += `<path d="M-64 -262 L64 -262 L72 0 L-72 0Z" fill="${o.bawah || '#FFFFFF'}"/>
        ${o.perhiasan ? `<path d="M-70 -30 L70 -30 L72 0 L-72 0Z" fill="${EMAS}"/>` : ''}
        <path d="M-66 -470 Q0 -490 66 -470 L62 -258 L-62 -258Z" fill="${o.baju || '#3B5BA9'}"/>
        <path d="M-62 -276 L62 -276" stroke="${o.sabuk || EMAS}" stroke-width="12"/>
        ${o.selempang ? `<path d="M-56 -466 L50 -280" stroke="${o.selempang}" stroke-width="16"/>` : ''}`;
    }
    const lengan = (sisi, ekstra = '') => {
      const sx = sisi === 'Ki' ? -1 : 1;
      return `<g id="${id}-lengan${sisi}"><path d="M${62 * sx} -458 Q${96 * sx} -380 ${40 * sx} -340" stroke="${k}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="${36 * sx}" cy="-338" r="14" fill="${k}"/>${ekstra}</g>`;
    };
    s += lengan('Ki', o.tanganKi || '') + lengan('Ka', o.tanganKa || '');
    s += `<rect x="-16" y="-520" width="32" height="56" rx="14" fill="${k}"/>`;
    if (o.perhiasan) s += `<path d="M-40 -470 Q0 -440 40 -470" stroke="${EMAS}" stroke-width="10" fill="none"/>`;
    s += T.kepala(id, o);
    return `<g id="${id}"><g id="${id}-napas">${s}</g></g>`;
  };

  /* ---------- tampak belakang, tinggi ±656 ---------- */
  T.belakang = function (id, o = {}) {
    const k = o.kulit || KULIT, pertapa = o.jubah === 'pertapa';
    const badan = pertapa
      ? `<path d="M-70 -460 Q0 -478 70 -460 L82 0 L-82 0Z" fill="${o.warnaJubah || '#E8902E'}"/><path d="M60 -456 Q-10 -300 -60 -40" stroke="rgba(0,0,0,.14)" stroke-width="12" fill="none"/>`
      : `<path d="M-60 -250 L60 -250 L66 0 L-66 0Z" fill="#FFFFFF"/><path d="M-64 -460 Q0 -476 64 -460 L58 -246 L-58 -246Z" fill="${o.baju || '#3B5BA9'}"/><path d="M-58 -262 L58 -262" stroke="${EMAS}" stroke-width="12"/>`;
    const rambut = o.rambut === 'pendek'
      ? `<circle cx="0" cy="-564" r="60" fill="${GELAP}"/>`
      : `<circle cx="0" cy="-564" r="60" fill="${GELAP}"/><circle cx="0" cy="-630" r="26" fill="${GELAP}"/><path d="M-58 -590 Q0 -612 58 -590" stroke="${EMAS}" stroke-width="10" fill="none"/>`;
    return `<g id="${id}"><g id="${id}-napas">${badan}
      <path d="M-64 -456 Q-84 -380 -74 -300" stroke="${k}" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M64 -456 Q84 -380 74 -300" stroke="${k}" stroke-width="22" fill="none" stroke-linecap="round"/>
      ${o.kain ? `<g id="${id}-kain"><path d="M40 -458 Q150 -450 250 -392 Q190 -404 150 -396 Q200 -360 230 -330 Q140 -360 50 -410Z" fill="${o.kain}"/></g>` : ''}
      <rect x="-16" y="-506" width="32" height="50" rx="14" fill="${k}"/>
      <g id="${id}-kepala"><circle cx="-60" cy="-560" r="11" fill="${k}"/><circle cx="60" cy="-560" r="11" fill="${k}"/>${rambut}</g>
    </g></g>`;
  };

  /* ---------- pejalan tampak samping (menghadap kanan), tinggi ±400 ---------- */
  T.pejalan = function (id, o = {}) {
    const k = o.kulit || KULIT, k2 = o.kulitGelap || '#D29A70';
    return `<g id="${id}"><g id="${id}-loncat">
      <g id="${id}-kakiB"><rect x="-11" y="-150" width="22" height="146" rx="10" fill="${k2}"/></g>
      <g id="${id}-lenganB"><path d="M-6 -290 Q-14 -230 -10 -180" stroke="${k2}" stroke-width="17" fill="none" stroke-linecap="round"/></g>
      <g id="${id}-kakiD"><rect x="-11" y="-150" width="22" height="146" rx="10" fill="${k}"/></g>
      <path d="M-42 -300 Q-48 -200 -40 -140 L40 -140 Q48 -200 42 -300 Q0 -316 -42 -300Z" fill="${o.baju || '#E9C9A0'}"/>
      <path d="M-44 -170 L44 -170 L48 -96 L-48 -96Z" fill="${o.bawah || '#FFFFFF'}"/>
      <g id="${id}-lenganD"><path d="M6 -290 Q14 -230 10 -180" stroke="${k}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="10" cy="-176" r="10" fill="${k}"/></g>
      <g id="${id}-kepala"><circle cx="6" cy="-350" r="46" fill="${k}"/>
        ${o.rambut === 'putih' ? `<path d="M-40 -360 Q-36 -404 6 -398 Q40 -400 48 -372 Q20 -386 -4 -380 Q-30 -376 -40 -340Z" fill="#F4F1EA"/>` : `<path d="M-40 -350 Q-36 -404 6 -398 Q44 -400 50 -366 Q24 -382 -2 -378 Q-30 -372 -40 -330Z" fill="${o.warnaRambut || GELAP}"/>`}
        ${o.serban ? `<path d="M-42 -360 Q-40 -414 8 -416 Q52 -412 52 -368 Q26 -386 -4 -384 Q-30 -380 -42 -360Z" fill="${o.serban}"/>` : ''}
        <circle cx="52" cy="-350" r="8" fill="${k}"/><circle cx="30" cy="-360" r="5" fill="#2A1A12"/>
        ${o.sedih ? '<path d="M26 -326 Q34 -333 40 -326" stroke="#9A3A2A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 -376 L38 -372" stroke="#2A1A12" stroke-width="4" stroke-linecap="round"/>' : '<path d="M26 -330 Q34 -326 40 -332" stroke="#9A3A2A" stroke-width="4" fill="none" stroke-linecap="round"/>'}
      </g>
    </g></g>`;
  };

  /* ---------- kakek bungkuk bertongkat (menghadap kiri, tinggi ±400) ---------- */
  T.kakek = function (id) {
    const k = '#D9A67E', k2 = '#C48F68';
    return `<g id="${id}"><g id="${id}-loncat">
      <g id="${id}-kakiB"><rect x="-12" y="-150" width="22" height="146" rx="10" fill="${k2}"/></g>
      <g id="${id}-kakiD"><rect x="-6" y="-150" width="22" height="146" rx="10" fill="${k}"/></g>
      <path d="M-46 -170 L40 -170 L44 -96 L-50 -96Z" fill="#EDE3D0"/>
      <path d="M50 -160 Q60 -260 0 -320 Q-40 -350 -80 -330 Q-70 -250 -40 -160Z" fill="#C9B48E"/>
      <g id="${id}-tongkat"><path d="M-96 -250 L-120 0" stroke="#7A4A2B" stroke-width="10" stroke-linecap="round"/>
        <path d="M-30 -300 Q-70 -270 -96 -250" stroke="${k}" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="-98" cy="-250" r="10" fill="${k}"/></g>
      <g id="${id}-kepala"><circle cx="-96" cy="-344" r="44" fill="${k}"/>
        <path d="M-66 -370 Q-80 -396 -110 -388 Q-130 -380 -136 -356" stroke="#F4F1EA" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M-128 -330 Q-130 -280 -104 -262 Q-90 -290 -84 -322Z" fill="#F4F1EA"/>
        <circle cx="-138" cy="-344" r="8" fill="${k}"/><path d="M-124 -356 Q-118 -350 -112 -356" stroke="#3A1F14" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M-128 -366 L-110 -370" stroke="#F4F1EA" stroke-width="5" stroke-linecap="round"/>
      </g>
    </g></g>`;
  };

  /* ---------- pertapa duduk bersila (tinggi ±430) ----------
     o: kurus, mataBuka, rambut ('pendek' | 'putih' | 'ikal' = rambut Buddha), janggut:'putih', urna, mangkuk, tanganBumi */
  T.pertapaDuduk = function (id, o = {}) {
    const k = o.kulit || '#D9A67E', j = o.warnaJubah || '#E8902E', ku = o.kurus ? .74 : 1, bw = 96 * ku, sw = 60 * ku;
    let rambut = '';
    if (o.rambut === 'pendek') rambut = `<path d="M-60 -404 Q-52 -456 0 -456 Q52 -456 60 -404 Q38 -428 0 -428 Q-38 -428 -60 -404Z" fill="${GELAP}"/>`;
    if (o.rambut === 'ikal') { rambut = `<path d="M-60 -404 Q-52 -458 0 -458 Q52 -458 60 -404 Q38 -428 0 -428 Q-38 -428 -60 -404Z" fill="#2A1A3A"/><circle cx="0" cy="-468" r="22" fill="#2A1A3A"/>`;
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; rambut += `<circle cx="${Math.cos(a) * 52}" cy="${-420 + Math.sin(a) * 40}" r="9" fill="#3A2A4E"/>`; } }
    if (o.rambut === 'putih') rambut = `<ellipse cx="-56" cy="-400" rx="14" ry="22" fill="#F4F1EA"/><ellipse cx="56" cy="-400" rx="14" ry="22" fill="#F4F1EA"/><path d="M-36 -446 Q0 -458 36 -446" stroke="#F4F1EA" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    const kepalaRx = o.kurus ? 50 : 58;
    const mata = o.mataBuka ? `<ellipse cx="-19" cy="-392" rx="6" ry="8" fill="#2A1A12"/><ellipse cx="19" cy="-392" rx="6" ry="8" fill="#2A1A12"/>`
      : `<path d="M-28 -390 Q-19 -382 -10 -390 M10 -390 Q19 -382 28 -390" stroke="#3A1F14" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const janggut = o.janggut === 'putih' ? `<path d="M-44 -380 Q-40 -300 -8 -262 Q0 -254 8 -262 Q40 -300 44 -380 Q24 -350 0 -350 Q-24 -350 -44 -380Z" fill="#F4F1EA"/>` : '';
    const pipi = o.kurus ? `<path d="M-34 -384 Q-30 -368 -34 -352 M34 -384 Q30 -368 34 -352" stroke="rgba(90,50,30,.35)" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<circle cx="-32" cy="-372" r="9" fill="#F08A80" opacity=".4"/><circle cx="32" cy="-372" r="9" fill="#F08A80" opacity=".4"/>`;
    const tangan = o.tanganBumi
      ? `<ellipse cx="-14" cy="-96" rx="34" ry="18" fill="${k}"/>
         <g id="${id}-lenganKa"><path d="M${sw - 4} -288 Q${bw + 4} -200 22 -104" stroke="${k}" stroke-width="${o.kurus ? 15 : 20}" fill="none" stroke-linecap="round"/></g>
         <g id="${id}-tanganBumi" opacity="0"><path d="M${sw - 4} -288 Q${bw + 30} -170 ${bw + 34} -26" stroke="${k}" stroke-width="${o.kurus ? 15 : 20}" fill="none" stroke-linecap="round"/><ellipse cx="${bw + 36}" cy="-16" rx="17" ry="10" fill="${k}"/></g>`
      : `<ellipse cx="0" cy="-96" rx="${50 * ku}" ry="20" fill="${k}"/>`;
    const mangkuk = o.mangkuk ? `<g id="${id}-mangkuk"><path d="M-46 -110 Q-46 -70 0 -70 Q46 -70 46 -110Z" fill="#8A4A22"/><ellipse cx="0" cy="-110" rx="46" ry="10" fill="#C98A4E"/><ellipse cx="0" cy="-112" rx="38" ry="7" fill="#FFF6E0"/></g>` : '';
    return `<g id="${id}"><circle id="${id}-halo" cx="0" cy="-330" r="190" fill="url(#gHalo)"/><g id="${id}-napas">
      <ellipse cx="0" cy="-46" rx="${o.kurus ? 140 : 160}" ry="50" fill="${j}"/>
      <path d="M${-bw} -60 Q${-bw - 8} -230 ${-sw} -300 Q0 -322 ${sw} -300 Q${bw + 8} -230 ${bw} -60Z" fill="${j}"/>
      <path d="M${-sw} -300 Q10 -200 ${bw - 26} -70" stroke="rgba(0,0,0,.14)" stroke-width="12" fill="none"/>
      <path d="M${sw - 30} -312 Q${sw + 4} -310 ${sw + 10} -272 L${sw + 2} -240 Q${sw - 16} -270 ${sw - 38} -282Z" fill="${k}"/>
      ${tangan}${mangkuk}
      <rect x="${o.kurus ? -11 : -15}" y="-344" width="${o.kurus ? 22 : 30}" height="48" rx="11" fill="${k}"/>
      <g id="${id}-kepala"><ellipse cx="0" cy="-394" rx="${kepalaRx}" ry="58" fill="${k}"/>${rambut}
        <circle cx="${-kepalaRx}" cy="-388" r="10" fill="${k}"/><circle cx="${kepalaRx}" cy="-388" r="10" fill="${k}"/>
        ${o.urna ? '<circle cx="0" cy="-420" r="5" fill="#F7E3B0"/>' : ''}
        <g id="${id}-mata">${mata}</g>${pipi}${janggut}
        <g id="${id}-senyum"><path d="M-11 -364 Q0 -356 11 -364" stroke="#9A3A2A" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        <g id="${id}-sedih" opacity="0"><path d="M-11 -358 Q0 -366 11 -358" stroke="#9A3A2A" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      </g>
    </g></g>`;
  };

  /* ---------- rusa tampak samping (menghadap kanan), tinggi ±280 ---------- */
  T.rusa = function (id, o = {}) {
    const c = o.warna || '#C98A4E', c2 = '#B07840';
    return `<g id="${id}"><g id="${id}-napas">
      <rect x="-62" y="-130" width="14" height="128" rx="6" fill="${c2}"/><rect x="48" y="-130" width="14" height="128" rx="6" fill="${c2}"/>
      <ellipse cx="0" cy="-150" rx="92" ry="44" fill="${c}"/>
      <circle cx="-30" cy="-160" r="7" fill="#F7EBD8"/><circle cx="6" cy="-170" r="6" fill="#F7EBD8"/><circle cx="30" cy="-150" r="7" fill="#F7EBD8"/>
      <path d="M-90 -160 Q-112 -170 -104 -146Z" fill="#F7EBD8"/>
      <rect x="-80" y="-130" width="15" height="128" rx="6" fill="${c}"/><rect x="66" y="-130" width="15" height="128" rx="6" fill="${c}"/>
      <path d="M60 -170 Q80 -220 96 -246 L124 -230 Q104 -200 90 -150Z" fill="${c}"/>
      <g id="${id}-kepala"><ellipse cx="122" cy="-246" rx="36" ry="22" transform="rotate(20 122 -246)" fill="${c}"/>
        <path d="M100 -266 L88 -292 L112 -272Z" fill="${c}"/><circle cx="120" cy="-254" r="4" fill="#2A1A12"/><circle cx="152" cy="-232" r="5" fill="#3A2A1A"/>
        ${o.tanduk ? '<path d="M112 -270 L118 -320 M118 -300 L134 -312 M104 -272 L94 -318 M96 -300 L82 -310" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/>' : ''}</g>
    </g></g>`;
  };

  /* ---------- Buddha berbaring miring (parinirvana), titik (0,0) = tengah bawah alas ---------- */
  T.buddhaBerbaring = function (id) {
    const k = '#D9A67E', j = '#E8902E';
    let ikal = ''; for (let i = 0; i < 7; i++) { const a = Math.PI * 1.08 + i / 6 * Math.PI * .84; ikal += `<circle cx="${-262 + Math.cos(a) * 44}" cy="${-182 + Math.sin(a) * 40}" r="8" fill="#3A2A4E"/>`; }
    return `<g id="${id}">
      <rect x="-330" y="-40" width="660" height="40" rx="10" fill="#B07840"/><rect x="-320" y="-60" width="640" height="26" rx="10" fill="#F2DDB8"/>
      <circle id="${id}-halo" cx="-262" cy="-176" r="120" fill="url(#gHalo)"/>
      <g id="${id}-napas">
        <ellipse cx="-280" cy="-90" rx="70" ry="30" fill="#E58FA8"/>
        <path d="M-210 -150 Q0 -190 250 -126 Q290 -100 262 -60 L-210 -60 Q-240 -100 -210 -150Z" fill="${j}"/>
        <path d="M-180 -140 Q20 -150 240 -100" stroke="rgba(0,0,0,.14)" stroke-width="10" fill="none"/>
        <ellipse cx="276" cy="-74" rx="22" ry="14" fill="${k}"/>
        <path d="M-210 -80 Q-250 -100 -280 -130" stroke="${k}" stroke-width="20" fill="none" stroke-linecap="round"/>
        <g id="${id}-kepala"><circle cx="-262" cy="-176" r="50" fill="${k}"/>
          <path d="M-310 -184 Q-300 -228 -258 -226 Q-218 -222 -214 -184 Q-236 -204 -262 -204 Q-288 -204 -310 -184Z" fill="#2A1A3A"/>${ikal}
          <circle cx="-262" cy="-236" r="16" fill="#2A1A3A"/>
          <path d="M-284 -172 Q-276 -166 -268 -172 M-256 -172 Q-248 -166 -240 -172" stroke="#3A1F14" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-270 -150 Q-262 -144 -254 -150" stroke="#9A3A2A" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="-262" cy="-192" r="4" fill="#F7E3B0"/></g>
      </g></g>`;
  };

  /* ---------- kuda tampak samping (menghadap kanan) ---------- */
  T.kuda = function (id, o = {}) {
    const c = o.warna || '#F7F4EE', c2 = o.warnaGelap || '#DCD6CC', sur = o.surai || '#E8E0D2';
    const kaki = (n, x, w) => `<g id="${id}-k${n}"><rect x="${x - 11}" y="-210" width="22" height="200" rx="10" fill="${w}"/><rect x="${x - 13}" y="-16" width="26" height="16" rx="4" fill="#6A5646"/></g>`;
    return `<g id="${id}"><g id="${id}-loncat">
      <g id="${id}-ekor"><path d="M-146 -262 Q-214 -236 -206 -126 Q-186 -196 -136 -228Z" fill="${sur}"/></g>
      ${kaki(1, 118, c2)}${kaki(3, -92, c2)}
      <ellipse cx="0" cy="-240" rx="152" ry="64" fill="${c}"/>
      <path d="M92 -276 Q130 -350 152 -398 L206 -366 Q176 -300 144 -226Z" fill="${c}"/>
      <g id="${id}-kepala"><ellipse cx="206" cy="-372" rx="58" ry="28" transform="rotate(28 206 -372)" fill="${c}"/>
        <path d="M166 -402 L172 -440 L188 -406Z" fill="${c}"/><circle cx="198" cy="-388" r="5" fill="#2A1A12"/><circle cx="244" cy="-344" r="4" fill="#9A8A7A"/></g>
      <g id="${id}-surai"><path d="M156 -404 Q120 -356 94 -280 Q122 -322 146 -350 Q130 -320 112 -290 Q144 -330 160 -380Z" fill="${sur}"/></g>
      ${o.pelana ? `<path d="M-50 -302 Q0 -322 50 -302 L44 -268 L-44 -268Z" fill="${MERAH}"/><path d="M-48 -272 L46 -272" stroke="${EMAS}" stroke-width="6"/>` : ''}
      ${kaki(2, 96, c)}${kaki(4, -112, c)}
    </g></g>`;
  };

  /* ---------- kereta kuda tampak samping (menghadap kanan) ---------- */
  T.kereta = function (id) {
    let jari = ''; for (let i = 0; i < 8; i++) jari += `<path d="M0 0 L0 -96" stroke="#7A4A2B" stroke-width="8" transform="rotate(${i * 45})"/>`;
    return `<g id="${id}">
      <path d="M150 -196 L340 -226" stroke="#7A4A2B" stroke-width="12" stroke-linecap="round"/>
      <path d="M-150 -310 L132 -310 L150 -150 L-140 -150Z" fill="${MERAH}"/>
      <path d="M-150 -310 L132 -310" stroke="${EMAS}" stroke-width="14"/><path d="M-120 -230 L120 -230" stroke="${EMAS}" stroke-width="6" stroke-dasharray="14 12"/>
      <g transform="translate(-10 -110)"><g id="${id}-roda"><circle r="110" fill="none" stroke="#7A4A2B" stroke-width="16"/>${jari}<circle r="20" fill="${EMAS}"/></g></g>
    </g>`;
  };

  /* ---------- usungan berhias bunga (tanpa jenazah terlihat) ---------- */
  T.usungan = function (id) {
    let bunga = ''; const w = ['#FFFFFF', '#FFD54A', '#FF9DBA', '#FFB45C'];
    for (let i = 0; i < 12; i++) bunga += `<circle cx="${-200 + i * 36}" cy="${-70 - Math.sin(i / 11 * Math.PI) * 38}" r="14" fill="${w[i % 4]}"/>`;
    return `<g id="${id}"><rect x="-250" y="-34" width="500" height="22" rx="8" fill="#8A5A34"/>
      <path d="M-220 -36 Q0 -130 220 -36Z" fill="#F7F1E4"/>${bunga}</g>`;
  };

  /* ---------- kilas balik: angsa kecil dalam gelembung pikiran ---------- */
  T.angsaKecil = function (id) {
    return `<g id="${id}"><ellipse cx="0" cy="-42" rx="80" ry="42" fill="#FFFFFF" stroke="#D8E2E8" stroke-width="3"/>
      <path d="M52 -62 Q90 -96 72 -142 Q62 -170 84 -186" stroke="#FFFFFF" stroke-width="22" fill="none" stroke-linecap="round"/>
      <circle cx="90" cy="-190" r="20" fill="#FFFFFF"/><path d="M106 -195 L140 -186 L106 -177Z" fill="#F28C28"/><circle cx="92" cy="-197" r="4" fill="#2A2A2A"/>
      <g id="${id}-sayap"><path d="M10 -60 Q-30 -122 -96 -104 Q-62 -86 -74 -66 Q-42 -70 -32 -52 Q-10 -58 10 -60Z" fill="#F4F8FA" stroke="#D8E2E8" stroke-width="3"/></g></g>`;
  };

  /* langkah kaki (pejalan/kakek): kaki & lengan berayun selama [t0, t1] */
  T.jalan = function (tl, id, t0, t1, per = .5, deg = 22) {
    tl.set(`#${id}-kakiD`, { rotation: -deg, transformOrigin: '50% 0%' }, t0).set(`#${id}-kakiB`, { rotation: deg, transformOrigin: '50% 0%' }, t0);
    KIT.ulang(tl, `#${id}-kakiD`, t0, t1, { rotation: deg, transformOrigin: '50% 0%' }, per);
    KIT.ulang(tl, `#${id}-kakiB`, t0, t1, { rotation: -deg, transformOrigin: '50% 0%' }, per);
    if (document.getElementById(`${id}-lenganD`)) {
      tl.set(`#${id}-lenganD`, { rotation: deg * .8, transformOrigin: '50% 0%' }, t0);
      KIT.ulang(tl, `#${id}-lenganD`, t0, t1, { rotation: -deg * .8, transformOrigin: '50% 0%' }, per);
    }
    KIT.ulang(tl, `#${id}-loncat`, t0, t1, { y: -8 }, per / 2);
  };
  /* kuda berlari */
  T.lari = function (tl, id, t0, t1, per = .36) {
    [[1, 30], [2, -30], [3, -30], [4, 30]].forEach(([n, d]) => {
      tl.set(`#${id}-k${n}`, { rotation: d, transformOrigin: '50% 0%' }, t0);
      KIT.ulang(tl, `#${id}-k${n}`, t0, t1, { rotation: -d, transformOrigin: '50% 0%' }, per);
    });
    KIT.ulang(tl, `#${id}-loncat`, t0, t1, { y: -16 }, per / 2);
    KIT.ulang(tl, `#${id}-ekor`, t0, t1, { rotation: 14, transformOrigin: '100% 0%' }, per);
    KIT.ulang(tl, `#${id}-kepala`, t0, t1, { rotation: -5, transformOrigin: '0% 100%' }, per);
  };
  /* ganti ekspresi: 'senyum' | 'kaget' | 'sedih' */
  T.ekspresi = function (tl, id, nama, t) {
    ['senyum', 'kaget', 'sedih'].forEach(e => tl.to(`#${id}-${e}`, { opacity: e === nama ? 1 : 0, duration: .15 }, t));
    if (nama === 'kaget') tl.to(`#${id}-alis`, { y: -8, duration: .15 }, t);
    else tl.to(`#${id}-alis`, { y: nama === 'sedih' ? 3 : 0, rotation: 0, duration: .2 }, t);
  };

  window.TOKOH = T;
})();
