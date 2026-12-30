// Lima toko Indomart di Namlea: Tatanggo, Tugu Tani, H.M. Husnie Hentihu, Ahmad Yani, dan Bunga Cengkeh.
// Letak dan bentuk tokonya mengikuti Google Maps; papan nama dan warnanya rancangan sendiri. Semua toko memakai satu bentuk yang sama supaya ringan.
const Indomart = (() => {
  const Q = Math.PI / 2, U = 6, V = 12, LT = .1, PU = [.4, 2.2]
  // L: v = 0 di muka toko dan mengarah ke jalan. hal: dalam halaman parkir.
  const T = Kota.MART.map((L, i) => ({ i, L, n: L.n, hal: L.hal, d: L.d, kasir: null }))
  const LANTAI = [], KOTAK = []
  for (const { L } of T) { LANTAI.push([L, -U, U, -V, 1.7, LT]); KOTAK.push([L, -U - .3, U + .3, -V - .3, .2, 5.4], [L, -U - .5, U + .5, .2, 2.3, 5.4, 2.7]) }
  const PARKIR = T.map(q => { const v = q.hal - 2.7, [x, z] = q.L.t(0, v); return { x, z, id: 'im' + q.i, mart: q, n: 'Indomart ' + q.n, d: q.d, keran: q.L.t(-6.7, 1.2), jauh: 34, darat: 1 } }), TITIK = {}
  T.forEach((q, i) => { TITIK[-733 - i] = [...q.L.t(-.5, q.hal - 2.7), q.L.a + Q] })
  // Denah untuk langkah Ray dan kamera di dalam toko: [u0, u1, v0, v1, tinggi].
  const RAK = [-1.5, 2], DENAH = [[-U - .15, -U + .13, -V, .15], [U - .13, U + .15, -V, .15], [-U, U, -V - .15, -V + .13], [-U, PU[0], -.1, .1], [PU[1], U, -.1, .1], ...RAK.map(u => [u - .5, u + .5, -9.4, -4.6, 1.75]), [-5.5, .5, -V, -11.2, 2.2], [1.1, 5.9, -V, -11.45, 1.9], [-5.9, -5.35, -9.7, -4.4, 1.9], [4.75, 5.9, -9.2, -6.8, 1.05], [5.25, 5.9, -5.7, -3.1, 1.9], [-4.9, -2, -2.5, -1.75, 1.05], [4.2, 5.7, -1.6, -.7, 1], [-6.2, -5.8, 1.5, 1.9], [5.8, 6.2, 1.5, 1.9], [2.7, 4.3, .5, 1.1, 1.1]]
  const WARNA = ['#d8362a', '#f0b429', '#2f7fc1', '#4b9b4a', '#f2f0e8', '#e2742a', '#7a4aa0', '#c9356e', '#2fa39a', '#8a5a34']
  let sd = 881; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pilih = l => l[Math.floor(rnd() * l.length)]

  function bentuk() {
    const { box, cyl } = Namlea.alat, M = World.M, l = [], k = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), bola = r => new THREE.SphereGeometry(r, 7, 5), putih = '#f1efe8', biru = '#1f6f8f', jingga = '#ef8a2c', y0 = LT
    // Lantai keramik dan dinding.
    t(box(2 * U + .2, .2, V + 1.8), '#d5d2c8', 0, 0, (1.7 - V) / 2); for (let u = -5.4; u < 6; u += 1.2) for (let v = -11.4; v < 0; v += 1.2) if ((Math.round(u / 1.2 + v / 1.2) & 1)) t(box(1.17, .006, 1.17), '#e6e3da', u, y0 + .003, v)
    t(box(.22, 3.7, V), putih, -U, 1.85, -V / 2); t(box(.22, 3.7, V), putih, U, 1.85, -V / 2); t(box(2 * U, 3.7, .22), putih, 0, 1.85, -V); t(box(2 * U + .6, .14, V + .4), '#8b918f', 0, 3.72, -V / 2)
    // Muka toko: kotak papan nama, kanopi seng, dan lampu sorot bertangkai.
    t(box(2 * U + .9, 1.75, .5), '#efd9c6', 0, 4.2, .12); t(box(2 * U + .5, 1.45, .1), biru, 0, 4.2, .4); t(box(2 * U + .5, .16, .12), jingga, 0, 3.55, .42); t(box(2 * U + .5, .05, .12), '#ffffff', 0, 3.67, .42)
    t(box(2 * U + 1, .07, 2.3), '#aab0ac', 0, 3.1, 1.2, 1, 1, 1, 0, .06); for (let i = 0; i < 32; i++) t(box(.05, .03, 2.3), '#aeb4b0', -6.3 + i * .407, 3.15, 1.2, 1, 1, 1, 0, .06); t(box(2 * U + 1, .12, .08), '#d8cba4', 0, 3.02, 2.3); for (const u of [-U, U]) { t(box(.16, 3, .16), '#e6e2d4', u, 1.5, 1.7); t(box(.4, .3, .4), '#c9c5b8', u, .15, 1.7) }
    for (const u of [-4.8, -2.4, 0, 2.4, 4.8]) { t(box(.05, .05, 1), '#c9ccca', u, 5.3, .75, 1, 1, 1, 0, -.35); t(box(.32, .1, .2), '#e2c14a', u, 5.46, 1.22, 1, 1, 1, 0, .5) }
    // Kaca depan bersekat, pintu geser terbuka, dan pintu besi lipat di sisi-sisinya.
    for (const [a, b] of [[-5.5, PU[0]], [PU[1], 5.5]]) { for (let u = a; u <= b + .01; u += (b - a) / Math.round((b - a) / 1.1)) t(box(.06, 2.75, .08), '#dfe2e0', u, y0 + 1.38, 0); for (const y of [.06, 1.9, 2.74]) t(box(b - a, .07, .08), '#dfe2e0', (a + b) / 2, y0 + y, 0) } t(box(PU[1] - PU[0], .12, .1), '#dfe2e0', 1.3, y0 + 2.45, 0)
    t(box(2 * U, .24, .24), putih, 0, 2.98, 0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) t(box(.07, 2.8, .2), i % 2 ? '#d9cf9f' : '#c6bb88', s * (5.88 - i * .08), y0 + 1.4, .2 + .06 * (i % 2)); for (let i = 0; i < 4; i++) t(box(.07, 2.8, .2), i % 2 ? '#d9cf9f' : '#c6bb88', -.3 + i * .08, y0 + 1.4, .2)
    // Poster polos berwarna di kaca, krat jingga, dan galon di teras.
    for (const [u, c] of [[-4.9, jingga], [-3.8, '#f4d35e'], [-2.7, '#5bb5c9'], [3.1, '#f4d35e'], [4.3, jingga]]) { t(box(.85, .55, .02), c, u, 2.72, .1); t(box(.6, .1, .022), '#ffffff', u, 2.8, .105); t(box(.4, .08, .022), '#ffffff', u, 2.63, .105) }
    for (let i = 0; i < 4; i++) for (const u of [3.1, 3.9]) { t(box(.62, .24, .42), i % 2 ? '#e8641f' : '#d95814', u, y0 + .13 + i * .25, .8); t(box(.5, .03, .3), '#a8430f', u, y0 + .25 + i * .25, .8) }
    // Rak tengah, rak dinding, dan isinya.
    const isi = (u, v0, v1, s, tinggi) => { for (const h of tinggi) { let v = v0, w = pilih(WARNA), n = 0, silinder = false; while (v < v1) { if (n-- <= 0) { w = pilih(WARNA); n = 3 + Math.floor(rnd() * 4); silinder = rnd() < .4 } const q = .17; t(silinder ? cyl(q * .42, .25, 7) : box(.26, .27, q), w, u + s, y0 + h + .15, v + q / 2); v += q + .035 } } }
    for (const u of RAK) { t(box(.06, 1.6, 4.8), '#e9ebe8', u, y0 + .82, -7); t(box(.94, .14, 4.8), '#8d9896', u, y0 + .07, -7); for (const h of [.15, .55, .95, 1.33]) t(box(.92, .03, 4.8), '#d3d7d4', u, y0 + h, -7); for (const s of [-1, 1]) isi(u, -9.35, -4.7, s * .28, [.16, .56, .96, 1.34]); t(box(.96, .2, .05), biru, u, y0 + 1.72, -4.6) }
    for (const [u, a, b] of [[-5.62, -9.7, -4.4], [5.62, -5.7, -3.1]]) { const s = -Math.sign(u); t(box(.05, 1.8, b - a), '#e9ebe8', u - s * .23, y0 + .9, (a + b) / 2); for (const h of [.15, .55, .95, 1.35]) t(box(.48, .03, b - a), '#d3d7d4', u, y0 + h, (a + b) / 2); if (u < 0) isi(u, a + .05, b - .15, .04, [.16, .56, .96, 1.36]); t(box(.06, .22, b - a), u < 0 ? biru : jingga, u - s * .2, y0 + 1.85, (a + b) / 2) }
    // Rak roti: roti tawar dan roti isi dalam bungkus.
    for (const h of [.16, .56, .96, 1.36]) for (let i = 0; i < 9; i++) { const v = -5.52 + i * .28; t(box(.3, .17, .2), i % 3 ? '#d39a55' : '#c1803b', 5.56, y0 + h + .1, v); t(box(.31, .05, .21), ['#f2f0e8', '#d8362a', '#2f7fc1'][(i + Math.round(h * 5)) % 3], 5.56, y0 + h + .1, v) }
    t(box(4.8, 1.8, .06), '#e9ebe8', 3.5, y0 + .9, -11.8); for (const h of [.15, .55, .95, 1.35]) { t(box(4.8, .03, .45), '#d3d7d4', 3.5, y0 + h, -11.65); let u = 1.15, w = pilih(WARNA), n = 0; while (u < 5.75) { if (n-- <= 0) { w = pilih(WARNA); n = 3 + Math.floor(rnd() * 3) } t(box(.2, .28, .24), w, u + .1, y0 + h + .16, -11.6); u += .235 } }
    // Kulkas minuman berpintu kaca.
    for (let i = 0; i < 4; i++) { const u = -4.75 + i * 1.5; t(box(1.44, 2.15, .66), '#eef1f1', u, y0 + 1.08, -11.56); t(box(1.26, 1.74, .03), '#23404c', u, y0 + 1.02, -11.225); t(box(1.44, .2, .02), i % 2 ? jingga : biru, u, y0 + 2.04, -11.22); for (let h = 0; h < 4; h++) for (let j = 0; j < 7; j++) t(h % 2 ? box(.11, .22, .02) : cyl(.055, .24, 7), i == 1 ? ['#f6f6f2', '#8fc1e0'][j % 2] : i == 2 ? ['#e0607a', '#f08c1e', '#8fbf4a'][(j + h) % 3] : WARNA[(i * 3 + h + j) % 10], u - .51 + j * .17, y0 + .36 + h * .43, -11.19); t(box(.03, .7, .05), '#9aa3a6', u + .6, y0 + 1.05, -11.17) }
    // Meja telur dan buah.
    t(box(1.1, .78, 2.3), '#8a6238', 5.33, y0 + .39, -8); t(box(1.14, .07, 2.36), '#6d4c2c', 5.33, y0 + .81, -8); for (let i = 0; i < 30; i++) t(bola(.052), i % 3 ? '#d9a878' : '#e4bd92', 4.95 + (i % 5) * .13, y0 + .88, -9 + Math.floor(i / 5) * .13, 1, 1.2, 1); for (let i = 0; i < 24; i++) t(bola(.075), '#f08c1e', 4.95 + (i % 4) * .17, y0 + .9 + .08 * (i > 15), -8.05 + Math.floor(i / 4) % 4 * .17); for (let i = 0; i < 20; i++) t(cyl(.026, .22, 6), '#f2d343', 4.95 + (i % 5) * .05 + Math.floor(i / 10) * .38, y0 + .9 + .03 * (i % 2), -7.25 + Math.floor(i / 5) % 2 * .24, 1, 1, 1, .1 * (i % 5), Q - .15)
    // Kasir: meja, layar, laci, dan rak kecil; peti es krim di dekat kaca.
    t(box(2.9, .92, .72), '#f3f1ea', -3.45, y0 + .46, -2.12); t(box(2.94, .2, .02), jingga, -3.45, y0 + .74, -2.49); t(box(3, .05, .8), biru, -3.45, y0 + .94, -2.12); t(box(.38, .3, .04), '#1b1f22', -4.2, y0 + 1.2, -2, 1, 1, 1, .15); t(cyl(.03, .16, 7), '#33383b', -4.2, y0 + 1.03, -2); t(box(.3, .1, .28), '#33383b', -3.6, y0 + 1.01, -2.1); for (let i = 0; i < 6; i++) t(box(.09, .13, .07), WARNA[i], -2.75 + i * .11, y0 + 1.03, -2.3); t(box(1.3, .32, .06), biru, -3.45, y0 + 2.5, -2.12); t(box(1.1, .06, .065), '#ffffff', -3.45, y0 + 2.5, -2.12); for (const s of [-.5, .5]) t(cyl(.01, .35, 5), '#8d9398', -3.45 + s, y0 + 2.83, -2.12)
    t(box(1.45, .82, .85), '#eef1f1', 4.95, y0 + .41, -1.15); t(box(1.35, .05, .75), '#7fb3c6', 4.95, y0 + .85, -1.15); t(box(1.46, .2, .02), '#5bb5c9', 4.95, y0 + .5, -1.585)
    // Keran untuk wudu di samping toko.
    t(box(.4, 1.1, .3), '#c9c6bb', -6.7, .55, .95); t(cyl(.03, .3, 6).rotateX(Q), '#8d9398', -6.7, .85, 1.2); t(box(.9, .1, .7), '#a7a49a', -6.7, .05, 1.35)
    for (const u of [-4, 0, 4]) for (const v of [-9.6, -6, -2.4]) k.push([box(.16, .03, 1.5), '#ffffff', M(u, 3.42, v)])
    { const p = Huruf.tulis('INDOMART', 1, .1, .19), h = Math.min(1, 7.4 / p.L), H = Huruf.tulis('INDOMART', h, .1, .19 * h); return { isi: World.merge(l), lampu: World.merge(k), huruf: World.merge(H.l.flatMap(([a, b]) => [[a, '#ffffff'], [b, '#b9c4c8']])), bawah: 4.27 - h / 2 } }
  }
  function build(scene, W) {
    const { keep, solids, nanti } = W, { box, papan } = Namlea.alat, M = World.M, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#26241f' }), terang = new THREE.MeshBasicMaterial({ color: '#fdfcf4' }), hm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#77756f', side: THREE.DoubleSide }), langit = new THREE.MeshLambertMaterial({ color: '#e6e4dc', emissive: '#7a7870', side: THREE.DoubleSide }); let B = null
    const kaca = new THREE.MeshLambertMaterial({ color: '#a9c9d2', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })
    for (const { L, n, hal } of T) {
      const padat = (u, v, r) => { const [x, z] = L.t(u, v); solids.push({ x, z, r, s: 2 }) }, deret = (a, b, c, d, r = .4) => { const m = Math.ceil(Math.hypot(c - a, d - b) / .75); for (let i = 0; i <= m; i++) padat(a + (c - a) * i / m, b + (d - b) * i / m, r) }
      deret(-U, 0, -U, -V); deret(U, 0, U, -V); deret(-U, -V, U, -V); deret(-5.6, 0, .1, 0, .22); deret(2.45, 0, 5.6, 0, .22); padat(-U, 1.7, .22); padat(U, 1.7, .22); padat(3.5, .8, .5); padat(-6.7, .95, .28)
      Peta.bangun.push([...L.t(0, -V / 2), L.a, 2 * U, V])
      // Motor pelanggan diparkir di sisi kanan halaman.
      const jm = Math.min(3, hal > 8 ? 3 : 2); for (let i = 0; i < jm; i++) { const [x, z] = L.t(3.4 + i * .95, 3.05); Mobil.motor(x, L.y + .04, z, L.a + Math.PI + .12); padat(3.4 + i * .95, 3.05, .45) }
      nanti(L.x, L.z, 2, () => { B = B || bentuk(); const taruh = (g, m, u, y, v, b, far = 260) => { const q = g.isMesh ? g : new THREE.Mesh(g, m), [x, z] = L.t(u, v); q.position.set(x, L.y + y, z); q.rotation.y = L.a; q.castShadow = q.receiveShadow = b; scene.add(keep(q, L.z, true, L.x - 9, L.x + 9)); W.chunks[W.chunks.length - 1].far = far; return q }
        taruh(B.isi, mat, 0, 0, 0, true); taruh(B.huruf, hm, 1.9, B.bawah, .46, false, 200); taruh(B.lampu, terang, 0, 0, 0, false, 90); taruh(new THREE.PlaneGeometry(2 * U - .2, V - .2).rotateX(Q), langit, 0, 3.46, -V / 2, false, 120)
        taruh(new THREE.PlaneGeometry(5.8, 2.7), kaca, -2.6, LT + 1.4, .02, false, 120); taruh(new THREE.PlaneGeometry(3.3, 2.7), kaca, 3.85, LT + 1.4, .02, false, 120)
        const s = papan(n.toUpperCase(), 3.1, .62, '#ffffff', '#1f6f8f', ''); s.material.emissive.set('#6a6a6a'); s.material.emissiveMap = s.material.map; taruh(s, null, -4.3, 4.27, .47, false, 150)
        // Halaman semen dengan garis parkir kuning dan pembatas tepi.
        const h = [], t = (g, c, ...m) => h.push([g, c, M(...m)]); t(box(14.2, .1, hal - .1), '#85827a', 0, .0, (hal + 1.1) / 2); for (const u of [-7.1, 7.1]) for (let i = 0; i < Math.floor((hal - 2.5) / .8); i++) t(box(.2, .2, .8), i % 2 ? '#e2b02c' : '#26282a', u, .08, 1 + i * .8)
        for (const u of [-5.4, -3, -.6]) t(box(.1, .012, 2.1), '#d9a52a', u, .056, 3.2); for (const u of [2.95, 3.9, 4.85, 5.8]) t(box(.08, .012, 1.7), '#d9a52a', u, .056, 3.05); t(box(7.6, .012, .1), '#d9a52a', 0, .056, hal - 4.3); for (const u of [-4.2, -1.8]) t(box(1.4, .1, .16), '#e2b02c', u, .08, 2.45)
        taruh(World.merge(h), mat, 0, 0, 0, false) })
    }
  }
  return { T, LT, LANTAI, KOTAK, PARKIR, TITIK, DENAH, V, build }
})()
