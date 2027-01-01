// Perahu dayung sewaan di pantai yang bukan dermaga pelayaran: Pantai Pal 5, Pantai Nametek, dan ujung pasar di Pasar Inpres.
// Dermaga papannya memakai ukuran yang sama dengan dermaga danau. Letak pastinya dan harganya perkiraan.
const PerahuSewa = (() => {
  const { sin, cos, hypot, PI } = Math, Q = PI / 2, L = World.LAUT, HARGA = 50000, DY = L - .12, Y = .69 + DY
  const D = [{ id: 'pal5', n: 'Pantai Pal 5', p: Kota.LOT.pal5.t(23, 12), baju: '#2f6f8f', nama: 'Om Perahu' }, { id: 'nametek', n: 'Pantai Nametek', p: [-2000, -2467], baju: '#a8562f', nama: 'Bapak nelayan' }, { id: 'pasar', n: 'Ujung Pasar Inpres', p: [-1168, -2622], a: Q, baju: '#4a7a4a', nama: 'Paman nelayan' }]
  for (const s of D) {
    const ukur = a => { let d0 = null; for (let d = 0; d < 90; d += .25) { const h = World.base(s.p[0] + sin(a) * d, s.p[1] + cos(a) * d); if (d0 == null && h < Y) d0 = d; if (d0 != null && h < L - .95) return [d0, d] } return null }
    let a = s.a, m = null; if (a == null) for (let k = 0; k < 72; k++) { const u = ukur(k * PI / 36); if (u && (!m || u[1] < m[1])) { m = u; a = k * PI / 36 } } m = m || ukur(a) || [0, 12]
    // Kerangka setempat: -X ke arah laut, sama dengan dermaga danau. X = -20,2 di tempat air mulai cukup dalam.
    const r = a + Q, c = cos(r), n = sin(r), O = [s.p[0] + sin(a) * m[1], s.p[1] + cos(a) * m[1]]
    Object.assign(s, { laut: 1, r, dy: DY, air: L, xd: -20.2 + m[1] - m[0] + .5, t: (X, Z) => { const u = X + 20.2, v = Z - 252; return [O[0] + u * c + v * n, O[1] - u * n + v * c] }, balik: (x, z) => { const u = x - O[0], v = z - O[1]; return [-20.2 + u * c - v * n, 252 + u * n + v * c] } })
    // Tebing di belakang dermaga diberi jalan papan menanjak sampai tanah yang lebih landai.
    const tn = X => World.base(...s.t(X, 252)); let R = 0; while (R < 9 && tn(s.xd + R + .8) - tn(s.xd + R) > .26) R += .2; s.R = R > .7 ? R + .5 : 0; const h1 = s.R ? tn(s.xd + s.R) + .05 : 0; s.xf = s.R ? Math.max(-17.5, Math.min(s.xd, s.xd + s.R - (h1 - Y) / .42)) : s.xd; s.tg = X => X < s.xf ? Y : Math.max(Y + (h1 - Y) * (X - s.xf) / (s.xd + s.R - s.xf), Math.max(...[251.2, 252, 252.8].map(z => World.base(...s.t(X, z)))) + .04)
    s.X0 = s.xd + Math.max(2.4, s.R + .6); s.penjaga = s.t(s.X0, 250.55); s.x = O[0]; s.z = O[1] }
  const lantai = (x, z) => { for (const s of D) { if (Math.abs(x - s.x) > 45 || Math.abs(z - s.z) > 45) continue; const [X, Z] = s.balik(x, z); if (X > -30.3 && X < s.xd + s.R && Z > 251.05 && Z < 252.95) return s.tg(X) } return null }
  const dekat = (x, z) => D.find(s => hypot(x - s.x, z - s.z) < 60)
  function build(scene) {
    const M = World.M, box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cy = (r, h, n = 8) => new THREE.CylinderGeometry(r, r, h, n), mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); let sd = 91; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, K = ['#8a6f52', '#9b7f60', '#7a6248', '#a58a68']
    for (const s of D) {
      const g = s.g = new THREE.Group(), l = [], o = s.t(0, 0); g.position.set(o[0], DY, o[1]); g.rotation.y = s.r; const dasar = (X, Z) => World.base(...s.t(X, Z)) - DY
      for (let x = -30.2; x < s.xf; x += .245) l.push([box(.225, .045, 1.9 + rnd() * .06), K[Math.floor(rnd() * 4)], M(x + .11, .665, 252, 1, 1, 1, (rnd() - .5) * .012)])
      for (const z of [251.25, 252.75]) l.push([box(s.xf + 30.2, .12, .1), '#6d5742', M((s.xf - 30.2) / 2, .585, z)])
      for (let x = -30; x < s.xf - .6; x += 2.3) for (const z of [251.2, 252.8]) { const b = dasar(x, z) - .4, h = .64 - b; l.push([cy(.085, h), '#5d4a38', M(x, b + h / 2, z)]) }
      for (const z of [251.2, 252.8]) l.push([cy(.07, 1.1), '#6d5742', M(-29.95, 1.1, z)], [cy(.02, .5).rotateX(Q), '#c9b48a', M(-29.95, 1.3, 252)])
      for (let x = s.xf; x < s.xd + s.R; x += .3) { const h = s.tg(x + .15) - DY; l.push([box(.28, .045, 1.9), K[Math.floor(rnd() * 4)], M(x + .15, h - .024, 252)]); if (Math.round((x - s.xf) / .3) % 5 == 0) for (const z of [251.15, 252.85]) { const b = dasar(x, z) - .4; l.push([cy(.07, h + .75 - b), '#5d4a38', M(x + .1, (h + .75 + b) / 2, z)]); const x2 = Math.min(x + 1.5, s.xd + s.R), h2 = s.tg(x2) - DY, d = x2 - x; if (d > .5) for (const z of [251.15, 252.85]) for (const o of [.68, -.1]) l.push([box(Math.hypot(d, h2 - h) + .05, .05, .05), '#6d5742', M((x + x2) / 2 + .1, (h + h2) / 2 + o, z, 1, 1, 1, 0, 0, Math.atan2(h2 - h, d))]) } }
      // Gubuk penjaga beratap rumbia, bangku, pelampung, dan dayung cadangan.
      const X = s.X0, y = Math.max(dasar(X, 249.4), dasar(X + 1, 248.6)) , t = (ge, c, x, h, z, ...r) => l.push([ge, c, M(X + x, y + h, 248.9 + z, 1, 1, 1, ...r)])
      for (const a of [-1.15, 1.15]) for (const b of [-.9, .9]) t(cy(.05, 3.9), '#7a5f42', a, .5, b); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) t(box(3, .05, .36), i % 2 ? '#a08a58' : '#8d774a', 0, 2.72 - i * .11, e * (.14 + i * .24), 0, e * .42); t(cy(.05, 3, 7).rotateZ(Q), '#7a6840', 0, 2.78, 0)
      t(box(1.7, .07, .42), '#9b7f60', -.1, .44, -.55); for (const a of [-.8, .6]) t(box(.08, 1.2, .36), '#6d5742', a, -.16, -.55); for (const [a, c] of [[-1.1, '#e8622a'], [1.1, '#f2c12e']]) t(new THREE.TorusGeometry(.24, .065, 8, 18), c, a, 1.5, .97)
      for (const a of [.75, .95]) { t(cy(.018, 1.9, 6), '#b98a55', a, .95, -.82, 0, .12); t(box(.13, .44, .02), '#e9dfc8', a, 1.85, -.72, 0, .12) }
      const m = new THREE.Mesh(World.merge(l), mt); m.castShadow = m.receiveShadow = true; g.add(m); const dm = new THREE.Mesh(Danau.tiang, Danau.tiangM); dm.castShadow = true; g.add(dm)
      const pp = Namlea.alat.papan('SEWA PERAHU', 1.7, .62, '#1f5f7f', '#fdf6da', 'Rp50.000 sekali jalan'); pp.position.set(X, y + 1.84, 249.9); g.add(pp)
      s.perahu = Danau.perahu.clone(true); { const A = Danau.SANDAR; s.perahu.position.set(A.x, 0, A.z); s.perahu.rotation.set(0, A.a, 0) } g.add(s.perahu); s.tali = Danau.tali.clone(); g.add(s.tali); scene.add(g); g.visible = false
      for (const a of [-1.15, 1.15]) for (const b of [-.9, .9]) { const [x, z] = s.t(X + a, 248.9 + b); World.solids.push({ x, z, r: .12, s: 2 }) } { const [x, z] = s.t(X, 248.35); World.solids.push({ x, z, r: .5, s: 2 }) }
      { const T = Danau.TANGGA, [x, z] = s.t(T.x, T.z); Air.tambah(x, z, s.r, Y, L, 0) } } }
  let TT = 0; const tick = (dt, k) => { TT += dt; for (const s of D) { const d = hypot(k.kam.position.x - s.x, k.kam.position.z - s.z); s.g.visible = d < 260; if (d > 140) { if (s.o) s.o.g.visible = false; continue }
    s.perahu.visible = s.tali.visible = k.pakai != s; s.perahu.position.y = .005 * sin(TT * 1.4); s.perahu.rotation.z = .006 * sin(TT * .9)
    if (!s.o) { s.o = Feri.alat.orangBaru({ nama: s.nama, baju: s.baju, celana: '#4a4438', topi: '#c9a83a', uban: 1, kata: ['Perahunya baru dicat, aman dipakai.', 'Kalau mancing, agak ke tengah sedikit. Ikannya lebih besar.', `Sewanya ${s.id == 'pal5' ? 'sama saja pagi atau sore' : 'lima puluh ribu sekali jalan'}.`] }) }
    const [x, z] = s.penjaga; Feri.alat.taruh(s.o, x, z, World.base(x, z) + .005, k.ray && hypot(k.ray.x - x, k.ray.z - z) < 7 ? Math.atan2(k.ray.x - x, k.ray.z - z) : s.r - Q * .3, dt, 0) } }
  return { D, HARGA, lantai, dekat, build, tick }
})()
