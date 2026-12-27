// Dunia: bentuk tanah, batu, semak, pohon, sungai, dan perkemahan. Satuan meter, truk maju ke +z.
const World = (() => {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
  const band = (a, b, z, e = 6) => sm(a - e, a, z) * (1 - sm(b, b + e, z))
  const END = 726, START = 4
  const CAMPS = [{ z: 250, n: 'Tepi Danau', d: 'dermaga kayu dan air tenang' }, { z: 436, n: 'Hutan Pinus', d: 'teduh, dengan meja piknik' }, { z: 690, n: 'Bukit Pandang', d: 'paling tinggi, menghadap lembah' }]
  // Jembatan kayu: pusat, setengah panjang jurang, dan setengah lebar lantai.
  const BRIDGES = [{ z: 384, H: 9, w: 2.25 }, { z: 602, H: 13, w: 2.1 }], LOGS = [[546, .15, .1], [553, .19, -.12], [561, .16, .06]]
  const near = z => CAMPS.reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a)
  const win = (a, b, z, e) => sm(a - e, a, z) * (1 - sm(b, b + e, z))
  const level = z => Math.max(win(238, 262, z, 16), win(362, 454, z, 16), win(582, 624, z, 16), win(672, 800, z, 16))
  const rise = z => .5 * sm(222, 238, z) + 1.6 * sm(266, 298, z) + 3.4 * sm(562, 590, z) + 1.6 * sm(626, 668, z)
  // Garis tengah jalur.
  const cx = z => { const k = sm(6, 40, z) * (1 - sm(205, 238, z)) + .55 * sm(266, 300, z) * (1 - sm(326, 366, z)) + .6 * sm(456, 490, z) * (1 - sm(540, 584, z)) + .3 * sm(622, 640, z) * (1 - sm(648, 672, z)); return k * (8 * Math.sin(z / 27) + 4 * Math.sin(z / 14 + 1)) }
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
  const base = (x, z) => {
    const u = x - cx(z), au = Math.abs(u)
    const camp = near(z), flat = 1 - sm(17, 26, Math.hypot(x, z - camp.z))
    const start = 1 - sm(8, 24, z)
    let y = (1.1 * Math.sin(z / 30) + .55 * Math.sin(z / 16 + 2)) * (1 - start) * (1 - level(z)) + rise(z)
    y -= 1.05 * Math.exp(-(((z - 172) / 4.6) ** 2)) * (1 + .25 * sm(10, 30, au))
    // Lereng menyamping: kiri naik, kanan turun.
    const bank = band(120, 150, z, 9)
    y += .15 * bank * Math.max(-7, Math.min(7, u))
    const out = Math.max(0, au - 6.5), view = u < 0 ? 1 - .93 * win(226, 276, z, 24) - 1.3 * sm(580, 676, z) : 1
    // Lembah sungai: bukit di kiri dan kanan membuka supaya airnya mengalir jauh.
    const vale = 1 - .97 * Math.max(Math.exp(-(((z - 172) / 11) ** 4)), ...BRIDGES.map(b => win(b.z - b.H, b.z + b.H, z, 9)))
    y += (u < 0 && bank > 0 ? 1 - 1.75 * bank : 1) * view * vale * (Math.min(out, 44) + .12 * Math.max(0, out - 44)) * (.16 + .012 * Math.min(out, 26)) * (1 - flat)
    // Bekas roda.
    const rut = band(24, 70, z) * .6 + band(114, 165, z) + band(180, 228, z) + .6 * band(280, 350, z) + .7 * band(466, 575, z) + .6 * band(628, 662, z)
    y -= .1 * rut * Math.exp(-(((au - 1.03) / .3) ** 2)) * (1 - flat)
    y += .035 * Math.sin(x * 1.7 + z * .4) * Math.sin(z * 1.3) * (1 - flat) * (1 - start)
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
  // Benda padat di sekitar truk, dihitung ulang tiap beberapa meter.
  const solids = [...trees, ...boulders]; let nz = 1e9, nl = []
  const solid = z => { if (Math.abs(z - nz) > 3) { nz = z; nl = solids.filter(t => Math.abs(t.z - z) < 13) } return nl }

  // Gabungkan bentuk sederhana berwarna jadi satu geometri datar.
  const merge = list => {
    const p = [], c = [], col = new THREE.Color()
    for (const [g, hex, m] of list) {
      const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m)
      col.set(hex); const a = q.attributes.position.array
      for (let i = 0; i < a.length; i++) p.push(a[i])
      for (let i = 0; i < a.length / 3; i++) c.push(col.r, col.g, col.b)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g
  }
  const M = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))

  function build(scene) {
    const flat = new THREE.MeshLambertMaterial({ vertexColors: true }), soil = Nature.soil(), leafMap = Nature.atlas(), sky2 = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, l: { value: 1 } }
    // Tanah: kolom rapat di jalur, renggang di tepi.
    const us = []; for (let u = 0; u < 5.2; u += .34) us.push(u); for (const u of [5.6, 6.3, 7.2, 8.5, 10.5, 13, 17, 23, 32, 46, 66, 95, 135]) us.push(u)
    const cols = [...us.slice(1).reverse().map(u => -u), ...us], rows = []
    for (let z = -34; z <= END + 40; z += z > 302 && z < 349 ? .3 : z > -6 && z < END ? .75 : 3) rows.push(z)
    const P = new Float32Array(rows.length * cols.length * 3), C = new Float32Array(P.length), D = new Float32Array(rows.length * cols.length), I = [], chunks = []
    const keep = (o, z, sh) => { chunks.push({ o, z, sh }); return o }
   , c = new THREE.Color(), t = new THREE.Color()
    rows.forEach((z, j) => cols.forEach((u, i) => {
      const x = cx(z) + u, k = (j * cols.length + i) * 3, au = Math.abs(u), n = Math.sin(x * .9) * Math.sin(z * .7) + Math.sin(x * .23 + z * .31)
      P[k] = x; P[k + 1] = base(x, z); let di = 0; P[k + 2] = z
      c.set('#54702f').lerp(t.set('#39592a'), sm(-1, 1.6, n)); c.lerp(t.set('#2c4a26'), sm(12, 40, au))
      const camp = 1 - sm(9, 15, Math.hypot(x, z - near(z).z)), path = (1 - sm(3, 5 + n * .5, au)) * (1 - sm(692, 706, z))
      c.lerp(t.set(n > .4 ? '#8f6c47' : '#7d5d3d'), Math.max(path, camp * .85))
      di = Math.max(path, camp * .85, .9 * Math.exp(-(((z - 172) / 5) ** 2)), ...BRIDGES.map(b => 1 - sm(b.H - 1.2, b.H + .6, Math.abs(z - b.z))), z < 300 && x < -14 ? 1 - sm(23, 27, Math.hypot(x + 42, (z - 252) / .8)) : 0); D[k / 3] = di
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
    for (let i = 0; i < I.length; i += per) { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(I.slice(i, i + per)); const z0 = rows[i / per * 60], z1 = rows[Math.min(rows.length - 1, i / per * 60 + 60)]; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, (z0 + z1) / 2), Math.hypot(145, (z1 - z0) / 2)); const m = new THREE.Mesh(q, earth); m.receiveShadow = true; scene.add(keep(m, (z0 + z1) / 2)) }
    const low = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1800), new THREE.MeshLambertMaterial({ color: '#4a6a3e' })); low.rotation.x = -Math.PI / 2; low.position.set(0, -13, 360); scene.add(low)

    const thin = [], lods = [], inst = (geo, list, set, shadow, mat = flat, { lo, dep, tint, far = 215 } = {}) => {
      const o = new THREE.Object3D(), by = new Map(), at = new Map()
      for (const e of list) { const k = Math.floor(e.z / 60); by.has(k) ? by.get(k).push(e) : by.set(k, [e]) }
      for (const [k, l] of by) {
        const wrap = q => { const g = new THREE.BufferGeometry(); for (const n in q.attributes) g.setAttribute(n, q.attributes[n]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, k * 60 + 30), 80); return g }
        const g = wrap(geo), m = new THREE.InstancedMesh(g, mat, l.length)
        if (lo) lods.push({ m, z: k * 60 + 30, hi: g, lo: wrap(lo) }); if (dep) m.customDepthMaterial = dep
        if (tint) l.forEach((e, i) => m.setColorAt(i, tint(e)))
        l.forEach((e, i) => { o.rotation.set(0, 0, 0); o.scale.setScalar(1); set(o, e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); at.set(e, [m, i]) })
        m.castShadow = shadow; m.receiveShadow = true; scene.add(keep(m, k * 60 + 30, shadow)); chunks[chunks.length - 1].far = far; m.userData.n = l.length; if (far < 215) thin.push(m)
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
    const kinds = [[0, 0, Nature.conifer(12, 6, 1, 11), Nature.conifer(7, 5, 1.35, 12)], [0, 1, Nature.conifer(10, 6, 1.12, 23), Nature.conifer(6, 5, 1.45, 24)], [1, 0, Nature.broad(84, 1, 31), Nature.broad(34, 1.5, 32)], [1, 1, Nature.broad(76, 1.06, 45), Nature.broad(30, 1.6, 46)]]
    for (const [k, v, hi, lo] of kinds) inst(hi, trees.filter(e => e.k == k && (e.a * 10 | 0) % 2 == v), (o, e) => { o.position.set(e.x, base(e.x, e.z) - .1, e.z); o.rotation.set(Math.sin(e.a * 7) * .035, e.a, Math.cos(e.a * 5) * .035); o.scale.set(e.s, e.s * (k ? 1.05 : 1.12) * (.92 + .16 * Math.abs(Math.sin(e.a * 3))), e.s) }, true, green, { lo, dep, tint: e => k ? tint('#e9d98a', '#a9c98a', e) : tint('#b9cfae', '#dfe3a8', e) })

    const bm = new Map(), stand = (o, b) => { o.position.set(b.x, base(b.x, b.z), b.z); o.rotation.y = b.a; o.scale.setScalar(b.s * 1.12) }
    for (const [v, geo] of [Nature.bush(61), Nature.grass(5, 62, 1.45), Nature.bush(63)].entries()) for (const [k, q] of inst(geo, brush.filter((b, i) => i % 3 == v), stand, true, low2, { dep, tint: e => tint('#e6dc8e', '#a5cc92', e) })) bm.set(k, q)
    inst(Nature.grass(3, 71), turf, (o, b) => { o.position.set(b.x, base(b.x, b.z) - .02, b.z); o.rotation.y = b.a; o.scale.set(b.s, b.s * .82, b.s) }, false, low2, { far: 112, tint: e => tint('#f0dc92', '#a8cf8e', e) })
    const o = new THREE.Object3D()
    const setBrush = i => { const b = brush[i], [mesh, slot] = bm.get(b); o.position.set(b.x, base(b.x, b.z) + (b.cut ? .01 : 0), b.z); o.rotation.set(0, b.a, 0); const s = b.s * 1.12; b.cut ? o.scale.set(s * .8, .1, s * .8) : o.scale.set(s * (1 + .3 * b.down), s * (1 - .72 * b.down), s * (1 + .3 * b.down)); o.updateMatrix(); mesh.setMatrixAt(slot, o.matrix); mesh.instanceMatrix.needsUpdate = true }

    // Sungai dan danau.
    const rip = Nature.ripple(), water = Nature.water(rip, sky2)
    // Lembar air berpetak; tiap titik tahu dalamnya dan arah arusnya.
    const pool = (xs, zs, y, flow, z0) => {
      const p = [], d = [], f = [], ix = [], w = xs.length
      zs.forEach((z, j) => xs.forEach((x, i) => { p.push(x, y, z); d.push(y - base(x, z)); f.push(...flow(x, z)); if (i && j) { const a = j * w + i; ix.push(a - w - 1, a - 1, a - w, a - w, a - 1, a) } }))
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
    const sign = (x, z, top, sub) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8a6238'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#5d3f22'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242); g.fillStyle = '#fbf1da'; g.textAlign = 'center'; g.textBaseline = 'middle'
      let f = 92; do { f -= 4; g.font = `700 ${f}px "Barlow Condensed","Arial Narrow",sans-serif` } while (g.measureText(top).width > 440); g.fillText(top, 256, 98); g.font = '600 46px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillText(sub, 256, 186, 450)
      const y = base(x, z), b = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })), p = new THREE.Mesh(merge([[box(.12, 2.1, .12), '#5d4329', M(-.7, .9, .08)], [box(.12, 2.1, .12), '#5d4329', M(.7, .9, .08)], [box(2.34, 1.19, .05), '#6d4b2a', M(0, 1.65, .03)]]), flat), q = new THREE.Group()
      b.position.set(0, 1.65, -.0); b.rotation.y = Math.PI; q.add(b, p); q.position.set(x, y, z); q.rotation.y = x > cx(z) ? .3 : -.3; scene.add(keep(q, z))
    }
    sign(cx(296) + 5.4, 296, 'JALAN BERLUBANG', 'cari celah, 60 m'); sign(cx(366) + 4.6, 366, 'JEMBATAN KAYU', 'maks. 20 ton, pelan'); sign(cx(466) - 5.6, 466, 'BATU BESAR', 'jalan berkelok'); sign(cx(541) + 5.8, 541, 'BATANG KAYU', 'lewati tegak lurus'); sign(4.6, 582, 'JEMBATAN PANJANG', 'satu truk, pelan')
    for (const c of CAMPS) sign(cx(c.z - 19) - 6.2, c.z - 19, c.n.toUpperCase(), 'tempat berkemah')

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
      } else { // pagar pandang dan bangku menghadap lembah
        for (let z = -9; z <= 9; z += 2.25) post.push([box(.13, 1.2, .13), '#6d4f30', M(-15.5, g(-15.5, z) + .55, c.z + z)])
        for (const h of [.55, 1.05]) post.push([box(.07, .11, 18.2), '#a07a4e', M(-15.5, g(-15.5, 0) + h, c.z)])
        post.push([box(.45, .08, 2), '#a07a4e', M(-13, g(-13, 0) + .46, c.z)], [box(.36, .44, .12), '#6d4f30', M(-13, g(-13, 0) + .22, c.z - .8)], [box(.36, .44, .12), '#6d4f30', M(-13, g(-13, 0) + .22, c.z + .8)])
      }
      const m = new THREE.Mesh(merge(post), flat); m.castShadow = true; scene.add(keep(m, c.z))
