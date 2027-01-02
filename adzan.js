/* Suara adzan: berkumandang dari semua masjid begitu waktu sholat masuk. Tiap masjid punya nada, tinggi suara, dan saat mulai sendiri.
   Jelas di dekat masjid, mengecil dan meredup kalau menjauh, lalu hilang. Suaranya buatan komputer; dimuat hanya kalau diperlukan. */
const Adzan = (() => {
  const { hypot, min, max, sin, cos, exp } = Math, LAJU = .25, JAUH = 450, NAMA = ['tak1', 'tak2', 'sy1a', 'sy1b', 'sy2a', 'sy2b', 'sha', 'shb', 'faa', 'fab', 'sub', 'tah']
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) }
  // Letak tiap kalimat di berkas suaranya: [mulai, lama] dalam detik.
  const P = { a: [[0, 9.63], [9.78, 10.18], [20.11, 8.54], [28.8, 9.09], [38.04, 10.225], [48.415, 10.625], [59.19, 6.975], [66.315, 7.425], [73.89, 7.235], [81.275, 6.785], [88.21, 7.625], [95.985, 7.37]], b: [[0, 9.93], [10.08, 10.28], [20.51, 8.84], [29.5, 9.24], [38.89, 10.425], [49.465, 10.725], [60.34, 7.175], [67.665, 7.475], [75.29, 7.285], [82.725, 6.985], [89.86, 7.625], [97.635, 7.37]], c: [[0, 9.68], [9.83, 10.28], [20.26, 8.59], [29, 9.09], [38.24, 10.225], [48.615, 10.625], [59.39, 6.975], [66.515, 7.425], [74.09, 7.235], [81.475, 6.785], [88.41, 7.625], [96.185, 7.37]] }
  const BIASA = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 11], SUBUH = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 0, 11], suku = (k, s) => { let t = 0; return (s ? SUBUH : BIASA).map(i => { const [a, l] = P[k][i], q = { a, l, t }; t += l + (i == 0 || i == 10 ? 1.1 : 1.6); return q }) }
  const susunan = {}, daftar = (k, s) => susunan[k + s] || (susunan[k + s] = suku(k, s))
  // Semua masjid di peta. Yang berdekatan mendapat nada yang berbeda.
  let M = null; const semua = () => { if (M) return M; M = Landmark.DAFTAR.filter(q => q.ikon == 'masjid').map((q, i) => ({ n: q.n, x: q.x, z: q.z, i })); for (const m of M) { const d = M.filter(q => q.k).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z)), l = ['a', 'b', 'c'].filter(k => !d.slice(0, 2).some(q => q.k == k)); m.k = l[m.i % l.length]; m.cepat = [.965, 1.02, .99, 1.045][m.i % 4]; m.lambat = [0, 1.1, .5, 1.7, .8][m.i % 5] } return M }
  // Berkas suara: disisipkan sebagai skrip, jadi tetap jalan di tempat yang melarang pengambilan berkas lain.
  const mentah = {}, SUARA = {}, minta = (k, C) => { if (SUARA[k] !== undefined) return; if (!mentah[k]) { if (mentah[k] === undefined) { mentah[k] = null; const s = document.createElement('script'); s.src = `adzan-${k}.js`; s.onerror = () => { mentah[k] = undefined; s.remove() }; document.head.append(s) } return } SUARA[k] = null; const b = atob(mentah[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); C.decodeAudioData(u.buffer, q => { SUARA[k] = q; mentah[k] = 1 }, () => { SUARA[k] = undefined; mentah[k] = undefined }) }
  const isi = (k, s) => { mentah[k] = s }

  const aktif = new Map(); let lalu = null
  const putus = v => { if (v.src) { try { v.src.onended = null; v.src.stop() } catch (e) { } v.src = null } }, lepas = v => { putus(v); if (v.g) { v.g.disconnect(); v.pan && v.pan.disconnect(); v.g = null } }
  const pasang = (v, au) => { const C = au.C, g = v.g = C.createGain(), f = v.f = C.createBiquadFilter(), h = C.createBiquadFilter(); f.type = 'lowpass'; h.type = 'highpass'; h.frequency.value = 230; g.gain.value = 0; h.connect(f); f.connect(g); v.masuk = h
    // Pantulan bangunan: makin jauh makin menggema.
    const d = C.createDelay(1), u = v.gema = C.createGain(), b = C.createGain(); d.delayTime.value = .19 + .05 * (v.m.i % 3); b.gain.value = .32; u.gain.value = .1; f.connect(d); d.connect(b); b.connect(d); d.connect(u); u.connect(g); let akhir = g; if (C.createStereoPanner) { v.pan = C.createStereoPanner(); g.connect(v.pan); akhir = v.pan } akhir.connect(au.out) }
  // k: { menit, p: letak telinga, kam: kamera, sholat: daftar waktu, au, nyala, dalam: 0 di luar, 1 di dalam ruangan, .5 di mobil, masjid: berada di dalam masjid }
  const tick = (dt, k) => { const m = k.menit, dm = lalu == null ? 0 : m - lalu, ngebut = dm > dt * LAJU * 5 + .02; lalu = m
    const hari = Math.floor(m / 1440) * 1440; for (const q of semua()) { const d = hypot(q.x - k.p.x, q.z - k.p.z); let v = aktif.get(q); if (d > JAUH + 25) { if (v) { lepas(v); aktif.delete(q) } continue }
      if (!v) { for (const [n, j] of k.sholat) { const t = (m - hari - j * 60) / LAJU - q.lambat; if (t > -1 && t < 125) { v = { m: q, s: n == 'Subuh' ? 1 : 0, t0: hari + j * 60, t, i: -1 }; aktif.set(q, v) } } if (!v) continue }
      const L = daftar(q.k, v.s), total = L[L.length - 1].t + L[L.length - 1].l, jm = ((m - v.t0) / LAJU - q.lambat) * q.cepat
      // Jam yang dipercepat (menunggu atau tidur) melompati suaranya; selebihnya suara berjalan menurut detik nyata.
      if (m < v.t0 - 1) { lepas(v); aktif.delete(q); continue } if (ngebut || jm > v.t + 9) { if (jm > v.t) { v.t = jm; putus(v); v.i = -1 } } else v.t += dt * q.cepat
      if (v.t > total + 1.5) { if (!v.usai) { lepas(v); v.usai = 1 } if (m - v.t0 > 45) aktif.delete(q); continue }
      const au = k.au; if (!au || !k.nyala) { if (v.g) { lepas(v); v.i = -1 } continue } if (d < JAUH) minta(q.k, au.C); const B = SUARA[q.k]; if (!B) continue; if (!v.g) pasang(v, au)
      const kr = k.masjid && d < 40 ? .6 : k.dalam, dekat = 1 / (1 + max(0, d - 16) / 42) * (1 - sm(150, JAUH, d)), T = au.C.currentTime, V = ngebut ? 0 : dekat * (1 - .62 * kr) * 1.15
      v.g.gain.setTargetAtTime(V, T, .18); v.f.frequency.setTargetAtTime((1100 + 6200 * exp(-d / 110)) * (1 - .62 * kr), T, .2); v.gema.gain.setTargetAtTime(.08 + .5 * sm(20, 260, d), T, .3); v.V = V
      if (v.pan) { const e = k.kam.matrixWorld.elements, x = (q.x - k.p.x) * e[0] + (q.z - k.p.z) * e[2]; v.pan.pan.setTargetAtTime(cl(x / max(d, 25), -1, 1) * .75, T, .15) }
      let i = -1; for (let n = 0; n < L.length; n++) if (v.t >= L[n].t && v.t < L[n].t + L[n].l - .05) i = n
      if (i != v.i) { if (i >= 0) { putus(v); const s = v.src = au.C.createBufferSource(), o = max(0, v.t - L[i].t); s.buffer = B; s.playbackRate.value = q.cepat; s.connect(v.masuk); s.start(0, L[i].a + o, L[i].l - o); s.onended = () => { if (v.src == s) v.src = null } } v.i = i } } }
  return { tick, isi, get aktif() { return [...aktif.values()].filter(v => !v.usai) }, get semua() { return semua() }, diam() { for (const v of aktif.values()) lepas(v); aktif.clear(); lalu = null }, iqamah: () => 29, LAMA: 27 }
})()
