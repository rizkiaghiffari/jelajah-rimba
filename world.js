// Dunia: bentuk tanah, batu, semak, pohon, sungai, dan perkemahan. Satuan meter, truk maju ke +z.
// Letak imajiner: kaki utara Bukit Tatanggo, Namlea, Pulau Buru. Utara = +z, barat = +x, timur = -x; jalur lama ke utara (z > 4), jalan kota ke selatan (z < 4) lewat sisi timur bukit sampai pelabuhan.
const World = (() => {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
  const band = (a, b, z, e = 6) => sm(a - e, a, z) * (1 - sm(b, b + e, z))
  const END = 726, START = 4
  const CAMPS = [{ z: 250, n: 'Tepi Danau', d: 'dermaga kayu dan air tenang' }, { z: 436, n: 'Hutan Kayu Putih', d: 'batang pucat, dengan meja piknik' }, { z: 690, n: 'Bukit Pandang', d: 'paling tinggi, menghadap lembah' }]
  const { LAUT, DARAT } = Pel, LAHAN = { x0: 15, x1: 82, z0: -48, z1: 13 }
  // Jembatan kayu: pusat, setengah panjang jurang, dan setengah lebar lantai.
  const BRIDGES = [{ z: 384, H: 9, w: 2.25 }, { z: 602, H: 13, w: 2.1 }], LOGS = [[546, .15, .1], [553, .19, -.12], [561, .16, .06]]
  let fx = 0; const near0 = z => CAMPS.reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a)
  const posX = () => fx, fokus = x => { fx = x }, diUtara = (x, z) => x < (z < 800 ? -240 : -80), near = (z, x = fx) => z > -8 && !diUtara(x, z) ? near0(z) : Pel.PARKIR.reduce((a, b) => Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)
  // Tanah yang digambar rapat, jadi bisa diinjak Ray. Jauh dari jalan hanya ada lembar renggang.
  let petakAda = null; const tapak = (x, z) => z > -22 && !diUtara(x, z) ? Math.abs(x) < 120 && z < 712 : z < -1400 && z > -1968 && x > -782 && x < -124 || !petakAda || petakAda(x, z)
  // Permukaan air di titik ini: laut, danau, sungai, atau air di bawah jembatan. null kalau daratan.
  const airDi = (x, z) => { if (Pelni.badan(x, z) || Cantika.badan(x, z) || DanauRana.badan(x, z)) return null; let y = LAUT; if (z > -8 && !diUtara(x, z)) { const b = BRIDGES.find(b => Math.abs(b.z - z) < b.H); if (b) y = rise(b.z) - 2.95; else if (z > 164 && z < 180) y = base(cx(172), 172) + .34; else if (z > 226 && z < 278 && x > -73 && x < -11) y = .12; else return null } else if (dek(x, z) !== null) return null; return base(x, z) < y - .12 ? y : null }
  const win = (a, b, z, e) => sm(a - e, a, z) * (1 - sm(b, b + e, z))
  const level = z => Math.max(win(238, 262, z, 16), win(362, 454, z, 16), win(582, 624, z, 16), win(672, 800, z, 16))
  const rise = z => .5 * sm(222, 238, z) + 1.6 * sm(266, 298, z) + 3.4 * sm(562, 590, z) + 1.6 * sm(626, 668, z)
  // Garis tengah jalur.
  const selatan = z => Kota.x(z)
  const cx = z => { if (z < 4) return selatan(z); const k = sm(6, 40, z) * (1 - sm(205, 238, z)) + .55 * sm(266, 300, z) * (1 - sm(326, 366, z)) + .6 * sm(456, 490, z) * (1 - sm(540, 584, z)) + .3 * sm(622, 640, z) * (1 - sm(648, 672, z)); return k * (8 * Math.sin(z / 27) + 4 * Math.sin(z / 14 + 1)) }
  const rocks = [], cell = new Map(), key = (x, z) => Math.floor(x / 2) + ',' + Math.floor(z / 2)
  const addRock = (x, z, r, h) => {
    const k = { x, z, r, h, a: rnd() * 6, s: .8 + rnd() * .4 }
    rocks.push(k)
    for (let i = Math.floor((x - r) / 2); i <= Math.floor((x + r) / 2); i++) for (let j = Math.floor((z - r) / 2); j <= Math.floor((z + r) / 2); j++) {
      const q = i + ',' + j; if (!cell.has(q)) cell.set(q, []); cell.get(q).push(k)
    }
  }
  const field = (a, b, n, lo, hi) => { for (let i = 0; i < n; i++) { const z = a + rnd() * (b - a), h = lo + rnd() * (hi - lo); addRock(cx(z) + (rnd() - .5) * 9, z, h * 1.5 + .2 + rnd() * .25, h) } }
  field(74, 112, 74, .07, .27); field(166, 178, 26, .05, .16); field(190, 216, 30, .06, .22); field(628, 660, 44, .06, .22)
  // Celah aman di antara lubang dan batu besar: [z, geseran dari garis tengah].
  const GAPS = [[306, -1.6], [319, 1.5], [332, -1.2], [345, 1.4], [478, 1.8], [493, -1.7], [508, 1.6], [523, -1.4], [537, .8]]
  const holes = [], boulders = []
  for (const [z, g] of GAPS) for (const sd of [-1, 1]) {
    if (z < 400) { let u = g + sd * 1.75; for (let i = 0; i < 2; i++) { const q = 1 + rnd() * .35; u += sd * q; if (Math.abs(u) < 6) holes.push({ x: cx(z) + u, z: z + (rnd() - .5) * 1.6, r: q, d: .34 + rnd() * .14, hit: false }); u += sd * (q + .25) } }
    else { let u = g + sd * 2.45; for (let i = 0; i < 2; i++) { const q = .95 + rnd() * .55; u += sd * q; boulders.push({ x: cx(z) + u, z: z + (rnd() - .5) * 1.4, r: q, a: rnd() * 6, big: true }); u += sd * (q + .5) } }
  }
  const gap = z => { let a = [z - 1, 0], b = [z + 1, 0]; for (const [q, u] of [[290, 0], ...GAPS.slice(0, 4), [360, 0], [464, 0], ...GAPS.slice(4), [548, 0]]) { if (q <= z) a = [q, u]; else { b = [q, u]; break } } return a[1] + (b[1] - a[1]) * sm(a[0], b[0], z) }
  // Bukit Tatanggo, di barat laut SPBU.
  // Letak dan bentuknya dari citra satelit: puncak bundar di ujung tenggara, punggung memanjang ke barat laut, lereng selatan yang tergerus curam ke jalan, dan tangga naik dari timur.
  const BUKIT = { x: -426, z: -548, h: 28, y: 21, tz: -541, x0: -482, x1: -433, px: 85, pz: 128 }
  const bukit = (x, z) => {
    const dx = x - BUKIT.x, dz = z - BUKIT.z; if (dx < -75 || dx > 165 || dz < -85 || dz > 205) return 0
    const u = Math.max(0, Math.min(1, (dx * BUKIT.px + dz * BUKIT.pz) / (BUKIT.px ** 2 + BUKIT.pz ** 2))), d = Math.hypot(dx - BUKIT.px * u, dz - BUKIT.pz * u), H = BUKIT.h * (1 - .5 * sm(.12, .5, u) - .12 * sm(.6, 1, u)) + 1.6 * Math.sin(u * 9) * sm(.2, .5, u)
    let y = H * (1 - sm(5 + 3 * u, 60 - 6 * u, d)); if (d > 9) y *= 1 + .07 * Math.sin(Math.atan2(dz, dx) * 9 + 1.3 * Math.sin(d * .09)) * sm(9, 26, d) * (dz < -8 ? 1.7 : .8)
    const t = (x - BUKIT.x0) / (BUKIT.x1 - BUKIT.x0); return t > 1 ? y : y + (BUKIT.h * Math.max(0, t) - y) * (1 - sm(1.6, 7, Math.abs(z - BUKIT.tz)))
  }
  const kaki = (x, z) => { const dx = x - BUKIT.x, dz = z - BUKIT.z, u = Math.max(0, Math.min(1, (dx * BUKIT.px + dz * BUKIT.pz) / (BUKIT.px ** 2 + BUKIT.pz ** 2))); return 1 - sm(60, 92, Math.hypot(dx - BUKIT.px * u, dz - BUKIT.pz * u)) }
  // Jarak tegak lurus ke sumbu jalan di wilayah selatan.
  const tepi = (x, z) => Kota.jalan(x, z)[0] + 3.5
  const halaman = e => e.x > -1 && e.x < 20 && e.z < 1 && e.z > -34 // ruang pandang di depan rumah sakit
  const jarak = (x, z) => z > 24 && !diUtara(x, z) ? 1e9 : tepi(x, z)
  // Lahan rumah sakit, 0..1.
  const lahan = (x, z) => x < 9 || x > 104 || z < -60 || z > 48 ? 0 : sm(9, 15, x) * (1 - sm(82, 104, x)) * sm(-60, -46, z) * (1 - sm(19, 48, z)) * (z > 4 ? sm(3, 8, Math.abs(x - cx(z))) : 1)
  const dek = (x, z) => (typeof PerahuSewa != 'undefined' ? PerahuSewa.lantai(x, z) : null) ?? Kota.lantaiMP(x, z) ?? Pattimura.lantai(x, z, base) ?? Pel.dek(x, z), bauran = (x, z) => Math.max(sm(-1474, -1500, z) * sm(-880, -784, x), sm(-402, -372, x) * sm(-1400, -1440, z))
  // Pom bensin di jalan kota: halamannya rata.
  const POM = (() => { const z = -1098, a = Math.atan(selatan(z + 1) - selatan(z - 1)), c = Math.cos(a), s = Math.sin(a), b = a - Math.PI / 2, X = selatan(z) + 19 * c, Z = z - 19 * s, t = (u, v) => [X + u * Math.cos(b) + v * Math.sin(b), Z - u * Math.sin(b) + v * Math.cos(b)]; return { x: X, zz: Z, z, y: Kota.jalan(selatan(z), z)[1], a: b, t, jalur: t(0, 5.6), kait: t(0, 2.62), siap: t(-.5, 3.3) } })()
  // Tectona Homestay di sisi timur jalan. t(u, v): v ke arah jalan, u menyusuri jalan.
  const TEC = (() => { const J = Kota.JALAN[2].t, q = J.reduce((a, b) => Math.hypot(b[0] + 710, b[1] + 1468) < Math.hypot(a[0] + 710, a[1] + 1468) ? b : a), i = J.indexOf(q), d = [J[i + 3][0] - J[i - 3][0], J[i + 3][1] - J[i - 3][1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L], w = Kota.JALAN[2].w + 30.6, b = Math.atan2(n[0], n[1]), X = q[0] - n[0] * w, Z = q[1] - n[1] * w, t = (u, v) => [X + u * Math.cos(b) + v * Math.sin(b), Z - u * Math.sin(b) + v * Math.cos(b)]; return { x: X, zz: Z, z: Z, y: q[2] - .02, a: b, t, balik: (x, z) => { const dx = x - X, dz = z - Z; return [dx * Math.cos(b) - dz * Math.sin(b), dx * Math.sin(b) + dz * Math.cos(b)] } } })()
  const lantaiTec = (x, z) => { if (Math.hypot(x - TEC.x, z - TEC.zz) > 50) return null; const q = Inap.lantai(...TEC.balik(x, z)); return q == null ? null : TEC.y + q }
  { const [x, z] = TEC.t(1.2, 18.5), p = TEC.t(1.2, 19.5); Pel.PARKIR.splice(2, 0, { x, z, n: 'Tectona Homestay', d: 'halaman penginapan', keran: TEC.t(7.2, 9.7), jauh: 30, darat: 1 }); Pel.TITIK['-704'] = [...p, TEC.a + Math.PI]; Pel.TITIK['-705'] = [...POM.t(-16, 14), POM.a + Math.PI / 2 + .35]; const g = Kota.geser(Kota.utama.slice(4, 14), 1.7); { const L = Kota.LOT.tatanggo; Pel.PARKIR.push({ x: L.t(0, 1)[0], z: L.t(0, 1)[1], n: 'Bukit Tatanggo', d: 'tempat parkir di kaki tangga', keran: L.t(-6.5, -7.5), jauh: 92, darat: 1 }); Pel.TITIK['-712'] = [...L.t(0, 1), L.a + Math.PI]; Pel.PARKIR.push(Timur.PARKIR); Pel.TITIK['-713'] = Timur.MULAI; Pel.PARKIR.push(Taman.PARKIR); Pel.TITIK['-714'] = Taman.MULAI; Pel.PARKIR.push(Selatan.PARKIR); Pel.TITIK['-715'] = Selatan.MULAI; Pel.PARKIR.push(Pasar.PARKIR); Pel.TITIK['-716'] = Pasar.MULAI; Pel.PARKIR.push(...Utara.PARKIR); Object.assign(Pel.TITIK, Utara.TITIK); Pel.PARKIR.push(...Pal5.PARKIR); Object.assign(Pel.TITIK, Pal5.TITIK); Pel.PARKIR.push(...MerahPutih.PARKIR); Object.assign(Pel.TITIK, MerahPutih.TITIK); Pel.PARKIR.push(...PantaiMP.PARKIR, ...Jami.PARKIR, ...Ketel.PARKIR, Rsud.PARKIR, ...Indomart.PARKIR, ...Swalayan.PARKIR, ...Masjid.PARKIR); Object.assign(Pel.TITIK, PantaiMP.TITIK, Jami.TITIK, Ketel.TITIK, Rsud.TITIK, Indomart.TITIK, Swalayan.TITIK) } Pel.TITIK['-706'] = [...g[5], Math.atan2(g[6][0] - g[4][0], g[6][1] - g[4][1])] }
  const diPom = (x, z) => { const b = POM.a, dx = x - POM.x, dz = z - POM.zz, u = Math.abs(dx * Math.cos(b) - dz * Math.sin(b)), v = dx * Math.sin(b) + dz * Math.cos(b); return Math.max(v > 7 ? u - 19 : u - 17.5, -18.5 - v, v - 17.5) }
  const lotRata = (x, z, e) => { const [q, l] = Kota.lotDi(x, z); const w = l && (l.luas || 9); return !l || q > w ? null : [l.y - .02, (1 - sm(.5, w, q)) * (l.bahu ? l.bahu(e, x, z) : sm(.6, 5, e))] }
  const hitungKota = (x, z) => {
    if (z <= -1500 && x > -758) return Pel.tinggi(x, z)
    const [e, hj] = Kota.jalan(x, z), jauh = sm(4, 22, e); let y = Kota.medan(x, z) + jauh * (.5 * Math.sin(x * .06 + z * .045) + .3 * Math.sin(z * .11 - x * .05)); { const k = Math.abs(x + 384) < 160 && Math.abs(z + 484) < 230 ? kaki(x, z) : 0; if (k) y += (BUKIT.y - y) * k + bukit(x, z) * sm(1, 6, e) }
    { const w = bauran(x, z); if (w) y += (Pel.tinggi(x, z) - y) * w }
    { const l = lahan(x, z); if (l) y += (.02 - y) * l } if (e < 10) y += (hj - y) * (1 - sm(1.5, 10, e))
    { const l = lotRata(x, z, e); if (l) y += (l[0] - y) * l[1] }
    { const l = diPom(x, z); if (l < 9) y += (POM.y - .06 - y) * (1 - sm(.5, 9, l)) * sm(-.2, .4, e) }
    if (Math.hypot(x - TEC.x, z - TEC.zz) < 70) { const [u, v] = TEC.balik(x, z), w = (1 - sm(15.5, 27, Math.abs(u))) * (1 - sm(30, 32.5, v)) * sm(-47, -35, v); if (w) y += (TEC.y - y) * w }
    if (z > 0 && x > -460) { const k = Math.max(sm(-250, -460, x), 1 - sm(0, 60, z), sm(800, 880, z)); y = y * k - 4 * (1 - k) }
    { let d = Kota.pantai(x, z); const w5 = Kota.pal5(x, z), y5 = y, d5 = d; if (e < 6 && d < 8 && d > -8 && (x < -1660 || z > 900)) d = Math.max(d, 7.5 - e); if (d < 26) { y = Math.min(y, d < 0 ? 1.6 : Math.max(1.6 + d * .5, e < 3 ? hj : 0)); const br = x < -1660 || z > 900, k = br ? sm(-7, 4.5, d) : sm(-.4, 2.2, d); y = y * k + (-.9 - 3.6 * sm(0, x < -1700 || z > 900 ? 95 : 34, -d)) * (1 - k) }
      if (w5 && d5 < 40) { let q = d5 > 0 ? Math.min(y5, -.3 + .128 * d5 + .0006 * d5 * d5) : -.3 + .08 * d5 - .0018 * d5 * d5; if (d5 < -18) { const [p, l] = Kota.pecah(x, z), r = Math.hypot(p, l < 0 ? l : l > 46.7 ? l - 46.7 : 0); q = Math.max(Math.max(q, -5.4), -.75 - .62 * Math.max(0, r - 1.2)) } y += (q - y) * w5 } }
    if (z < -2220 && z > -2340) y = Kota.tanahMP(x, z, y)
    return y
  }
  // Tanah kota disimpan dalam petak 80 m berisi titik tiap 2,5 m, dihitung saat pertama dipakai; roda dan gambar memakai petak yang sama.
  const PS = 32, PD = 2.5, PL = PS * PD, petak = new Map(), ambilPetak = (i, j) => { const k = i * 4096 + j; let P = petak.get(k); if (!P) { P = new Float32Array((PS + 1) ** 2); for (let b = 0; b <= PS; b++) for (let a = 0; a <= PS; a++) P[b * (PS + 1) + a] = hitungKota(i * PL + a * PD, j * PL + b * PD); petak.set(k, P) } return P }
  let ki = 1e9, kj = 0, kP = null
  const tanahSelatan = (x, z) => {
    if (z < -1500 && x > -782.4) return Pel.tinggi(x, z)
    const I = Math.floor(x / PL), J = Math.floor(z / PL); if (I != ki || J != kj) { kP = ambilPetak(I, J); ki = I; kj = J }
    const u = (x - I * PL) / PD, v = (z - J * PL) / PD, i = Math.min(PS - 1, Math.floor(u)), j = Math.min(PS - 1, Math.floor(v)), a = u - i, b = v - j, W = PS + 1, k = j * W + i, P = kP; return a + b < 1 ? P[k] + (P[k + 1] - P[k]) * a + (P[k + W] - P[k]) * b : P[k + W + 1] + (P[k + W] - P[k + W + 1]) * (1 - a) + (P[k + 1] - P[k + W + 1]) * (1 - b)
  }
  const base = (x, z) => {
    if (z < -22 || diUtara(x, z)) return tanahSelatan(x, z)
    const u = x - (z < 4 ? 0 : cx(z)), au = Math.abs(u), KS = z < 14 ? Math.max(1 - sm(-14, 4, z), 1 - sm(3, 16, Kota.jalan(x, z)[0]) * sm(-22, -8, z)) * (1 - sm(3, 14, z)) : 0; if (KS >= 1) return hitungKota(x, z)
    const camp = near0(z), flat = 1 - sm(17, 26, Math.hypot(x, z - camp.z))
    const start = 1 - sm(8, 24, z)
    let y = (1.1 * Math.sin(z / 30) + .55 * Math.sin(z / 16 + 2)) * (1 - start) * (1 - level(z)) + rise(z)
    y -= 1.05 * Math.exp(-(((z - 172) / 4.6) ** 2)) * (1 + .25 * sm(10, 30, au))
    // Lereng menyamping: kiri naik, kanan turun.
    const bank = band(120, 150, z, 9)
    y += .15 * bank * Math.max(-7, Math.min(7, u))
    const out = Math.max(0, au - 6.5), view = u < 0 ? 1 - .93 * win(226, 276, z, 24) - 1.3 * sm(580, 676, z) : 1
    // Lembah sungai: bukit di kiri dan kanan membuka supaya airnya mengalir jauh.
    const vale = 1 - .97 * Math.max(Math.exp(-(((z - 172) / 11) ** 4)), ...BRIDGES.map(b => win(b.z - b.H, b.z + b.H, z, 9)))
    y += (u < 0 && bank > 0 ? 1 - 1.75 * bank : 1) * view * vale * (Math.min(out, 44) + .12 * Math.max(0, out - 44)) * (.16 + .012 * Math.min(out, 26)) * (1 - flat) * sm(-4, 48, z)
    // Bekas roda.
    const rut = band(24, 70, z) * .6 + band(114, 165, z) + band(180, 228, z) + .6 * band(280, 350, z) + .7 * band(466, 575, z) + .6 * band(628, 662, z)
    y -= .1 * rut * Math.exp(-(((au - 1.03) / .3) ** 2)) * (1 - flat)
    y += .035 * Math.sin(x * 1.7 + z * .4) * Math.sin(z * 1.3) * (1 - flat) * (1 - start)
    { const l = lahan(x, z); if (l) y += (.02 - y) * l } if (KS) y += (hitungKota(x, z) - y) * KS
    // Danau di kiri perkemahan pertama.
    if (z < 300 && x < -14) { const e = Math.hypot(x + 42, (z - 252) / .8); y += (-1.5 - y) * (1 - sm(18, 29, e)); y -= 1.7 * (1 - sm(5, 17, e)) + .16 * Math.sin(x * .9) * Math.sin(z * .8) * (1 - sm(14, 20, e)) }
    for (const b of BRIDGES) { const dz = Math.abs(z - b.z); if (dz < b.H) y -= 3.6 * (1 - sm(b.H - 3.6, b.H - .2, dz)) }
    if (z > 300 && z < 352) for (const q of holes) { const dd = Math.hypot(x - q.x, z - q.z) / q.r; if (dd < 1) y -= q.d * (1 - sm(.45, 1, dd)) }
    return y
  }
  const bump = (x, z) => {
    const l = cell.get(key(x, z)); let m = 0
    if (l) for (const r of l) { const d = ((x - r.x) ** 2 + (z - r.z) ** 2) / (r.r * r.r); if (d < 1) m = Math.max(m, r.h * Math.sqrt(1 - d)) }
    return m
  }
  const deck = (x, z) => { for (const b of BRIDGES) if (Math.abs(z - b.z) < b.H + .9 && Math.abs(x) < b.w + .15) return rise(b.z) + .05 + .012 * Math.sin(z * 21) + (Math.abs(x) > b.w - .12 ? .17 : 0); return null }
  const h = (x, z) => {
    if (z < 0 || diUtara(x, z)) { const q = z < 0 ? dek(x, z) : null; if (q !== null) return q; const y = base(x, z), k = Kawasan.h(x, z, y); return k !== null ? k : y + ((z > -1500 || x < -790) && Kota.median(x, z) ? .14 : 0) }
    const d = deck(x, z); if (d !== null) return d
    let y = base(x, z) + bump(x, z)
    if (z > 540 && z < 566) for (const [lz, lr, la] of LOGS) { const u = x - cx(lz), d = (z - lz - u * la) / lr; if (Math.abs(u) < 5 && Math.abs(d) < 1) y = Math.max(y, base(x, z) - .03 + lr * (1 + Math.sqrt(1 - d * d)) * .9) }
    return y
  }

  const brush = [], trees = []
  const put = (a, b, n, w) => { for (let i = 0; i < n; i++) { const z = a + rnd() * (b - a); brush.push({ x: cx(z) + (rnd() - .5) * w, z, s: .7 + rnd() * .7, a: rnd() * 6, down: 0, cut: false, trail: true }) } }
  put(30, 66, 74, 7.5); put(186, 222, 40, 8); put(272, 296, 26, 7); put(564, 582, 18, 7); put(630, 664, 34, 8)
  const free = (x, z, m) => CAMPS.every(c => Math.hypot(x, z - c.z) > m) && BRIDGES.every(b => Math.abs(z - b.z) > b.H + 1) && Math.abs(z - 172) > 7.5 && !(z < 300 && x < 0 && Math.hypot(x + 42, (z - 252) / .8) < 27)
  for (let i = 0; i < 520; i++) { const z = -15 + rnd() * 735, side = rnd() < .5 ? -1 : 1, u = side * (5.2 + rnd() * 13); if (!free(cx(z) + u, z, 17)) continue; brush.push({ x: cx(z) + u, z, s: .8 + rnd() * 1.1, a: rnd() * 6, down: 0, cut: false }) }
  for (let i = 0; i < 1500 && trees.length < 820; i++) {
    const z = -22 + rnd() * 756, side = rnd() < .5 ? -1 : 1, u = side * (8 + rnd() * rnd() * 46), x = cx(z) + u
    if (!free(x, z, 21) || (z > 664 && x < -10)) continue
    if (trees.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 7)) continue
    trees.push({ x, z, s: .8 + rnd() * .75, a: rnd() * 6, k: rnd() < (z > 395 && z < 480 ? .97 : .45) ? 0 : 1, r: .34 })
  }
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, q = 22 + rnd() * 16, x = Math.cos(a) * q, z = 436 + Math.sin(a) * q; if (Math.abs(x) > 8 && free(x, z, 21) && !trees.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 6)) trees.push({ x, z, s: .95 + rnd() * .7, a: rnd() * 6, k: 0, r: .34 }) }
  for (let i = 0; i < 110; i++) { const z = 60 + rnd() * 640, u = (rnd() < .5 ? -1 : 1) * (7.5 + rnd() * 12), x = cx(z) + u, q = .5 + rnd() * 1.1; if (free(x, z, 19)) boulders.push({ x, z, r: q, a: rnd() * 6 }) }
  // Rumput: rapat di tepi jalur, makin jarang ke dalam hutan.
  const turf = []
  for (let i = 0; i < 21000; i++) { const z = -20 + rnd() * 745, q = rnd(), u = (rnd() < .5 ? -1 : 1) * (3.7 + q * q * 25), x = cx(z) + u; if (free(x, z, 13.5 + rnd() * 3)) turf.push({ x, z, s: (.55 + rnd() * .75) * (Math.abs(u) < 5 ? .7 : 1), a: rnd() * 6 }) }
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = 24.2 + rnd() * 3, x = -42 + Math.cos(a) * e, z = 252 + Math.sin(a) * e * .8; if (x < -18 && Math.abs(z - 252) > 2) turf.push({ x, z, s: 1.2 + rnd() * .8, a: rnd() * 6 }) }
  // Lahan rumah sakit dan jalan baru dibersihkan dari tumbuhan lama.
  const buang = l => { let n = 0; for (const e of l) if (!(lahan(e.x, e.z) > .1 && e.x > 9) && !(e.z < 2 && jarak(e.x, e.z) < 7.5)) l[n++] = e; l.length = n }
  { let n = 0; for (const e of trees) if (!halaman(e)) trees[n++] = e; trees.length = n; n = 0; for (const e of brush) if (!halaman(e)) brush[n++] = e; brush.length = n }
  buang(brush); buang(trees); buang(boulders); buang(turf)
  // Bukit Tatanggo: hampir seluruhnya padang rumput, dengan sedikit kayu putih dan perdu di kaki lereng, seperti di foto. Bilangan acaknya sendiri.
  const lereng = [], perdu = []; { let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, titik = () => { const a = r() * 6.283, u = r(), d = 8 + r() * 66; return [BUKIT.x + BUKIT.px * u * .9 + Math.cos(a) * d, BUKIT.z + BUKIT.pz * u * .9 + Math.sin(a) * d] }, tg = (x, z, m) => x < BUKIT.x1 + 14 && Math.abs(z - BUKIT.tz) < m || Kota.lotDi(x, z)[0] < 2 || tepi(x, z) < 7 || Math.hypot(x - BUKIT.x, z - BUKIT.z) < 11
    for (let i = 0; i < 900 && lereng.length < 74; i++) { const [x, z] = titik(), b = bukit(x, z); if (tg(x, z, 5) || (b > 7 && r() < .9) || lereng.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 30)) continue; lereng.push({ x, z, s: .5 + r() * .5, a: r() * 6, k: r() < .8 ? 0 : 1 }) }
    lereng.push({ x: BUKIT.x + 6.5, z: BUKIT.z - 5, s: .8, a: 1.2, k: 1 })
    for (let i = 0; i < 260; i++) { const [x, z] = titik(); if (tg(x, z, 3) || (bukit(x, z) > 12 && r() < .7)) continue; perdu.push({ x, z, s: .6 + r() * .7, a: r() * 6 }) }
    for (let i = 0; i < 5200; i++) { const [x, z] = titik(); if (!tg(x, z, 1.7)) turf.push({ x, z, s: .7 + r() * .9, a: r() * 6 }) } }
  // Padang dan pinggir jalan di selatan: rumput kering, kayu putih jarang, dan perdu.
  const diTec = (x, z) => { const [u, v] = TEC.balik(x, z); return Math.abs(u) < 16 && v > -36 && v < 32 }
  { let q = 4211; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, kota = z => z < -790 && z > -1462
    for (let i = 0; i < 21000; i++) { const z = -12 - r() * 1480, v = r(), w0 = Kota.setengah(z), x = selatan(z) + (r() < .5 ? -1 : 1) * (w0 + 3 + v * v * 60); if (tepi(x, z) < 5.2 || lahan(x, z) > .1 || diPom(x, z) < 1.5 || diTec(x, z) || bukit(x, z) > 3 || (kota(z) && r() < .45)) continue; turf.push({ x, z, s: .55 + r() * .8, a: r() * 6 }) }
    for (let i = 0; i < 1100; i++) { const z = -14 - r() * 1470, x = selatan(z) + (r() < .5 ? -1 : 1) * (14 + r() * 110); if (jarak(x, z) < 10 || diTec(x, z) || diPom(x, z) < 6 || halaman({ x, z }) || lahan(x, z) > .02 || bukit(x, z) > .5 || Kota.lotDi(x, z)[0] < 3 || (kota(z) && tepi(x, z) < 34 && r() < .8)) continue; if (trees.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 34)) continue; r() < .5 ? trees.push({ x, z, s: .6 + r() * .6, a: r() * 6, k: r() < .8 ? 0 : 1, r: .34 }) : perdu.push({ x, z, s: .8 + r(), a: r() * 6 }) }
    trees.push(...Pel.POHON); { let n = 0; for (let i = 0; i < 9000 && n < 1500; i++) { const x = -775 + r() * 520, z = -1505 - r() * 400; if (!Pel.dalam(x, z, Pel.PANTAI) || Pel.tinggi(x, z) < (x < -460 ? 2.1 : 1.2) || Pel.jalan(x, z)[0] < 5.5 || Pel.halaman(x, z)) continue; n++; turf.push({ x, z, s: .6 + r() * .8, a: r() * 6 }) } } } // pinggir pelabuhan
  for (const l of [turf, trees, perdu, brush]) { let n = 0; for (const e of l) if (e.z > -10 || Kota.lotDi(e.x, e.z)[0] > 1) l[n++] = e; l.length = n }
  // Padang rumput, pohon, dan perdu di Namlea timur.
  { const GB = Tempat.GERBANG; let q = 9127; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, J = [4, ...Kota.JALAN.keys()] .filter((j, i) => i == 0 || (j > 8 && !Kota.JALAN[j].timur)), T = J.flatMap(j => Kota.JALAN[j].t.filter(p => p[0] > -1478 && (p[0] < -850 || j > 16))), boleh = (x, z, m) => { const e = Kota.jalan(x, z)[0]; return e > m && Kota.lotDi(x, z)[0] > 1.5 && Math.hypot(x - GB[0], z - GB[1]) > 12 && Math.hypot(x - Kota.C[0], z - Kota.C[1]) > 24 && Kawasan.bebasRumput(x, z) }
    for (let i = 0; i < 15000; i++) { const p = T[Math.floor(r() * T.length)], v = r(), a = r() * 6.283, d = 5 + v * v * 62, x = p[0] + Math.cos(a) * d, z = p[1] + Math.sin(a) * d; if (z < -26 && z > -1490 && bukit(x, z) < .5 && boleh(x, z, 1.8)) turf.push({ x, z, s: .55 + r() * .85, a: r() * 6 }) }
    for (let i = 0; i < 1700; i++) { const p = T[Math.floor(r() * T.length)], a = r() * 6.283, d = 13 + r() * 95, x = p[0] + Math.cos(a) * d, z = p[1] + Math.sin(a) * d; if (z > -30 || z < -1480 || bukit(x, z) > .5 || !boleh(x, z, 5) || trees.some(t => Math.abs(t.x - x) < 7 && (t.x - x) ** 2 + (t.z - z) ** 2 < 46)) continue; r() < .55 ? trees.push({ x, z, s: .6 + r() * .55, a: r() * 6, k: r() < .45 ? 0 : 1, r: .34 }) : perdu.push({ x, z, s: .8 + r(), a: r() * 6 }) } }
  // Pepohonan di balik pagar ketiga SPBU.
  for (const [i, t] of [[0, POM.t], [1, Kota.SPBU[0].t], [2, Kota.SPBU[1].t]]) for (const [u, v, s] of [[[-20, -20, 1], [-9, -21.4, .9], [14, -21, 1.05], [20.4, -9, .9]], [[-20.4, -14, 1], [-10, -21.4, 1.1], [20.6, -16, 1]], [[-20, -19, 1.2], [-14.6, -21.6, 1], [-9, -21.2, 1.25], [-3.4, -21.8, 1.05], [2.4, -21.2, 1.2], [8, -21.8, 1], [13.6, -21.4, 1.2], [-20.6, -11, 1.1], [-20.4, -3.4, 1], [-20.8, 4, 1.15]]][i]) { const [x, z] = t(u, v); if (Kota.jalan(x, z)[0] > 3 && !Kota.diMart(x, z, .6)) trees.push({ x, z, s, a: u * 1.3 + v, k: 1, r: .34 }) }
  trees.push(...Kawasan.POHON, ...Tempat.POHON, ...Derm.POHON, ...Derm.GLODOK, ...Timur.POHON, ...Taman.POHON, ...Selatan.POHON, ...Pasar.POHON, ...Pal5.POHON, ...MerahPutih.POHON, ...PantaiMP.POHON, ...Jami.POHON); perdu.push(...Derm.PERDU, ...Timur.PERDU, ...Taman.PERDU, ...Selatan.PERDU, ...Pasar.PERDU); turf.push(...Kawasan.RUMPUT, ...Derm.RUMPUT, ...Timur.RUMPUT, ...Taman.RUMPUT, ...Selatan.RUMPUT, ...Pasar.RUMPUT)
  { const t = trees.filter(e => diPom(e.x, e.z) > .8 && !Kota.diMart(e.x, e.z, .4)); trees.length = 0; trees.push(...t) }
  // Benda padat di sekitar truk, dihitung ulang tiap beberapa meter.
  let kabut = 260 // jarak pandang: bagian kota di balik kabut tidak digambar, dan yang sangat jauh dilepas dari memori gambar
  const solids = [...trees, ...boulders]; let nz = 1e9, nx = 1e9, nl = [], ns = 0
  const solid = (z, x = fx) => { if (solids.length != ns || Math.abs(z - nz) > 3 || ((z < 0 || diUtara(x, z)) && Math.abs(x - nx) > 3)) { nz = z; nx = x; ns = solids.length; nl = solids.filter(t => Math.abs(t.z - z) < 13 && (z > 0 && x > -240 || Math.abs(t.x - x) < 14)) } return nl }

  // Gabungkan bentuk sederhana berwarna jadi satu geometri datar.
  const merge = (list, hemat) => {
    const p = [], c = [], col = new THREE.Color(), hl = []
    for (const [g, hex, m] of list) {
      const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m)
      col.set(hex); const a = q.attributes.position.array
      if (g.userData.halus) hl.push([p.length, q.attributes.normal.array]); for (let i = 0; i < a.length; i++) p.push(a[i])
      const w = q.attributes.rupa && q.attributes.rupa.array; for (let i = 0; i < a.length / 3; i++) if (w) { const j = i * 4; w[j + 3] ? c.push(w[j], w[j + 1], w[j + 2]) : c.push(Math.min(1, col.r * w[j]), Math.min(1, col.g * w[j + 1]), Math.min(1, col.b * w[j + 2])) } else c.push(col.r, col.g, col.b)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); for (const [i, n] of hl) g.attributes.normal.array.set(n, i); if (!hemat) { g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g }
    // Warna dan arah permukaan cukup satu bita per nilai, supaya hemat memori ponsel.
    const n = g.attributes.normal.array, N = n.length / 3, nb = new Int8Array(N * 4), cb = new Uint8Array(N * 4)
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { nb[i * 4 + k] = Math.round(n[i * 3 + k] * 127); cb[i * 4 + k] = Math.round(c[i * 3 + k] * 255) } for (let i = 3; i < cb.length; i += 4) cb[i] = 255
    g.setAttribute('normal', new THREE.BufferAttribute(nb, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(cb, 4, true)); return g
  }
  const M = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))

  function build(scene) {
    const flat = new THREE.MeshLambertMaterial({ vertexColors: true }), soil = Nature.soil(), leafMap = Nature.atlas(), sky2 = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, l: { value: 1 } }
    // Tanah: kolom rapat di jalur, renggang di tepi.
    const us = []; for (let u = 0; u < 5.2; u += .34) us.push(u); for (const u of [5.6, 6.3, 7.2, 8.5, 10.5, 13, 17, 23, 32, 46, 66, 95, 135]) us.push(u)
    const cols = [...us.slice(1).reverse().map(u => -u), ...us], rows = []
    for (let z = -24; z <= END + 40; z += z > 302 && z < 349 ? .3 : z > -6 && z < END ? .75 : 3) rows.push(z)
    const P = new Float32Array(rows.length * cols.length * 3), C = new Float32Array(P.length), D = new Float32Array(rows.length * cols.length), I = [], chunks = []
    const keep = (o, z, sh, x0, x1) => { o.traverse(q => { if (q.geometry) q.geometry.userData.pk = (q.geometry.userData.pk || 0) + 1 }); chunks.push({ o, z, sh, x0: x0 ?? (z > -9 ? -140 : null), x1: x1 ?? 420 }); return o }
    // Potongan di kota tanpa rentang x: rentangnya dibaca dari bentuknya sendiri. z yang jatuh di luar bentuknya ikut dibetulkan.
    const antre = []; let siapA = [], ax = 1e9, az = 1e9
    // Bagian kota yang baru dibentuk sedikit demi sedikit saat pemain mendekat, supaya permainan cepat dibuka. n: urutan di petak yang sama.
    const nanti = (x, z, n, buat) => antre.push({ x, z, n, buat })
    const garap = (z, langsung) => { if (!antre.length) return; const x = posX(), pindah = Math.hypot(x - ax, z - az), d = q => Math.max(Math.abs(q.x - x), Math.abs(q.z - z)) + q.n * 4; if (pindah > 20) { siapA = antre.filter(q => d(q) < 400).sort((a, b) => d(a) - d(b)); ax = x; az = z } if (!siapA.length) return
      const t0 = performance.now(), batas = pindah > 90 ? 1e9 : langsung ? 1e9 : 6; let n = 0; while (siapA.length && d(siapA[0]) < (batas > 1e8 ? 330 : 400) && (performance.now() - t0 < (d(siapA[0]) < 190 ? 45 : batas) || batas > 1e8)) { const q = siapA.shift(); antre.splice(antre.indexOf(q), 1); q.buat(); n++ } if (n) cz = 1e9 }
    const ukur = () => { const B = new THREE.Box3(); for (const k of chunks) { if (k.x0 != null) continue; k.o.updateMatrixWorld(true); B.setFromObject(k.o); if (B.isEmpty()) { k.x0 = -1e4; k.x1 = 1e4; continue } k.x0 = B.min.x; k.x1 = B.max.x; k.z = Math.max(B.min.z, Math.min(B.max.z, k.z)) } }
   , c = new THREE.Color(), t = new THREE.Color()
    rows.forEach((z, j) => cols.forEach((u, i) => {
      const x = (z < 4 ? 0 : cx(z)) + u, k = (j * cols.length + i) * 3, au = Math.abs(u), n = Math.sin(x * .9) * Math.sin(z * .7) + Math.sin(x * .23 + z * .31)
      P[k] = x; P[k + 1] = base(x, z); let di = 0; P[k + 2] = z
      c.set('#54702f').lerp(t.set('#39592a'), sm(-1, 1.6, n)); c.lerp(t.set('#2c4a26'), sm(12, 40, au))
      const camp = z < 0 ? 0 : 1 - sm(9, 15, Math.hypot(x, z - near0(z).z)), us4 = z < 4 ? tepi(x, z) : au, path = (1 - sm(3, 5 + n * .5, us4)) * (1 - sm(692, 706, z)); if (z < -10) c.lerp(t.set(n > 0 ? '#8a9150' : '#6d8343'), .75 * (1 - sm(-40, -10, z)))
      c.lerp(t.set(n > .4 ? '#8f6c47' : '#7d5d3d'), Math.max(path, camp * .85))
      const lh = lahan(x, z), psr = z < -505 ? sm(3.2, .9, P[k + 1]) : 0; if (lh) c.lerp(t.set(n > .3 ? '#b99a68' : '#a98a5c'), lh * .92); if (psr) c.lerp(t.set(P[k + 1] < -.2 ? '#7d8a6c' : '#cdbb8c'), psr * (Math.abs(x) > 66 ? .9 : 0))
      di = Math.max(path, camp * .85, lh * .95, psr * (Math.abs(x) > 66 ? .8 : 0), .9 * Math.exp(-(((z - 172) / 5) ** 2)), ...BRIDGES.map(b => 1 - sm(b.H - 1.2, b.H + .6, Math.abs(z - b.z))), z < 300 && x < -14 ? 1 - sm(23, 27, Math.hypot(x + 42, (z - 252) / .8)) : 0); D[k / 3] = di
      if (au < 1.7 && au > .5) c.lerp(t.set('#5f452d'), .45 * path)
      c.lerp(t.set('#6b6a5c'), .8 * Math.exp(-(((z - 172) / 5) ** 2)))
      if (z < 300 && x < -14) c.lerp(t.set('#8d8258'), 1 - sm(24, 29, Math.hypot(x + 42, (z - 252) / .8)))
      for (const b of BRIDGES) c.lerp(t.set(n > 0 ? '#6f6a5a' : '#5d594c'), 1 - sm(b.H - 1.2, b.H + .4, Math.abs(z - b.z)))
      if (z > 300 && z < 352) for (const q of holes) { const dd = Math.hypot(x - q.x, z - q.z) / q.r; c.lerp(t.set('#3b2a1c'), .9 * (1 - sm(.7, 1.12, dd))) }
      C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b
      if (i && j) { const a = j * cols.length + i, b = a - 1, d = a - cols.length, e = d - 1; I.push(e, b, d, d, b, a) }
    }))
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aDirt', new THREE.BufferAttribute(D, 1)); g.setIndex(I); g.computeVertexNormals()
    const earth = Nature.ground(soil)
    const per = 60 * (cols.length - 1) * 6
    for (let i = 0; i < I.length; i += per) { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(I.slice(i, i + per)); const z0 = rows[i / per * 60], z1 = rows[Math.min(rows.length - 1, i / per * 60 + 60)]; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx((z0 + z1) / 2), 4, (z0 + z1) / 2), Math.hypot(z0 < 0 ? 190 : 145, (z1 - z0) / 2)); const m = new THREE.Mesh(q, earth); m.receiveShadow = true; scene.add(keep(m, (z0 + z1) / 2)) }
    // Petak tanah kota: yang dekat jalan, halaman, atau bukit digambar rapat; sisanya lembar renggang.
    { const rapat = new Set(), rapatB = new Set(), tandai = (x, z, m, baru) => { for (let i = Math.floor((x - m) / PL); i <= Math.floor((x + m) / PL); i++) for (let j = Math.floor((z - m) / PL); j <= Math.floor((z + m) / PL); j++) { const k = i + ',' + j; if (baru ? (j < 0 || i < (j < 10 ? -3 : -1)) && !(j < -18 && i > -10) && !rapat.has(k) && (Kota.pantai((i + .5) * PL, (j + .5) * PL) > -58 || baru == 2) : j < 0 && j >= (i < -9 ? -35 : -19) && (j > -24 || Kota.pantai((i + .5) * PL, (j + .5) * PL) > -58)) (baru ? rapatB : rapat).add(k) } }
      for (const j of Kota.JALAN) j.t.forEach((q, i) => i % 5 == 0 && tandai(q[0], q[1], j.timur || j.selatan ? 58 : j.polos ? 26 : 34)); for (const l of Kota.RATA) tandai(l.x, l.z, 50); for (const [x, z] of Kota.PANTAI2) if (z > -2080) { tandai(x, z, 66); tandai(x + 40, z - 30, 40) } for (let x = -460; x < -290; x += 40) for (let z = -610; z < -370; z += 40) if (kaki(x, z) > 0) tandai(x, z, 1); for (let x = -130; x < 140; x += 40) tandai(x, -40, 1)
      for (const j of Kota.JALANB) j.t.forEach((q, i) => i % 6 == 0 && tandai(q[0], q[1], 44, 1)); for (const [u, v] of [[-30, 30], [-12, 30], [8, 30], [-34, 62], [-12, 62], [8, 58]]) tandai(...Kota.LOT.pal5.t(u, v), 26, 2); tandai(Kota.LOT.jabalkj.x + 20, Kota.LOT.jabalkj.z, 85, 1); const ada = k => rapat.has(k) || rapatB.has(k); petakAda = (x, z) => ada(Math.floor(x / PL) + ',' + Math.floor(z / PL))
      const W0 = PS + 1, tanahWarna = (x, z) => { const n = Math.sin(x * .9) * Math.sin(z * .7) + Math.sin(x * .23 + z * .31), [e] = Kota.jalan(x, z), pk = Kota.warna(c, t, x, z, n), bahu = 1 - sm(.4, 3.4 + n * .5, e), lh = lahan(x, z); let d = Math.max(bahu, lh * .95, pk)
        const b = bukit(x, z); if (b > .3) { const dx = x - BUKIT.x, dz = z - BUKIT.z, r = Math.hypot(dx * .9, dz * 1.05), lk = Math.exp(-(((r - 25) / 1.7) ** 2)) * (dx < 24 ? 1 : 0), gr = sm(.15, .8, Math.sin(Math.atan2(dz, dx) * 9 + 1.3 * Math.sin(r * .09)) * sm(14, 34, r)) * (dz < -12 ? 1 - sm(60, 78, r) : 0) * .75; c.lerp(t.set(n > 0 ? '#9aa055' : '#84924a'), .55 * sm(.3, 4, b)); c.lerp(t.set('#a7855c'), Math.max(lk * .85, gr)); d = Math.max(d * .7, lk, gr) } if (x < -1660 || z > 900) { const p = Kota.pantai(x, z); if (p < 16) { const k = (1 - sm(4 + n * 1.5, 14, p)) * (e < 1 ? 0 : 1); c.lerp(t.set(p < -6 ? '#c9d2b8' : n > 0 ? '#eee3c6' : '#e4d6b4'), k * .95); d = Math.max(d, k * .8) } }
        c.lerp(t.set(n > .4 ? '#a08560' : '#8d7350'), bahu); if (lh) c.lerp(t.set(n > .3 ? '#b99a68' : '#a98a5c'), lh * .92); { const q = 1 - sm(1.4, 3.6, Kota.lotDi(x, z)[0]); if (q && !Kota.lotDi(x, z)[1].rumput) c.lerp(t.set(n > 0 ? '#a8977d' : '#9c8b72'), q * .9) } return d }
      const buatPetak = s => { const [I0, J0] = s.split(',').map(Number), H = ambilPetak(I0, J0), P = [], W = [], Dt = [], ix = [], nm = [], tg = (a, b) => a < 0 || b < 0 || a > PS || b > PS ? base(I0 * PL + a * PD, I0 < -3 || J0 >= 0 ? J0 * PL + b * PD : Math.min(-22.6, J0 * PL + b * PD)) : H[b * W0 + a]
        for (let b = 0; b <= PS; b++) for (let a = 0; a <= PS; a++) { const x = I0 * PL + a * PD, z = J0 * PL + b * PD; P.push(x, H[b * W0 + a], z); Dt.push(tanahWarna(x, z)); W.push(c.r, c.g, c.b); const nx = tg(a - 1, b) - tg(a + 1, b), nz = tg(a, b - 1) - tg(a, b + 1), l = Math.hypot(nx, 2 * PD, nz); nm.push(nx / l, 2 * PD / l, nz / l) }
        const atasZ = J0 == -1 && I0 > -4 ? PS - 8 : PS, pel = (x, z) => (z < -1500 && x > -782.5) || (z < -1440 && x > -362)
        for (let b = 0; b < atasZ; b++) for (let a = 0; a < PS; a++) { if (pel(I0 * PL + (a + .5) * PD, J0 * PL + (b + .5) * PD)) continue; const k = b * W0 + a; ix.push(k, k + W0, k + 1, k + 1, k + W0, k + W0 + 1) }
        // Tirai di tepi petak yang bertetangga dengan lembar renggang.
        for (const [di, dj, el] of [[-1, 0, b => [0, b]], [1, 0, b => [PS, b]], [0, -1, a => [a, 0]], [0, 1, a => [a, PS]]]) if (!ada(I0 + di + ',' + (J0 + dj)) && (J0 + dj < 0 || I0 < -2 || J0 >= 10)) for (let q = 0; q < PS; q++) { const [a0, b0] = el(q), [a1, b1] = el(q + 1), k0 = b0 * W0 + a0, k1 = b1 * W0 + a1, m = P.length / 3; for (const k of [k0, k1]) { P.push(P[k * 3], P[k * 3 + 1] - 4, P[k * 3 + 2]); W.push(W[k * 3], W[k * 3 + 1], W[k * 3 + 2]); Dt.push(Dt[k]); nm.push(nm[k * 3], nm[k * 3 + 1], nm[k * 3 + 2]) } ix.push(k0, m, k1, k1, m, m + 1, k0, k1, m, k1, m + 1, m) }
        if (!ix.length) return; const g = new THREE.BufferGeometry(); for (const [k, l, w] of [['position', P, 3], ['color', W, 3], ['normal', nm, 3], ['aDirt', Dt, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, w)); g.setIndex(ix); g.computeBoundingSphere()
        const m = new THREE.Mesh(g, earth), x = I0 * PL, z = (J0 + .5) * PL; m.receiveShadow = true; scene.add(keep(m, z, false, x, x + PL)); chunks[chunks.length - 1].far = 310 }
      for (const s of rapat) buatPetak(s); for (const s of rapatB) { const [i, j] = s.split(',').map(Number); nanti((i + .5) * PL, (j + .5) * PL, 0, () => buatPetak(s)) }
      // Lembar renggang di antara petak rapat, dibagi per 800 m.
      const R = 40, HJ = new Map(), hj = (I, J) => { const k = I * 4096 + J; let v = HJ.get(k); if (v == null) { const x = I * R, z = J * R; HJ.set(k, v = (z > -22 && !diUtara(x, z) ? Kota.medan(x, z) : hitungKota(x, z)) - .25 - 14 * Math.max(sm(1440, 1540, x), z > -40 ? sm(330, 480, x) : 0)) } return v }, lembar = new Map()
      for (let I = -76; I < 39; I++) for (let J = -68; J < 65; J++) { const x = I * R, z = J * R; if ((J >= -1 && x > -160 && x < 140 && z < 780) || (z > 40 && x > 120) || (z < -1400 && x > -790 && x < 180) || ada(Math.floor(x / PL) + ',' + Math.floor(z / PL)) || Kota.pantai(x + 20, z + 20) < -45) continue
        const k = Math.floor(x / 800) + ',' + Math.floor(z / 800); if (!lembar.has(k)) lembar.set(k, [[], []]); const [lp, lc] = lembar.get(k), t = (i, j) => [i * R, hj(i, j), j * R]; for (const v of [t(I, J), t(I, J + 1), t(I + 1, J), t(I + 1, J), t(I, J + 1), t(I + 1, J + 1)]) { lp.push(...v); c.set('#6f8344').offsetHSL(0, 0, .03 * Math.sin(v[0] * .05 + v[2] * .08)); lc.push(c.r, c.g, c.b) } }
      const bl = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); for (const [k, [lp, lc]] of lembar) { const [a, b] = k.split(',').map(Number), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3)); lg.computeVertexNormals(); scene.add(keep(new THREE.Mesh(lg, bl), (b + .5) * 800, false, a * 800, a * 800 + 840)); chunks[chunks.length - 1].far = 720 } }
    const low = new THREE.Mesh(new THREE.PlaneGeometry(6200, 6800), new THREE.MeshLambertMaterial({ color: '#4a6a3e' })); low.rotation.x = -Math.PI / 2; low.position.set(-700, -13, -100); scene.add(low)

    const thin = [], lods = [], inst = (geo, list, set, shadow, mat = flat, { lo, dep, tint, far = 215 } = {}) => {
      const o = new THREE.Object3D(), by = new Map(), at = new Map()
      for (const e of list) { const k = Math.floor(e.z / 60) + ',' + (e.z < -30 || diUtara(e.x, e.z) ? Math.floor(e.x / 140) : 'n'); by.has(k) ? by.get(k).push(e) : by.set(k, [e]) }
      for (const [id, l] of by) {
        const [k0, X] = id.split(','), k = +k0, kota = X != 'n', xc = kota ? (+X + .5) * 140 : 0, ys = l.reduce((a, e) => a + base(e.x, e.z), 0) / l.length; const wrap = q => { const g = new THREE.BufferGeometry(); for (const n in q.attributes) g.setAttribute(n, q.attributes[n]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(xc, kota ? ys + 4 : 12, k * 60 + 30), kota ? 100 : 80); return g }
        const g = wrap(geo), m = new THREE.InstancedMesh(g, mat, l.length)
        if (lo) lods.push({ m, x: kota ? xc : null, z: k * 60 + 30, hi: g, lo: wrap(lo) }); if (dep) m.customDepthMaterial = dep
        if (tint) l.forEach((e, i) => m.setColorAt(i, tint(e)))
        l.forEach((e, i) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); set(o, e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); at.set(e, [m, i]) })
        m.castShadow = shadow; m.receiveShadow = true; scene.add(kota ? keep(m, k * 60 + 30, shadow, xc - 70, xc + 70) : keep(m, k * 60 + 30, shadow)); chunks[chunks.length - 1].far = far; m.userData.n = l.length; if (far < 215) thin.push(m)
      }
      return at
    }
    const stone = new THREE.IcosahedronGeometry(1, 3), sp = stone.attributes.position, gravel = Nature.rock(soil, .25), mossy = Nature.rock(soil, .85)
    for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i); let f = 1.02; for (const [a, b, c, d] of [[.8, .5, .3, .86], [-.7, .6, .4, .84], [.1, .3, -.95, .88], [-.3, .8, -.5, .9], [.5, -.1, .86, .87], [-.9, -.1, -.4, .9], [.2, .97, .1, .93]]) { const q = x * a + y * b + z * c; if (q > d) f = Math.min(f, d / q * 1.02) } f *= 1 + .035 * Math.sin(x * 7 + y * 5) * Math.sin(z * 8 - y * 6); sp.setXYZ(i, x * f, y * f, z * f) }
    inst(merge([[stone, '#8b8a80']]), rocks, (o, r) => { o.position.set(r.x, base(r.x, r.z) - .02, r.z); o.rotation.set(0, r.a, 0); o.scale.set(r.r * 1.04, r.h * 1.07, r.r * 1.04) }, true, gravel)
    inst(merge([[stone.clone(), '#7a7b72']]), boulders.filter(b => !b.big), (o, r) => { o.position.set(r.x, base(r.x, r.z), r.z); o.rotation.set(Math.sin(r.a), r.a, 0); o.scale.set(r.r, r.r * .7, r.r * .9) }, false, mossy)
    inst(merge([[stone.clone(), '#85837a']]), boulders.filter(b => b.big), (o, r) => { o.position.set(r.x, base(r.x, r.z) + r.r * .25, r.z); o.rotation.set(0, r.a, 0); o.scale.set(r.r, r.r * 1.15, r.r) }, true, mossy)

    // Pohon, semak, dan rumput dari lembar daun. Yang jauh memakai bentuk lebih ringan.
    const green = Nature.leafy(leafMap), low2 = Nature.leafy(leafMap, .42, .8), dep = Nature.depth(leafMap), tc = new THREE.Color()
    const tint = (a, b, e) => tc.setHSL(0, 0, 1).lerp(new THREE.Color(Math.sin(e.a * 9) > 0 ? a : b), .55 * Math.abs(Math.sin(e.a * 31)))
    const kinds = [[0, 0, Nature.kayuPutih(66, 1, 11), Nature.kayuPutih(26, 1.5, 11)], [0, 1, Nature.kayuPutih(58, 1.08, 23), Nature.kayuPutih(24, 1.55, 23)], [1, 0, Nature.broad(84, 1, 31), Nature.broad(34, 1.5, 32)], [1, 1, Nature.broad(76, 1.06, 45), Nature.broad(30, 1.6, 46)], [2, 0, Nature.glodokan(150, 1, 81), Nature.glodokan(54, 1.6, 82)], [2, 1, Nature.glodokan(140, 1.05, 83), Nature.glodokan(50, 1.65, 84)], [3, 0, Nature.cemara(150, 1, 91), Nature.cemara(50, 1.65, 92)], [3, 1, Nature.cemara(138, 1.06, 93), Nature.cemara(46, 1.7, 94)]]
    const tanamPohon = l => { for (const [k, v, hi, lo] of kinds) inst(hi, l.filter(e => e.k == k && (e.a * 10 | 0) % 2 == v), (o, e) => { o.position.set(e.x, base(e.x, e.z) - .1, e.z); o.rotation.set(Math.sin(e.a * 7) * .035, e.a, Math.cos(e.a * 5) * .035); o.scale.set(e.s, e.s * (k ? 1.05 : 1.12) * (.92 + .16 * Math.abs(Math.sin(e.a * 3))), e.s) }, true, green, { lo, dep, tint: e => k == 3 ? tint('#9fb58c', '#8aa884', e) : k == 2 ? tint('#b9cf9a', '#9fbf8c', e) : k ? tint('#e9d98a', '#a9c98a', e) : tint('#d3dcc0', '#e8e4bd', e) }) }; tanamPohon([...trees, ...lereng, ...(typeof Inap == 'undefined' ? [] : Inap.pohon())])

    const bm = new Map(), stand = (o, b) => { o.position.set(b.x, base(b.x, b.z), b.z); o.rotation.y = b.a; o.scale.setScalar(b.s * 1.12) }
    for (const [v, geo] of [Nature.bush(61), Nature.grass(5, 62, 1.45), Nature.bush(63)].entries()) for (const [k, q] of inst(geo, brush.filter((b, i) => i % 3 == v), stand, true, low2, { dep, tint: e => tint('#e6dc8e', '#a5cc92', e) })) bm.set(k, q)
    const gRumput = Nature.grass(3, 71), gPerdu = Nature.bush(61), tanamRumput = l => inst(gRumput, l, (o, b) => { o.position.set(b.x, base(b.x, b.z) - .02 + (b.y || 0), b.z); o.rotation.y = b.a; o.scale.set(b.s, b.s * .82, b.s) }, false, low2, { far: 112, tint: e => e.kering ? tint('#ffe9a8', '#f0cf86', e) : tint('#f0dc92', '#a8cf8e', e) }); tanamRumput(turf); if (typeof Inap != 'undefined') tanamRumput(Inap.rumput())
    const tanamPerdu = l => inst(gPerdu, l, stand, false, low2, { dep, tint: e => tint('#d9dcae', '#b4c79c', e) }); tanamPerdu(perdu)
    Utara.tanam(nanti, { pohon: tanamPohon, perdu: tanamPerdu, rumput: tanamRumput, solids })
    const o = new THREE.Object3D()
    const setBrush = i => { const b = brush[i], [mesh, slot] = bm.get(b); o.position.set(b.x, base(b.x, b.z) + (b.cut ? .01 : 0), b.z); o.rotation.set(0, b.a, 0); const s = b.s * 1.12; b.cut ? o.scale.set(s * .8, .1, s * .8) : o.scale.set(s * (1 + .3 * b.down), s * (1 - .72 * b.down), s * (1 + .3 * b.down)); o.updateMatrix(); mesh.setMatrixAt(slot, o.matrix); mesh.instanceMatrix.needsUpdate = true }

    // Sungai dan danau.
    const rip = Nature.ripple(), water = Nature.water(rip, sky2)
    // Lembar air berpetak; tiap titik tahu dalamnya dan arah arusnya.
    const pool = (xs, zs, y, flow, z0, dasar = base) => {
      const p = [], d = [], f = [], ix = [], w = xs.length
      zs.forEach((z, j) => xs.forEach((x, i) => { p.push(x, y, z); d.push(y - dasar(x, z)); f.push(...flow(x, z)); if (i && j) { const a = j * w + i; ix.push(a - w - 1, a - 1, a - w, a - w, a - 1, a) } }))
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(d, 1)); g.setAttribute('aFlow', new THREE.Float32BufferAttribute(f, 2)); g.setIndex(ix); g.computeBoundingSphere()
      const m = new THREE.Mesh(g, water); m.renderOrder = 1; scene.add(keep(m, z0)); return m
    }
    const span = (a, b, d) => { const l = []; for (let v = a; v < b + d * .5; v += d) l.push(v); return l }, wide = [-130, -90, -66, ...span(-50, 50, 1), 66, 90, 130]
    pool(wide, span(164, 180, .5), base(cx(172), 172) + .34, () => [.42, .05], 172)
    pool(span(-73, -11, 1), span(226, 278, 1), .12, () => [.02, .03], 252)
    const still = new THREE.MeshPhongMaterial({ color: '#5d5a48', specular: '#cfd8d2', shininess: 90, transparent: true, opacity: .86 })
    const wet = holes.filter(q => q.d > .37).map(q => { const m = new THREE.CircleGeometry(q.r * .58, 14); m.rotateX(-Math.PI / 2); return [m, '#ffffff', M(q.x, base(q.x, q.z) + .1, q.z)] })
    if (wet.length) scene.add(keep(new THREE.Mesh(merge(wet), still), 326))

    // Jembatan kayu, dengan lantai papan, balok, tiang, dan pagar tali.
    const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (r, l, n = 7) => new THREE.CylinderGeometry(r, r, l, n), Q = Math.PI / 2
    for (const b of BRIDGES) {
      const y = rise(b.z), l = [], L = b.H + .9
      for (let z = -L + .15; z < L; z += .3) l.push([box(b.w * 2 + .3 + .12 * rnd(), .08, .27), ['#a07a4e', '#94703f', '#ab8657', '#8a683e'][Math.floor(rnd() * 4)], M((rnd() - .5) * .06, y + .012, b.z + z, 1, 1, 1, (rnd() - .5) * .02)])
      for (const x of [-1.1, 0, 1.1]) l.push([cyl(.19, 2 * L), '#6d4f30', M(x, y - .22, b.z, 1, 1, 1, 0, Q)])
      for (const sd of [-1, 1]) {
        l.push([cyl(.09, 2 * L), '#7c5a37', M(sd * b.w, y + .13, b.z, 1, 1, 1, 0, Q)], [cyl(.05, 2 * L), '#8b6a43', M(sd * (b.w + .22), y + .98, b.z, 1, 1, 1, 0, Q)])
        for (let z = -L; z <= L + .01; z += 2 * L / Math.round(L)) l.push([box(.13, 1.15, .13), '#6d4f30', M(sd * (b.w + .22), y + .48, b.z + z)])
        for (let z = -b.H + 4; z < b.H - 3; z += (2 * b.H - 8) / (b.H > 10 ? 3 : 2)) l.push([cyl(.17, 3.8), '#5d4329', M(sd * 1.55, y - 2.05, b.z + z, 1, 1, 1, 0, 0, sd * .09)])
      }
      const m = new THREE.Mesh(merge(l), flat); m.castShadow = m.receiveShadow = true; scene.add(keep(m, b.z))
      pool(wide, span(b.z - b.H, b.z + b.H, .6), y - 2.95, () => [.5, .04], b.z)
    }
    const lg = LOGS.map(([z, r, a]) => { const x = cx(z); return [cyl(r, 10.4, 9), '#6b4c2e', M(x, base(x, z) + r * .8, z, 1, 1, 1, -Math.atan(a), 0, Q)] }), lm = new THREE.Mesh(merge(lg), flat); lm.castShadow = lm.receiveShadow = true; scene.add(keep(lm, 553))

    // Papan petunjuk.
    const sign = (x, z, top, sub, balik) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8a6238'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#5d3f22'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242); g.fillStyle = '#fbf1da'; g.textAlign = 'center'; g.textBaseline = 'middle'
      let f = 92; do { f -= 4; g.font = `700 ${f}px "Barlow Condensed","Arial Narrow",sans-serif` } while (g.measureText(top).width > 440); g.fillText(top, 256, 98); g.font = '600 46px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillText(sub, 256, 186, 450)
      const y = base(x, z), b = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })), p = new THREE.Mesh(merge([[box(.12, 2.1, .12), '#5d4329', M(-.7, .9, .08)], [box(.12, 2.1, .12), '#5d4329', M(.7, .9, .08)], [box(2.34, 1.19, .05), '#6d4b2a', M(0, 1.65, .03)]]), flat), q = new THREE.Group()
      b.position.set(0, 1.65, -.0); b.rotation.y = Math.PI; q.add(b, p); q.position.set(x, y, z); q.rotation.y = (x > cx(z) ? .3 : -.3) * (balik ? -1 : 1) + (balik ? Math.PI : 0); scene.add(keep(q, z))
    }
    sign(cx(296) + 5.4, 296, 'JALAN BERLUBANG', 'cari celah, 60 m'); sign(cx(366) + 4.6, 366, 'JEMBATAN KAYU', 'maks. 20 ton, pelan'); sign(cx(466) - 5.6, 466, 'BATU BESAR', 'jalan berkelok'); sign(cx(541) + 5.8, 541, 'BATANG KAYU', 'lewati tegak lurus'); sign(4.6, 582, 'JEMBATAN PANJANG', 'satu truk, pelan')
    sign(cx(30) + 5.6, 30, 'JELAJAH RIMBA', 'utara Bukit Tatanggo')
    // Tangga Bukit Tatanggo, 160 anak tangga, dan gazebo di puncak.
    { const l = [], n = 170, B = BUKIT, L0 = B.x1 - B.x0, dx = L0 / n, dy = B.h / n, y0 = B.y + .02
      for (let i = 0; i < n; i++) l.push([box(dx + .03, .34, 1.9), i % 2 ? '#c3bdae' : '#b3ad9e', M(B.x0 + dx * (i + .5), y0 + dy * (i + 1) - .17, B.tz)])
      const L = Math.hypot(L0, B.h), a = Math.atan2(B.h, L0), my = y0 + B.h / 2, mx = (B.x0 + B.x1) / 2; for (const s of [-1, 1]) { l.push([box(L, .42, .2), '#d8d2c2', M(mx, my + .1, B.tz + s * 1.05, 1, 1, 1, 0, 0, a)], [box(L, .07, .07), '#e8e2d2', M(mx, my + 1.02, B.tz + s * 1.05, 1, 1, 1, 0, 0, a)]); for (let i = 0; i <= 22; i++) l.push([box(.07, .95, .07), '#e8e2d2', M(B.x0 + L0 * i / 22, y0 + B.h * i / 22 + .55, B.tz + s * 1.05)]) }
      const gx = B.x + 2, gz = B.z - 1, gy = base(gx, gz); l.push([cyl(3.3, .5, 8), '#c3bdae', M(gx, gy + .1, gz)], [new THREE.ConeGeometry(4, 1.9, 8), '#a4472f', M(gx, gy + 3.95, gz)], [new THREE.ConeGeometry(1.5, .9, 8), '#8f3a26', M(gx, gy + 4.9, gz)]); for (let i = 0; i < 8; i++) { const q = (i + .5) * Math.PI / 4; l.push([cyl(.11, 2.8, 8), '#efe8d8', M(gx + Math.cos(q) * 2.9, gy + 1.7, gz + Math.sin(q) * 2.9)]); if (i != 2 && i != 3) l.push([box(1.9, .1, .4), '#8a6238', M(gx + Math.cos(q + .39) * 2.5, gy + .8, gz + Math.sin(q + .39) * 2.5, 1, 1, 1, Math.PI / 2 - q - .39)]) }
      const m = new THREE.Mesh(merge(l), flat); m.receiveShadow = true; scene.add(keep(m, B.z, false, B.x0, B.x1)); chunks[chunks.length - 1].far = 240 }
    for (const c of CAMPS) if (c.z > 0) sign(cx(c.z - 19) - 6.2, c.z - 19, c.n.toUpperCase(), 'tempat berkemah')

    // Perkemahan: patok, api unggun, bangku kayu, dan ciri tiap tempat.
    const flames = [], fx = 8.2, blaze = Nature.flame(rip)
    for (const c of CAMPS) {
      const post = [], fz = c.z + 1.5, fy = base(fx, fz), g = (x, z) => base(x, c.z + z)
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, x = Math.cos(a) * 13.5, z = Math.sin(a) * 13.5; if (Math.abs(x) > 3.6) post.push([cyl(.1, 1, 6), '#e0702a', M(x, g(x, z) + .4, c.z + z)]) }
      for (let i = 0; i < 9; i++) post.push([new THREE.IcosahedronGeometry(.2, 0), '#77766c', M(fx + Math.cos(i * .7) * .65, fy + .08, fz + Math.sin(i * .7) * .65)])
      for (const a of [0, 1, 2]) post.push([cyl(.08, 1, 6), '#5a3f28', M(fx, fy + .16, fz, 1, 1, 1, a * 1.05, Q - .2)])
      for (const a of [.6, 2.3]) post.push([cyl(.22, 1.7, 8), '#7a5a3a', M(fx + Math.cos(a) * 1.9, fy + .2, fz + Math.sin(a) * 1.9, 1, 1, 1, -a, Q)])
      if (c.z == 250) { // dermaga ke danau
        for (let x = -14.6; x > -30; x -= .32) post.push([box(.28, .07, 1.8), rnd() < .5 ? '#a07a4e' : '#8f6d43', M(x, .62, c.z + 2)])
        for (let x = -18; x > -30; x -= 3.6) for (const s of [-1, 1]) post.push([cyl(.09, 2.4, 6), '#5d4329', M(x, .1, c.z + 2 + s * .85)])
      } else if (c.z == 436) { // meja piknik dan tumpukan kayu bakar
        const y = g(9, -6); post.push([box(1, .08, 2.2), '#a07a4e', M(9, y + .76, c.z - 6)], [box(.35, .07, 2.2), '#94703f', M(8.1, y + .45, c.z - 6)], [box(.35, .07, 2.2), '#94703f', M(9.9, y + .45, c.z - 6)])
        for (const z of [-.8, .8]) post.push([box(2, .1, .12), '#6d4f30', M(9, y + .4, c.z - 6 + z)], [box(.12, .75, .12), '#6d4f30', M(9, y + .38, c.z - 6 + z)])
        for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) post.push([cyl(.13, 1.1, 7), i % 2 ? '#7a5a3a' : '#8b6a43', M(11, g(11, 4) + .13 + j * .23, c.z + 3.4 + i * .27 + j * .13, 1, 1, 1, 0, 0, Q)])
      } else if (c.z == 690) { // pagar pandang dan bangku menghadap lembah
        for (let z = -9; z <= 9; z += 2.25) post.push([box(.13, 1.2, .13), '#6d4f30', M(-15.5, g(-15.5, z) + .55, c.z + z)])
        for (const h of [.55, 1.05]) post.push([box(.07, .11, 18.2), '#a07a4e', M(-15.5, g(-15.5, 0) + h, c.z)])
        post.push([box(.45, .08, 2), '#a07a4e', M(-13, g(-13, 0) + .46, c.z)], [box(.36, .44, .12), '#6d4f30', M(-13, g(-13, 0) + .22, c.z - .8)], [box(.36, .44, .12), '#6d4f30', M(-13, g(-13, 0) + .22, c.z + .8)])
      }
      const m = new THREE.Mesh(merge(post), flat); m.castShadow = true; scene.add(keep(m, c.z))
