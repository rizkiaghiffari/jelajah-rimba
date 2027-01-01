// Truk: bentuk dari model aslinya (truck.json), sambungan, dan fisika sederhana enam roda.
const Truck = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.PI / 180
  const mm = (x, y, z) => V(x / 1e3, z / 1e3, -y / 1e3)          // sumbu model ke sumbu dunia
  const un = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer) }
  let tombol, tali; const root = new THREE.Group(), node = {}, open = { step: 0, door: 0, awn: 0, legs: 0, ladder: 0, gate: 0, pass: 0, head: 0, cab: 0, win: 0, ban: 0, jd: 0 }, want = { ...open }
  let ban, rel, kabel, usap = [], ekor, ut = 0, cloth, lamp, lamp2, sorot, mata

  // Jendela boks: kacanya diganti daun jendela berengsel di atas, dengan tirai gulung di dalam. [sisi, bawah, atas, z0, z1]
  const JENDELA = [[1, 2.17, 2.7, -1.24, -.66], [1, 2.32, 2.7, -3.39, -2.61], [1, 2.34, 2.78, -2.29, -1.61], [1, 2.55, 2.85, .78, 1.29], [-1, 2.42, 2.85, -.79, -.01], [-1, 2.55, 2.85, .78, 1.29], [-1, 2.25, 2.88, -3.46, -2.54], [1, 3.5, 3.85, -3.29, -2.61], [-1, 3.5, 3.85, -3.29, -2.61]], daun = []
  function jendela(geo) {
    const g = geo['body|glass'], P = g.attributes.position.array, C = g.attributes.color.array, p = [], c = []
    for (let i = 0; i < P.length; i += 9) { let kena = false; for (const [s, a, b, z0, z1] of JENDELA) { let k = true; for (let j = 0; j < 9; j += 3) if (!(P[i + j] * s > 1.1 && P[i + j + 1] > a - .02 && P[i + j + 1] < b + .02 && P[i + j + 2] > z0 - .02 && P[i + j + 2] < z1 + .02)) k = false; kena = kena || k } if (!kena) for (let j = 0; j < 9; j++) { p.push(P[i + j]); c.push(C[i + j]) } }
    const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); n.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); n.computeVertexNormals(); geo['body|glass'] = n; return JENDELA
  }
  // Ban serep dipisah dari badan: segitiga berwarna ban dan pelek di dalam lingkaran roda belakang.
  const BAN = { y: 1.815, z: -4.02, r: .6145 }
  function pisahBan(geo) {
    const P = geo.body.attributes.position.array, C = geo.body.attributes.color.array, I = [[], []], K = [[], []], w = ['#a8794a', '#2b2b2a'].map(c => new THREE.Color(c))
    for (let i = 0; i < P.length; i += 9) { let k = w.some(c => Math.abs(C[i] - c.r) + Math.abs(C[i + 1] - c.g) + Math.abs(C[i + 2] - c.b) < .01) ? 1 : 0; for (let j = 0; k && j < 9; j += 3) if (P[i + j + 2] > -3.84 || P[i + j + 2] < -4.2 || Math.hypot(P[i + j], P[i + j + 1] - BAN.y) > .625) k = 0; for (let j = 0; j < 9; j++) { I[k].push(P[i + j]); K[k].push(C[i + j]) } }
    for (const [k, n] of [[0, 'body'], [1, 'ban']]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(I[k], 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K[k], 3)); g.computeVertexNormals(); geo[n] = g }
  }
  // Pintu sopir dipotong dari kulit kabin: segitiga di dalam bingkai pindah ke daun pintu berengsel di depan.
  function pintuSopir(geo) {
    const z0 = 3.32, z1 = 4.34, y0 = 1.36, y1 = 2.74, gelap = new THREE.Color('#25282a')
    const potong = (poly, ax, v, s) => { const o = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], da = (a[ax] - v) * s, db = (b[ax] - v) * s; if (da >= 0) o.push(a); if (da >= 0 != db >= 0) { const t = da / (da - db); o.push(a.map((q, k) => q + (b[k] - q) * t)) } }); return o }
    for (const n of ['body', 'body|glass']) {
      const P = geo[n].attributes.position.array, C = geo[n].attributes.color.array, I = [[], []], K = [[], []]
      const put = (w, poly) => { for (let i = 2; i < poly.length; i++) for (const q of [poly[0], poly[i - 1], poly[i]]) { I[w].push(q[0], q[1], q[2]); K[w].push(q[3], q[4], q[5]) } }
      for (let i = 0; i < P.length; i += 9) {
        const t = [0, 3, 6].map(j => [P[i + j], P[i + j + 1], P[i + j + 2], C[i + j], C[i + j + 1], C[i + j + 2]]), xs = t.map(q => q[0]), zs = t.map(q => q[2]), ys = t.map(q => q[1])
        if (Math.min(...zs) > 4.1 && Math.max(...xs) < -1.19 && Math.min(...ys) > 1.85) { put(1, t); continue } // spion ikut pintu
        if (Math.max(...xs) > -1.13 || Math.min(...xs) < -1.24 || Math.max(...zs) < z0 || Math.min(...zs) > z1 || Math.max(...ys) < y0 || Math.min(...ys) > y1) { put(0, t); continue }
        let p = t; for (const [ax, v, s] of [[2, z0, 1], [2, z1, -1], [1, y0, 1], [1, y1, -1]]) { const luar = potong(p, ax, v, -s); if (luar.length > 2) put(0, luar); p = potong(p, ax, v, s); if (p.length < 3) break }
        if (p.length > 2) put(1, p)
      }
      if (n == 'body') { // tepi pintu, kusen, dan panel dalam
        const kotak = (w, x, y, z, a, b, c, k = gelap) => { const g = new THREE.BoxGeometry(a, b, c).toNonIndexed().attributes.position.array; for (let i = 0; i < g.length; i += 3) { I[w].push(g[i] + x, g[i + 1] + y, g[i + 2] + z); K[w].push(k.r, k.g, k.b) } }
        const zc = (z0 + z1) / 2, yc = (y0 + y1) / 2
        for (const [w, e, x] of [[1, -.012, -1.172], [0, .014, -1.168]]) { for (const z of [z0 - e, z1 + e]) kotak(w, x, yc, z, .046, y1 - y0 + 2 * e, .022); for (const y of [y0 - e, y1 + e]) kotak(w, x, y, zc, .046, .022, z1 - z0 + 2 * e) }
        kotak(1, -1.14, 1.62, zc, .02, .48, z1 - z0 - .08, new THREE.Color('#55524c')); kotak(1, -1.115, 1.78, zc - .05, .04, .05, .42)
      }
      for (const [w, m] of [[0, n], [1, n.replace('body', 'cab_door')]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(I[w], 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K[w], 3)); g.computeVertexNormals(); geo[m] = g }
    }
    // Anak tangga gantung di bawah pijakan kabin, dan pegangan di kedua sisi pintu.
    const l = [], M = World.M, B = (x, y, z) => new THREE.BoxGeometry(x, y, z); for (const s of [-1, 1]) { l.push([B(.17, .035, .3), '#3f3e3a', M(s * 1.1, .27, 4)]); for (const z of [3.87, 4.13]) l.push([B(.05, .3, .012), '#1d1f20', M(s * 1.1, .42, z)]) } l.push([new THREE.CylinderGeometry(.014, .014, .8, 8), '#2c2f30', M(-1.245, 1.75, 3.27)]); for (const y of [1.36, 2.14]) l.push([B(.05, .03, .03), '#2c2f30', M(-1.222, y, 3.27)])
    geo.pijakan = World.merge(l)
  }

  function build(rec, shadow) {
    const pal = rec[0].colors.map(c => new THREE.Color(c)), geo = {}
    for (const r of rec.slice(1)) {
      const q = un(r.pos, Uint16Array), c = un(r.col, Uint8Array), ix = un(r.idx, r.big ? Uint32Array : Uint16Array)
      const P = new Float32Array(ix.length * 3), C = new Float32Array(P.length)
      for (let i = 0; i < ix.length; i++) { const j = ix[i], k = pal[c[j]]; for (let a = 0; a < 3; a++) P[i * 3 + a] = r.lo[a] + q[j * 3 + a] * r.sc; C[i * 3] = k.r; C[i * 3 + 1] = k.g; C[i * 3 + 2] = k.b }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); geo[r.name] = g
    }
    pisahBan(geo); pintuSopir(geo); const panes = jendela(geo)
    const paint = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 8, specular: '#1c1a16' }), pane = new THREE.MeshLambertMaterial({ color: '#a9c6cb', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })
    // Tiap simpul punya titik putar p di koordinat truk; anaknya memakai koordinat yang sama.
    const add = (name, parent, p, from = name) => {
      const g = new THREE.Group(), pp = parent ? node[parent].userData.p : V(0, 0, 0)
      g.userData.p = p; g.userData.at = p.clone().sub(pp); g.position.copy(g.userData.at); (parent ? node[parent] : root).add(g); node[name] = g
      for (const s of ['', '|in', '|glass']) if (geo[from + s]) { const m = new THREE.Mesh(geo[from + s], s == '|glass' ? pane : paint); m.position.copy(p).negate(); m.castShadow = s == ''; m.receiveShadow = s != '|glass'; g.add(m) }
      return g
    }
    add('body', null, V(0, 0, 0))
    add('axF', null, V(0, .72, 3.05)); add('axR', null, V(0, .72, -1.095)); add('axB', null, V(0, .72, -2.595))
    add('steerL', 'axF', mm(772.5, -3050, 720)); add('steerR', 'axF', mm(-772.5, -3050, 720))
    const wheel = (n, parent, x, y, from, cx) => { // roda kanan memakai bentuk yang sama, diputar
      const p = mm(x, y, 614.5), g = add(n, parent, p, '-'), s = new THREE.Group(), m = new THREE.Mesh(geo[from], paint); m.position.copy(cx).negate(); m.castShadow = true; s.add(m); if (x < 0) s.rotation.y = Math.PI; g.add(s)
    }
    wheel('wFL', 'steerL', 1032.5, -3050, 'wheel_fl', mm(1032.5, -3050, 614.5)); wheel('wFR', 'steerR', -1032.5, -3050, 'wheel_fl', mm(1032.5, -3050, 614.5))
    const dc = mm(760, 1095, 614.5)
    wheel('wRL', 'axR', 760, 1095, 'wheel_rl', dc); wheel('wRR', 'axR', -760, 1095, 'wheel_rl', dc); wheel('wBL', 'axB', 760, 2595, 'wheel_rl', dc); wheel('wBR', 'axB', -760, 2595, 'wheel_rl', dc)
    add('head', 'body', V(0, 0, 0)); add('door', 'body', mm(1166, -372, 2245)); add('pass_door', 'body', mm(495, -1470, 2165)); add('cab_door', 'body', V(-1.2, 1.36, 4.34)); add('pijakan', 'body', V(0, 0, 0))
    add('step', 'body', mm(1100, 0, 1332)); add('step_low', 'step', mm(1100, 0, 1332)); add('step_ground', 'step_low', mm(1100, 0, 1332))
    add('awning_arm_a', 'body', mm(1196, -220, 3139)); add('awning_fore_a', 'awning_arm_a', mm(1197.7, 1030, 3160.9)); add('awning_rail', 'awning_fore_a', mm(1197.7, -220, 3160.9))
    add('awning_arm_b', 'body', mm(1196, 2370, 3139)); add('awning_fore_b', 'awning_arm_b', mm(1197.7, 1120, 3160.9))
    for (const [s, y] of [['a', -305], ['b', 2455]]) { const p = mm(1243.5, y, 3140); add('awning_leg_' + s, 'awning_rail', p); add('awning_mid_' + s, 'awning_leg_' + s, p); add('awning_foot_' + s, 'awning_mid_' + s, p) }
    add('bath_leaf_a', 'body', mm(-231, -1257, 1600)); add('bath_leaf_b', 'bath_leaf_a', mm(-202, -960, 1600)); add('toilet_lid', 'body', mm(-840, -1398, 1910))
    add('loft_ladder', 'body', mm(250, 2307, 3280)); add('loft_gate', 'body', mm(425, 2355, 3590))
    const bingkai = new THREE.MeshLambertMaterial({ color: '#2f3335' }), tirai = new THREE.MeshLambertMaterial({ color: '#d8c8a8', side: THREE.DoubleSide }), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), hitam = '#ffffff', M = World.M
    for (const [s, a, b, z0, z1] of panes) {
      const h = b - a, w = z1 - z0, q = new THREE.Group(), r = new THREE.Mesh(B(.01, h, w), pane), f = new THREE.Mesh(World.merge([[B(.02, .03, w), hitam, M(0, -.015, 0)], [B(.02, .03, w), hitam, M(0, -h + .015, 0)], [B(.02, h, .03), hitam, M(0, -h / 2, w / 2 - .015)], [B(.02, h, .03), hitam, M(0, -h / 2, -w / 2 + .015)]]), bingkai), t = new THREE.Mesh(B(.008, h + .08, w + .08).translate(0, -(h + .08) / 2, 0), tirai)
      r.position.y = -h / 2; q.add(r, f); q.position.set(s * 1.145, b, (z0 + z1) / 2); t.position.set(s * 1.082, b + .04, (z0 + z1) / 2); t.castShadow = true; node.body.add(q, t); daun.push([q, t, s, h])
    }
    // Pegangan yang dipakai Ray: tali penarik di pintu samping dan pintu sopir, tombol pintu di luar, pegangan dan tali jendela meja.
    { const mt = new THREE.MeshLambertMaterial({ vertexColors: true }), jg = '#d2622a', gl = '#2b2e31', cy = (r, h, n = 10) => new THREE.CylinderGeometry(r, r, h, n), pas = (l, p) => { const m = new THREE.Mesh(World.merge(l), mt); m.castShadow = true; p.add(m); return m }, Q = Math.PI / 2
      pas([[new THREE.TorusGeometry(.055, .009, 7, 18, Math.PI).rotateZ(Q).rotateY(0).scale(1, 1.25, 1), jg, M(-.052, -.225, -.3, 1, 1, 1)], [B(.02, .035, .035), gl, M(-.045, -.157, -.3)], [B(.02, .035, .035), gl, M(-.045, -.293, -.3)]], node.door)
      pas([[B(.012, .42, .036), jg, M(-.045, -.2, -.8)], [new THREE.TorusGeometry(.036, .009, 7, 16).rotateY(Q), jg, M(-.045, -.43, -.8)], [B(.03, .05, .06), gl, M(-.03, .02, -.8)]], node.cab_door); pas([[B(.03, .03, .16), gl, M(.085, .66, -.62)], [B(.05, .02, .02), gl, M(.06, .66, -.55)], [B(.05, .02, .02), gl, M(.06, .66, -.69)]], node.cab_door)
      pas([[B(.02, .52, .13), '#55595c', M(1.215, 1.17, 1)], [B(.03, .11, .1), gl, M(1.232, .95, 1)]], node.body); pas([[B(.09, .05, .07), gl, M(-1.0, 1.985, 3.95)]], node.body)
      tombol = [[1.25, .95, 1, Q], [-1.0, 2.014, 3.95, 0]].map(([x, y, z, r]) => { const m = new THREE.Mesh(cy(.021, .014, 16).rotateZ(r), new THREE.MeshLambertMaterial({ color: '#3f9a4c', emissive: '#0b2a10' })); m.position.set(x, y, z); node.body.add(m); return m })
      const [q, , , h] = daun[0]; pas([[B(.022, .022, .15), jg, M(-.045, -h + .03, -.13)], [B(.04, .016, .016), gl, M(-.025, -h + .03, -.07)], [B(.04, .016, .016), gl, M(-.025, -h + .03, -.19)]], q); tali = new THREE.Mesh(cy(.0045, 1, 6).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: jg })); node.body.add(tali) }
    sorot = new THREE.SpotLight('#fff0cf', 0, 60, .72, .7, 1); sorot.position.set(0, 1.5, 4.7); sorot.target.position.set(0, -.3, 20); node.body.add(sorot, sorot.target)
    mata = new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.085, 16), mata); m.position.set(s * .9, 1.29, 4.49); node.body.add(m) }
    // Ban serep, lengan derek yang memanjang, dan kabelnya.
    add('ban', 'body', V(0, BAN.y, BAN.z)); ban = node.ban; { const baja = new THREE.MeshLambertMaterial({ color: '#55595c' }); rel = new THREE.Mesh(World.merge([[B(.05, .06, 1), hitam, M(-.09, 0, -.5)], [B(.05, .06, 1), hitam, M(.09, 0, -.5)], [B(.28, .05, .05), hitam, M(0, 0, -.98)]]), baja); rel.position.set(0, 2.5, -3.77); rel.castShadow = true; kabel = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 6).translate(0, -.5, 0), new THREE.MeshLambertMaterial({ color: '#c9ccce' })); node.body.add(rel, kabel) }
    // Dua wiper di kaca depan, berengsel di tepi bawah kaca.
    { const karet = new THREE.MeshLambertMaterial({ color: '#141617' }); for (const x of [.62, -.3]) { const e = new THREE.Group(), q = new THREE.Group(); e.position.set(x, 1.985, 4.435); e.rotation.x = -.135; q.add(new THREE.Mesh(World.merge([[B(.5, .018, .016), hitam, M(-.25, 0, .02)], [B(.6, .026, .012), hitam, M(-.42, .012, .004)], [new THREE.CylinderGeometry(.022, .022, .04, 10).rotateX(Math.PI / 2), hitam, M(0, 0, .01)]]), karet)); q.rotation.z = -.06; e.add(q); node.body.add(e); usap.push(q) } }
    ekor = new THREE.MeshBasicMaterial({ color: '#ff3a24', transparent: true, opacity: 0 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .07), ekor); m.position.set(s * .9, 1.092, -3.916); m.rotation.y = Math.PI; node.body.add(m) }
    // Kain awning: di model hanya gulungannya, di sini digambar sebagai lembar bergaris.
    const n = 10, L = 2.24, W = 2.83, pos = [], col = [], a = new THREE.Color('#d2622a'), b = new THREE.Color('#f3ecdc')
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const x0 = L * i / n, x1 = L * (i + 1) / n, y = x => -.06 * Math.sin(Math.PI * x / L), z0 = -W * j / 6, z1 = -W * (j + 1) / 6, k = j % 2 ? b : a; for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z0], [x1, z1], [x0, z1]]) { pos.push(x, y(x), z); col.push(k.r, k.g, k.b) } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); cg.computeVertexNormals()
    cloth = new THREE.Mesh(cg, paint); cloth.position.set(1.226, 3.246, .342); cloth.rotation.z = -4.5 * D; cloth.castShadow = true; node.body.add(cloth)
    lamp = new THREE.PointLight('#ffd9a0', 0, 7, 1.6); lamp.position.set(0, 3.1, -.6); node.body.add(lamp)
    lamp2 = new THREE.PointLight('#ffcf8c', 0, 4, 1.6); lamp2.position.set(.3, 3.95, -2.9); node.body.add(lamp2)
    joints(); return root
  }

  const spin = (n, ax, a) => node[n].quaternion.setFromAxisAngle(ax, a), X = V(1, 0, 0), Y = V(0, 1, 0), T = V(Math.sin(4.5 * D), Math.cos(4.5 * D), 0)
  const slide = (n, x, y, z) => node[n].position.set(node[n].userData.at.x + x, node[n].userData.at.y + y, node[n].userData.at.z + z)
  // Letak pegangan dalam koordinat truk. pintu: r dari engsel, y, d ke dalam. cab: pintu sopir. jendela: pegangan daun jendela meja.
  const pegang = { pintu: (f, r, y, d) => { const a = 100 * D * f; return [1.166 + r * Math.sin(a) - d * Math.cos(a), y, .372 - r * Math.cos(a) - d * Math.sin(a)] }, cab: (f, r, y, d) => { const a = 78 * D * f; return [-1.2 - r * Math.sin(a) - d * Math.cos(a), y, 4.34 - r * Math.cos(a) + d * Math.sin(a)] }, jendela: f => { const a = .6 * f; return [1.145 - .045 * Math.cos(a) + .5 * Math.sin(a), 2.7 - .045 * Math.sin(a) - .5 * Math.cos(a), -1.08] } }
  // Tali jendela terentang dari pegangan ke titik p; tanpa p tali menjuntai di ambang.
  const taliKe = p => { if (!tali) return; const a = pegang.jendela(open.jd), b = p || (open.jd > .05 ? [1.12, 2.13, -1.08] : [a[0], a[1] - .12, a[2]]), v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(); tali.position.set(...a); tali.scale.set(1, Math.max(.001, l), 1); tali.quaternion.setFromUnitVectors(Y, v.divideScalar(l || 1)) }
  function joints() {
    const o = open
    spin('door', Y, -100 * D * o.door); spin('pass_door', Y, -90 * D * o.pass); spin('cab_door', Y, 78 * D * o.cab)
    spin('step', V(0, 0, -1), -90 * D * Math.min(1, o.step / .6)); const s = .22 * Math.max(0, (o.step - .6) / .4); slide('step_low', -s, 0, 0); slide('step_ground', -s, 0, 0)
    const t = 62 * D * o.awn; spin('awning_arm_a', T, -t); spin('awning_fore_a', T, 2 * t); spin('awning_rail', T, -t); spin('awning_arm_b', T, t); spin('awning_fore_b', T, -2 * t)
    cloth.scale.x = Math.max(.001, 2.5 * Math.sin(t) / 2.24 * 1.015); cloth.visible = o.awn > .02
    const d = -90 * D * Math.min(1, o.legs / .5), e = o.reach ?? .9
    const g = e * Math.max(0, (o.legs - .5) / .5); spin('awning_leg_a', X, d); spin('awning_leg_b', X, -d)
    slide('awning_mid_a', 0, 0, -g); slide('awning_foot_a', 0, 0, -g); slide('awning_mid_b', 0, 0, g); slide('awning_foot_b', 0, 0, g)
    { const k = Math.min(1, o.ban / .3), t = Math.max(0, (o.ban - .3) / .7), u = t * t * (3 - 2 * t), z = -.62 * k * k * (3 - 2 * k), y = -(o.turun ?? 1.2) * u; slide('ban', 0, y, z); rel.visible = o.ban > .01; rel.scale.z = Math.max(.01, .24 - z); kabel.visible = o.ban > .02; const p = BAN.y + y + .3; kabel.position.set(0, 2.49, BAN.z + z + .16); kabel.scale.y = Math.max(.02, 2.49 - p) }
    spin('loft_ladder', V(-1, 0, 0), 18 * D * o.ladder); spin('loft_gate', V(0, -1, 0), 95 * D * o.gate)
    taliKe(); slide('head', 0, -.35 * o.head, 0); for (const [q, t, s] of daun) { q.rotation.z = q == daun[0][0] ? .6 * o.jd : s * .72 * Math.max(0, o.win); t.scale.y = Math.max(.02, -o.win) }
  }

  // ---- Fisika: benda tegar, enam roda berpegas pendek seperti di rancangan (sekitar 5 cm).
  const R = .6145, MASS = 18000, COM = V(0, 1.27, .45), IN = V(125000, 118000, 26000), MU = .8, REST = .06
  const W = [['wFL', 1.1, 3.05, 1], ['wFR', -1.1, 3.05, 1], ['wRL', 1.08, -1.095, 0], ['wRR', -1.08, -1.095, 0], ['wBL', 1.08, -2.595, 0], ['wBR', -1.08, -2.595, 0]].map(([n, x, z, f]) => ({ n, l: V(x, R, z).sub(COM), front: f, c: 0, vis: 0, load: 0, k: (f ? 8.1 : 4.95) * 500 * 9.81 / REST }))
  // Titik keras yang bisa menyentuh tanah.
  const HARD = [['pemotong', -1.2, .4, 5.6], ['pemotong', 0, .4, 5.6], ['pemotong', 1.2, .4, 5.6], ['gardan depan', 0, .65, 3.05], ['gardan belakang', 0, .56, -1.095], ['gardan belakang', 0, .56, -2.595], ['pelindung samping', 1.1, .54, .9], ['pelat tangki', -1.0, .72, .5], ['palang belakang', 1.1, .46, -3.95], ['palang belakang', -1.1, .46, -3.95], ['bodi', 1.2, 2.9, 3.4], ['bodi', -1.2, 2.9, 3.4], ['bodi', 1.15, 4.05, -2.6], ['bodi', -1.15, 4.05, -2.6]].map(([n, x, y, z]) => ({ n, l: V(x, y, z).sub(COM), on: false }))
  const S = { p: V(0, 0, 0), q: new THREE.Quaternion(), v: V(0, 0, 0), w: V(0, 0, 0), steer: 0, speed: 0, roll: 0, pitch: 0, hits: {}, air: 0, spin: 0, slip: 0 }
  const a = V(), b = V(), r = V(), n = V(), f = V(), s = V(), up = V(), F = V(), To = V(), tmp = V(), qi = new THREE.Quaternion()
  // Kendaraan yang sedang dipakai: truk (lain = null) atau satu kendaraan sewaan. S selalu berisi keadaan yang dipakai; yang satunya diam di tempatnya.
  let lain = null, simpanT = null, sekitar = []
  const lingkarT = () => { const q = root.position, a = Math.atan2(f.set(0, 0, 1).applyQuaternion(root.quaternion).x, f.z); return [4.6, 2.6, .6, -1.4, -3.2].map(d => ({ x: q.x + d * Math.sin(a), z: q.z + d * Math.cos(a), r: 1.3, s: 2 })) }
  const pakai = v => { v = v || null; if (v == lain) return; if (lain) { lain.aktif = 0; lain.jalan = 0; lain.lampu(0) } else { simpanT = { p: S.p.clone(), q: S.q.clone(), spin: S.spin }; nyala(0) } lain = v; S.v.set(0, 0, 0); S.w.set(0, 0, 0); S.steer = S.speed = 0; S.bump = 0; if (v) { v.aktif = 1; v.dx = v.dz = 0; Sewa.salinS(v); v.dx = v.root.position.x - S.p.x; v.dz = v.root.position.z - S.p.z } else { S.p.copy(simpanT.p); S.q.copy(simpanT.q); S.spin = simpanT.spin; pose(1) } }
  const nyala = v => { sorot.intensity = lain ? 0 : v * 3.4; mata.opacity = Math.min(1, v * 1.2); ekor.opacity = Math.min(1, v * 1.1) }
  const lampuKe = (v) => { if (lain) { nyala(0); lain.lampu(v); if (sorot.parent != lain.badan) { lain.badan.add(sorot, sorot.target); sorot.position.set(0, lain.motor ? .75 : .85, lain.motor ? .7 : lain.pj + .1); sorot.target.position.set(0, -.2, 16) } sorot.intensity = v * 2.6 } else { if (sorot.parent != node.body) { node.body.add(sorot, sorot.target); sorot.position.set(0, 1.5, 4.7); sorot.target.position.set(0, -.3, 20) } nyala(v) } }
  function place(x, z, yaw) {
    if (lain) { lain.taruh(x, z, yaw); lain.dx = lain.dz = 0; S.v.set(0, 0, 0); S.steer = S.speed = 0; Sewa.salinS(lain); lain.dx = lain.root.position.x - S.p.x; lain.dz = lain.root.position.z - S.p.z; return }
    S.q.setFromAxisAngle(Y, yaw); S.v.set(0, 0, 0); S.w.set(0, 0, 0); S.steer = 0
    let y = 0; for (const w of W) { a.copy(w.l).applyQuaternion(S.q); y += World.h(x + a.x, z + a.z) / 6 }
    S.p.set(x, y + COM.y + .03, z); for (let i = 0; i < 400; i++) step(1 / 240, { gas: 0, steer: 0, brake: 1 }); pose(1)
  }
  function step(dt, u) {
    if (lain) return Sewa.step(lain, dt, u)
    F.set(0, -MASS * 9.81, 0); To.set(0, 0, 0)
    f.set(0, 0, 1).applyQuaternion(S.q); up.set(0, 1, 0).applyQuaternion(S.q); S.speed = S.v.dot(f)
    const lim = 32 * Math.PI / 180 * (1 - .45 * Math.min(1, Math.abs(S.speed) / 8)); S.steer += Math.max(-1.1 * dt, Math.min(1.1 * dt, u.steer * lim - S.steer))
    const top = u.gas < 0 ? 2.4 : u.cut ? 1.4 : (u.aspal ? 10.5 : 7.5) * (1 + .12 * (u.mutu || 0)), goal = u.gas * top
    let drive = Math.max(-1, Math.min(1, (goal - S.speed) * 1.1)) * MASS * 3.1 * (1 + .2 * (u.mutu || 0)); if (!u.gas) drive = -S.speed * MASS * .25
    S.air = 0; S.slip = 0
    for (const w of W) {
      r.copy(w.l).applyQuaternion(S.q); const x = S.p.x + r.x, y = S.p.y + r.y, z = S.p.z + r.z
      const fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl; let pen = -9
      for (const d of [-.45, -.24, 0, .24, .45]) { const k = Math.sqrt(R * R - d * d), q = World.h(x + fx * d - up.x * k, z + fz * d - up.z * k) - (y - up.y * k); if (q > pen) pen = q }
      const o0 = w.c; w.c = pen
      const c = pen + REST; if (c <= 0) { S.air++; w.load = 0; continue }
      n.set(World.h(x - .4, z) - World.h(x + .4, z), .8, World.h(x, z - .4) - World.h(x, z + .4)).normalize()
      r.addScaledVector(up, -R * .95); tmp.copy(S.w).cross(r).add(S.v)
      const vn = tmp.dot(n); let N = w.k * c + (pen > .05 ? w.k * 5 * (pen - .05) : 0) - vn * w.k * .055; if (N < 0) N = 0; N = Math.min(N, MASS * 14); w.load = N
      a.set(Math.sin(w.front ? S.steer : 0), 0, Math.cos(w.front ? S.steer : 0)).applyQuaternion(S.q); a.addScaledVector(n, -a.dot(n)).normalize(); s.crossVectors(n, a)
      const vl = tmp.dot(a), vs = tmp.dot(s)
      let fa = w.front ? 0 : drive / 4; fa -= Math.sign(vl) * Math.min(Math.abs(vl) * 4000, N * .03)
      if (u.brake) fa = -vl * 26000 * u.brake
      let fs = -vs * 26000; const m = MU * N, k = Math.hypot(fa, fs); if (k > m) { fa *= m / k; fs *= m / k; if (Math.abs(fa) > 1e3) S.slip++ }
      b.copy(n).multiplyScalar(N).addScaledVector(a, fa).addScaledVector(s, fs); F.add(b); To.add(tmp.copy(r).cross(b))
    }
    for (const c of HARD) {
      r.copy(c.l); if (c.n == 'pemotong' && open.head > .3) continue
      r.applyQuaternion(S.q); const x = S.p.x + r.x, z = S.p.z + r.z, pen = World.h(x, z) - (S.p.y + r.y)
      if (pen > 0) { tmp.copy(S.w).cross(r).add(S.v); const N = Math.max(0, Math.min(260000, 9e5 * pen - tmp.y * 5e4)); b.set(-tmp.x * 9e3, N, -tmp.z * 9e3); const k = Math.hypot(b.x, b.z), m = .45 * N; if (k > m) { b.x *= m / k; b.z *= m / k } F.add(b); To.add(tmp.copy(r).cross(b)); if (!c.on && pen > .01) { S.hits[c.n] = (S.hits[c.n] || 0) + 1; c.on = true } } else if (pen < -.08) c.on = false
    }
    // Pohon: tiga lingkaran di sepanjang truk.
    for (const d of [4.2, .4, -3]) { a.copy(f).multiplyScalar(d); const x = S.p.x + a.x, z = S.p.z + a.z; for (const l0 of [World.solid(S.p.z), sekitar]) for (const t of l0) { const dx = x - t.x, dz = z - t.z, q = dx * dx + dz * dz, m = 1.25 + t.r; if (q < m * m) { const l = Math.sqrt(q) || 1, pw = (m - l) * 6e5; r.copy(a); tmp.copy(S.w).cross(r).add(S.v); const vn = (tmp.x * dx + tmp.z * dz) / l; b.set(dx / l * (pw - vn * 6e4), 0, dz / l * (pw - vn * 6e4)); F.add(b); To.add(tmp.copy(r).cross(b)); S.bump = t.s == 2 ? 'gedung' : t.s ? 'pohon' : 'batu' } } }
    if (u.drag) F.addScaledVector(S.v, -u.drag * MASS)
    S.v.addScaledVector(F, dt / MASS); S.p.addScaledVector(S.v, dt)
    qi.copy(S.q).conjugate(); To.applyQuaternion(qi); a.copy(S.w).applyQuaternion(qi); a.set(a.x + To.x / IN.x * dt, a.y + To.y / IN.y * dt, a.z + To.z / IN.z * dt).multiplyScalar(1 - .35 * dt); S.w.copy(a).applyQuaternion(S.q)
    qi.set(S.w.x * dt / 2, S.w.y * dt / 2, S.w.z * dt / 2, 0).multiply(S.q); S.q.set(S.q.x + qi.x, S.q.y + qi.y, S.q.z + qi.z, S.q.w + qi.w).normalize()
    S.spin += S.speed / R * dt
  }
  function pose(k) {
    if (lain) return
    root.quaternion.copy(S.q); root.position.copy(COM).applyQuaternion(S.q).negate().add(S.p)
    a.set(1, 0, 0).applyQuaternion(S.q); S.roll = Math.asin(Math.max(-1, Math.min(1, a.y))) / D; b.set(0, 1, 0).applyQuaternion(S.q); if (b.y < 0) S.roll = 90 * Math.sign(S.roll || 1); f.set(0, 0, 1).applyQuaternion(S.q); S.pitch = Math.asin(f.y) / D; S.yaw = Math.atan2(f.x, f.z)
    for (const w of W) w.vis += (Math.max(-REST, Math.min(.05, w.c)) - w.vis) * k
    for (const [n, l, r2, g] of [['axF', 0, 1, 2.06], ['axR', 2, 3, 1.86], ['axB', 4, 5, 1.86]]) { const L = W[l].vis, Q = W[r2].vis; slide(n, 0, (L + Q) / 2, 0); node[n].rotation.z = (L - Q) / g }
    node.steerL.rotation.y = node.steerR.rotation.y = S.steer; for (const w of W) node[w.n].rotation.x = S.spin
  }
  const local = (x, y, z, out = V()) => { const r0 = lain ? lain.root : root; return out.set(x, y, z).applyQuaternion(r0.quaternion).add(r0.position) }
  // Panjang kaki awning mengikuti tanah di bawahnya.
  const fitLegs = () => { local(3.444, 2.967, -1.07, a); open.reach = Math.max(.6, Math.min(.91, (a.y - World.h(a.x, a.z) - 1.164) / 2)) }
  // Turunnya ban sampai menyentuh tanah di belakang truk.
  const ukurBan = () => { local(0, BAN.y, BAN.z - .62, a); open.turun = Math.max(.3, Math.min(1.75, a.y - World.h(a.x, a.z) - BAN.r - .005)) }
  const wiper = (dt, v) => { if (v) ut += dt * 3.6; else { const e = ut % (2 * Math.PI); if (e > .05) ut += Math.min(dt * 3.6, 2 * Math.PI - e) } const s = (1 - Math.cos(ut)) / 2; usap.forEach(q => q.rotation.z = -.06 - 1.72 * s) }
  return { pegang, taliKe, tekan(i, v) { const m = tombol[i]; m.scale.set(1, 1, 1); m.material.emissive.set(v ? '#4fd06a' : '#0b2a10') }, ukurBan, wiper, get root() { return lain ? lain.root : root }, truk: root, get lain() { return lain }, pakai, lingkarT, get sekitar() { return sekitar }, set sekitar(v) { sekitar = v }, get simpanT() { return simpanT }, node, open, want, S, W, build, joints, step, pose, place, local, fitLegs, lamps: () => [lamp, lamp2], lampuDepan: lampuKe, R }
})()
