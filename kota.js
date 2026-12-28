// Jaringan jalan Kota Namlea dari pelabuhan sampai SPBU, dibaca dari citra satelit Google Maps lalu dipendekkan jadi sekitar 0,58 kali.
// Koordinat dunia: x ke barat, z ke utara. Tinggi mengikuti data ketinggian SRTM 30 m, dikali kira-kira 0,8.
const Kota = (() => {
  const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
  // Sumbu utama: Jl. Dermaga, Jl. Yos Sudarso (boulevard), belok kiri di simpang A. Yani, lalu ke SPBU dan Tatanggo. [x, z, tinggi]
  const UTAMA = [[0, -500, 22], [.7, -493.5, 22.6], [1.1, -487, 23.2], [.6, -480.5, 23.8], [-2.6, -472.3, 24.4], [-9.5, -461.9, 25], [-20.4, -450.3, 25.7], [-34.3, -438.7, 26.5], [-51.4, -427.8, 27.2], [-70, -414.7, 27.9], [-90.1, -402.3, 28.4], [-143.8, -362.3, 29.3], [-168.6, -346.1, 29.8], [-196.7, -326.5, 29.7], [-222, -303, 28], [-252.3, -275.5, 25.2], [-281.8, -253, 22.8], [-300, -238, 22.4], [-297.3, -227, 22.5], [-284.9, -211, 22.6], [-260.1, -185, 22.4], [-238.4, -156.2, 21.8], [-226, -136, 21.4], [-212, -115, 21.1], [-198, -98, 20.6], [-182, -80, 19], [-160, -62, 15.6], [-128, -45, 11.5], [-92, -31, 7.6], [-58, -19.5, 4], [-31, -10.5, 1.5], [-13, -4, .4], [-3, 1, .05], [0, 4, 0]]
  const halus = (p, langkah, lebar) => { // titik rapat berjarak sama, lalu dirata-ratakan supaya tikungannya membulat
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = s[s.length - 1], di = d => { d = Math.max(0, Math.min(L, d)); let i = 1; while (i < p.length - 1 && s[i] < d) i++; const u = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return p[i][0] === undefined ? null : [0, 1, 2].map(k => p[i - 1][k] + (p[i][k] - p[i - 1][k]) * u) }
    const n = Math.ceil(L / langkah), t = []; for (let i = 0; i <= n; i++) { const d = L * i / n, w = Math.min(lebar, d, L - d), a = [0, 0, 0]; let m = 0; for (let q = -4; q <= 4; q++) { const g = 1 - Math.abs(q) / 5, b = di(d + q / 4 * w); for (let k = 0; k < 3; k++) a[k] += b[k] * g; m += g } t.push(a.map(v => v / m)) } return t }
  const utama = halus(UTAMA, 1.5, 11)
  // x sumbu utama sebagai fungsi z; jalannya selalu naik ke utara jadi fungsinya tunggal.
  const cari = z => { let a = 0, b = utama.length - 1; if (z <= utama[0][1]) return [0, 0]; if (z >= utama[b][1]) return [b - 1, 1]; while (b - a > 1) { const m = (a + b) >> 1; utama[m][1] <= z ? a = m : b = m } return [a, (z - utama[a][1]) / (utama[b][1] - utama[a][1])] }
  const x = z => { const [i, u] = cari(z); return utama[i][0] + (utama[i + 1][0] - utama[i][0]) * u }
  // Setengah lebar: dua lajur 3,5 m; boulevard 7,4 m dengan median di tengah.
  const MB = [-471, -249], setengah = z => 3.5 + 3.9 * sm(-486, -472, z) * (1 - sm(-246, -232, z))
  const jln = (n, p, w, k, l = 6, cincin) => cincin ? { n, w, k, cincin, t: p } : ({ n, w, k, t: halus(p, 1.8, l) })
  const S1 = [-91.1, -402, 28.4], S2 = [-196.7, -326.8, 29.7], P = [-300, -238, 22.4], K1 = [-156.5, -501.5, 25.4], K2 = [-263.5, -420.5, 25.6]
  // Bundaran Tugu Tani di ujung timur Jl. A. Yani. R: jari-jari sumbu jalan melingkar.
  const C = [-602.6, -43], R = 12.6, TJ = 20.4, lengan = (x, z) => { const l = Math.hypot(x - C[0], z - C[1]); return [C[0] + (x - C[0]) / l * R, C[1] + (z - C[1]) / l * R, TJ] }
  const JALAN = [
    { n: 'Jl. Yos Sudarso', k: 'utama', t: utama, w: 3.5 },
    jln('Jl. Lintas Barat', [S1, [-113.3, -441.5, 27.4], [-134, -471, 26.4], K1, [-168.7, -519, 24.4], [-180, -536, 23]], 3, 'aspal'),
    jln('Jl. Syaikh M. Al-Khidhir', [K1, [-164.7, -492, 25.7], [-182.1, -474.7, 26.2], [-198.9, -461.8, 26.4], [-216.1, -449, 26.4], [-238.9, -433.5, 26.1], K2, [-284, -406.3, 24.8], [-318, -385, 23.6], [-350, -365, 22.6]], 3, 'aspal'),
    jln('Jl. Lintas Timur', [S2, [-224.1, -366.5, 28.6], [-247.8, -401.1, 26.8], K2, [-283.4, -449.8, 24.2], [-300.3, -471.7, 23], [-316, -494, 22]], 3, 'aspal'),
    jln('Jl. A. Yani', [P, [-322.1, -225.5, 22.5], [-345, -211, 22.7], [-374, -193, 23], [-404, -174, 23.2], [-440, -151, 23.3], [-480, -125.5, 22.7], [-520, -99, 21.8], [-560, -72, 21], lengan(-580, -58.4)], 7.4, 'boulevard'),
    jln('Jl. Raja Ishak Wael', [P, [-308.2, -251, 22.4], [-317.5, -263.1, 22.6], [-331.4, -280.2, 22.4], [-358, -312, 21.8], [-388, -347, 21]], 3.2, 'aspal'),
    jln('Lorong Rahmin', [[-259.5, -185, 22.4], [-239.9, -200, 22.3], [-208.9, -221.5, 22.2], [-185.7, -238.3, 21.6], [-160, -254, 20.4], [-138, -262, 19]], 2.6, 'aspal'),
    jln('Lorong basecamp', [K1, [-146, -508, 24.8], [-132.8, -514.1, 23.8], [-109.3, -528.4, 22], [-103.6, -543.2, 20.6], [-101.8, -575.3, 17.5]], 2, 'tanah'),
    jln('Jalan tanah gapura', [[-21, -450.6, 25.6], [-26.4, -458.6, 25.2], [-26.8, -470, 24.6], [-24.6, -484, 23.8], [-23.4, -500, 22.6], [-23.4, -514, 21.5], [-26, -530, 20.2]], 1.8, 'tanah'),
    jln('Bundaran Tugu Tani', Array.from({ length: 49 }, (_, i) => [C[0] + R * Math.sin(i * Math.PI / 24), C[1] + R * Math.cos(i * Math.PI / 24), TJ]), 4.6, 'bundaran', 0, 1),
    jln('Jl. Mesjid Agung', [lengan(-624, -28), [-645, -14.3, 20.5], [-694.3, 18, 20.8], [-742, 46.6, 21.1], [-774, 65.5, 21.3], [-811.2, 95, 21.5], [-826, 104.2, 21.6], [-842, 110.6, 21.6], [-858, 113.6, 21.7], [-896, 114, 21.7], [-956, 114, 21.6]], 7.4, 'boulevard'),
    jln('Jl. Jend. Sudirman', [lengan(-606.5, -73), [-606.5, -73, 20.7], [-608, -123.6, 21.8], [-612, -160, 22.3], [-620.3, -208, 22.6], [-627, -236, 22.6]], 3.4, 'aspal'),
    jln('Jl. Namlea Samalagi', [lengan(-599, -11), [-598.8, -11, 20.2], [-597.2, 50, 19.8], [-592, 112, 19.4], [-589, 150, 19.2]], 3.4, 'aspal'),
    jln('Jalan perkantoran', [[-608, -123.6, 21.8], [-701, -122, 22], [-781.4, -121, 21.2], [-840, -120.4, 21]], 3, 'aspal'),
    jln('Jl. Kantor', [[-782, -196, 22], [-781.4, -121, 21.2], [-780.5, -40, 21], [-778.5, -12, 21.2], [-774.3, -1, 21.3], [-764, 20, 21.2], [-754.4, 38, 21.1], [-748, 50.2, 21.1]], 3, 'aspal'),
    jln('Jl. Masjid Agung Al Buruj', [[-774.3, -1, 21.3], [-820, -1, 21.4], [-875.9, -1, 21.6], [-896.7, -1, 21.6], [-956, -1, 21.6]], 7.4, 'boulevard'),
    jln('Jl. Jaksa Agung R. Soeprapto', [[-896, 114, 21.7], [-896.4, 60, 21.7], [-896.7, -1, 21.6]], 3.6, 'aspal')]
  JALAN[0].t.forEach(q => q.push(setengah(q[1])))
  // Tempat di tepi jalan. v = 0 di muka bangunan dan mengarah ke jalan, u menyusuri jalan. s: 1 sisi kiri arah jalan, -1 sisi kanan. rata: [u0, u1, v0, v1] halaman datar.
  const lot = (j, x, z, s, w, rata) => { const t = JALAN[j].t, q = t.reduce((a, b) => Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a), i = t.indexOf(q), a = t[Math.max(0, i - 3)], b = t[Math.min(t.length - 1, i + 3)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * s, (b[0] - a[0]) / L * s]; return rangka(q[0] - n[0] * w, q[1] - n[1] * w, Math.atan2(n[0], n[1]), q[2] + .02, rata, w - (q[3] || JALAN[j].w)) }
  const rangka = (X, Z, a, y, rata, tepi) => { const c = Math.cos(a), s = Math.sin(a); return { x: X, z: Z, a, y, rata, tepi, t: (u, v) => [X + u * c + v * s, Z - u * s + v * c], balik: (x, z) => { const p = x - X, q = z - Z; return [p * c - q * s, p * s + q * c] } } }
  const KIBLAT = Math.atan2(.93, .367) // 291,5 derajat dari Namlea
  const LOT = { ion: lot(4, -441, -122, 1, 28, [-17, 33, -27, 19]), citra: lot(0, -152.7, -370, -1, 25, [-14, 15, -19, 16]), ikhwan: lot(0, -192, -294.2, 1, 35, [-19, 19, -14, 26]), buruuj: rangka(-806, 43, KIBLAT + Math.PI, 21.6, [-25, 27, -24, 84], 84) }
  LOT.masjid = rangka(...LOT.ikhwan.t(-1, 0), KIBLAT + Math.PI, LOT.ikhwan.y, null, 0) // Al Ikhwan: bangunannya menghadap kiblat, halamannya menghadap jalan
  const RATA = [LOT.ion, LOT.citra, LOT.ikhwan, LOT.buruuj], lotDi = (x, z) => { let b = 99, o = null; for (const l of RATA) { const [u, v] = l.balik(x, z), [a, c, d, e] = l.rata, q = Math.max(a - u, u - c, d - v, v - e); if (q < b) { b = q; o = l } } return [b, o] }
  // Ruas dibagi per petak 24 m supaya pencarian jarak cepat.
  const SEL = 24, petak = new Map(), ruas = []
  JALAN.forEach((j, J) => { for (let i = 1; i < j.t.length; i++) { const a = j.t[i - 1], b = j.t[i], r = { a, b, j, J, w0: a[3] || j.w, w1: b[3] || j.w, awal: i == 1 && !j.cincin, akhir: i == j.t.length - 1 && !j.cincin }; ruas.push(r); for (let p = Math.floor((Math.min(a[0], b[0]) - 32) / SEL); p <= Math.floor((Math.max(a[0], b[0]) + 32) / SEL); p++) for (let q = Math.floor((Math.min(a[1], b[1]) - 32) / SEL); q <= Math.floor((Math.max(a[1], b[1]) + 32) / SEL); q++) { const k = p * 1000 + q + 5e5; petak.has(k) ? petak.get(k).push(r) : petak.set(k, [r]) } } })
  // Jarak titik ke tiap jalan: [jarak ke tepi, tinggi, jarak ke sumbu, setengah lebar, jalan]. Ujung jalan datar, bukan setengah lingkaran.
  const KOSONG = [99, 0, 99, 3.5, null], dapat = []
  const semua = (X, Z) => { dapat.length = 0; const l = petak.get(Math.floor(X / SEL) * 1000 + Math.floor(Z / SEL) + 5e5); if (!l) return dapat
    for (const r of l) { const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L2 = dx * dx + dz * dz || 1, p = ((X - r.a[0]) * dx + (Z - r.a[1]) * dz) / L2, u = Math.max(0, Math.min(1, p)), d = Math.hypot(X - r.a[0] - dx * u, Z - r.a[1] - dz * u), w = r.w0 + (r.w1 - r.w0) * u; let e = d - w; if ((p < 0 && r.awal) || (p > 1 && r.akhir)) { const lw = (p < 0 ? -p : p - 1) * Math.sqrt(L2), sm = Math.abs((X - r.a[0]) * dz - (Z - r.a[1]) * dx) / Math.sqrt(L2) - w; e = sm > 0 ? Math.hypot(sm, lw) : lw }
      const o = dapat[dapat.length - 1]; if (o && o[4] == r.j) { if (e < o[0]) { o[0] = e; o[1] = r.a[2] + (r.b[2] - r.a[2]) * u; o[2] = d; o[3] = w } } else dapat.push([e, r.a[2] + (r.b[2] - r.a[2]) * u, d, w, r.j]) } return dapat }
  // Jalan terdekat; di persimpangan tingginya dipadukan supaya tidak ada undakan.
  const jalan = (X, Z) => { const l = semua(X, Z); let o = KOSONG; for (const q of l) if (q[0] < o[0]) o = q; if (l.length < 2 || o[0] > 6) return o === KOSONG ? KOSONG : o.slice(); let a = 0, b = 0; for (const q of l) { if (q[0] > 6) continue; const w = (1 - Math.max(-4, q[0]) / 6) ** 3; a += q[1] * w; b += w } o = o.slice(); o[1] = a / b; return o }
  // Tepi seluruh aspal sebagai satu bentuk; sudut persimpangan membulat (jari-jari sekitar 5 m).
  const padu = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4 }
  const tepiAspal = (X, Z, tambahan = 99) => { let v = tambahan, n = tambahan < 90 ? 1 : 0; for (const q of semua(X, Z)) if (q[4].k != 'tanah') v = n++ ? padu(v, q[0], 6) : q[0]; return v }, tepiTanah = (X, Z) => { let v = 99; for (const q of semua(X, Z)) if (q[4].k == 'tanah') v = Math.min(v, q[0]); return v }
  // Medan: tinggi tanah dirata-rata dari titik di sekitarnya (jalan, pantai, halaman).
  const titik = [], tambah = l => titik.push(...l)
  for (const j of JALAN) j.t.forEach((q, i) => { if (i % 9 == 4) titik.push([q[0], q[1], q[2]]) })
  tambah([[0, 0, 0], [40, -20, 0], [70, -45, .5], [-4, -40, 1], [30, -66, 2], [0, -96, 3], [-60, -80, 7], [60, -96, 4], [66, -160, 8], [20, -170, 8], [-60, -130, 11], [-110, -110, 14], [-140, -180, 18], [-80, -220, 17], [0, -260, 14], [80, -260, 10], [-100, -320, 24], [-20, -360, 21], [70, -360, 12], [40, -430, 17], [120, -330, 6], [130, -430, 5], [150, -220, 7], [150, -100, 4], [-300, -150, 20], [-400, -100, 17], [-330, -60, 13], [-240, -40, 11], [-180, -20, 6], [-120, 10, 2], [-420, -260, 21], [-420, -420, 20], [-380, -500, 19], [-230, -500, 23], [-250, -340, 28], [-300, -320, 23]])
  // Medan di timur, dari ketinggian SRTM di titik yang sama.
  tambah([[-394.1, -214.9, 23.3], [-347.4, -219.8, 22.6], [-476.5, -232.7, 23.3], [-443.9, -362.1, 23.5], [-625.9, -200.4, 22.7], [-664.8, -362.1, 22.6], [-736.4, -136.1, 21.5], [-866.4, -233, 20.6], [-801.4, -362, 22.6], [-885.8, -123, 20.6], [-801.4, -38.7, 20.6], [-937.8, -38.7, 21.9], [-976.8, 116.6, 22.6], [-898.8, 220, 19.5], [-703.8, 155.4, 21], [-599.8, 90.7, 20], [-586.8, 220, 19.8], [-476.4, -6.3, 19.8], [-379, 90.7, 19.8], [-346.4, -38.7, 21.5], [-476.4, 155.4, 19.4], [-768.8, 285, 19.4], [-508.8, 285, 19.2], [-1061, 26, 22.4], [-1029, -232.7, 23], [-540, -170, 22.6], [-680, -60, 20.8], [-660, 70, 20.2], [-540, 0, 20]])
  const medan = (X, Z) => { let a = 0, b = 0; for (const t of titik) { const d = (X - t[0]) ** 2 + (Z - t[1]) ** 2 + 90, w = 1 / (d * d); a += w * t[2]; b += w } return a / b }
  // Warna rumput dan tanah kering, dipakai bersama di kota dan pelabuhan.
  const warna = (c, t, x, z, n) => { c.set('#5f7a35').lerp(t.set(n > 0 ? '#8a9150' : '#6d8343'), .7); const pk = .45 * sm(.2, 1.3, Math.sin(x * .045 + 1) + Math.sin(z * .06 - x * .02)); c.lerp(t.set('#9a7f5a'), pk); return pk }
  // Garis lajur: geser ke kiri arah jalan (lalu lintas kiri).
  const geser = (l, d) => l.map((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, o = typeof d == 'function' ? d(q) : d; return [q[0] + dz / L * o, q[1] - dx / L * o] })
  const lajur = z => setengah(z) > 5 ? 4.3 : 1.7
  // Bukaan median di dua persimpangan, supaya truk bisa menyeberang.
  const BUKA = [[-91.1, -402], [-196.7, -326.8]], bukaan = (X, Z) => BUKA.some(b => Math.hypot(X - b[0], Z - b[1]) < 8.5)
  const median = (X, Z) => { const r = jalan(X, Z); return !!r[4] && r[2] < .95 && ((r[4].k == 'utama' && Z > MB[0] && Z < MB[1] && !bukaan(X, Z)) || (r[4].k == 'boulevard' && Math.hypot(X - P[0], Z - P[1]) > 17 && Math.hypot(X - C[0], Z - C[1]) > 25 && semua(X, Z).every(q => q[4] == r[4] || q[0] > 6.5) && !(Math.abs(X + 868) < 5 && Z < 10))) }
  return { warna, C, R, TJ, LOT, RATA, lotDi, KIBLAT, semua, tepiAspal, tepiTanah, padu, UTAMA, utama, x, setengah, JALAN, jalan, medan, tambah, geser, lajur, bukaan, median, MB, S1, S2, K1, K2, P, halus, sm }
})()
