// Danau Tepi Danau: perahu dayung, tangga renang, cipratan air, dan dunia di bawah permukaan.
const Danau = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M = World.M, Q = Math.PI / 2, sm = World.sm, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t
  const AIR = .12, CX = -42, CZ = 252, SANDAR = { x: -22.8, z: 253.64, a: -Q }, TANGGA = { x: -26.3, z: 251.02 }
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), sph = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b)
  const jauh = (x, z) => Math.hypot(x - CX, (z - CZ) / .8) // 0 di tengah danau, sekitar 24 di tepi
  const C = k => new THREE.Color(k), campur = (a, b, t) => '#' + C(a).lerp(C(b), t).getHexString()

  // ---- Perahu dayung kayu. Haluan di +z, lantai .17 dan bangku .4 dari permukaan titik nol dunia.
  const LANTAI = .17, BANGKU = .4, KUNCI = { x: .565, y: .53, z: -.2 }, DUDUK = .02, GAGANG = .43, LUAR = 1.36
  const perahu = new THREE.Group(), dayung = []
  const bg = t => t < .45 ? .43 + .125 * Math.sin(t / .45 * Q) : .54 * Math.pow(Math.max(0, 1 - Math.pow((t - .45) / .55, 2.3)), .85) + .015
  const lambung = t => .47 + (t > .42 ? .2 * ((t - .42) / .58) ** 2 : .09 * ((.42 - t) / .42) ** 2), lunas = t => -.09 + .33 * sm(.8, 1.02, t) ** 1.5, zt = t => -1.42 + 2.95 * t
  const kulit = (t, u, o = 0) => { const a = u * Q, k = lunas(t), g = lambung(t), w = (1 - u) * 1.25; return [bg(t) * Math.pow(Math.sin(a), .72) + o * Math.cos(w), k + (g - k) * Math.pow(1 - Math.cos(a), .95) - o * Math.sin(w), zt(t) + (t > .97 ? .05 * u * (t - .97) / .03 : 0)] }
  const serat = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 260; i++) { const y = rnd() * 128, k = rnd(); g.strokeStyle = `rgba(${k < .6 ? '60,45,35' : '255,255,255'},${.06 + .16 * rnd()})`; g.lineWidth = .6 + rnd() * 1.8; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 3 * Math.sin(x * .02 + i) + rnd()); g.stroke() } for (let i = 0; i < 9; i++) { const x = rnd() * 512, y = rnd() * 128; g.fillStyle = 'rgba(50,34,24,.4)'; g.beginPath(); g.ellipse(x, y, 6 + rnd() * 5, 2.5, 0, 0, 7); g.fill() } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t }
  // Lembar dari f(i, j) → [titik, warna]; uv mengikuti panjang papan.
  const lembar = (n, m, f, balik) => { const p = [], c = [], uv = [], ix = [], k = new THREE.Color(); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [q, w, u, v] = f(i / n, j / m); p.push(...q); k.set(w); c.push(k.r, k.g, k.b); uv.push(u, v); if (i && j) { const a = j * (n + 1) + i, b = a - n - 1; balik ? ix.push(b - 1, b, a - 1, b, a, a - 1) : ix.push(b - 1, a - 1, b, b, a - 1, a) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g }
  const balok = (x, y, z, w, h, d, k, panjangX) => { const g = box(w, h, d).translate(x, y, z), n = g.attributes.position.count, c = [], q = C(k), uv = g.attributes.uv, p = g.attributes.position, o = rnd(); for (let i = 0; i < n; i++) { c.push(q.r, q.g, q.b); uv.setXY(i, (panjangX ? p.getX(i) : p.getZ(i)) * .8 + o, (panjangX ? p.getZ(i) : p.getX(i)) * 2.2 + p.getY(i) * 2 + o) } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g }
  const gabung = l => { const p = [], n = [], c = [], u = []; for (const g0 of l) { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); c.push(...g.attributes.color.array); u.push(...g.attributes.uv.array) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g }
  function buatPerahu(scene) {
    const map = serat(), kayu = new THREE.MeshPhongMaterial({ map, bumpMap: map, bumpScale: .004, vertexColors: true, shininess: 16, specular: '#2a2520', side: THREE.DoubleSide }), NS = 6, l = [], MERAH = '#a93f2b', KREM = '#e9dfc8', LUMUT = '#4f4a34'
    for (const s of [-1, 1]) for (let i = 0; i < NS; i++) {
      const nada = rnd() * .22, dasar = i == NS - 1 ? KREM : MERAH, warna = (t, y) => { const a = campur(dasar, '#6b4632', nada + .16 * Math.max(0, Math.sin(t * 37 + i * 5) * Math.sin(t * 13 + i))); return y < AIR + .03 ? campur(a, LUMUT, .55) : a }
      l.push(lembar(44, 4, (t, v) => { const u = (i + v) / NS, q = kulit(t, u, .015 * (1 - v) + .002); return [[s * q[0], q[1], q[2]], warna(t, q[1]), t * 2.6 + i * .37, v * .3 + i * .17] }, s > 0))
      if (i) l.push(lembar(44, 1, (t, v) => { const q = kulit(t, i / NS, .017 - .015 * v); return [[s * q[0], q[1] - .0015, q[2]], '#3a1c14', t, v] }, s > 0)) // bayang di bawah tumpukan papan
      l.push(lembar(36, 3, (t, v) => { const u = (i + v) / NS, q = kulit(t * .985, u, -.012); return [[s * Math.max(0, q[0]), q[1], q[2]], campur('#a87b4c', '#7b5634', nada * 2 + .15 * (1 - v)), t * 2.6 + i * .3, v * .3 + i * .21] }, s < 0))
    }
    // Papan buritan, linggi haluan, lunas, dan bibir perahu.
    l.push(lembar(14, 8, (a, v) => { const u = v, q = kulit(0, u, 0), x = (a * 2 - 1) * q[0]; return [[x, q[1], q[2] - .012], v > .8 ? KREM : campur(MERAH, '#6b4632', .15 * Math.abs(Math.sin(v * 9))), a, v * .6] }), lembar(14, 8, (a, v) => { const q = kulit(0, v, -.01), x = (a * 2 - 1) * q[0]; return [[x, q[1], q[2] + .022], '#96693f', a, v * .6] }))
    const tabung = (pts, r, k, seg = 40) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), seg, r, 7), n = g.attributes.position.count, c = [], q = C(k); for (let i = 0; i < n; i++) c.push(q.r, q.g, q.b); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g }, deret = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
    for (const s of [-1, 1]) l.push(tabung(deret(16, t => { const q = kulit(t, 1, .012); return [s * q[0], q[1] + .004, q[2]] }), .023, '#9c6f42', 60), tabung(deret(16, t => { const q = kulit(t * .97, .84, -.026); return [s * q[0], q[1], q[2]] }), .012, '#8a5f38', 50))
    l.push(tabung(deret(8, u => { const q = kulit(1, u, 0); return [0, q[1] + (u == 1 ? .05 : 0), q[2] + .012] }), .026, '#7d5431', 20), tabung(deret(10, t => [0, lunas(t) - .015, zt(t)]), .022, '#6b4a30', 40))
    l.push(balok(0, lambung(0) + .004, zt(0) + .006, bg(0) * 2 + .05, .03, .045, '#9c6f42', 1))
    // Rusuk, papan lantai, dan bangku.
    for (const t of [.1, .22, .34, .46, .58, .7, .81]) l.push(tabung(deret(16, a => { const u = Math.abs(a * 2 - 1), q = kulit(t, Math.max(.02, u * .97), -.022); return [Math.sign(a * 2 - 1) * q[0], q[1], q[2]] }), .013, '#80592f', 40))
    for (let i = -3; i <= 3; i++) { const w = .095, x = i * (w + .008), a = i == 0 ? 1 : 1 - .09 * Math.abs(i), z0 = -1.32, z1 = 1.12 * a - .08 * Math.abs(i); l.push(balok(x, LANTAI - .011, (z0 + z1) / 2, w, .022, z1 - z0, campur('#a07549', '#7f5a37', rnd() * .7))) }
    for (const z of [-1.05, -.45, .25, .85]) l.push(balok(0, LANTAI - .032, z, .6 - .2 * sm(.5, 1, z), .022, .06, '#6d4b2e', 1))
    const bangku = (z, d, y = BANGKU) => { const t = (z + 1.42) / 2.95, q = kulit(t, .8, -.02); for (const k of [-1, 1]) l.push(balok(0, y - .013, z + k * (d / 4 + .002), q[0] * 2 - .02, .026, d / 2 - .006, campur('#b3865a', '#94693f', rnd()), 1)); for (const s of [-1, 1]) l.push(balok(s * (q[0] - .035), y + .03, z, .03, .07, d * .7, '#80592f')); l.push(balok(0, y - .1, z, .035, .16, d * .6, '#80592f')) }
    bangku(DUDUK, .24); bangku(-1.17, .34); bangku(.83, .22, .43)
    const badan = new THREE.Mesh(gabung(l), kayu); badan.castShadow = badan.receiveShadow = true; perahu.add(badan)
    // Dudukan dayung dari besi, gulungan tali, ember, dan pelampung.
    const besi = '#6c7276', s2 = []
    for (const s of [-1, 1]) { s2.push([box(.05, .03, .11), '#7d5431', M(s * (KUNCI.x - .012), KUNCI.y - .055, KUNCI.z)], [cyl(.008, .008, .05), besi, M(s * KUNCI.x, KUNCI.y - .035, KUNCI.z)], [new THREE.TorusGeometry(.028, .0065, 6, 14, Math.PI), besi, M(s * KUNCI.x, KUNCI.y + .012, KUNCI.z, 1, 1, 1, Q, 0, Math.PI)]) }
    for (let i = 0; i < 5; i++) s2.push([new THREE.TorusGeometry(.085 - .006 * i, .011, 6, 22), i % 2 ? '#c9b48a' : '#b7a075', M(.02 * Math.sin(i * 2), .45 + .018 * i, 1.13 + .008 * i, 1, 1, 1, 0, Q)])
    s2.push([new THREE.TorusGeometry(.035, .007, 6, 16), besi, M(0, lambung(1) + .02, 1.5)])
    const lam = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: '#333' }), kecil = new THREE.Mesh(World.merge(s2), lam); kecil.castShadow = true; perahu.add(kecil)
    { const r = []; for (let i = 0; i < 8; i++) r.push([new THREE.TorusGeometry(.15, .042, 10, 8, Math.PI / 4), i % 2 ? '#f2eee4' : '#e8622a', M(0, 0, 0, 1, 1, 1, 0, 0, i * Math.PI / 4)]); const m = new THREE.Mesh(World.merge(r), lam); m.position.set(.16, .235, -.86); m.rotation.set(Q, 0, 0); perahu.add(m) }
    // Dayung: titik asal di dudukan, batang ke +x luar.
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), L = GAGANG + LUAR, d = lembar(14, 10, (a, b) => { const t = a, w = .02 + .052 * Math.pow(Math.sin(Math.PI * clamp(t * .8 + .1, 0, 1)), .7), ang = b * Math.PI * 2; return [[LUAR - .5 + t * .52, w * Math.sin(ang), (.013 - .006 * t) * Math.cos(ang) + .03 * t * t], t > .8 ? KREM : '#b98a55', t * .8, b] })
      g.add(new THREE.Mesh(gabung([tabung([[-GAGANG + .13, 0, 0], [0, 0, 0], [LUAR - .42, 0, 0]], .0165, '#b98a55', 8), tabung([[-GAGANG - .06, 0, 0], [-GAGANG + .05, 0, 0], [-GAGANG + .14, 0, 0]], .0125, '#8a5f38', 6), tabung([[-.05, 0, 0], [0, 0, 0], [.05, 0, 0]], .021, '#5a3a22', 4), d]), kayu)); g.traverse(o => { if (o.isMesh) o.castShadow = true }); g.position.set(s * KUNCI.x, KUNCI.y, KUNCI.z); g.rotation.order = 'YZX'; perahu.add(g); dayung.push(g)
    }
    scene.add(perahu); perahu.position.set(SANDAR.x, 0, SANDAR.z); perahu.rotation.y = SANDAR.a
    // Tiang tambat, tali, dan tangga renang di dermaga.
    const t = [], TX = SANDAR.x; for (const s of [-1, 1]) t.push([cyl(.045, .05, 1.7), '#5d4329', M(TX + s * .34, .52, 252.9)], [sph(.052), '#7a5a3a', M(TX + s * .34, 1.38, 252.9)])
    for (const s of [-1, 1]) t.push([cyl(.022, .022, 2.15), '#8d9698', M(TANGGA.x + s * .2, .23, TANGGA.z)], [new THREE.TorusGeometry(.12, .022, 8, 14, Math.PI), '#8d9698', M(TANGGA.x + s * .2, 1.3, TANGGA.z + .12, 1, 1, 1, Q)], [cyl(.022, .022, .62), '#8d9698', M(TANGGA.x + s * .2, .99, TANGGA.z + .24)])
    for (const y of [-.75, -.45, -.15, .15, .45]) t.push([cyl(.017, .017, .4), '#a5adaf', M(TANGGA.x, y - .017, TANGGA.z, 1, 1, 1, 0, 0, Q)], [box(.36, .012, .07), '#5b6466', M(TANGGA.x, y - .006, TANGGA.z)])
    const dm = new THREE.Mesh(World.merge(t), lam); dm.castShadow = true; scene.add(dm)
    tali = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: '#c9b48a' })); scene.add(tali); tambat(true)
  }
  let tali
  const tambat = v => { tali.visible = v; if (v) { tali.geometry.dispose(); const a = V(-25.2, 1.0, 252.85), b = V(SANDAR.x - 1.52, lambung(1) + .02, SANDAR.z), m = a.clone().lerp(b, .5); m.y -= .2; tali.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 16, .011, 6) } }
  // Sudut dayung: ayun (bilah ke haluan positif) dan celup.
  const setDayung = (i, ayun, celup, putar = 0) => { const s = i ? 1 : -1, g = dayung[i]; g.rotation.set(putar, s > 0 ? -ayun : Math.PI + ayun, -celup) }
  const gagang = (i, ayun, celup) => { const s = i ? 1 : -1, r = GAGANG, c = Math.cos(celup); return { p: [s * (KUNCI.x - r * c * Math.cos(ayun)), KUNCI.y + r * Math.sin(celup), KUNCI.z - r * c * Math.sin(ayun)], d: [-s * c * Math.cos(ayun), Math.sin(celup), -c * Math.sin(ayun)], ujung: [s * (KUNCI.x + LUAR * c * Math.cos(ayun)), KUNCI.y - LUAR * Math.sin(celup), KUNCI.z + LUAR * c * Math.sin(ayun)] } }

  // ---- Riak dan cipratan di permukaan.
  let atas = AIR; const muka = y => { atas = y }
  const cincin = [], titik = []; let ic = 0, it = 0, tetes; const o3 = new THREE.Object3D()
  const riak = (x, z, r = .5, a = .5) => { const m = cincin[ic++ % cincin.length]; m.position.set(x, atas + .012 + .001 * (ic % 5), z); m.userData = { t: 0, r, a }; m.visible = true }
  const ciprat = (x, z, n, k = 1) => { for (let i = 0; i < n; i++) { const q = titik[it++ % titik.length], a = rnd() * 6.28, v = (.4 + rnd()) * k; q.t = .9; q.p.set(x, atas, z); q.v.set(Math.cos(a) * v, (1.2 + rnd() * 1.6) * k, Math.sin(a) * v) } }

  // ---- Di bawah air: tumbuhan, batu, ikan, gelembung, dan cahaya.
  const dalam = new THREE.Group(), ikan = [], gelembung = [], helai = []; const pus = { x: CX, z: CZ }; let kubah, langit2, sinar = [], debu, basah = false
  const JENIS = [['#7f8f92', '#c9cfc8', .24, {}], ['#d9832f', '#f0c27a', .3, {}], ['#59624f', '#b9b28e', .5, { t: 1.5, h: .72, kumis: 1 }], ['#8a7f63', '#d8cba0', .42, { h: 1.45 }], ['#5d6b52', '#c8b878', .62, { h: .8 }]]
  function buatDalam(scene, W) {
    const lam = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), acak = r => { const a = rnd() * 6.28, d = r * Math.sqrt(rnd()); return [CX + Math.cos(a) * d, CZ + Math.sin(a) * d * .8] }
    const batu = []; for (let i = 0; i < 70; i++) { const [x, z] = acak(21), r = .12 + rnd() * rnd() * .75; batu.push([new THREE.IcosahedronGeometry(r, 1), campur('#6d6f60', '#8d8a72', rnd()), M(x, World.base(x, z) + r * .15, z, 1, .6 + rnd() * .3, 1, rnd() * 6)]) }
    for (let i = 0; i < 5; i++) { const [x, z] = acak(15), y = World.base(x, z), a = rnd() * 6; batu.push([cyl(.09, .14, 2.6, 9), '#5a4630', M(x, y + .14, z, 1, 1, 1, a, Q - .08)], [cyl(.03, .05, .9, 6), '#5a4630', M(x + .3, y + .45, z, 1, 1, 1, a, .6)]) }
    dalam.add(new THREE.Mesh(World.merge(batu), lam))
    // Tumbuhan air: tiap rumpun satu benda supaya bisa mengayun.
    const daun = (h, w, k) => { const p = [], c = [], ix = [], a = C(k), b = C(campur(k, '#c8d873', .45)), n = 7, q = new THREE.Color(); for (let i = 0; i <= n; i++) { const t = i / n, ww = w * Math.sin(Math.PI * (t * .9 + .07)) ** .6, x = .1 * h * Math.sin(t * 5), z = .06 * h * Math.sin(t * 7 + 1); p.push(x - ww, h * t, z, x + ww, h * t, z); q.copy(a).lerp(b, t); c.push(q.r, q.g, q.b, q.r, q.g, q.b); if (i) { const j = i * 2; ix.push(j - 2, j - 1, j, j - 1, j + 1, j) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g }
    const rumpun = [0, 1, 2].map(k => { const p = [], c = []; for (let i = 0; i < 16; i++) { const g = daun(.5 + rnd() * (k == 1 ? .4 : 1.1), k == 1 ? .045 : .022, ['#4d7a3a', '#5f8a45', '#7a6f35'][k]).applyMatrix4(M(rnd() * .4 - .2, 0, rnd() * .4 - .2, 1, 1, 1, rnd() * 6, rnd() * .35 - .1)).toNonIndexed(); p.push(...g.attributes.position.array); c.push(...g.attributes.color.array) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g })
    for (let i = 0; i < 95; i++) { const [x, z] = acak(20.5), m = new THREE.Mesh(rumpun[i % 3], lam), y = World.base(x, z), s = Math.min(1.5, (AIR - y) * .6) * (.7 + rnd() * .5); m.position.set(x, y - .03, z); m.scale.setScalar(s); m.rotation.y = rnd() * 6; dalam.add(m); helai.push([m, rnd() * 6]) }
    // Gerombolan ikan yang berputar pelan.
    JENIS.forEach(([a, b, l, bentuk], j) => { const g = World.merge(Kebun.ikanList(l * 1.15, a, b, bentuk)); g.translate(0, l * .5, 0); g.rotateX(Q); const mt = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#667', side: THREE.DoubleSide }), n = [9, 6, 3, 4, 2][j]; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, mt); dalam.add(m); ikan.push({ m, j, r: 3 + j * 1.1 + rnd() * 1.1, a: j * 1.3 + i * .16 + rnd() * .1, w: (j % 2 ? -1 : 1) * (.09 + .03 * rnd()), d: .35 + rnd() * .4, f: rnd() * 6 }) } })
    const air = W.water.uniforms
    kubah = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { c: { value: C('#2a7f80') }, uL: air.uL }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying vec3 v;void main(){float y=normalize(v).y;gl_FragColor=vec4(mix(c,c*vec3(.35,.45,.5),smoothstep(0.,-.8,y))+vec3(.1,.16,.13)*smoothstep(0.,.9,y),1.);}' })); kubah.renderOrder = -2; kubah.frustumCulled = false
    langit2 = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(Q), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: Nature.time, uR: air.uR, uL: { value: 1 }, c: { value: C('#2a7f80') } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `uniform sampler2D uR;uniform float uT,uL;uniform vec3 c;varying vec3 w;void main(){vec2 p=w.xz;float a=texture2D(uR,p*.13+uT*.02).z,b=texture2D(uR,p*.21-uT*.017).z,k=pow(1.-abs(a-b)*2.2,5.);float d=length(w-cameraPosition),t=exp(-d*.13);vec3 e=normalize(w-cameraPosition);float jendela=smoothstep(.55,.85,e.y);
vec3 q=mix(c*1.15,vec3(.62,.86,.84),jendela*.75)+vec3(.75,.95,.85)*k*.42;gl_FragColor=vec4(q*(.25+.75*uL),t);}` })); langit2.renderOrder = 2
    const sg = new THREE.PlaneGeometry(1, 1); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: Nature.time, k: { value: i * 1.7 }, uL: langit2.material.uniforms.uL }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT,k,uL;varying vec2 u;void main(){float x=1.-abs(u.x*2.-1.);float a=x*x*smoothstep(0.,.9,u.y)*(.55+.45*sin(uT*.6+k*3.));gl_FragColor=vec4(vec3(.5,.85,.75)*a*.13*uL,1.);}' })); m.renderOrder = 3; dalam.add(m); sinar.push(m) }
    { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 260; i++) p.push(rnd() * 12 - 6, rnd() * 5 - 2.5, rnd() * 12 - 6); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); debu = new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe6d0', size: .022, transparent: true, opacity: .5, depthWrite: false })); debu.frustumCulled = false; dalam.add(debu) }
    const gm = new THREE.MeshPhongMaterial({ color: '#dff6f4', transparent: true, opacity: .5, shininess: 120, specular: '#ffffff', depthWrite: false }); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(sph(.02, 10, 8), gm); m.visible = false; m.userData.t = 0; dalam.add(m); gelembung.push(m) }
    dalam.add(kubah, langit2); dalam.visible = false; scene.add(dalam)
  }
  let ig = 0; const buih = (p, n = 1, s = .03) => { for (let i = 0; i < n; i++) { const m = gelembung[ig++ % gelembung.length]; m.visible = true; m.userData = { t: 6, w: rnd() * 6 }; m.position.set(p.x + (rnd() - .5) * s, p.y + (rnd() - .5) * s, p.z + (rnd() - .5) * s); m.scale.setScalar(.35 + rnd() * .9) } }
  function build(scene, W) {
    buatPerahu(scene); buatDalam(scene, W)
    for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 40), new THREE.MeshBasicMaterial({ color: '#e8f6f6', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Q; m.visible = false; m.renderOrder = 2; scene.add(m); cincin.push(m) }
    for (let i = 0; i < 70; i++) titik.push({ p: V(0, -99, 0), v: V(0, 0, 0), t: 0 }); tetes = new THREE.InstancedMesh(sph(.016, 6, 5), new THREE.MeshLambertMaterial({ color: '#e6f4f4' }), 70); tetes.frustumCulled = false; tetes.visible = false; scene.add(tetes)
  }
  let T = 0
  function tick(dt, cam) {
    T += dt; for (const m of cincin) if (m.visible) { const u = m.userData; u.t += dt / 1.7; if (u.t >= 1) m.visible = false; else { m.scale.setScalar(.06 + u.r * Math.sqrt(u.t)); m.material.opacity = .75 * u.a * (1 - u.t) } }
    let ada = false; titik.forEach((q, i) => { if (q.t > 0) { ada = true; q.t -= dt; q.v.y -= 7 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < AIR - .02) { q.t = 0; q.p.y = -99 } } else q.p.y = -99; o3.position.copy(q.p); o3.updateMatrix(); tetes.setMatrixAt(i, o3.matrix) }); tetes.visible = ada; if (ada) tetes.instanceMatrix.needsUpdate = true
    if (!dalam.visible) return
    for (const [m, f] of helai) { m.rotation.x = .1 * Math.sin(T * .8 + f); m.rotation.z = .12 * Math.sin(T * .63 + f * 2) }
    { const dx = cam.position.x - CX, dz = cam.position.z - CZ, k = Math.min(1, 9 / Math.max(.1, Math.hypot(dx, dz))); pus.x += (CX + dx * k - pus.x) * Math.min(1, dt * .25); pus.z += (CZ + dz * k - pus.z) * Math.min(1, dt * .25) }
    for (const q of ikan) { q.a += q.w * dt; const x = pus.x + Math.cos(q.a) * q.r + .5 * Math.sin(T * .3 + q.f), z = pus.z + Math.sin(q.a) * q.r + .4 * Math.cos(T * .26 + q.f), y0 = World.base(x, z), y = mix(y0 + .35, AIR - .45, q.d) + .12 * Math.sin(T * .5 + q.f); q.m.rotation.set(0, Math.atan2(x - q.m.position.x, z - q.m.position.z) + .16 * Math.sin(T * 7 + q.f), 0); q.m.position.set(x, y, z) }
    for (const m of gelembung) if (m.visible) { const u = m.userData; u.t -= dt; m.position.y += dt * .75; m.position.x += .12 * Math.sin(T * 5 + u.w) * dt; if (m.position.y > AIR - .03 || u.t < 0) m.visible = false }
    const p = cam.position; kubah.position.copy(p); langit2.position.set(p.x, AIR - .015, p.z); debu.position.set(Math.round(p.x / 4) * 4, clamp(p.y, -2.6, -.6), Math.round(p.z / 4) * 4); debu.position.x += .2 * Math.sin(T * .2)
    sinar.forEach((m, i) => { const a = i * 2.4, r = 2.5 + i * .75; m.position.set(CX + (Math.round((p.x - CX) / 3) * 3) + Math.cos(a) * r, AIR - 1.8, CZ + (Math.round((p.z - CZ) / 3) * 3) + Math.sin(a) * r); m.scale.set(.5 + .22 * (i % 4), 4, 1); m.rotation.set(0, Math.atan2(p.x - m.position.x, p.z - m.position.z), .18) })
  }
  // Suasana saat kamera di bawah permukaan. gelap: 0 siang, 1 malam.
  const suasana = (on, W, scene, gelap) => {
    if (on != basah) { basah = on; dalam.visible = on; W.sky.visible = W.stars.visible = W.farM.visible = !on; W.water.visible = !on; scene.fog.near = on ? .4 : 60; scene.fog.far = on ? 13 : 260 }
    if (on) { const c = C('#2a7f80').lerp(C('#071a26'), gelap * .9); scene.fog.color.copy(c); kubah.material.uniforms.c.value.copy(c); langit2.material.uniforms.c.value.copy(c); langit2.material.uniforms.uL.value = 1 - .85 * gelap }
  }
  return { muka, AIR, SANDAR, TANGGA, LANTAI, BANGKU, DUDUK, perahu, build, tick, suasana, jauh, ikan, tambat, setDayung, gagang, riak, ciprat, buih, CX, CZ, get basah() { return basah } }
})()