const f = new THREE.Mesh(Nature.flameShape(), blaze); f.position.set(fx, fy + .1, fz); scene.add(f); flames.push(f)
    }
    const fire = new THREE.PointLight('#ff9a45', .5, 16, 2); scene.add(fire)
    let cz = 1e9, cX = 1e9
    let sudahUkur = 0
    const tick = z => {
      if (!sudahUkur) { sudahUkur = 1; ukur() }
      const fx = posX()
      garap(z)
      Nature.time.value = performance.now() / 1e3 % 4000; sky2.l.value = Math.max(0, 1 - (fire.intensity - .5) / 1.5)
      
      if (Math.abs(z - cz) < 2 && Math.abs(fx - cX) < 2) return; cz = z; cX = fx; const c = near0(z), i = CAMPS.indexOf(c); fire.position.copy(flames[i].position); fire.position.y += .9
      { const k = diUtara(fx, z) ? 1 : Math.max(1 - sm(-70, 0, z), 0), q = 1 + 1.1 * k; for (const m of [sky, stars, farM]) { m.scale.setScalar(q); m.position.set(fx * k, 0, z - 130 * q) } sky.position.z = z } { const X = z < 4 || diUtara(fx, z) ? fx : 0, d = Math.hypot(BUKIT.x - X, BUKIT.z - z), a = Math.atan2(BUKIT.x - X, BUKIT.z - z); tat.visible = d > 226; tat.position.set(X + 236 * Math.sin(a), 0, z + 236 * Math.cos(a)); tat.rotation.y = a + Math.PI }
      for (const k of chunks) { const d = Math.hypot(k.tetap ? 0 : k.z - z, Math.max(0, k.x0 - fx, fx - k.x1)); k.o.visible = d < Math.min((k.far || 215) + 30 * (k.far ? 0 : 1), kabut + 48); if (k.o.visible) k.lepas = 0; else if (d > 430 && !k.lepas && !k.rinci) { k.lepas = 1; k.o.traverse(q => { if (q.geometry && q.geometry.userData.pk == 1) q.geometry.dispose() }) } if (k.rinci && k.o.visible) { const g = k.rinci[d < k.rinci[2] + (k.o.geometry == k.rinci[0] ? 3 : 0) ? 0 : 1]; if (k.o.geometry != g) k.o.geometry = g } if (k.sh) k.o.castShadow = d < 62 }
      for (const l of lods) l.m.geometry = Math.abs(l.z - z) < 62 && (l.x == null || Math.abs(l.x - fx) < 105) ? l.hi : l.lo
    }

    // Gunung jauh, langit, bintang.
    const rg = [], rc = [], hz = new THREE.Color('#c3cfc0'), tc2 = new THREE.Color()
    for (const [rad, hh, col, ph] of [[330, 78, '#8fa9a8', 1], [285, 50, '#6f8f86', 5], [250, 27, '#587a63', 9]]) {
      const n = 180, top = i => { const a = i / n * 6.2832; let v = 0; for (const [f, w] of [[3, .3], [7, .26], [13, .2], [29, .12], [61, .06], [97, .035]]) v += w * (1 - Math.abs(Math.sin(a * f / 2 + ph * f))); return hh * (.25 + v) }
      for (let i = 0; i < n; i++) { const e = [i, i + 1].map(j => { const a = j / n * 6.2832, x = Math.cos(a) * rad, z = 130 + Math.sin(a) * rad; return [[x, -30, z, 0], [x, top(j % n), z, 1]] }); for (const q of [e[0][0], e[1][0], e[1][1], e[0][0], e[1][1], e[0][1]]) { rg.push(q[0], q[1], q[2]); tc2.set(col).lerp(hz, q[3] ? 0 : .95); rc.push(tc2.r, tc2.g, tc2.b) } }
    }
    // Siluet Bukit Tatanggo di cakrawala selatan, penanda arah dari sepanjang jalur.
    const tg = [], tw = []; { const n = 40, rg = tg, rc = tw, t = i => { const a = Math.abs(i / n * 2 - 1); return 37 * (1 - sm(.03, 1, a)) + 5 + .5 * Math.sin(i * 1.9) }, d = new THREE.Color('#56765a'), P = i => [(i / n * 2 - 1) * 74, -.001 * i], tri = (a, k) => { rg.push(...a); tc2.copy(d).lerp(hz, k); rc.push(tc2.r, tc2.g, tc2.b) }
      for (let i = 0; i < n; i++) { const [x, z] = P(i), [X, Z] = P(i + 1), q = [[x, -30, z], .9], w = [[X, -30, Z], .9], e = [[X, t(i + 1), Z], .1], r = [[x, t(i), z], .1]; for (const v of [q, w, e, q, e, r]) tri(...v) }
      for (const v of [[-3, 41.6, .5], [3, 41.6, .5], [0, 45.2, .5]]) tri(v, 0) }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(rg, 3)); mg.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3))
    const farM = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); farM.frustumCulled = false; scene.add(farM)
    const tm = new THREE.BufferGeometry(); tm.setAttribute('position', new THREE.Float32BufferAttribute(tg, 3)); tm.setAttribute('color', new THREE.Float32BufferAttribute(tw, 3)); const tat = new THREE.Mesh(tm, farM.material); tat.frustumCulled = false; scene.add(tat)
    if (typeof Namlea != "undefined") Namlea.build(scene, { nanti, keep, flat, sign, pool, inst, span, stone, solids, chunks, base, cx, tepi, earth, gravel, LAUT, DARAT, LAHAN, CAMPS, green, low2, dep, tint })
    const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: sky2.a, b: sky2.b, uT: Nature.time, uL: sky2.l, uR: { value: rip }, uSun: { value: Nature.SUN } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 a,b,uSun;uniform sampler2D uR;uniform float uT,uL;varying vec3 v;void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(b,a,pow(clamp(y*1.6,0.,1.),.7));
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.86,.6)*(pow(s,8.)*.12+pow(s,400.)*.9)*uL;
 vec2 p=d.xz/(d.y+.16)*.09+uT*.0009;float n=texture2D(uR,p).b*.55+texture2D(uR,p*2.3+.3).b*.3+texture2D(uR,p*5.1).b*.15,k=smoothstep(.5,.7,n)*smoothstep(.02,.2,d.y),e=texture2D(uR,p+uSun.xz*.02).b;
 c=mix(c,mix(mix(a,b,.5)*.92,mix(vec3(1.),b,.25)*(uL*.5+.5),clamp(.75-(e-n)*1.6,0.,1.)),k*(.25+.55*uL));gl_FragColor=vec4(c,1.);}` })); sky.position.z = 130; sky.renderOrder = -1; scene.add(sky)
    const sg = new THREE.BufferGeometry(), sv = []; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, e = .12 + rnd() * 1.3; sv.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, 130 + Math.sin(a) * Math.cos(e) * 400) }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3))
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff3d6', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(stars)
    const quality = q => { for (const m of thin) m.count = Math.round(m.userData.n * q) }
    return { garap, tampil() { return antre.length }, apiUlang() { cz = 1e9 }, setBrush, tick, quality, fire, sky, stars, farM, tat, water }
  }
  return { segar() { ns = -1 }, get kabut() { return kabut }, set kabut(v) { if (Math.abs(v - kabut) > 6 || v == 260) kabut = v }, tapak, airDi, deck, diUtara, bukit, kaki, TEC, lantaiTec, POM, dek, tepi, fokus, PARKIR: Pel.PARKIR, DARAT, LAUT, LAHAN, h, base, cx, rocks, brush, trees, solid, solids, holes, boulders, gap, rise, near, build, merge, M, CAMPS, BRIDGES, BUKIT, END, START, sm }
})()
