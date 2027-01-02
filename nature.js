// Alam: tekstur daun, rumput, kulit kayu, tanah, dan air yang dilukis sendiri saat halaman dibuka.
const Nature = (() => {
  let seed = 41
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a)
  const time = { value: 0 }, SUN = new THREE.Vector3(20, 33, 18).normalize()
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c }

  // ---- Atlas 1024: daun lebar, daun kayu putih, kulit kayu, rumput. Baris pertama = v 0.
  const N = 1024, H = 512, RECT = { leaf: [6, 6, 506, 506], pine: [518, 6, 1018, 506], bark: [4, 516, 252, 1020], red: [260, 516, 508, 1020], grass: [518, 518, 1018, 1016] }
  function atlas() {
    const cv = canvas(N), g = cv.getContext('2d'); g.lineCap = 'round'
    const clip = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, H, H); g.clip(); g.translate(x, y); f(); g.restore() }
    clip(0, 0, () => { // rumpun daun
      g.strokeStyle = '#5a4a33'
      for (let i = 0; i < 9; i++) { const a = R(0, 6.28); g.lineWidth = 5; g.beginPath(); g.moveTo(256, 270); g.quadraticCurveTo(256 + Math.cos(a) * 90, 256 + Math.sin(a) * 60, 256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.stroke() }
      for (let i = 0; i < 330; i++) {
        const a = R(0, 6.28), r = 222 * Math.sqrt(rnd()) * (.82 + .18 * Math.sin(a * 5 + 1)), x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r, l = R(17, 30), q = i / 330
        g.save(); g.translate(x, y); g.rotate(a + R(-1, 1)); g.fillStyle = `hsl(${R(78, 104)},${R(34, 50)}%,${20 + q * 26 + R(-4, 5)}%)`
        g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * .1, -l * .62, l, 0); g.quadraticCurveTo(-l * .1, l * .62, -l, 0); g.fill()
        g.strokeStyle = 'rgba(225,235,170,.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-l * .8, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore()
      }
    })
    clip(H, 0, () => { // rumpun daun kayu putih: daun sempit hijau keabuan pada ranting halus
      for (let i = 0; i < 46; i++) {
        const a = R(0, 6.28), r = 175 * Math.sqrt(rnd()), x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r, b = a + R(-.8, .8), l = R(60, 105), nx = Math.cos(b), ny = Math.sin(b), q = i / 46
        g.strokeStyle = '#8a7a62'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - nx * l * .4, y - ny * l * .4); g.lineTo(x + nx * l * .6, y + ny * l * .6); g.stroke()
        for (let k = 0; k < 13; k++) { const t = k / 13 - .4, s = k % 2 ? 1 : -1; g.save(); g.translate(x + nx * l * t, y + ny * l * t); g.rotate(b + s * R(.35, .95)); const m = R(24, 40), w = R(4, 6.4); g.fillStyle = `hsl(${R(82, 112)},${R(17, 30)}%,${24 + q * 24 + R(-4, 6)}%)`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(m * .5, -w, m, 0); g.quadraticCurveTo(m * .5, w, 0, 0); g.fill(); g.restore() }
      }
    })
    for (const [k, h, s, l] of [[0, 30, 16, 36], [1, 36, 15, 74]]) { // kulit kayu
      g.save(); g.beginPath(); g.rect(k * 256, H, 256, H); g.clip(); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(k * 256, H, 256, H)
      for (let i = 0; i < 420; i++) { const x = k * 256 + R(0, 256), y = H + R(-30, 512), n = R(18, 90); g.strokeStyle = `hsla(${h},${s}%,${rnd() < .6 ? l - R(10, 20) : l + R(6, 16)}%,${R(.35, .8)})`; g.lineWidth = R(1.5, 6); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + R(-8, 8), y + n * .3, x + R(-8, 8), y + n * .7, x + R(-5, 5), y + n); g.stroke() }
      if (k) for (let i = 0; i < 70; i++) { g.fillStyle = `hsla(${R(22, 40)},${R(14, 30)}%,${rnd() < .5 ? R(84, 92) : R(46, 60)}%,.55)`; g.beginPath(); g.ellipse(256 + R(0, 256), H + R(0, 512), R(8, 34), R(5, 20), R(-.3, .3), 0, 7); g.fill() } // kulit tipis berlapis yang mengelupas
      if (!k) for (let i = 0; i < 26; i++) { g.fillStyle = 'hsla(85,28%,38%,.35)'; g.beginPath(); g.ellipse(R(0, 256), H + R(280, 512), R(8, 26), R(8, 30), 0, 0, 7); g.fill() }
      g.restore()
    }
    clip(H, H, () => { // rumput, akar di bawah
      for (let i = 0; i < 92; i++) {
        const x = R(120, 392), h = R(170, 486) * (1 - Math.abs(x - 256) / 420), b = (x - 256) * R(.2, .95) + R(-34, 34), w = R(4.5, 10), dry = rnd() < .16, q = i / 92
        g.fillStyle = dry ? `hsl(${R(44, 54)},${R(34, 46)}%,${R(48, 62)}%)` : `hsl(${R(74, 100)},${R(38, 52)}%,${20 + q * 24 + R(-3, 6)}%)`
        const tx = x + b, ty = 508 - h, mx = x + b * .25, my = 508 - h * .6; g.beginPath(); g.moveTo(x - w, 512); g.quadraticCurveTo(mx - w * .8, my, tx, ty); g.quadraticCurveTo(mx + w * .8, my, x + w, 512); g.fill()
        if (dry) { g.fillStyle = 'hsl(42,40%,52%)'; for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(tx - b * .012 * j + R(-3, 3), ty + j * 6, 3.4, 6, .3, 0, 7); g.fill() } }
      }
    })
    // Warna di piksel kosong disamakan dengan hijau rata-rata, supaya tepi daun tidak gelap dari jauh.
    const d = g.getImageData(0, 0, N, N), p = d.data
    for (const [x0, y0] of [[0, 0], [H, 0], [H, H]]) {
      let r = 0, gg = 0, b = 0, n = 0
      for (let y = y0; y < y0 + H; y += 3) for (let x = x0; x < x0 + H; x += 3) { const i = (y * N + x) * 4; if (p[i + 3] > 200) { r += p[i]; gg += p[i + 1]; b += p[i + 2]; n++ } }
      for (let y = y0; y < y0 + H; y++) for (let x = x0; x < x0 + H; x++) { const i = (y * N + x) * 4; if (p[i + 3] < 90) { p[i] = r / n; p[i + 1] = gg / n; p[i + 2] = b / n } }
    }
    const t = new THREE.DataTexture(new Uint8Array(p.buffer), N, N, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t
  }

  // ---- Bentuk: titik, arah cahaya, uv, warna, dan seberapa bisa bergoyang.
  const shape = () => {
    const p = [], n = [], u = [], c = [], s = [], v = new THREE.Vector3(), w = new THREE.Vector3()
    const vert = (x, nn, uu, vv, k, sw) => { p.push(x.x, x.y, x.z); n.push(nn.x, nn.y, nn.z); u.push(uu, vv); c.push(k[0], k[1], k[2]); s.push(sw) }
    const o = {
      // Lembar berpusat di m; norm(p) memberi arah cahaya, tint(p) warna, sway(p) goyangan.
      card(rect, m, norm, tint, sway) {
        const [x0, y0, x1, y1] = RECT[rect].map(q => q / N), P = [[-.5, 0, x0, y1], [.5, 0, x1, y1], [.5, 1, x1, y0], [-.5, 1, x0, y0]].map(q => [v.clone().set(q[0], q[1], 0).applyMatrix4(m), q[2], q[3]])
        for (const i of [0, 1, 2, 0, 2, 3]) { const [q, a, b] = P[i]; vert(q, norm(q), a, b, tint(q), sway(q)) }
      },
      // Batang meruncing dari a ke b.
      limb(rect, a, b, ra, rb, k = 6, col = [1, 1, 1], sw = 0) {
        const [x0, y0, x1, y1] = RECT[rect].map(q => q / N), d = b.clone().sub(a).normalize(), e = new THREE.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), f = d.clone().cross(e)
        const at = (t, i) => { const g = i / k * 6.2832, nn = e.clone().multiplyScalar(Math.cos(g)).addScaledVector(f, Math.sin(g)); return [(t ? b : a).clone().addScaledVector(nn, t ? rb : ra), nn, x0 + (x1 - x0) * i / k, t ? y0 : y1] }
        for (let i = 0; i < k; i++) for (const [t, j] of [[0, i], [0, i + 1], [1, i + 1], [0, i], [1, i + 1], [1, i]]) { const [q, nn, uu, vv] = at(t, j); vert(q, nn, uu, vv, col, t * sw) }
      },
      done() { const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(s, 1)); return g }
    }
    return o
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, y, z, o) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o || 'YXZ')), grey = k => [k, k, k]
  const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }

  // Pohon daun lebar: batang, dahan, dan gumpalan daun.
  function broad(n, big, sd) {
    seed = sd; const s = shape(), top = V(R(-.3, .3), 3.3, R(-.3, .3)), mid = V(0, 5.7, 0)
    s.limb('bark', V(0, -.3, 0), V(top.x * .4, 1.5, top.z * .4), .42, .27, 8, grey(.92)); s.limb('bark', V(top.x * .4, 1.5, top.z * .4), top, .27, .2, 8, grey(.92))
    const lobes = []; for (let i = 0; i < 7; i++) { const a = i * 2.4 + R(-.3, .3), r = i ? R(1.25, 2) : 0, y = i ? R(4.7, 6.7) : 7.2; lobes.push([V(Math.cos(a) * r, y, Math.sin(a) * r), R(1.15, 1.6)]) }
    for (const [q] of lobes) s.limb('bark', top.clone().setY(R(2.5, 3.2)), q, .13, .035, 5, grey(.8), .4)
    for (let i = 0; i < n; i++) {
      const [q, r] = lobes[i % lobes.length], d = V(R(-1, 1), R(-.75, 1), R(-1, 1)).normalize(), at = q.clone().addScaledVector(d, r * R(.45, 1)), w = R(1.6, 2.3) * big
      const m = new THREE.Matrix4().compose(at.clone(), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().add(V(R(-.6, .6), R(-.4, .6), R(-.6, .6))).normalize()).multiply(E(0, 0, R(0, 6.28))), V(w, w, w)); m.multiply(new THREE.Matrix4().makeTranslation(0, -.5, 0))
      s.card('leaf', m, p => p.clone().sub(mid).multiply(V(1, 1.15, 1)).normalize().add(V(0, .25, 0)).normalize(), p => grey(.5 + .62 * sm(1.1, 3.3, p.distanceTo(mid)) * (.72 + .28 * sm(3.6, 7.4, p.y))), p => sm(3, 7, p.y))
    }
    return s.done()
  }
  // Cemara: batang lurus, tajuk kerucut renggang dengan dahan mendatar yang ujungnya sedikit naik.
  function cemara(n, big, sd) {
    seed = sd; const s = shape(); s.limb('bark', V(0, -.3, 0), V(.05, 4.6, 0), .2, .12, 7, grey(.86)); s.limb('bark', V(.05, 4.6, 0), V(0, 9, .04), .12, .025, 6, grey(.8))
    const jari = y => .14 + 1.85 * Math.pow(sm(9.8, 1.9, y), .85) * (.55 + .45 * sm(1.3, 2.7, y)); for (let i = 0; i < 16; i++) { const y = 2 + i * .4, a = i * 2.4, r = jari(y) * .85; s.limb('bark', V(0, y, 0), V(Math.cos(a) * r, y + .5 + .2 * r, Math.sin(a) * r), .035, .01, 4, grey(.7), .4) }
    for (let i = 0; i < n; i++) { const u = (i + rnd()) / n, y = 1.9 + 7.4 * (1 - Math.sqrt(1 - u * .985)), a = i * 2.4 + R(-.5, .5), r = jari(y) * R(.3, 1), w = R(.8, 1.3) * big * (.5 + .5 * sm(9.8, 6, y)), at = V(Math.cos(a) * r, y + .3 * r, Math.sin(a) * r)
      const m = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), R(.5, 1.2), Math.sin(a)).normalize()).multiply(E(0, R(0, 6.28), 0)), V(w * .75, w * 1.2, 1)); m.multiply(new THREE.Matrix4().makeTranslation(0, -.45, 0))
      s.card('leaf', m, p => V(p.x, .5, p.z).normalize(), p => grey(.4 + .6 * sm(.2, 1.7, Math.hypot(p.x, p.z)) * (.7 + .3 * sm(1, 8, p.y))), p => sm(2, 9, p.y) * .9) }
    return s.done()
  }
  // Glodokan tiang: tajuk kerucut ramping, daunnya menjuntai dari pucuk sampai dekat tanah.
  function glodokan(n, big, sd) {
    seed = sd; const s = shape(); s.limb('bark', V(0, -.3, 0), V(0, 8.4, 0), .15, .03, 6, grey(.7))
    const jari = y => .16 + 1.12 * Math.pow(sm(9.4, 1.6, y), .8) * (.62 + .38 * sm(.5, 1.5, y))
    for (let i = 0; i < n; i++) { const u = (i + rnd()) / n, y = 1.05 + 7.9 * (1 - Math.sqrt(1 - u * .985)), a = i * 2.4 + R(-.4, .4), r = jari(y) * R(.35, 1), w = R(.75, 1.15) * big * (.5 + .5 * sm(9.6, 6, y)), at = V(Math.cos(a) * r, y + .55 * w, Math.sin(a) * r)
      const m = new THREE.Matrix4().compose(at, E(R(.12, .5), Q0 - a + R(-.5, .5), R(-.25, .25)), V(w * .8, w * 1.45, 1)); m.multiply(new THREE.Matrix4().makeTranslation(0, -1, 0))
      s.card('leaf', m, p => V(p.x, .35, p.z).normalize(), p => grey(.42 + .62 * sm(.15, 1.15, Math.hypot(p.x, p.z)) * (.75 + .25 * sm(1, 7, p.y))), p => sm(2, 9, p.y) * .7) }
    return s.done()
  }
  const Q0 = Math.PI / 2
  // Kayu putih: beberapa batang pucat dari satu pangkal, tajuk tinggi, ramping, dan renggang.
  function kayuPutih(n, big, sd, rendah) {
    seed = sd; const s = shape(), lobes = [], mid = V(0, 6.2, 0)
    for (let b = 0; b < 3; b++) {
      const a = b * 2.1 + R(-.3, .3), r = b ? R(.7, 1.1) : .2, h = b ? R(4.6, 5.6) : 6.6, w = b ? .13 : .19, p = [V(Math.cos(a) * .1, -.3, Math.sin(a) * .1), V(Math.cos(a) * r * .55 + R(-.12, .12), h * .34, Math.sin(a) * r * .55), V(Math.cos(a) * r * .75, h * .68, Math.sin(a) * r * .75 + R(-.15, .15)), V(Math.cos(a) * r * 1.15, h, Math.sin(a) * r * 1.15)]
      for (let i = 0; i < 3; i++) s.limb('red', p[i], p[i + 1], w * (1 - i * .24), w * (.76 - i * .24), 7, grey(1.06), i == 2 ? .3 : 0)
      for (let i = 0; i < (b ? 2 : 4); i++) { const q = p[2].clone().lerp(p[3], R(.1, 1)), e = a + i * 1.7, l = R(.5, 1.15), o = V(q.x + Math.cos(e) * l, q.y + R(.3, 1), q.z + Math.sin(e) * l); s.limb('red', q, o, .05, .018, 5, grey(.98), .4); lobes.push([o, R(.72, 1.05)]) }
      lobes.push([p[3].clone().add(V(0, .55, 0)), R(.75, 1.05)])
      if (rendah) for (let i = 0; i < 6; i++) { const f = .3 + i * .1, e = a + i * 2.1, q = p[1].clone().lerp(p[3], Math.max(0, (f - .34) / .66)), l = R(.9, 1.5), o = V(q.x + Math.cos(e) * l, q.y + R(.2, .7), q.z + Math.sin(e) * l); s.limb('red', q, o, .05, .018, 5, grey(.98), .4); lobes.push([o, R(.8, 1.1)]) } // ranting rendah, terjangkau tangan
    }
    for (let i = 0; i < n; i++) {
      const [q, r] = lobes[i % lobes.length], d = V(R(-1, 1), R(-.7, 1), R(-1, 1)).normalize(), at = q.clone().addScaledVector(d, r * R(.3, .95)), w = R(1.15, 1.7) * big
      const m = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().add(V(R(-.6, .6), R(-.4, .6), R(-.6, .6))).normalize()).multiply(E(0, 0, R(0, 6.28))), V(w, w, w)); m.multiply(new THREE.Matrix4().makeTranslation(0, -.5, 0))
      s.card('pine', m, p => p.clone().sub(mid).multiply(V(1, .8, 1)).normalize().add(V(0, .35, 0)).normalize(), p => grey(rendah ? .95 + .35 * sm(.2, 2, Math.hypot(p.x, p.z)) : .6 + .5 * sm(.3, 2.2, Math.hypot(p.x, p.z)) * (.7 + .3 * sm(4, 7.6, p.y))), p => sm(3, 7, p.y))
    }
    return s.done()
  }
  // Rumput: lembar bersilang. Semak: rumpun daun rendah di antara rumput.
  function grass(n, sd, hh = 1) { seed = sd; const s = shape(); for (let i = 0; i < n; i++) { const a = i / n * 3.1416 + R(-.2, .2); s.card('grass', new THREE.Matrix4().compose(V(R(-.12, .12), -.05, R(-.12, .12)), E(R(-.16, .16), a, 0), V(.95, .8 * hh, 1)), p => V(p.x * .5, 1, p.z * .5).normalize(), p => grey(.52 + .56 * sm(0, .55, p.y)), p => sm(.05, .8, p.y) * .8) } return s.done() }
  function bush(sd) {
    seed = sd; const s = shape()
    for (let i = 0; i < 5; i++) { const a = R(0, 6.28); s.limb('bark', V(0, -.05, 0), V(Math.cos(a) * .35, R(.4, .7), Math.sin(a) * .35), .03, .012, 4, grey(.7), .4) }
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .1 + .34 * Math.sqrt(i / 13), q = V(Math.cos(a) * r, R(.2, .72), Math.sin(a) * r), w = R(.55, .85), m = new THREE.Matrix4().compose(q, E(R(-.7, .3), R(0, 6.28), R(0, 6.28)), V(w, w, w)); m.multiply(new THREE.Matrix4().makeTranslation(0, -.5, 0)); s.card('leaf', m, p => V(p.x, p.y + .2, p.z).normalize(), p => grey(.5 + .55 * sm(.1, .9, p.y)), p => sm(.1, .9, p.y) * .6) }
    for (let i = 0; i < 2; i++) s.card('grass', new THREE.Matrix4().compose(V(0, -.05, 0), E(0, i * 1.5 + .4, 0), V(1.3, .75, 1)), p => V(p.x, 1, p.z).normalize(), p => grey(.55 + .5 * sm(0, .6, p.y)), p => sm(.05, .7, p.y))
    return s.done()
  }

  // Perdu berdaun: helai-helai kecil menghadap ke luar di sekeliling inti gelap. Warna bukan hijau berarti bunganya; daunnya tetap hijau.
  // Hasilnya [bentuk, warna], jadi bisa langsung dipakai di daftar gabungan. 'rupa' = corak tiap titik (w 1: warna sendiri, w 0: dikalikan).
  const petik = new Map(), rimbun = (r, warna = '#4c7a38', o = {}) => {
    const C = new THREE.Color(warna), hijau = !o.puring && C.g > C.r * .97 && C.g > C.b, v = petik.n = ((petik.n || 0) + 1) % 4, id = [Math.round(r * 16), hijau, v, o.tinggi || 0, o.kerucut || 0, o.puring || 0, o.lebat || 1].join()
    if (!petik.has(id)) {
      const lama = seed; seed = 4000 + v * 977 + Math.round(r * 160); const p = [], w = [], R0 = Math.max(.06, Math.round(r * 16) / 16), H = o.tinggi || 1, n = Math.round(Math.min(330, 80 + R0 * 270) * (o.lebat || 1)), pj = o.kerucut ? .2 + R0 * .1 : Math.min(.2, .045 + R0 * .15) / Math.sqrt(o.lebat || 1), Y = V(0, 1, 0), hj = [.33, .53, .23]
      const seg = (a, b, c, k) => { for (const q of [a, b, c]) { p.push(q.x, q.y, q.z); w.push(...k) } }, corak = (k, m = .9) => hijau ? [k * R(.9, 1.12), k, k * R(.8, 1.1), 0] : [hj[0] * k * R(.9, 1.15), hj[1] * k, hj[2] * k, 1]
      const inti = new THREE.IcosahedronGeometry(R0 * .66, 1).attributes.position; if (o.kerucut) { const g = new THREE.ConeGeometry(R0 * .72, o.kerucut * .92, 9).toNonIndexed().attributes.position; for (let i = 0; i < g.count; i++) { p.push(g.getX(i), g.getY(i), g.getZ(i)); w.push(...(hijau ? [.6, .6, .6, 0] : [.17, .28, .11, 1])) } } else for (let i = 0; i < inti.count; i++) { p.push(inti.getX(i), inti.getY(i) * H, inti.getZ(i)); w.push(...(hijau ? [.6, .6, .6, 0] : [.17, .28, .11, 1])) }
      for (let i = 0; i < n; i++) {
        const y = o.kerucut ? 0 : 1 - 1.72 * (i + .5) / n, e = i * 2.39996 + R(-.3, .3); let d, b, k
        if (o.kerucut) { const f = Math.pow((i + .5) / n, .62), rr = R0 * f * R(.78, 1.04); d = V(Math.cos(e), .42, Math.sin(e)).normalize(); b = V(Math.cos(e) * rr, o.kerucut * (.5 - f), Math.sin(e) * rr); k = R(.7, 1.2) }
        else { const s = Math.sqrt(Math.max(0, 1 - y * y)); d = V(Math.cos(e) * s, y, Math.sin(e) * s); b = d.clone().multiplyScalar(R0 * R(.62, .96) * (.92 + .2 * Math.sin(d.x * 4.1 + v * 2) * Math.cos(d.z * 3.7 - v) + .1 * Math.sin(d.y * 6 + v))); b.y *= H; k = (.92 + .4 * (y + .72) / 1.72) * R(.8, 1.2) }
        const l = pj * R(.8, 1.25), u = d.clone().multiplyScalar(o.kerucut ? .8 : .62).addScaledVector(Y, o.kerucut ? -.55 : .16).add(V(R(-.7, .7), R(-.4, .5), R(-.7, .7))).normalize(), sp = u.clone().cross(d); if (sp.lengthSq() < .02) sp.set(1, 0, 0).cross(u); sp.normalize(); const nr = sp.clone().cross(u).normalize(); if (nr.dot(d) < 0) { nr.negate(); sp.negate() }
        const lb = l * (o.kerucut ? .15 : .34), T = b.clone().addScaledVector(u, l).addScaledVector(nr, -l * .16), m = b.clone().addScaledVector(u, l * .45), A = m.clone().addScaledVector(sp, lb).addScaledVector(nr, l * .09), B = m.clone().addScaledVector(sp, -lb).addScaledVector(nr, l * .09)
        const pu = o.puring && [[.62, .2, .06], [.72, .5, .08], [.34, .42, .1], [.5, .1, .1]][(R(0, 4)) | 0], q = pu ? [pu[0] * k, pu[1] * k, pu[2] * k, 1] : corak(k), q2 = q.map((x, j) => j < 3 ? x * .86 : x); seg(b, A, T, q); seg(b, T, B, q2)
      }
      // Bunga berkelopak lima dengan putik kuning.
      if (!hijau && !o.puring) { const nb = Math.round(7 + R0 * 34); for (let i = 0; i < nb; i++) { const y = 1 - 1.25 * (i + .5) / nb, e = i * 2.39996 + 1, s = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(e) * s, y, Math.sin(e) * s).add(V(R(-.2, .2), R(-.1, .2), R(-.2, .2))).normalize(), c = d.clone().multiplyScalar(R0 * R(.98, 1.1)); c.y *= H; const a = V(0, 1, .01).cross(d).normalize(), g = d.clone().cross(a), z = Math.min(.075, .03 + R0 * .07) * R(.8, 1.2), ti = (t, m, h) => c.clone().addScaledVector(a, Math.cos(t) * m).addScaledVector(g, Math.sin(t) * m).addScaledVector(d, h), k = R(.85, 1.15); for (let j = 0; j < 5; j++) { const t = j * 1.2566; seg(c, ti(t - .42, z * .8, z * .22), ti(t, z, z * .3), [k, k, k, 0]); seg(c, ti(t, z, z * .3), ti(t + .42, z * .8, z * .22), [k * .9, k * .9, k * .9, 0]) } for (let j = 0; j < 3; j++) seg(ti(j * 2.094, z * .22, z * .16), ti(j * 2.094 + 2.094, z * .22, z * .16), c.clone().addScaledVector(d, z * .4), [.92, .74, .2, 1]) } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rupa', new THREE.Float32BufferAttribute(w, 4)); petik.set(id, g); seed = lama }
    return [petik.get(id).clone(), warna] }
  // Bunga berumpun dengan tangkai: dipakai di median dan bak tanaman. Rumpun daun panjang untuk pot dan tepi taman.
  const kuntum = (z, warna, tinggi = .4) => { const p = [], w = [], seg = (l, k) => { for (const q of l) { p.push(...q); w.push(...k) } }, hj = [.3, .5, .2, 1], a0 = petik.k = (petik.k || 0) + 2.4, mr = ([x, y, s]) => { const c = Math.cos(a0), e = Math.sin(a0), u = x * c + s * e, v = -x * e + s * c, U = u * .57 + y * .82, W = -u * .82 + y * .57; return [U * c - v * e, W, U * e + v * c] }, bx = Math.cos(a0) * .05, bz = Math.sin(a0) * .05; for (let j = 0; j < 3; j++) { const a = j * 2.094, b = a + 2.094, q = (t, y, x, s) => [x + Math.cos(t) * .006, y, s + Math.sin(t) * .006]; seg([q(a, -tinggi, -bx, -bz), q(a, 0, 0, 0), q(b, 0, 0, 0)], hj); seg([q(a, -tinggi, -bx, -bz), q(b, 0, 0, 0), q(b, -tinggi, -bx, -bz)], hj) }
    for (let j = 0; j < 4; j++) { const a = a0 + j * 1.7, y = -tinggi * (.35 + .16 * j), l = .15, c = Math.cos(a), s = Math.sin(a); for (const f of [1, -1]) seg(f > 0 ? [[0, y, 0], [c * l * .5 - s * .03, y + .06, s * l * .5 + c * .03], [c * l, y + .03, s * l]] : [[0, y, 0], [c * l, y + .03, s * l], [c * l * .5 + s * .03, y + .06, s * l * .5 - c * .03]], [hj[0] * (.8 + .1 * j), hj[1] * (.8 + .1 * j), hj[2], 1]) }
    for (let j = 0; j < 6; j++) { const t = a0 + j * 1.0472, P = (u, m, h) => mr([Math.cos(u) * m, h, Math.sin(u) * m]), k = j % 2 ? 1.4 : 1.25; for (const l of [[P(0, 0, 0), P(t - .4, z * .75, z * .32), P(t, z * 1.05, z * .3)], [P(0, 0, 0), P(t, z * 1.05, z * .3), P(t + .4, z * .75, z * .32)]]) { seg(l, [k, k, k, 0]); seg([l[0], l[2], l[1]], [k * .92, k * .92, k * .92, 0]) } } for (let j = 0; j < 4; j++) { const a = j * Q0, b = a + Q0, h = z * .2; seg([[Math.cos(b) * h, z * .14, Math.sin(b) * h], [Math.cos(a) * h, z * .14, Math.sin(a) * h], [0, z * .42, 0]].map(mr), [.72, .42, .1, 1]) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rupa', new THREE.Float32BufferAttribute(w, 4)); return [g, warna] }
  const rumpun = (h, warna = '#5a8840', n = 11, l = .035) => { const p = [], w = [], a0 = petik.k = (petik.k || 0) + 1.7; for (let i = 0; i < n; i++) { const a = a0 + i * 2.39996, m = h * (.2 + .5 * ((i * 7 % n) / n)), t = h * (.72 + .4 * ((i * 5 % n) / n)), c = Math.cos(a), s = Math.sin(a), P = (f, e) => { const y = t * (f - .22 * f * f * f), x = m * f * f + .02, b = l * e * (1 - f * f * .96); return [c * x - s * b, y, s * x + c * b] }, k = .75 + .4 * ((i * 3 % n) / n); for (let j = 0; j < 4; j++) { const f = j / 4, g = f + .25, q = [P(f, 1), P(f, -1), P(g, -1), P(g, 1)], kk = k * (.7 + .4 * g); for (const T of [[0, 1, 2], [0, 2, 3], [2, 1, 0], [3, 2, 0]]) for (const z of T) { p.push(...q[z]); w.push(kk, kk, kk, 0) } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rupa', new THREE.Float32BufferAttribute(w, 4)); return [g, warna] }

  // Tajuk palem: pelepah melengkung dengan anak daun berjajar di kedua sisinya. Pusatnya di pucuk batang.
  const tajuk = (L, n = 12, m = 13, warna = '#5a8f3c') => { const p = [], w = [], dua = (a, b, c, k) => { for (const q of [a, b, c, a, c, b]) { p.push(...q); w.push(k * 1.02, k, k * .92, 0) } }, a0 = petik.k = (petik.k || 0) + .9
    for (let i = 0; i < n; i++) { const a = a0 + i * 2.39996, f = (i + .5) / n, naik = 1.25 - 1.35 * f, tk = .75 + .5 * f, c = Math.cos(a), s = Math.sin(a), l = L * (.82 + .2 * ((i * 5 % 7) / 7)), T = (t, sd, tr) => { const x = l * (t - .12 * t * t) * (1 - .18 * naik * t), y = l * (naik * .55 * t - tk * t * t * .72) - tr; return [c * x - s * sd, y, s * x + c * sd] }, kk = .82 + .3 * (1 - f)
      for (let j = 0; j < 6; j++) { const t = j / 6, g = (j + 1) / 6, b = .022 * L * (1 - t) * .6 + .004, d = .022 * L * (1 - g) * .6 + .003; dua(T(t, b, 0), T(t, -b, 0), T(g, 0, 0), 1.25); dua(T(t, b, 0), T(g, d, 0), T(g, -d, 0), 1.2) }
      for (let j = 0; j < m; j++) { const t = .1 + .88 * j / (m - 1), pj = l * .3 * Math.pow(Math.sin(Math.min(1, t * .82 + .2) * Math.PI), .7) + l * .03, k = kk * (.88 + .24 * ((j * 3 + i) % 4) / 3), lb = l * .042; for (const e of [1, -1]) dua(T(t - lb / l / 2, 0, 0), T(Math.min(1.04, t + lb / l), 0, 0), T(Math.min(1.12, t + .13), e * pj, pj * (.34 + .3 * f)), k) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rupa', new THREE.Float32BufferAttribute(w, 4)); return [g, warna] }

  const both = s => { s.fragmentShader = s.fragmentShader.replace(/\( gl_FrontFacing \)/g, '( true )') }
  function leafy(map, cut = .42, wind = 1) {
    const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, alphaTest: cut })
    m.onBeforeCompile = s => {
      s.uniforms.uT = time
      s.vertexShader = 'uniform float uT;attribute float aSway;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
 float wp=instanceMatrix[3].x*.35+instanceMatrix[3].z*.21;
 float ws=sin(uT*1.1+wp)*.6+sin(uT*2.3+wp*1.7+position.y)*.4;
 transformed.x+=aSway*${(.11 * wind).toFixed(3)}*ws; transformed.z+=aSway*${(.07 * wind).toFixed(3)}*sin(uT*1.6+wp+position.x);
 transformed.y+=aSway*${(.02 * wind).toFixed(3)}*sin(uT*4.+position.x*3.+position.z*3.);
#endif`)
      both(s)
      // Lubang di antara daun menutup sendiri di kejauhan bila tepinya tidak dipertajam.
      s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);\n#include <alphatest_fragment>')
    }
    m.extensions = { derivatives: true }; return m
  }
  const depth = map => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .42, side: THREE.DoubleSide })

  // ---- Derau berulang, dasar tekstur tanah dan riak air.
  function tile(n, oct, p0) {
    const out = new Float32Array(n * n); let amp = 1, sum = 0
    for (let o = 0; o < oct; o++) {
      const p = p0 << o, g = Float32Array.from({ length: p * p }, rnd)
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * p, v = y / n * p, i = Math.floor(u), j = Math.floor(v), a = sm(0, 1, u - i), b = sm(0, 1, v - j), q = (e, f) => g[(j + f) % p * p + (i + e) % p]; out[y * n + x] += amp * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b) }
      sum += amp; amp *= .55
    }
    return out.map(v => v / sum)
  }
  const repeat = (data, n) => { const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t }
  // Satu tekstur: merah = rumput, hijau = tanah berkerikil, biru = batu, alfa = bercak besar.
  function soil() {
    seed = 99; const n = 512, cv = canvas(n), g = cv.getContext('2d'), wrap = (x, y, r, f) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (x + a > -r && x + a < n + r && y + b > -r && y + b < n + r) f(x + a, y + b) }
    const lay = f => { g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); f(); return g.getImageData(0, 0, n, n).data }
    const gr = lay(() => { for (let i = 0; i < 5200; i++) { const a = R(-2.6, -.5), l = R(9, 24), k = R(52, 208) | 0, x = R(0, n), y = R(0, n); g.strokeStyle = `rgba(${k},${k},${k},.75)`; g.lineWidth = R(1.3, 2.8); wrap(x, y, 26, (p, q) => { g.beginPath(); g.moveTo(p, q); g.lineTo(p + Math.cos(a) * l, q + Math.sin(a) * l); g.stroke() }) } })
    const di = lay(() => { for (let i = 0; i < 1500; i++) { const r = rnd() ** 3 * 8 + 1.2, k = R(95, 190) | 0, x = R(0, n), y = R(0, n), a = R(0, 3); wrap(x, y, 14, (p, q) => { g.fillStyle = 'rgba(40,40,40,.4)'; g.beginPath(); g.ellipse(p + r * .25, q + r * .35, r, r * .75, a, 0, 7); g.fill(); g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.ellipse(p, q, r, r * .75, a, 0, 7); g.fill() }) } })
    const f = tile(n, 6, 8), big = tile(n, 4, 3), out = new Uint8Array(n * n * 4)
    for (let i = 0; i < n * n; i++) { const e = f[i] - .5, y = i / n | 0, s = f[y * n + (i + 2) % n] - f[i] + f[(y + 2) % n * n + i % n] - f[i]; out[i * 4] = Math.max(0, Math.min(255, gr[i * 4] + e * 90)); out[i * 4 + 1] = Math.max(0, Math.min(255, di[i * 4] + e * 170 + s * 380)); out[i * 4 + 2] = Math.max(0, Math.min(255, 128 + e * 190 + s * 1100)); out[i * 4 + 3] = Math.max(0, Math.min(255, big[i] * 340 - 42)) }
    return repeat(out, n)
  }
  function ripple() { seed = 7; const n = 256, a = tile(n, 5, 5), o = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, q = (e, f) => a[((y + f + n) % n) * n + (x + e + n) % n], k = 900; o[i * 4] = 128 + Math.max(-127, Math.min(127, (q(-1, 0) - q(1, 0)) * k)); o[i * 4 + 1] = 128 + Math.max(-127, Math.min(127, (q(0, -1) - q(0, 1)) * k)); o[i * 4 + 2] = a[i] * 255; o[i * 4 + 3] = 255 } return repeat(o, n) }

  // Tanah: warna titik dikali tekstur rumput atau kerikil menurut aDirt.
  function ground(tex) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true })
    m.onBeforeCompile = s => {
      s.uniforms.uS = { value: tex }
      s.vertexShader = 'attribute float aDirt;varying float vD;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aDirt;vP=position;')
      s.fragmentShader = 'uniform sampler2D uS;varying float vD;varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec4 a1=texture2D(uS,vP.xz*.29),a2=texture2D(uS,vP.zx*.083),a3=texture2D(uS,vP.xz*.017);
 float gd=mix(a1.r,a2.r,.35),dd=mix(a1.g,a2.g,.4),mk=smoothstep(.32,.68,vD+(a1.a-.5)*.5+(a1.r-.5)*.5);
 diffuseColor.rgb*=mix(.35+gd*1.32,.42+dd*1.16,mk)*(.8+.42*a3.a);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.06,.62),(1.-mk)*smoothstep(.55,.95,a2.a)*.6);`)
    }
    return m
  }
  // Batu: tekstur dari tiga arah, dan lumut di sisi atas.
  function rock(tex, moss) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true })
    m.onBeforeCompile = s => {
      s.uniforms.uS = { value: tex }
      s.vertexShader = 'varying vec3 vP,vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vP=position;vQ=normal;
#ifdef USE_INSTANCING
 vP=(instanceMatrix*vec4(position,1.)).xyz;vQ=normalize(mat3(instanceMatrix)*normal);
#endif`)
      s.fragmentShader = 'uniform sampler2D uS;varying vec3 vP,vQ;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec3 w=abs(vQ);w/=w.x+w.y+w.z;float r1=texture2D(uS,vP.zy*.42).b*w.x+texture2D(uS,vP.xz*.42).b*w.y+texture2D(uS,vP.xy*.42).b*w.z,r2=texture2D(uS,vP.xz*.11+vP.y*.13).b;
 diffuseColor.rgb*=.3+r1*1.05+r2*.45;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.38,.17)*(.5+r1),${moss.toFixed(2)}*smoothstep(.45,.85,vQ.y+(r2-.5)*.9));`)
    }
    return m
  }

  // ---- Air: riak bergerak, pantulan langit dan matahari, dalam dan dangkal, serta buih di tepi.
  const pantul = { value: 1 }
  function water(rip, sky) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true,
      uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uPt: pantul, uT: time, uR: { value: rip }, a: sky.a, b: sky.b, uSun: { value: SUN }, uL: sky.l }),
      vertexShader: `attribute float aDepth;attribute vec2 aFlow;varying float vD;varying vec2 vF;varying vec3 vW;
