// Lima toko Indomart dan sembilan toko Alfamini di Namlea.
// Letak dan bentuk tokonya mengikuti Google Maps; papan nama dan warnanya rancangan sendiri. Tiap merek memakai satu bentuk yang sama supaya ringan.
const Indomart = (() => {
  const Q = Math.PI / 2, U = 6, V = 12, LT = .1, PU = [.4, 2.2]
  // L: v = 0 di muka toko dan mengarah ke jalan. hal: dalam halaman parkir.
  const T = Kota.MART.map((L, i) => ({ i, L, n: L.n, m: L.merek, hal: L.hal, d: L.d, kasir: null }))
  const LANTAI = [], KOTAK = [], kode = i => i < 5 ? -733 - i : -776 - i
  for (const { L } of T) { LANTAI.push([L, -U, U, -V, 1.7, LT]); KOTAK.push([L, -U - .3, U + .3, -V - .3, .2, 5.4], [L, -U - .5, U + .5, .2, 2.3, 5.4, 2.7]) }
  const PARKIR = T.map(q => { const v = q.hal - 2.7, [x, z] = q.L.t(0, v); return { x, z, id: 'im' + q.i, mart: q, n: q.m + ' ' + q.n, d: q.d, keran: q.L.t(-6.7, 1.2), jauh: 34, darat: 1 } }), TITIK = {}
  T.forEach((q, i) => { TITIK[kode(i)] = [...q.L.t(-.5, q.hal - 2.7), q.L.a + Q] })
  // Denah untuk langkah Ray dan kamera di dalam toko: [u0, u1, v0, v1, tinggi].
  const RAK = [-1.5, 2], DENAH = [[-U - .15, -U + .13, -V, .15], [U - .13, U + .15, -V, .15], [-U, U, -V - .15, -V + .13], [-U, PU[0], -.1, .1], [PU[1], U, -.1, .1], ...RAK.map(u => [u - .5, u + .5, -9.4, -4.6, 1.75]), [-5.5, .5, -V, -11.2, 2.2], [1.1, 5.9, -V, -11.45, 1.9], [-5.9, -5.35, -9.7, -4.4, 1.9], [4.75, 5.9, -9.2, -6.8, 1.05], [5.25, 5.9, -5.7, -3.1, 1.9], [-4.9, -2, -2.5, -1.75, 1.05], [4.2, 5.7, -1.6, -.7, 1], [-6.2, -5.8, 1.5, 1.9], [5.8, 6.2, 1.5, 1.9], [2.7, 4.3, 1.08, 1.68, 1.1]]
  const WARNA = ['#d8362a', '#f0b429', '#2f7fc1', '#4b9b4a', '#f2f0e8', '#e2742a', '#7a4aa0', '#c9356e', '#2fa39a', '#8a5a34']
  let sd = 881; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pilih = l => l[Math.floor(rnd() * l.length)]

  // al: rupa Alfamini, dengan papan merah hati dan hijau muda, atap datar, serta kanopi lengkung.
  function bentuk(al) {
    const { box, cyl } = Namlea.alat, M = World.M, l = [], k = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), bola = r => new THREE.SphereGeometry(r, 7, 5), putih = '#f1efe8', biru = al ? '#a3243b' : '#1f6f8f', jingga = al ? '#8fbf3f' : '#ef8a2c', y0 = LT
    // Lantai keramik dan dinding.
    t(box(2 * U + .2, .2, V + 1.8), '#d5d2c8', 0, 0, (1.7 - V) / 2); for (let u = -5.4; u < 6; u += 1.2) for (let v = -11.4; v < 0; v += 1.2) if ((Math.round(u / 1.2 + v / 1.2) & 1)) t(box(1.17, .006, 1.17), '#e6e3da', u, y0 + .003, v)
    t(box(.22, 3.7, V), putih, -U, 1.85, -V / 2); Toilet.dinding(t, box, putih, 'v', U, .22, -V, 0, 0, 3.7, Toilet.MART.v); t(box(2 * U, 3.7, .22), putih, 0, 1.85, -V); t(box(2 * U + .6, .14, V + .4), '#8b918f', 0, 3.72, -V / 2)
    // Muka toko: kotak papan nama, kanopi seng, dan lampu sorot bertangkai.
    if (al) { t(box(2 * U + 1.1, 1.95, .7), '#f6f2ea', 0, 4.15, .2); t(box(2 * U + .7, 1.3, .1), biru, 0, 4.3, .58); t(box(2 * U + .7, .3, .1), jingga, 0, 3.42, .58); for (let i = 0; i < 6; i++) t(cyl(.3, .06, 18).rotateX(Q), i % 2 ? '#f0c63a' : jingga, -5.9 + i * .28, 4.3, .62 + i * .002); t(box(2 * U + 1.3, .14, .9), '#d9d3c6', 0, 5.18, .2); for (let i = 0; i < 9; i++) t(box(2 * U + .8, .06, .3), i % 2 ? '#f6f2ea' : biru, 0, 3.18 - .012 * i * i, .72 + i * .19, 1, 1, 1, 0, .12 + i * .035); for (const u of [-U, U]) t(box(.22, 3, .22), '#f6f2ea', u, 1.5, 1.7); } else {
    t(box(2 * U + .9, 1.75, .5), '#efd9c6', 0, 4.2, .12); t(box(2 * U + .5, 1.45, .1), biru, 0, 4.2, .4); t(box(2 * U + .5, .16, .12), jingga, 0, 3.55, .42); t(box(2 * U + .5, .05, .12), '#ffffff', 0, 3.67, .42)
    t(box(2 * U + 1, .07, 2.3), '#aab0ac', 0, 3.1, 1.2, 1, 1, 1, 0, .06); for (let i = 0; i < 32; i++) t(box(.05, .03, 2.3), '#aeb4b0', -6.3 + i * .407, 3.15, 1.2, 1, 1, 1, 0, .06); t(box(2 * U + 1, .12, .08), '#d8cba4', 0, 3.02, 2.3); for (const u of [-U, U]) { t(box(.16, 3, .16), '#e6e2d4', u, 1.5, 1.7); t(box(.4, .3, .4), '#c9c5b8', u, .15, 1.7) }
    for (const u of [-4.8, -2.4, 0, 2.4, 4.8]) { t(box(.05, .05, 1), '#c9ccca', u, 5.3, .75, 1, 1, 1, 0, -.35); t(box(.32, .1, .2), '#e2c14a', u, 5.46, 1.22, 1, 1, 1, 0, .5) }
    }
    // Kaca depan bersekat, pintu kaca di tengah (pintukaca.js), dan pintu besi lipat di sisi-sisinya.
    for (const [a, b] of [[-5.5, PU[0]], [PU[1], 5.5]]) { for (let u = a; u <= b + .01; u += (b - a) / Math.round((b - a) / 1.1)) t(box(.06, 2.75, .08), '#dfe2e0', u, y0 + 1.38, 0); for (const y of [.06, 1.9, 2.74]) t(box(b - a, .07, .08), '#dfe2e0', (a + b) / 2, y0 + y, 0) } t(box(PU[1] - PU[0], .12, .1), '#dfe2e0', 1.3, y0 + 2.45, 0)
    t(box(2 * U, .24, .24), putih, 0, 2.98, 0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) t(box(.07, 2.8, .2), i % 2 ? '#d9cf9f' : '#c6bb88', s * (5.88 - i * .08), y0 + 1.4, .2 + .06 * (i % 2)); for (let i = 0; i < 4; i++) t(box(.07, 2.8, .2), i % 2 ? '#d9cf9f' : '#c6bb88', -.3 + i * .08, y0 + 1.4, .2)
    // Poster polos berwarna di kaca, krat jingga, dan galon di teras.
    for (const [u, c] of [[-4.9, jingga], [-3.8, '#f4d35e'], [-2.7, '#5bb5c9'], [3.1, '#f4d35e'], [4.3, jingga]]) { t(box(.85, .55, .02), c, u, 2.72, .1); t(box(.6, .1, .022), '#ffffff', u, 2.8, .105); t(box(.4, .08, .022), '#ffffff', u, 2.63, .105) }
    for (let i = 0; i < 4; i++) for (const u of [3.1, 3.9]) { t(box(.62, .24, .42), al ? i % 2 ? '#3f8f5a' : '#357a4c' : i % 2 ? '#e8641f' : '#d95814', u, y0 + .13 + i * .25, 1.36); t(box(.5, .03, .3), al ? '#24583a' : '#a8430f', u, y0 + .25 + i * .25, 1.36) }
    // Rak tengah, rak dinding, dan isinya.
    for (const u of RAK) { t(box(.06, 1.6, 4.8), '#e9ebe8', u, y0 + .82, -7); t(box(.94, .14, 4.8), '#8d9896', u, y0 + .07, -7); for (const h of [.15, .55, .95, 1.33]) { t(box(.92, .03, 4.8), '#d3d7d4', u, y0 + h, -7); for (const s of [-1, 1]) t(box(.012, .035, 4.8), '#fff4d0', u + s * .466, y0 + h, -7) } for (const v of [-9.4, -4.6]) t(box(.94, 1.6, .03), '#e9ebe8', u, y0 + .82, v); t(box(.96, .2, .05), biru, u, y0 + 1.72, -4.6) }
    for (const [u, a, b] of [[-5.62, -9.7, -4.4], [5.62, -5.7, -3.1]]) { const s = -Math.sign(u); t(box(.05, 1.8, b - a), '#e9ebe8', u - s * .23, y0 + .9, (a + b) / 2); for (const h of [.15, .55, .95, 1.35]) { t(box(.48, .03, b - a), '#d3d7d4', u, y0 + h, (a + b) / 2); t(box(.012, .035, b - a), '#fff4d0', u + s * .246, y0 + h, (a + b) / 2) } for (const v of [a, b]) t(box(.48, 1.8, .03), '#e9ebe8', u, y0 + .9, v); t(box(.06, .22, b - a), u < 0 ? biru : jingga, u - s * .2, y0 + 1.85, (a + b) / 2) }
    t(box(4.8, 1.8, .06), '#e9ebe8', 3.5, y0 + .9, -11.8); for (const h of [.15, .55, .95, 1.35]) { t(box(4.8, .03, .45), '#d3d7d4', 3.5, y0 + h, -11.65); t(box(4.8, .035, .012), '#fff4d0', 3.5, y0 + h, -11.42) }
    // Lemari pendingin berpintu kaca, meja telur dan buah, tumpukan keranjang, dan meja kasir.
    for (let i = 0; i < 8; i++) Barang.lemari(t, -5.125 + i * .75, y0, -11.24, i % 4 < 2 ? biru : jingga); for (const i of DIAM) for (const [g, c, m] of Barang.bingkai()) t(g.clone().applyMatrix4(m), c, -5.125 + i * .75 - .375, y0, -11.24)
    t(box(1.1, .74, 2.3), '#8a6238', 5.33, y0 + .37, -8); t(box(1.14, .07, 2.36), '#6d4c2c', 5.33, y0 + .775, -8); for (let i = 0; i <= 4; i++) t(box(1.06, .11, .018), '#b98a55', 5.32, y0 + .89, -9.12 + i * .56, 1, 1, 1, 0, 0, .13); t(box(.02, .08, 2.26), '#a87a46', 4.78, y0 + .85, -8); for (let i = 0; i < 4; i++) { t(box(1.04, .02, .55), '#9c7142', 5.32, y0 + .92, -8.84 + i * .56, 1, 1, 1, 0, 0, .15); t(box(.012, .075, .12), '#fff7d9', 4.765, y0 + .78, -8.84 + i * .56) }
    for (const [u, v, a] of Barang.TUMPUK.mart) for (const [g, c, m] of Barang.tumpuk(al ? '#c93a34' : '#ef8a2c', 4)) t(g.clone().applyMatrix4(m).rotateY(a), c, u, y0, v)
    Barang.meja(t, -3.45, y0, -2.12, '#f3f1ea', jingga); t(box(1.3, .32, .06), biru, -3.45, y0 + 2.5, -2.12); t(box(1.1, .06, .065), '#ffffff', -3.45, y0 + 2.5, -2.12); for (const s of [-.5, .5]) t(cyl(.01, .35, 5), '#8d9398', -3.45 + s, y0 + 2.83, -2.12)
    t(box(1.45, .82, .85), '#eef1f1', 4.95, y0 + .41, -1.15); t(box(1.35, .05, .75), '#7fb3c6', 4.95, y0 + .85, -1.15); t(box(1.46, .2, .02), '#5bb5c9', 4.95, y0 + .5, -1.585)
    // Keran untuk wudu di samping toko.
    t(box(.4, 1.1, .3), '#c9c6bb', -6.7, .55, .95); t(cyl(.03, .3, 6).rotateX(Q), '#8d9398', -6.7, .85, 1.2); t(box(.9, .1, .7), '#a7a49a', -6.7, .05, 1.35)
    for (const u of [-4, 0, 4]) for (const v of [-9.6, -6, -2.4]) k.push([box(.16, .03, 1.5), '#ffffff', M(u, 3.42, v)])
    { const nm = al ? 'ALFAMINI' : 'INDOMART', p = Huruf.tulis(nm, 1, .1, .19), h = Math.min(al ? .92 : 1, 7.4 / p.L), H = Huruf.tulis(nm, h, .1, .19 * h); return { isi: World.merge(l), lampu: World.merge(k), huruf: World.merge(H.l.flatMap(([a, b]) => [[a, '#ffffff'], [b, '#b9c4c8']])), bawah: (al ? 4.3 : 4.27) - h / 2, muka: al ? .64 : .46 } }
  }
  // Isi toko: barang yang dijual, barang pajangan, dan pintu kaca lemari pendingin.
  const DIAM = []
  function barang() {
    const H = [.17, .57, .97, 1.35], TG = [.36, .36, .34, .4]; Barang.TOKO.mart = Barang.jual('mart')
    return { jual: Barang.TOKO.mart, pajang: Barang.pajang(l => {
      const R = Barang.rakPanjang, I = Barang.ISI.mart, dua = (u, r, d, a, b, v0, v1) => { R(l, u, a, b, r, [.17, 1.35], TG, d); if (v0 - a > .2) R(l, u, a, v0 - .03, r, [.57, .97], TG, d); if (b - v1 > .2) R(l, u, v1 + .03, b, r, [.57, .97], TG, d) }; dua(-1.93, -Q, I.rumah, -9.35, -4.65, -8.9, -5.1); dua(-1.07, Q, I.bumbu, -9.35, -4.65, -9.3, -4.7); dua(1.57, -Q, I.kaleng, -9.35, -4.65, -9.3, -4.7); dua(-5.4, Q, I.pokok, -9.65, -4.45, -9.1, -5)
      R(l, 2.43, -9.35, -8.24, Q, H, TG, ['biskuit', 'wafer']); R(l, 2.43, -5.7, -4.65, Q, H, TG, ['kacang', 'cokelat']); R(l, 2.43, -8.2, -5.72, Q, [.17, 1.35], TG, ['mi', 'biskuit', 'kacang']); R(l, 5.4, -5.65, -3.15, -Q, [.17, 1.37], TG, ['roti', 'biskuit'])
      R(l, -11.45, 1.15, 5.85, 0, H, TG, ['sirup', 'minyak', 'kecap', 'tisu', 'beras', 'mi'], 'u')
      ;['soda', 'air', 'teh', 'jusjeruk', 'susu', 'jus', 'yoghurt', 'jusmangga'].forEach((k, i) => { for (const h of Barang.RAKDINGIN) if (h != .66 || DIAM.includes(i)) Barang.jajar(l, k, -5.125 + i * .75, h, -11.34, .62, 'u', 0, 2) }) }), kaca: Barang.kacaDiam(DIAM.map(i => [-5.125 + i * .75, -11.24])) }
  }
  function build(scene, W) {
    const { keep, solids, nanti } = W, { box, papan } = Namlea.alat, M = World.M, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#26241f' }), terang = new THREE.MeshBasicMaterial({ color: '#fdfcf4' }), hm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#77756f', side: THREE.DoubleSide }), langit = new THREE.MeshLambertMaterial({ color: '#e6e4dc', emissive: '#7a7870', side: THREE.DoubleSide }); let S = null; const B2 = []
    const kaca = new THREE.MeshLambertMaterial({ color: '#a9c9d2', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })
    for (const { i: no, L, n, hal } of T) {
      const padat = (u, v, r) => { const [x, z] = L.t(u, v); solids.push({ x, z, r, s: 2 }) }, deret = (a, b, c, d, r = .4) => { const m = Math.ceil(Math.hypot(c - a, d - b) / .75); for (let i = 0; i <= m; i++) padat(a + (c - a) * i / m, b + (d - b) * i / m, r) }
      deret(-U, 0, -U, -V); deret(U, 0, U, -V); deret(-U, -V, U, -V); deret(-5.6, 0, .1, 0, .22); deret(2.45, 0, 5.6, 0, .22); padat(-U, 1.7, .22); padat(U, 1.7, .22); padat(3.5, 1.36, .5); padat(-6.7, .95, .28)
      Peta.bangun.push([...L.t(0, -V / 2), L.a, 2 * U, V])
      // Motor pelanggan diparkir di sisi kanan halaman.
      const jm = Math.min(3, hal > 8 ? 3 : 2); for (let i = 0; i < jm; i++) { const [x, z] = L.t(3.4 + i * .95, 3.05); Mobil.motor(x, L.y + .04, z, L.a + Math.PI + .12); padat(3.4 + i * .95, 3.05, .45) }
      nanti(L.x, L.z, 2, () => { const al = L.merek == 'Alfamini' ? 1 : 0, B = B2[al] = B2[al] || bentuk(al); const taruh = (g, m, u, y, v, b, far = 260) => { const q = g.isMesh ? g : new THREE.Mesh(g, m), [x, z] = L.t(u, v); q.position.set(x, L.y + y, z); q.rotation.y = L.a; q.castShadow = q.receiveShadow = b; scene.add(keep(q, L.z, true, L.x - 9, L.x + 9)); W.chunks[W.chunks.length - 1].far = far; return q }
        taruh(B.isi, mat, 0, 0, 0, true); S = S || barang(); for (const [g, m, f] of [[S.jual, Barang.mat(), 24], [S.pajang, Barang.mat(), 32], [S.kaca, Barang.kaca(), 32]]) taruh(g, m, 0, LT, 0, false, f).frustumCulled = false
        { const P = Barang.PINTU['im' + no] = {}; for (const k of ['soda', 'air', 'teh', 'jusjeruk', 'susu', 'jus', 'yoghurt', 'jusmangga']) { const p = Barang.pintu(mat), [x, z] = L.t(Barang.LETAK.mart[k].u - .375, -11.24); p.position.set(x, L.y + LT, z); p.rotation.y = p.userData.a = L.a; scene.add(keep(p, L.z, true, L.x - 9, L.x + 9)); W.chunks[W.chunks.length - 1].far = 30; P[k] = p } for (const [u, v] of Barang.TUMPUK.mart) padat(u, v, .1) }
         taruh(B.huruf, hm, 1.9, B.bawah, B.muka, false, 200); taruh(B.lampu, terang, 0, 0, 0, false, 90); taruh(new THREE.PlaneGeometry(2 * U - .2, V - .2).rotateX(Q), langit, 0, 3.46, -V / 2, false, 120)
        taruh(new THREE.PlaneGeometry(5.8, 2.7), kaca, -2.6, LT + 1.4, .02, false, 120); taruh(new THREE.PlaneGeometry(3.3, 2.7), kaca, 3.85, LT + 1.4, .02, false, 120)
        const s = papan(n.toUpperCase(), 3.1, .62, '#ffffff', al ? '#a3243b' : '#1f6f8f', ''); s.material.emissive.set('#6a6a6a'); s.material.emissiveMap = s.material.map; al ? taruh(s, null, -4.2, 2.72, .13, false, 150) : taruh(s, null, -4.3, 4.27, .47, false, 150)
        // Halaman semen dengan garis parkir kuning dan pembatas tepi.
        const h = [], t = (g, c, ...m) => h.push([g, c, M(...m)]); t(box(14.2, .1, hal - .1), '#85827a', 0, .0, (hal + 1.1) / 2); for (const u of [-7.1, 7.1]) for (let i = 0; i < Math.floor((hal - 2.5) / .8); i++) t(box(.2, .2, .8), i % 2 ? '#e2b02c' : '#26282a', u, .08, 1 + i * .8)
        for (const u of [-5.4, -3, -.6]) t(box(.1, .012, 2.1), '#d9a52a', u, .056, 3.2); for (const u of [2.95, 3.9, 4.85, 5.8]) t(box(.08, .012, 1.7), '#d9a52a', u, .056, 3.05); t(box(7.6, .012, .1), '#d9a52a', 0, .056, hal - 4.3); for (const u of [-4.2, -1.8]) t(box(1.4, .1, .16), '#e2b02c', u, .08, 2.45)
        taruh(World.merge(h), mat, 0, 0, 0, false) })
    }
  }
  return { T, kode, LT, LANTAI, KOTAK, PARKIR, TITIK, DENAH, V, build }
})()