const f = new THREE.Mesh(Nature.flameShape(), blaze); f.position.set(fx, fy + .1, fz); scene.add(f); flames.push(f)
    }
    const fire = new THREE.PointLight('#ff9a45', .5, 16, 2); scene.add(fire)
    let cz = 1e9
    const tick = z => {
      Nature.time.value = performance.now() / 1e3 % 4000; sky2.l.value = Math.max(0, 1 - (fire.intensity - .5) / 1.5)
      
      if (Math.abs(z - cz) < 2) return; cz = z; const c = near(z), i = CAMPS.indexOf(c); fire.position.copy(flames[i].position); fire.position.y += .9
      sky.position.z = stars.position.z = farM.position.z = z - 130 + (0); sky.position.z = z
      for (const k of chunks) { const d = Math.abs(k.z - z); k.o.visible = d < (k.far || 215) + 30 * (k.far ? 0 : 1); if (k.sh) k.o.castShadow = d < 62 }
      for (const l of lods) l.m.geometry = Math.abs(l.z - z) < 62 ? l.hi : l.lo
    }

    // Gunung jauh, langit, bintang.
    const rg = [], rc = [], hz = new THREE.Color('#c3cfc0'), tc2 = new THREE.Color()
    for (const [rad, hh, col, ph] of [[330, 78, '#8fa9a8', 1], [285, 50, '#6f8f86', 5], [250, 27, '#587a63', 9]]) {
      const n = 180, top = i => { const a = i / n * 6.2832; let v = 0; for (const [f, w] of [[3, .3], [7, .26], [13, .2], [29, .12], [61, .06], [97, .035]]) v += w * (1 - Math.abs(Math.sin(a * f / 2 + ph * f))); return hh * (.25 + v) }
      for (let i = 0; i < n; i++) { const e = [i, i + 1].map(j => { const a = j / n * 6.2832, x = Math.cos(a) * rad, z = 130 + Math.sin(a) * rad; return [[x, -30, z, 0], [x, top(j % n), z, 1]] }); for (const q of [e[0][0], e[1][0], e[1][1], e[0][0], e[1][1], e[0][1]]) { rg.push(q[0], q[1], q[2]); tc2.set(col).lerp(hz, q[3] ? 0 : .95); rc.push(tc2.r, tc2.g, tc2.b) } }
    }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(rg, 3)); mg.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3))
    const farM = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); farM.frustumCulled = false; scene.add(farM)
    const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: sky2.a, b: sky2.b, uT: Nature.time, uL: sky2.l, uR: { value: rip }, uSun: { value: Nature.SUN } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 a,b,uSun;uniform sampler2D uR;uniform float uT,uL;varying vec3 v;void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(b,a,pow(clamp(y*1.6,0.,1.),.7));
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.86,.6)*(pow(s,8.)*.12+pow(s,400.)*.9)*uL;
 vec2 p=d.xz/(d.y+.16)*.09+uT*.0009;float n=texture2D(uR,p).b*.55+texture2D(uR,p*2.3+.3).b*.3+texture2D(uR,p*5.1).b*.15,k=smoothstep(.5,.7,n)*smoothstep(.02,.2,d.y),e=texture2D(uR,p+uSun.xz*.02).b;
 c=mix(c,mix(mix(a,b,.5)*.92,mix(vec3(1.),b,.25)*(uL*.5+.5),clamp(.75-(e-n)*1.6,0.,1.)),k*(.25+.55*uL));gl_FragColor=vec4(c,1.);}` })); sky.position.z = 130; sky.renderOrder = -1; scene.add(sky)
    const sg = new THREE.BufferGeometry(), sv = []; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, e = .12 + rnd() * 1.3; sv.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, 130 + Math.sin(a) * Math.cos(e) * 400) }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3))
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff3d6', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(stars)
    const quality = q => { for (const m of thin) m.count = Math.round(m.userData.n * q) }
    return { setBrush, tick, quality, fire, sky, stars, farM, water }
  }
  return { h, base, cx, rocks, brush, trees, solid, solids, holes, boulders, gap, rise, near, build, merge, M, CAMPS, BRIDGES, END, START, sm }
})()