#include <fog_pars_vertex>
void main(){vD=aDepth;vF=aFlow;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
      fragmentShader: `uniform sampler2D uR;uniform float uT,uL,uPt;uniform vec3 a,b,uSun;varying float vD;varying vec2 vF;varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
void main(){
 if(vD<0.)discard;
 // Tanpa pantulan: cukup warna air menurut dalamnya, dengan satu lapis riak.
 if(uPt<.5){vec3 q=texture2D(uR,vW.xz*.05+vec2(uT*.012,uT*.008)).xyz;float e=1.-exp(-vD*1.5),l=uL*.85+.12,o=smoothstep(.1,.02,vD+(q.z-.5)*.13)*.7;
  gl_FragColor=vec4(mix(mix(vec3(.36,.4,.3),mix(vec3(.07,.24,.25),b,.3),e)*(.9+.3*q.x)*l,vec3(.9,.93,.88)*l,o),clamp(.45+e*.5+o*.3,0.,.97)*smoothstep(0.,.05,vD));
#include <fog_fragment>
  return;}
 vec2 p=vW.xz;float sp=length(vF);
 // Dua lapis yang bergantian, supaya arus mengalir tanpa meregang.
 float c1=fract(uT*.22),c2=fract(uT*.22+.5),k=abs(c1*2.-1.);
 vec3 n1=mix(texture2D(uR,p*.16-vF*c1).xyz,texture2D(uR,p*.16+.37-vF*c2).xyz,k),n2=texture2D(uR,p*.047+vec2(uT*.011,uT*.007)).xyz,n3=texture2D(uR,p*.43-vF*1.6*uT*.12-vec2(uT*.02,-uT*.03)).xyz;
 float far=1./(1.+length(cameraPosition-vW)*.018);
 vec2 g=((n1.xy-.5)*(.5+sp*.9)+(n2.xy-.5)*.35+(n3.xy-.5)*.35)*far;
 vec3 n=normalize(vec3(g.x,1.,g.y)),v=normalize(cameraPosition-vW),r=reflect(-v,n);
 float f=.03+.97*pow(1.-max(dot(n,v),0.),5.),y=max(r.y,0.);
 vec3 rc=mix(b,a,pow(clamp(y*1.6,0.,1.),.7));
 rc=mix(rc,vec3(.16,.23,.13)*(uL*.8+.2),smoothstep(.34,.06,y+(n2.z-.5)*.22)*.72); // bayangan hutan di tepi
 float d=1.-exp(-vD*1.5);
 vec3 body=mix(vec3(.36,.38,.24),vec3(.05,.17,.16),d)*(uL*.85+.12);
 float s=pow(max(dot(r,uSun),0.),220.)*2.2+pow(max(dot(r,uSun),0.),28.)*.16;
 vec3 col=mix(body,rc,clamp(f*1.15+.06,0.,1.))+vec3(1.,.93,.76)*s*uL;
 float ed=vD+(n1.z-.5)*.13+(n3.z-.5)*.07,foam=smoothstep(.1,.02,ed)*.75+sp*smoothstep(.63,.8,n1.z*.6+n3.z*.42)*.55;
 col=mix(col,vec3(.9,.93,.88)*(uL*.85+.15),clamp(foam,0.,1.)*.8);
 gl_FragColor=vec4(col,clamp(.3+d*.75+f*.6+foam*.4,0.,.97)*smoothstep(0.,.05,vD));
#include <fog_fragment>
}` })
  }

  // Api unggun: empat lembar bersilang dengan lidah api dari derau.
  function flameShape() { const g = new THREE.BufferGeometry(), p = [], u = []; for (let i = 0; i < 4; i++) { const a = i * .785, c = Math.cos(a) * .42, s = Math.sin(a) * .42; for (const [e, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(c * e, y * 1.25, s * e); u.push(e * .5 + .5, y) } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g }
  const flame = rip => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: time, uR: { value: rip } }, vertexShader: 'varying vec2 u;varying float k;void main(){u=uv;k=position.x*.7+position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uR;uniform float uT;varying vec2 u;varying float k;void main(){
 float n=texture2D(uR,vec2(u.x*.22+k*.1,u.y*.3-uT*.42)).b*.65+texture2D(uR,vec2(u.x*.5,u.y*.55-uT*.8)).b*.35;
 float x=abs(u.x-.5+(n-.5)*.7*u.y)*2.,h=1.-u.y,e=h*(1.-x*x*1.6)+(n-.5)*1.5*u.y;e=smoothstep(.12,.62,e)*smoothstep(0.,.08,u.y+.05)*smoothstep(1.,.6,u.y);
 vec3 c=mix(vec3(.9,.16,.02),vec3(1.,.72,.25),smoothstep(.25,.9,e*h*1.3));gl_FragColor=vec4(c*e*.62,e);}` })

  return { pantul, flame, flameShape, time, atlas, broad, glodokan, cemara, kayuPutih, grass, bush, rimbun, kuntum, rumpun, tajuk, leafy, depth, soil, ripple, ground, rock, water, tile, SUN, rnd, set seed(v) { seed = v } }
})()
