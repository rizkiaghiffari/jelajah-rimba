/* Suara adzan: rekaman muazin, berkumandang utuh dari semua masjid begitu waktu sholat masuk. Subuh memakai rekaman khusus Subuh.
   Jelas di dekat masjid, mengecil dan meredup kalau menjauh, lalu hilang. Rekamannya dimuat hanya kalau diperlukan, lalu dilepas lagi. */
const Adzan = (() => {
  const { hypot, min, max, sin, cos, exp } = Math, LAJU = .25, JAUH = 450
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) }
  // Lama tiap rekaman dalam detik. f: Madinah, khusus Subuh; a: Madinah; b: Mekah; c: Mesir; d: Misyari Rasyid.
  const LAMA = { f: 190.8, a: 170.4, b: 111.8, c: 169.2, d: 155 }, MAGRIB = { a: 'b', b: 'b', c: 'd', d: 'd' }, rekaman = (k, n) => n == 'Subuh' ? 'f' : n == 'Magrib' ? MAGRIB[k] : k
  // Iqamah setelah adzan yang paling lama selesai, dalam menit permainan. Waktu Magrib pendek, jadi memakai rekaman yang lebih singkat.
  const iqamah = n => n == 'Subuh' ? 50 : n == 'Magrib' ? 41 : 45
  // Semua masjid di peta. Yang berdekatan mendapat nada yang berbeda.
  let M = null; const semua = () => { if (M) return M; M = Landmark.DAFTAR.filter(q => q.ikon == 'masjid').map((q, i) => ({ n: q.n, x: q.x, z: q.z, i })); for (const m of M) { const d = M.filter(q => q.k).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z)), l = ['a', 'b', 'c', 'd'].filter(k => !d.slice(0, 3).some(q => q.k == k)); m.k = l[m.i % l.length]; m.lambat = [0, 3.3, 1.5, 5, 2.4][m.i % 5] } return M }
  // Berkas suara: disisipkan sebagai skrip, jadi tetap jalan di tempat yang melarang pengambilan berkas lain.
  const mentah = {}, SUARA = {}, minta = (k, C) => { if (SUARA[k] !== undefined) return; if (!mentah[k]) { if (mentah[k] === undefined) { mentah[k] = null; const s = document.createElement('script'); s.src = `adzan-${k}.js`; s.onerror = () => { mentah[k] = undefined; s.remove() }; document.head.append(s) } return } SUARA[k] = null; const b = atob(mentah[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); 
    // Dibuka pada laju rendah supaya hemat memori; rekamannya memang tidak bernada lebih tinggi dari itu.
    let D = C; for (const r of [16000, 22050]) try { D = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, r); break } catch (e) { } D.decodeAudioData(u.buffer, q => { SUARA[k] = q; mentah[k] = 1 }, () => { SUARA[k] = undefined; mentah[k] = undefined }) }
  const buang = () => { for (const k in SUARA) if (SUARA[k] && ![...aktif.values()].some(v => v.k == k && !v.usai)) { delete SUARA[k]; delete mentah[k] } }
  const isi = (k, s) => { mentah[k] = s }

  const aktif = new Map(); let lalu = null
  const putus = v => { if (v.src) { try { v.src.onended = null; v.src.stop() } catch (e) { } v.src = null } }, lepas = v => { putus(v); if (v.g) { v.g.disconnect(); v.pan && v.pan.disconnect(); v.g = null } }
  const pasang = (v, au) => { const C = au.C, g = v.g = C.createGain(), f = v.f = C.createBiquadFilter(), h = C.createBiquadFilter(); f.type = 'lowpass'; h.type = 'highpass'; h.frequency.value = 230; g.gain.value = 0; h.connect(f); f.connect(g); v.masuk = h
    // Pantulan bangunan: makin jauh makin menggema.
    const d = C.createDelay(1), u = v.gema = C.createGain(), b = C.createGain(); d.delayTime.value = .19 + .05 * (v.m.i % 3); b.gain.value = .32; u.gain.value = .1; f.connect(d); d.connect(b); b.connect(d); d.connect(u); u.connect(g); let akhir = g; if (C.createStereoPanner) { v.pan = C.createStereoPanner(); g.connect(v.pan); akhir = v.pan } akhir.connect(au.out) }
  // k: { menit, p: letak telinga, kam: kamera, sholat: daftar waktu, au, nyala, dalam: 0 di luar, 1 di dalam ruangan, .5 di mobil, masjid: berada di dalam masjid }
  // v.i: -1 berarti belum diputar sejak dimuat atau jamnya dilompati.
  const tick = (dt, k) => { const m = k.menit, dm = lalu == null ? 0 : m - lalu, ngebut = dm > dt * LAJU * 5 + .02; lalu = m
    const hari = Math.floor(m / 1440) * 1440; for (const q of semua()) { const d = hypot(q.x - k.p.x, q.z - k.p.z); let v = aktif.get(q); if (d > JAUH + 25) { if (v) { lepas(v); aktif.delete(q); buang() } continue }
      if (!v) { for (const [n, j] of k.sholat) { const t = (m - hari - j * 60) / LAJU - q.lambat; const kk = rekaman(q.k, n); if (t > -1 && t < LAMA[kk]) { v = { m: q, k: kk, t0: hari + j * 60, t, i: -1 }; aktif.set(q, v) } } if (!v) continue }
      const total = LAMA[v.k], jm = (m - v.t0) / LAJU - q.lambat
      // Jam yang dipercepat (menunggu atau tidur) melompati suaranya; selebihnya suara berjalan menurut detik nyata.
      if (m < v.t0 - 1) { lepas(v); aktif.delete(q); continue } if (ngebut || jm > v.t + 9) { if (jm > v.t) { v.t = jm; putus(v); v.i = -1 } } else v.t += dt
      if (v.t > total + 1.5) { if (!v.usai) { lepas(v); v.usai = 1; buang() } if (m - v.t0 > 60) aktif.delete(q); continue }
      const au = k.au; if (!au || !k.nyala) { if (v.g) { lepas(v); v.i = -1 } continue } if (d < JAUH) minta(v.k, au.C); const B = SUARA[v.k]; if (!B) continue; if (!v.g) pasang(v, au)
      const kr = k.masjid && d < 40 ? .6 : k.dalam, dekat = 1 / (1 + max(0, d - 16) / 42) * (1 - sm(150, JAUH, d)), T = au.C.currentTime, V = ngebut ? 0 : dekat * (1 - .62 * kr) * 1.15
      v.g.gain.setTargetAtTime(V, T, .18); v.f.frequency.setTargetAtTime((1100 + 6200 * exp(-d / 110)) * (1 - .62 * kr), T, .2); v.gema.gain.setTargetAtTime(.08 + .5 * sm(20, 260, d), T, .3); v.V = V
      if (v.pan) { const e = k.kam.matrixWorld.elements, x = (q.x - k.p.x) * e[0] + (q.z - k.p.z) * e[2]; v.pan.pan.setTargetAtTime(cl(x / max(d, 25), -1, 1) * .75, T, .15) }
      if (v.i && v.t >= 0) { putus(v); const s = v.src = au.C.createBufferSource(); v.i = 0; s.buffer = B; s.connect(v.masuk); s.start(0, min(v.t, B.duration - .01)); s.onended = () => { if (v.src == s) v.src = null } } } }
  return { tick, isi, get aktif() { return [...aktif.values()].filter(v => !v.usai) }, get semua() { return semua() }, diam() { for (const v of aktif.values()) lepas(v); aktif.clear(); lalu = null }, iqamah, LAMA }
})()
