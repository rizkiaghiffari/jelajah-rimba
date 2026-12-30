// Tokoh utama: Ray, bergaya film animasi. Semua bentuk dibuat dari kode, tanpa foto.
const Hero = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), root = new THREE.Group(), J = {}, clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }
  const SKIN = '#bb8862', SKIN2 = '#a5704f', HAIR = '#14100e', CREAM = '#c6c1b5', OLIVE = '#4d4733', DARK = '#1f1f23', FLEECE = '#3c3f4d', NAVY = '#1f2742', BRICK = '#b5583f', WHITE = '#eceae4', JEAN = '#345c8c', GREEN = '#2f8a4e', BLACK = '#22262a', YELLOW = '#e8d23c'
  const cloth = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 6, specular: '#15130f', side: THREE.DoubleSide }), shiny = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 42, specular: '#4d4540', side: THREE.DoubleSide })

  const skin = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 10, specular: '#1d1511', emissive: '#1d0f09' })
  // Permukaan dari cincin: [y, rx, rz, geser z, warna atas, warna bawah]. pw > 2 membuat penampang lebih kotak.
  function loft(rings, { n = 26, a0 = -Math.PI, a1 = Math.PI, pw = 2.3, cap = 0, bump, vr = [0, 1] } = {}) {
    const p = [], c = [], ix = [], uv = [], col = new THREE.Color()
    rings.forEach(([y, rx, rz, oz = 0, k], j) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, s = Math.sin(a), q = Math.cos(a), e = 1 / Math.pow(Math.abs(s) ** pw + Math.abs(q) ** pw, 1 / pw), b = bump ? bump(a, y) : 0; p.push(s * e * (rx + b), y, q * e * (rz + b) + oz); col.set(k); c.push(col.r, col.g, col.b); uv.push(i / n, (y - vr[0]) / (vr[1] - vr[0])); if (i && j) { const m = n + 1, t = j * m + i; ix.push(t - m - 1, t - m, t - 1, t - m, t, t - 1) } } })
    if (cap) for (const j of cap == 2 ? [0, rings.length - 1] : [rings.length - 1]) { const o = p.length / 3, r = rings[j]; p.push(0, r[0], r[3] || 0); uv.push(.5, .5); col.set(r[4]); c.push(col.r, col.g, col.b); for (let i = 1; i <= n; i++) ix.push(j * (n + 1) + i - 1, j * (n + 1) + i, o) }
    return geo(p, c, ix, uv)
  }
  function geo(p, c, ix, uv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g }
  // Kain: gambar motif dan tonjolan jahitan ke kanvas kecil.
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function tex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t }
  const mat = (map, bump, k = .002, o = {}) => new THREE.MeshPhongMaterial({ map, bumpMap: bump, bumpScale: k, vertexColors: true, side: THREE.DoubleSide, shininess: 14, specular: '#1c1c1c', ...o })
  const grain = (g, w, h, n, a, len = 1) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd(), 1 + rnd() * len) } }
  // Bola yang dibentuk ulang oleh f(arah) → [titik, warna].
  function blob(f, nu = 36, nv = 26) { const p = [], c = [], ix = [], d = V(0, 0, 0), col = new THREE.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv * Math.PI, a = i / nu * Math.PI * 2 - Math.PI; d.set(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)); const [q, k] = f(d, a, t); p.push(...q); col.set(k); c.push(col.r, col.g, col.b); if (i && j) { const m = nu + 1, s = j * m + i; ix.push(s - m - 1, s - 1, s - m, s - m, s - 1, s) } } return geo(p, c, ix) }
  const ball = (x, y, z, rx, ry, rz, k, nu = 18, nv = 12) => blob(d => [[x + d.x * rx, y + d.y * ry, z + d.z * rz], k], nu, nv)
  const mesh = (g, parent, m = cloth, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; parent.add(q); return q }
  const tube = (pts, r, k, seg = 24, rad = 8) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), seg, r, rad), c = new THREE.Color(k), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
  const joint = (n, parent, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.order = 'YXZ'; parent.add(q); J[n] = q; return q }

  // Kulit lengan kiri, dari atas siku sampai ujung jari, dalam koordinat bahu. Tulang: lengan, lengan bawah, puntir 1, puntir 2, tangan, jari 1, jari 2, jempol.
  const kulitM = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 10, specular: '#1d1511', emissive: '#1d0f09', skinning: true }), kaosM = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 4, specular: '#111', skinning: true })
  const JARI = [[.0205, .0175, .0145, .0062], [.0069, .0195, .0168, .0064], [-.0066, .0185, .0155, .0062], [-.0192, .0145, .0118, .0055]].map(([z, a, b, r]) => ({ a: [0, -.046, z * .93], b: [0, -.05 - a, z * 1.02], c: [-.001, -.05 - a - b, z * 1.1], r }))
  function kulitLengan() {
    const { padu, kapsul, elips, kulit } = Tubuh, W = -.28, len = [[.04, .029], [0, .0282], [-.03, .0275], [-.075, .0235], [-.115, .0182], [-.142, .0163]], rr = y => { for (let i = 1; i < len.length; i++) if (y > len[i][0]) { const [a, p] = len[i - 1], [b, q] = len[i]; return p + (q - p) * clamp((a - y) / (a - b), 0, 1) } return len[len.length - 1][1] }
    const jempol = (x, y, z) => Math.min(padu(kapsul(x, y, z, [-.003, -.012, .017], [-.0045, -.031, .0285], .0098, .0078), kapsul(x, y, z, [-.0045, -.031, .0285], [-.005, -.0465, .0325], .0074, .0064), .004), 9)
    const f = (x, y0, z) => { const y = y0 - W, e = y + .138; // y: dari pergelangan; e: dari siku
      let d = 9; if (y > -.012) { const q = clamp(sm(.05, .0, y), 0, 1); d = Math.hypot(x * (1 + .2 * q), z * (1 - .04 * q)) - rr(y - .138); d = Math.max(d, -y - .012) } if (y < .03) { const p = Math.hypot(Math.max(0, Math.abs(x + .0005) - .0045), Math.max(0, Math.abs(y + .0275) - .0215 + .004 * Math.abs(z) / .02), Math.max(0, Math.abs(z) - .0165)) - .0088, m = elips(x, y, z, [-.0045, -.02, .0125], [.0105, .0165, .0115]); d = padu(d, padu(p, m, .007), .012) }
      if (y < -.03) { let k = 9; for (const j of JARI) { const q = padu(kapsul(x, y, z, j.a, j.b, j.r * 1.05, j.r * .98), kapsul(x, y, z, j.b, j.c, j.r * .98, j.r * .84), .002); if (q < k) k = q } d = padu(d, k, .0055) } if (y < .02 && z > .002) d = padu(d, jempol(x, y, z), .0065); return d }
    const C = [SKIN, SKIN2, '#cf9f7c', '#a26d4b'].map(k => new THREE.Color(k)), c = new THREE.Color()
    const warna = (x, y0, z, nx) => { const y = y0 - W; c.copy(C[0]); if (nx < -.2) c.lerp(C[2], .35 * sm(-.2, -.9, nx) * sm(.03, -.01, y)); for (const j of JARI) { const u = Math.hypot((y - j.b[1]) / .0035, (z - j.b[2]) / .006); if (nx > .2) c.lerp(C[3], .35 * Math.exp(-u * u)); const k = Math.hypot((y - j.c[1] + .001) / .0052, (z - j.c[2]) / .0042); if (nx > .55 && k < 1) c.set('#d9ab92') } return c }
    const bobot = (x, y0, z) => { const y = y0 - W, e = y - .138; if (e > .03) return [[0, 1]]; const a = sm(-.022, .022, e), l = [[0, a]]; let s = 1 - a; const u1 = sm(.115, .06, y), u2 = sm(.065, .018, y), u3 = sm(.013, -.011, y); let w = [s * (1 - u1), s * u1 * (1 - u2), s * u2 * (1 - u3)], t = s * u3; l.push([1, w[0]], [2, w[1]], [3, w[2]])
      if (t > 0) { const kj = y < .02 && z > .004 ? jempol(x, y, z) : 9; let kk = 9; for (const j of JARI) kk = Math.min(kk, kapsul(x, y, z, j.a, j.b, j.r, j.r), kapsul(x, y, z, j.b, j.c, j.r, j.r)); const tj = sm(.004, -.004, kj - kk) * sm(.0145, .0235, z + (-.02 - y) * .25) * sm(-.006, -.02, y), g1 = sm(-.043, -.055, y) * (1 - tj), jj = JARI.reduce((a, b) => Math.abs(z - b.b[2]) < Math.abs(z - a.b[2]) ? b : a), g2 = sm(jj.b[1] + .005, jj.b[1] - .005, y); l.push([4, t * (1 - tj) * (1 - g1)], [5, t * g1 * (1 - g2)], [6, t * g1 * g2], [7, t * tj]) } return l }
    return kulit(f, [-.034, -.3765, -.034, .034, -.105, .046], .00185, warna, bobot)
  }
  // Betis, telapak kaki, dan kaus kaki kiri dalam koordinat mata kaki. Tulang: betis, telapak.
  function kulitKaki() {
    const { padu, kapsul, elips, kulit } = Tubuh, bt = [[.185, .038, .041], [.13, .0375, .0425], [.08, .0305, .035], [.03, .0232, .0265], [-.02, .0225, .0265]], rr = y => { for (let i = 1; i < bt.length; i++) if (y > bt[i][0]) { const A = bt[i - 1], B = bt[i], t = clamp((A[0] - y) / (A[0] - B[0]), 0, 1); return [A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t] } return [.0225, .0265] }
    const JK = [[-.0135, .083, .0098], [-.0012, .0865, .0072], [.0088, .0815, .0068], [.0175, .0745, .0064], [.0245, .0655, .006]], bentuk = kaos => { const t = kaos ? .0028 : 0; return (x, y, z) => { let d = 9; if (y > -.03) { const [a, b] = rr(y); d = (Math.hypot(x / a, (z + .001) / b) - 1) * a; d = Math.max(d, -.02 - y) }
      let k = padu(elips(x, y, z, [0, -.028, -.016], [.0215, .0235, .0245]), kapsul(x * .9, y * 1.15 + .003, z, [0, -.018, .005], [.003, -.0365, .058], .0235, .0165), .016); k = padu(k, elips(x, y, z, [.004, -.036, .05], [.0315, .0155, .027]), .012); let j = 9; for (const [u, v, r] of JK) j = Math.min(j, kapsul(x, y, z, [u * .92, -.037, .05], [u, -.0418, v - r * .5], r * 1.1, r)); k = padu(k, j, kaos ? .013 : .005); for (const s of [-1, 1]) k = padu(k, elips(x, y, z, [s * .02, .001, -.003], [.0075, .008, .0085]), .01)
      d = padu(d, k, .02) - t; const lt = -.0497 - y; return -padu(-d, -lt, .004) } }, C = [SKIN, SKIN2, '#cf9f7c'].map(k => new THREE.Color(k)), c = new THREE.Color()
    const warna = (x, y, z, nx, ny) => { c.copy(C[0]); if (ny < -.5) c.lerp(C[2], .5); if (y > .13) c.copy(C[1]); for (const [u, v, r] of JK) if (ny > .35 && Math.hypot((x - u) / (r * .62), (z - v + r * .15) / (r * .7)) < 1) c.set('#d9ab92'); return c }, bobot = (x, y) => { const w = sm(.026, -.018, y); return [[0, 1 - w], [1, w]] }
    const g = kulit(bentuk(0), [-.045, -.056, -.052, .045, .182, .1], .0027, warna, bobot), P = g.attributes.position.array, ix = g.index.array, a = [], b = []; for (let i = 0; i < ix.length; i += 3) (P[ix[i] * 3 + 1] + P[ix[i + 1] * 3 + 1] + P[ix[i + 2] * 3 + 1] > .06 ? a : b).push(ix[i], ix[i + 1], ix[i + 2]); const q = g.clone(); g.setIndex(a); q.setIndex(b)
    const ks = kulit(bentuk(1), [-.05, -.058, -.056, .05, .098, .104], .0032, (x, y, z) => c.set(y > .05 && Math.sin(y * 900) > 0 ? '#d6d0c3' : '#e6e1d6'), bobot); return [g, q, ks]
  }
  // Permukaan kepala: dahi lebar, pipi penuh, hidung bulat kecil, dagu halus.
  const HX = .1155, HY = .145, HZ = .13, EX = .0405, EY = -.004
  const gs = (x, w) => Math.exp(-((x / w) ** 2)), g2 = (x, y, a, b) => Math.exp(-((x / a) ** 2) - ((y / b) ** 2))
  const mouthY = x => -.083 + 8.5 * x * x
  function face(d, raw) {
    const lo = sm(-.4, -1, d.y); let x = d.x * HX * (1 + .04 * gs(d.y + .34, .34) + .035 * gs(d.y + .72, .2) - .1 * lo), y = d.y * HY, z
    if (d.z < 0) { z = d.z * HZ * (1.06 - .4 * sm(-.15, -.9, d.y)); return [x, y, z] }
    z = Math.pow(d.z, .84) * HZ * (1 - .07 * lo - .05 * sm(.3, 1, d.y)); const m = sm(.12, .45, d.z), u = Math.abs(x)
    let k = .0065 * g2(u - .058, y + .043, .026, .026) + .0042 * g2(x, y + .08, .034, .026) + .0075 * g2(x, y + .124, .026, .016) - .0032 * g2(x, y + .1005, .022, .0065) // pipi, sekitar mulut, dagu
    k += .003 * g2(u - .04, y - .03, .03, .012) - .0062 * g2(u - .031, y - .002, .016, .017) // alis dan lekuk mata
    k += .0056 * gs(x, .0155) * sm(.022, -.034, y) * sm(-.064, -.05, y) + .0128 * g2(x, y + .046, .0145, .0128) + .0092 * g2(u - .0172, y + .0505, .0082, .0088) // hidung
    if (!raw) {
      k -= .0062 * g2(u - .0088, y + .0588, .0046, .0034) + .0012 * g2(x, y + .0665, .0032, .006)
      const e = y - mouthY(x), w = sm(.0285, .017, u), bow = .0092 - .0022 * gs(x, .005) - 7 * x * x
      k += w * (.0052 * Math.sin(Math.PI * clamp(e / bow, 0, 1) ** .8) + .0068 * Math.sin(Math.PI * clamp(-e / .0112, 0, 1) ** .85) - .002 * gs(e, .0016)) - .0018 * g2(u - .0275, y - mouthY(.0275), .004, .004)
      k -= .016 * sm(1.12, .8, Math.hypot((u - EX) / .0215, (y - EY) / .0135)) // rongga mata, ditutup kelopak
    }
    return [x, y, z + k * m]
  }
  // Titik di permukaan wajah untuk x, y tertentu.
  function on(x, y, lift = 0) { const d = V(x / HX, y / HY, 0); for (let i = 0; i < 12; i++) { d.z = Math.sqrt(Math.max(.01, 1 - d.x * d.x - d.y * d.y)); const q = face(d, 1); d.x += (x - q[0]) / HX; d.y += (y - q[1]) / HY } const q = face(d, 1); return [x, y, q[2] + lift] }

  function build() {
    const body = joint('body', root, 0, 0, 0), hip = joint('hip', body, 0, .47, 0), chest = joint('chest', hip, 0, .02, 0)
    // Baju rajut bergaris: biru tua, bata, putih.
    const st = [[0, NAVY], [.055, NAVY], [.055, BRICK], [.1, BRICK], [.1, NAVY], [.142, NAVY], [.142, WHITE], [.18, WHITE], [.18, NAVY], [.222, NAVY], [.222, BRICK], [.265, BRICK], [.265, NAVY], [.31, NAVY]]
    mesh(loft(st.map(([y, k]) => { const t = y / .31; return [y - .01, .118 - .045 * sm(.78, 1.1, t), .09 - .022 * sm(.75, 1.1, t), .004, k] }), { n: 24 }), chest)
    mesh(loft([[.285, .058, .052, .004, NAVY], [.318, .056, .052, .008, NAVY], [.322, .05, .046, .008, NAVY]], { n: 20 }), chest); mesh(loft(Array.from({ length: 13 }, (_, i) => { const y = .25 + i * .0115; return [y, .0435 - .002 * Math.sin(i / 12 * Math.PI) + .012 * sm(.34, .388, y), .043 - .002 * Math.sin(i / 12 * Math.PI) + .014 * sm(.34, .388, y), .003 + .006 * i / 12 - .006 * sm(.34, .388, y), i < 4 ? SKIN2 : SKIN] }), { n: 24, pw: 2 }), chest, skin); J.leher = [[chest.children[2], 1]]; J.leher.push([chest.children[1], .3])
    // Jaket puffer tiga warna: putih gading di bahu, zaitun menyiku di dada, hitam di bawah.
    const Y0 = -.16, Y1 = .32, SEAM = [-.105, -.055, -.005, .045, .09], bA = a => .092 + .07 * sm(.25, 1.7, a), bB = a => .158 + .066 * sm(.25, 1.7, a), G0 = .3, PW = 2.35
    const near = (a, y) => { let m = 1; for (const q of SEAM) if (q < bA(a) - .02) m = Math.min(m, Math.abs(y - q)); return Math.min(m, Math.abs(y - bA(a)), Math.abs(y - bB(a)), Math.abs(y - bB(a) - .055)) }
    const ang = t => Math.abs(Math.atan2(Math.sin(t), Math.cos(t))), puff = (t, y) => .0085 * Math.sqrt(sm(0, .024, near(ang(t), y))) - .004 + .0011 * Math.sin(t * 23 + y * 60) * sm(0, .02, near(ang(t), y))
    const w = y => [.137 + .014 * sm(.12, -.12, y) - .05 * sm(.235, .32, y), .108 + .012 * sm(.1, -.1, y) - .034 * sm(.235, .32, y)]
    const jw = 1024, jh = 512, ja = px => ang(G0 + (Math.PI * 2 - 2 * G0) * px / jw), jy = y => jh * (1 - (y - Y0) / (Y1 - Y0))
    const lineOn = (g, f, k, wd) => { g.strokeStyle = k; g.lineWidth = wd; g.beginPath(); for (let x = 0; x <= jw; x += 8) g.lineTo(x, jy(f(ja(x)))); g.stroke() }
    const lukisJaket = (g, w1, w2, w3) => {
      for (let x = 0; x < jw; x += 2) { const a = ja(x), A = jy(bA(a)), B = jy(bB(a)); g.fillStyle = w1; g.fillRect(x, 0, 2, B); g.fillStyle = w2; g.fillRect(x, B, 2, A - B); g.fillStyle = w3; g.fillRect(x, A, 2, jh - A) }
      for (const [f, k] of [[bA, 'rgba(0,0,0,.55)'], [bB, 'rgba(0,0,0,.4)'], [a => bB(a) + .055, 'rgba(70,60,45,.4)'], ...SEAM.map(q => [() => q, 'rgba(0,0,0,.6)'])]) { lineOn(g, f, k, 5); lineOn(g, f, k, 2) }
      for (const q of [0, 1]) { const X = v => q ? jw - v : v; g.lineCap = 'round'; g.strokeStyle = '#08080a'; g.lineWidth = 13; g.beginPath(); g.moveTo(X(150), jy(.035)); g.lineTo(X(185), jy(-.075)); g.stroke(); g.strokeStyle = '#4b4b50'; g.lineWidth = 2; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); g.fillStyle = '#9a9a9c'; g.fillRect(X(152) - 4, jy(.03), 8, 20) }
      grain(g, jw, jh, 9000, .06, 3)
    }, jm = tex(jw, jh, g => lukisJaket(g, CREAM, OLIVE, DARK)); J.jaket = { warna: [CREAM, OLIVE, DARK], lengan: [], ganti(w) { const q = J.jaket; lukisJaket(jm.image.getContext('2d'), ...w); jm.needsUpdate = true; for (const m of q.lengan) { const c = m.geometry.attributes.color, a = m.userData.w || (m.userData.w = Array.from({ length: c.count }, (_, i) => { let b = 9, k = -1; [CREAM, OLIVE, DARK].forEach((h, j) => { const t = new THREE.Color(h), d = Math.abs(t.r - c.getX(i)) + Math.abs(t.g - c.getY(i)) + Math.abs(t.b - c.getZ(i)); if (d < b) { b = d; k = j } }); return b < .06 ? k : -1 })), t = w.map(h => new THREE.Color(h)); a.forEach((k, i) => { if (k >= 0) c.setXYZ(i, t[k].r, t[k].g, t[k].b) }); c.needsUpdate = true } } }
    const jb = tex(jw, jh, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, jw, jh); g.lineCap = 'round'; for (const f of [bA, bB, a => bB(a) + .055, ...SEAM.map(q => () => q)]) { lineOn(g, f, 'rgba(0,0,0,.5)', 5); for (let x = 0; x < jw; x += 9 + rnd() * 12) for (const s of [-1, 1]) { const y = jy(f(ja(x))), l = 10 + rnd() * 22; g.strokeStyle = `rgba(${rnd() < .5 ? '20,20,20' : '230,230,230'},${.12 + .2 * rnd()})`; g.lineWidth = 2 + rnd() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 6 - 3, y + s * l * .5, x + rnd() * 16 - 8, y + s * l); g.stroke() } } })
    const jacket = mat(jm, jb, .0035, { shininess: 12, specular: '#1b1b1d' }), open = { n: 72, a0: G0, a1: Math.PI * 2 - G0, pw: PW, vr: [Y0, Y1] }, span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)
    // Satu lembar kain dari bahu sampai ujung bawah; bentuknya dihitung ulang tiap langkah oleh kain().
    const NJ = 60, brs = span(-.15, .312, 46), lembar = mesh(loft(brs.map(y => [y, w(y)[0] - .012 * sm(-.135, -.15, y), w(y)[1] - .012 * sm(-.135, -.15, y), 0, '#ffffff']), { ...open, n: NJ, bump: puff }), chest, jacket)
    J.kain = { m: lembar, n: NJ + 1, r: brs.length, p0: lembar.geometry.attributes.position.array.slice(), ikut: [] }; const skirt = J.skirt = new THREE.Group(); chest.add(skirt)
    const ikut = m => { const g = m.geometry, p = g.attributes.position.array.slice(), q = J.kain.p0, ix = []; for (let i = 0; i < p.length; i += 3) { let b = 0, d0 = 9; for (let j = 0; j < q.length; j += 3) { const d = (p[i] - q[j]) ** 2 + (p[i + 1] - q[j + 1]) ** 2 + (p[i + 2] - q[j + 2]) ** 2; if (d < d0) { d0 = d; b = j } } ix.push(b) } J.kain.ikut.push({ g, p, ix }) }
    ikut(mesh(loft(span(-.148, .312, 16).map(y => [y, w(y)[0] - .012 - .008 * sm(.2, .3, y), w(y)[1] - .012 - .008 * sm(.2, .3, y), 0, FLEECE]), { ...open, n: 30 }), chest))
    for (const s of [-1, 1]) { // ritsleting depan
      const e = d => y => { const [rx, rz] = w(y), S = Math.sin(G0 - d), C = Math.cos(G0 - d), q = 1 / Math.pow(S ** PW + C ** PW, 1 / PW); return [s * S * q * (rx + .002), y, C * q * (rz + .002)] }
      for (const [d, r, k] of [[0, .0062, '#0d0d10'], [.05, .0026, '#77777a']]) ikut(mesh(tube([.3, .25, .2, .15, .1, .05, 0, -.045, -.09, -.146].map(e(d)), r, k, 40, 6), chest))
    }
    // Tudung terlipat di tengkuk: kulit putih gading, lapisan dalam gelap.
    const hood = (r0, k, dy, m) => { const p = [], c = [], uv = [], ix = [], N = 44, M = 14, col = new THREE.Color(); for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const f = i / N * 2 - 1, a = Math.PI + f * 2.62, bk = .5 + .5 * Math.cos(f * Math.PI * .92), q = j / M * Math.PI * 2, R = .074 + .014 * bk - (dy ? .008 : 0), tx = r0 * (.72 + .5 * bk), ty = r0 * (.8 + 1.35 * bk), rr = R + tx * Math.cos(q) * (1 + .07 * Math.sin(a * 9)), y = .302 + dy - .024 * bk + .008 * (1 - bk) - .05 * sm(.8, 1, Math.abs(f)) + ty * Math.sin(q) * (1 + .05 * Math.sin(a * 7 + 1)); p.push(Math.sin(a) * rr, y, Math.cos(a) * rr * .94 - .012 - .022 * bk); col.set(k); c.push(col.r, col.g, col.b); uv.push(i / N, j / M); if (i && j) { const W = M + 1, t = i * W + j; ix.push(t - W - 1, t - 1, t - W, t - W, t - 1, t) } } const g = mesh(geo(p, c, ix, uv), chest, m); J.leher.push([g, .3]); for (const e of [0, N]) { const o = e * (M + 1); let x = 0, y = 0, z = 0; for (let j = 0; j < M; j++) { x += p[(o + j) * 3] / M; y += p[(o + j) * 3 + 1] / M; z += p[(o + j) * 3 + 2] / M } mesh(ball(x, y, z, r0 * .72, r0 * .8, r0 * .72, k), chest, m) } return g }
    const crease = tex(256, 128, (g, W, H) => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '30,30,30' : '225,225,225'},${.1 + .2 * rnd()})`; g.lineWidth = 2 + rnd() * 5; const x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 20 - 10, y + 15, x + rnd() * 30 - 15, y + 20 + rnd() * 25); g.stroke() } })
    const puffy = mat(null, crease, .004, { shininess: 12, specular: '#1b1b1d' }); hood(.03, CREAM, 0, puffy); hood(.021, FLEECE, .016, cloth)
    // Baju renang: atasan lengan panjang dan celana panjang, ganti untuk jaket dan jin.
    J.biasa = chest.children.filter((m, i) => m.isMesh && i != 2); J.renang = []; const TEAL = '#17808c', JINGGA = '#ea7a2c', GELAP = '#16313d', lycra = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: '#1c2528', side: THREE.DoubleSide }), rn = (g, p) => { const m = mesh(g, p, lycra); m.visible = false; J.renang.push(m); return m }
    rn(loft([[-.07, .111, .081, 0, GELAP], [-.045, .113, .083, 0, GELAP], [-.044, .113, .083, 0, TEAL], [0, .114, .086, .001, TEAL], [.06, .119, .092, .003, TEAL], [.12, .124, .096, .004, TEAL], [.1505, .1255, .0965, .004, TEAL], [.151, .1258, .0968, .004, '#f2eee4'], [.163, .126, .097, .004, '#f2eee4'], [.1635, .126, .097, .004, JINGGA], [.2, .126, .094, .004, JINGGA], [.235, .127, .088, .004, JINGGA], [.262, .123, .078, .004, JINGGA], [.283, .103, .067, .005, JINGGA], [.297, .076, .058, .005, JINGGA], [.305, .06, .053, .006, JINGGA], [.3055, .054, .05, .007, GELAP], [.33, .0505, .0485, .009, GELAP]], { n: 34, pw: 2.25 }), chest)

    // Lengan dan tangan.
    J.lentur = []; J.jari = {}
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      const a = joint('arm' + n, chest, s * .118, .258, 0), f = joint('fore' + n, a, 0, -.142, 0), h = joint('hand' + n, f, 0, -.138, 0)
      const sq = (y, l) => .005 * Math.sqrt(sm(0, .017, Math.min(...l.map(v => Math.abs(y - v))))) - .003, prof = (y, l) => l.reduce((r, [a, b], i) => i && y <= l[i - 1][0] && y >= a ? l[i - 1][1] + (b - l[i - 1][1]) * (l[i - 1][0] - y) / (l[i - 1][0] - a) : r, l[0][1])
      const up = [[.05, .001], [.045, .026], [.033, .041], [.01, .0495], [-.05, .0515], [-.1, .049], [-.158, .046]], S1 = [-.047, -.09, -.128], fo = [[.024, .04], [0, .046], [-.06, .0465], [-.1, .043], [-.116, .036]], S2 = [-.012, -.052, -.09]
      const seams = [...S1.slice(0, 2), -.142, -.194, -.232], prof2 = y => y > -.142 ? prof(y, up) : prof(y + .142, fo)
      const warnaL = y => y > -.047 ? CREAM : y > -.09 ? OLIVE : DARK, ringL = [...span(.052, -.046, 22), -.047, ...span(-.048, -.0895, 9), -.0905, ...span(-.092, -.258, 40)]
      const lS = Tubuh.selang(ringL.map(y => { const q = y > 0 ? .0505 - .05 * y : prof2(y); return [-y, q, q, warnaL(y)] }).concat([[.2585, .026, .027, '#101012']]), { n: 30, h: [.047, .052], bump: (q, t) => (sq(-t, seams) + .0009 * Math.sin(q * 7 + t * 70)) * sm(-.045, -.02, t) }), lg = mesh(lS.g, chest, puffy)
      const rL = [...span(.05, 0, 9), -.012, -.0135, -.022, -.0235, ...span(-.03, -.27, 34)].map(y => { const q = prof(y, [[.05, .039], [0, .0395], [-.05, .0398], [-.1, .039], [-.142, .0375], [-.2, .034], [-.27, .0255]]); return [-y, q, q * 1.03, y > -.0125 ? JINGGA : y > -.0225 ? '#f2eee4' : y < -.256 ? GELAP : TEAL] }), rS = Tubuh.selang(rL, { n: 24, h: [.044, .046] }), rm = rn(rS.g, chest)
      J.lentur.push({ n, s, tangan: 1, biasa: 1, L: lS, m: lg }, { n, s, tangan: 1, L: rS, m: rm })
      // Manset karet yang mengecil sampai pergelangan, dan pergelangan tangan di dalamnya.
      mesh(loft([...span(-.1, -.138, 12).map((y, i) => [y, .034 - .0095 * sm(-.118, -.138, y) + (i % 2) * .0011, .034 - .0075 * sm(-.118, -.138, y) + (i % 2) * .0011, 0, '#1b1b1e']), [-.1385, .019, .021, 0, '#101012']], { n: 24, pw: 2 }), f); (J.manset = J.manset || {})[n] = f.children[1]; J.biasa.push(lg, f.children[1]); J.jaket.lengan.push(lg);
      // Tulang jari dan tulang puntir lengan bawah; kulitnya satu permukaan dari siku sampai ujung jari.
      const j1 = new THREE.Group(), j2 = new THREE.Group(), j3 = new THREE.Group(), p1 = new THREE.Group(), p2 = new THREE.Group(); j1.position.set(0, -.05, 0); j2.position.set(0, -.0185, 0); j3.position.set(-s * .004, -.012, .021); p1.position.set(0, -.05, 0); p2.position.set(0, -.1, 0); h.add(j1, j3); j1.add(j2); f.add(p1, p2); J.jari[n] = [j1, j2, j3, s]; J.puntir = J.puntir || {}; J.puntir[n] = [p1, p2]
      J.kulitLengan = J.kulitLengan || kulitLengan(); { const g = s > 0 ? J.kulitLengan : Tubuh.cermin(J.kulitLengan); if (s > 0) g.translate(.118, .748, 0); Tubuh.pasang(g, [a, f, p1, p2, h, j1, j2, j3], kulitM, body) }
    }
    // Sikat gigi di tangan kanan, hanya tampak saat dipakai.
    const br = J.brush = new THREE.Group(); J.handR.add(br); br.position.set(.02, -.06, 0); br.rotation.y = 1.6; const b1 = mesh(new THREE.BoxGeometry(.008, .008, .12), br, cloth, 0, 0, .04); tintAll(b1.geometry, '#e0702a'); const b2 = mesh(new THREE.BoxGeometry(.01, .014, .024), br, cloth, 0, .01, .09); tintAll(b2.geometry, '#ffffff'); br.visible = false
    // Sendok untuk makan dan sutil untuk memasak.
    // Titik asal alat ada di genggaman; ujungnya ke arah +z.
    const alat = (n, tangan, l) => { const q = J[n] = new THREE.Group(); q.position.set(tangan == 'R' ? .02 : -.02, -.061, 0); J['hand' + tangan].add(q); for (const [g, k, m, x, y, z, rx] of l) { const e = mesh(g, q, m || shiny, x, y, z); e.rotation.x = rx || 0; tintAll(g, k) } q.visible = false; return q }, BJ = '#c9cdd0', st2 = (r, l) => new THREE.CylinderGeometry(r, r, l, 7), PI2 = Math.PI / 2
    alat('sendok', 'R', [[st2(.0031, .125), BJ, , 0, 0, .025, PI2], [new THREE.SphereGeometry(1, 14, 10).scale(.0125, .0042, .0185), BJ, , 0, 0, .1]])
    alat('garpu', 'L', [[st2(.0031, .12), BJ, , 0, 0, .022, PI2], [new THREE.BoxGeometry(.019, .003, .012), BJ, , 0, 0, .085], ...[-.0075, -.0025, .0025, .0075].map(x => [new THREE.BoxGeometry(.0022, .0024, .024), BJ, , x, 0, .1])])
    alat('sutil', 'R', [[st2(.0058, .2), '#7a4c28', , 0, 0, .05, PI2], [new THREE.BoxGeometry(.044, .005, .06), '#8d5a30', , 0, 0, .165]])
    J.airTangan = [J.handL, J.handR].map((h, i) => { const q = mesh(ball((i ? 1 : -1) * .017, -.045, 0, .007, .024, .019, '#9fd6e6', 12, 8), h, new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .7, shininess: 90, specular: '#fff' })); q.visible = false; q.castShadow = false; return q }); J.tetes = Array.from({ length: 16 }, () => { const q = mesh(ball(0, 0, 0, .0042, .0062, .0042, '#bfe6f2', 6, 5), body, new THREE.MeshBasicMaterial({ vertexColors: true })); q.visible = false; q.castShadow = false; q.userData = { t: 0, v: V() }; return q })
    J.suap = mesh(ball(0, .006, .1, .0095, .0075, .013, '#f8f3e6', 10, 8), J.sendok, cloth); J.suap.visible = false
    const lipat = J.lipat = new THREE.Group(); body.add(lipat); for (const [g, k, y] of [[new THREE.BoxGeometry(.147, .012, .2), '#1f5a44', -.012], [new THREE.BoxGeometry(.149, .01, .202), '#7c2436', 0], [new THREE.BoxGeometry(.147, .012, .2), '#1f5a44', .012], [new THREE.BoxGeometry(.012, .038, .2), '#d9b45a', 0]]) { tintAll(g, k); mesh(g, lipat, cloth, 0, y, 0) } lipat.visible = false
    { const kt = (w, h, d, y, k) => blob(q => { const e = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p); return [[e(q.x, .3) * w, y + e(q.y, .5) * h, e(q.z, .3) * d], k] }, 32, 18), sj = [...lipat.children], buat = l => l.map(g => { const m = mesh(g, lipat); m.visible = false; return m })
      J.bahan = { sajadah: sj, renang: buat([kt(.074, .014, .095, -.012, GELAP), kt(.072, .015, .092, .013, TEAL), kt(.03, .004, .06, .029, JINGGA)]), biasa: buat([kt(.076, .017, .1, -.018, JEAN), kt(.074, .024, .097, .02, DARK), kt(.074, .008, .03, .045, CREAM)]) } }
    // Kaki, celana jin, dan sepatu lintas alam hijau hitam beraksen kuning, tanpa merek.
    const dm = tex(256, 256, (g, W, H) => { g.fillStyle = '#c9d2de'; g.fillRect(0, 0, W, H); const f = g.createRadialGradient(W * .5, H * .5, 10, W * .5, H * .5, 110); f.addColorStop(0, 'rgba(255,255,255,.55)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); grain(g, W, H, 26000, .11, 2); for (const x of [W * .25, W * .75]) { g.fillStyle = 'rgba(20,30,60,.45)'; g.fillRect(x - 2, 0, 3, H); g.fillStyle = 'rgba(214,160,90,.55)'; for (let y = 0; y < H; y += 6) g.fillRect(x + 3, y, 1.5, 4) } })
    const C2 = k => new THREE.Color(k), prof2k = y => { const l = [[.03, .052], [0, .0585], [-.08, .054], [-.15, .048], [-.2, .0455], [-.25, .0445], [-.32, .036], [-.385, .0295]]; for (let i = 1; i < l.length; i++) if (y >= l[i][0] - 1e-6) return l[i][1] + (l[i - 1][1] - l[i][1]) * (y - l[i][0]) / (l[i - 1][0] - l[i][0]); return .0295 }
    const jean = mat(dm, crease, .0022, { shininess: 4, specular: '#0c0c0c' }), sh = shoeKit()
    mesh(loft([[.05, .105, .074, 0, JEAN], [0, .108, .074, 0, JEAN], [-.04, .1, .068, 0, JEAN], [-.06, .07, .05, 0, JEAN]], { n: 22, cap: 1 }), hip); J.biasa.push(hip.children[hip.children.length - 1]); rn(loft([[.06, .11, .08, 0, GELAP], [0, .109, .078, 0, GELAP], [-.04, .1, .069, 0, GELAP], [-.06, .07, .05, 0, GELAP]], { n: 24, cap: 1 }), hip)
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      const l = joint('leg' + n, hip, s * .057, -.02, 0), k = joint('knee' + n, l, 0, -.2, 0), f = joint('foot' + n, k, 0, -.2, 0)
      const cp = [[.03, .05, .058, JEAN], [0, .058, .064, JEAN], [-.08, .055, .06, JEAN], [-.15, .0505, .055, JEAN], [-.2, .049, .053, '#3f6a9b'], [-.24, .0475, .051, JEAN], [-.32, .0465, .0495, JEAN], [-.366, .05, .054, JEAN], [-.367, .052, .056, '#2c4f7c'], [-.387, .052, .056, '#2c4f7c'], [-.388, .046, .05, '#27466c']], yy = [...span(.03, -.366, 40), -.367, -.387, -.388], ka = new THREE.Color(), kb = new THREE.Color()
      const jS = Tubuh.selang(yy.map(y => { let i = 1; while (i < cp.length - 1 && y < cp[i][0]) i++; const A = cp[i - 1], B = cp[i], t = clamp((A[0] - y) / (A[0] - B[0]), 0, 1); return [-y, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t, '#' + ka.set(A[3]).lerp(kb.set(B[3]), t).getHexString()] }), { n: 26, h: [.03, .062], bump: (q, t) => .0013 * Math.sin(t * 95 - 2 * Math.sin(q)) + .0022 * Math.sin(t * 105 - 1.6 * Math.sin(q + s)) * sm(.24, .34, t) * sm(.365, .35, t) }), cg = mesh(jS.g, hip, jean)
      const rS = Tubuh.selang(span(.03, -.385, 44).map(y => { const r = prof2k(y); return [-y, r, r * 1.08, y < -.372 ? TEAL : GELAP] }), { n: 26, h: [.03, .058] }), rm = rn(rS.g, hip); { const st = rS.g.attributes.color, w = C2(JINGGA); for (let i = 0; i < st.count; i++) if (rS.ox[i] * s > 0 && Math.abs(rS.oz[i]) < .013) st.setXYZ(i, w.r, w.g, w.b) }
      J.biasa.push(cg); J.lentur.push({ n, s, biasa: 1, L: jS, m: cg }, { n, s, L: rS, m: rm })
      sh(f, s); J.kulitKaki = J.kulitKaki || kulitKaki(); const gk = s > 0 ? J.kulitKaki : J.kulitKaki.map(g => Tubuh.cermin(g)), tl = [k, f], sk = gk.map((g, i) => { if (s > 0) g.translate(.057, .05, 0); return Tubuh.pasang(g, tl, i == 2 ? kaosM : kulitM, body) }); J.telanjang = J.telanjang || []; J.kaos = J.kaos || []; J.telanjang.push(sk[1]); J.kaos.push(sk[2]); sk[1].visible = sk[2].visible = false
    }
    // Selimut bergaris, hanya saat tidur.
    const sl = [], sc = [CREAM, BRICK, CREAM, NAVY]; for (let i = 0; i < 9; i++) for (const e of [0, 1]) { const y = -.02 + (i + e) * .082; sl.push([y, .27 + .012 * Math.sin(y * 21), .172 + .008 * Math.sin(y * 17), -.02, sc[i % 4]]) }
    const q = J.selimut = mesh(loft(sl, { n: 30, a0: -1.75, a1: 1.75, pw: 2.2, cap: 0 }), body); q.visible = false
    head(joint('head', chest, 0, .352, .008))
    { // Kacamata renang.
      const q = J.kacamata = new THREE.Group(), kc = new THREE.MeshPhongMaterial({ color: '#7fd0dc', transparent: true, opacity: .34, shininess: 140, specular: '#ffffff', depthWrite: false }), kr = new THREE.MeshPhongMaterial({ color: '#1f5fa8', shininess: 40, specular: '#445' }); J.helai.parent.add(q)
      for (const s of [-1, 1]) { const p = on(s * EX, EY, .009), g = new THREE.Group(), cc = new THREE.Mesh(new THREE.TorusGeometry(.0245, .0052, 8, 28), kr), ds = new THREE.Mesh(new THREE.SphereGeometry(.024, 20, 10).scale(1, 1, .28), kc); g.position.set(...p); g.rotation.y = s * .3; g.scale.y = .86; g.add(cc, ds); q.add(g) }
      const pt = []; for (let i = 0; i <= 28; i++) { const a = .62 + (Math.PI * 2 - 1.24) * i / 28, d = V(Math.sin(a), .1 * Math.sin((a - .62) / (Math.PI * 2 - 1.24) * Math.PI), Math.cos(a)).normalize(), f = face(d, 1); pt.push([f[0] * 1.1, f[1] + .004, f[2] * (f[2] > .05 ? 1.02 : 1.12)]) }
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt.map(v => V(...v))), 60, .0042, 6), kr), b = new THREE.Mesh(new THREE.BoxGeometry(.034, .005, .006), kr); b.position.set(0, EY + .004, on(0, EY + .004, .004)[2]); q.add(t, b); q.visible = false }
    root.traverse(o => { if (o.isMesh) o.frustumCulled = false }); pose('diam'); tick(9); return root
  }
  // Sepatu: penampang tapak dan badan sepatu mengikuti z (tumit -.07 sampai ujung .118), y = 0 di tanah.
  function shoeKit() {
    const Z0 = -.07, Z1 = .118, half = z => { const t = (z - Z0) / (Z1 - Z0); return (.031 + .0105 * sm(.3, .72, t)) * Math.pow(clamp(1 - Math.pow(Math.abs(2 * t - 1), 5), 0, 1), .42) }, top = z => { const t = (z - Z0) / (Z1 - Z0); return .092 - .012 * sm(0, .3, t) - .034 * sm(.3, .78, t) - .02 * sm(.8, 1, t) }
    const at = (z, u, o = 0) => { const q = (u * 2 - 1) * Math.PI / 2, h = half(z) * .97 + o, sx = Math.sin(q), cx = Math.cos(q), t = top(z) - .02 + o, nar = 1 - .26 * sm(.6, 1, Math.pow(cx, .7)) * sm(.05, -.02, z); return [Math.sign(sx) * Math.pow(Math.abs(sx), .72) * h * nar, .02 + Math.pow(cx, .72) * t, z] }
    const map = tex(512, 512, (g, W, H) => { // x: sisi kiri → atas → sisi kanan, y: ujung (0) → tumit
      const P = (u, z) => [u * W, (Z1 - z) / (Z1 - Z0) * H], path = (l, k) => { g.fillStyle = k; g.beginPath(); l.forEach(q => g.lineTo(...P(...q))); g.fill() }, ln = (l, k, w, dash = []) => { g.strokeStyle = k; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash); g.beginPath(); l.forEach(q => g.lineTo(...P(...q))); g.stroke(); g.setLineDash([]) }
      const BK = '#17191a', GR = '#2f7d46', YE = '#dfe21f'; g.fillStyle = GR; g.fillRect(0, 0, W, H); grain(g, W, H, 9000, .12)
      path([[.33, .088], [.67, .088], [.69, .058], [.64, .046], [.36, .046], [.31, .058]], BK); path([[.37, .05], [.63, .05], [.66, -.02], [.34, -.02]], '#1d1f20')
      for (let i = 0; i < 7; i++) ln([[.4 + i * .033, .083], [.4 + i * .033, .07]], '#3a3e40', 5)
      for (const m of [0, 1]) { const X = u => m ? 1 - u : u, M = l => l.map(([u, z]) => [X(u), z])
        path(M([[0, .045], [.1, .042], [.25, .018], [.27, -.004], [.1, -.02], [0, -.022]]), '#101213'); for (let i = 0; i < 9; i++) ln(M([[.0, .04 - i * .007], [.24, .02 - i * .004]]), 'rgba(90,96,98,.35)', 1.5, [3, 3])
        ln(M([[0, .05], [.11, .047], [.23, .026], [.29, .002]]), YE, 11); ln(M([[0, .034], [.09, .031], [.19, .013], [.235, -.004]]), YE, 6); ln(M([[0, .061], [.13, .058], [.26, .036], [.33, .008]]), 'rgba(10,30,16,.75)', 2.5)
        ln(M([[.03, .1], [.16, .094], [.24, .07]]), 'rgba(8,28,14,.7)', 2.5); ln(M([[.1, .088], [.2, .083], [.21, .068], [.11, .07], [.1, .088]]), 'rgba(8,28,14,.7)', 2.5); for (let i = 0; i < 6; i++) ln(M([[.17 + i * .025, .113], [.17 + i * .025, .106]]), BK, 5)
        ln(M([[.31, .06], [.33, .04], [.32, .0], [.27, -.03]]), 'rgba(210,225,205,.55)', 1.6, [5, 4]); path(M([[0, -.045], [.12, -.045], [.16, -.07], [0, -.07]]), YE); path(M([[.3, -.02], [.5, -.02], [.5, -.07], [.3, -.07]]), BK) }
    })
    const bmp = tex(256, 256, (g, W, H) => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); grain(g, W, H, 14000, .5) }), leather = mat(map, bmp, .0006, { shininess: 32, specular: '#3a3f3a' }), rub = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: '#262626', side: THREE.DoubleSide }), strapM = mat(null, bmp, .002, { shininess: 40, specular: '#444' })
    const grid = (N, M, f, k) => { const p = [], c = [], uv = [], ix = [], col = new THREE.Color(); for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const [q, u, v] = f(i / N, j / M); p.push(...q); uv.push(u, v); col.set(typeof k == 'function' ? k(i / N, j / M) : k); c.push(col.r, col.g, col.b); if (i && j) { const W = N + 1, t = j * W + i; ix.push(t - W - 1, t - 1, t - W, t - W, t - 1, t) } } return geo(p, c, ix, uv) }
    const upper = grid(36, 44, (u, v) => { const z = Z0 + .003 + (Z1 - Z0 - .009) * (.5 - .5 * Math.cos(Math.PI * v)); return [at(z, u), u, (z - Z0) / (Z1 - Z0)] }, '#ffffff')
    // Tapak tebal bergerigi.
    const nA = 120, sole = (() => { const rows = [[0, .965, 1], [.0, 1.0, 1], [.009, 1.03, 1], [.0095, 1.0, 0], [.013, 1.01, 0], [.02, 1.05, 2], [.03, 1.045, 3], [.032, .97, 3]]; return grid(nA, rows.length + 1, (u, v) => { const r = Math.round(v * (rows.length + 1)), a = (u + .5 / nA) * Math.PI * 2, zc = (Z0 + Z1) / 2, z = zc + Math.cos(a) * (Z1 - Z0) / 2; if (r == 0) return [[0, .001, zc], 0, 0]; if (r > rows.length) return [[0, .03, zc], 0, 0]; const [y, m, t] = rows[r - 1], lug = t == 1 && Math.sin(a * 22) < -.15 ? .0068 : 0, x = Math.sign(Math.sin(a)) * half(clamp(z, Z0 + .0002, Z1 - .0002)), wave = t == 3 ? .005 * Math.sin(z * 92 + 1) + .007 * sm(.085, .115, z) + .006 * sm(-.04, -.07, z) : 0; return [[x * m * (t == 2 ? 1 + .02 * Math.sin(a * 22) : 1), y + lug + wave, zc + (z - zc) * (m * .5 + .52)], 0, 0] }, '#1b1c1e') })()
    const band = (za, zb, u0, u1, wd, o, k, N = 26) => grid(N, 4, (u, v) => { const U = u0 + (u1 - u0) * u, z = za + (zb - za) * u + (v - .5) * wd; return [at(z, U, o * (v == 0 || v == 1 || u == 0 || u == 1 ? .2 : 1)), u * 3, v] }, k)
    const laces = [.012, .026, .039].map(z => band(z, z, .33, .67, .0065, .0042, (u => u < .16 || u > .84 ? '#dfe21f' : '#141516'), 20)), tongue = band(.046, .046, .465, .535, .001, .001, '#2f7d46', 4), pull = grid(4, 14, (u, v) => { const z = .045 - v * .062, q = at(z, .5, .0062); return [[(u - .5) * .015, q[1], z], u, v] }, '#358a4d')
    const lampG = new THREE.SphereGeometry(.0044, 10, 8), loop = tube([[0, .062, -.066], [0, .085, -.082], [0, .104, -.076], [0, .1, -.062]], .0038, '#358a4d', 14, 6), collar = tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [Math.sin(a) * .026, .087 + .004 * Math.cos(a), -.03 + Math.cos(a) * .034] }), .008, '#141516', 40, 8)
    J.lampu = []
    return (f, s) => {
      const g = new THREE.Group(); g.position.set(0, -.05, .006); g.rotation.y = s * .09; f.add(g); (J.sepatu = J.sepatu || []).push(g);
      mesh(upper, g, leather); mesh(sole, g, rub); mesh(band(-.022, .004, s > 0 ? .1 : .12, s > 0 ? .88 : .9, .023, .0066, '#151617'), g, strapM); laces.forEach(q => mesh(q, g)); mesh(pull, g); mesh(loop, g); mesh(collar, g)
      const b = at(s > 0 ? .0 : -.018, s > 0 ? .84 : .16, .007), d = mesh(ball(...b, .0042, .0068, .0068, '#dfe21f', 12, 8), g, shiny); d.castShadow = false
      for (let i = 0; i < 4; i++) { const m = new THREE.MeshPhongMaterial({ color: '#7a4a30', emissive: '#000000', shininess: 80, specular: '#888' }), l = mesh(lampG, g, m); l.position.set(...at(.062, .41 + i * .06, .0005)); l.castShadow = false; J.lampu.push([m, i, s]) }
    }
  }
  function tintAll(g, k) { const c = new THREE.Color(k), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)) }

  function head(h) {
    const o = new THREE.Group(); o.position.set(0, .104, .012); o.scale.setScalar(.8); h.add(o)
    const C = k => new THREE.Color(k), warm = C(SKIN), red = C('#c06a50'), lipU = C('#a85f52'), lipL = C('#c27365'), dark = C('#5b2d22'), shade = C('#8f5d40'), nz = (x, y) => Math.sin(x * 310 + Math.sin(y * 190) * 2) * Math.sin(y * 270 + Math.sin(x * 230) * 2)
    const skinCol = (x, y, f, dy) => { const U = Math.abs(x), k = warm.clone()
      k.multiplyScalar(1 + .012 * nz(x, y)); k.lerp(red, f * (.34 * g2(U - .062, y + .04, .026, .022) + .26 * g2(x, y + .046, .015, .013) + .1 * g2(x, y + .12, .02, .014)))
      k.lerp(shade, f * (.35 * g2(U - .036, y + .001, .026, .017) + .3 * g2(U - .026, y + .05, .004, .01) + .34 * g2(x, y + .099, .02, .005) + .12 * g2(U - .036, y + .024, .017, .004)) + .5 * sm(-.8, -1, dy))
      const e = y - mouthY(x), w = f * sm(.0285, .021, U), bow = .0092 - .0022 * gs(x, .005) - 7 * x * x
      if (w) { k.lerp(lipU, .85 * w * sm(-.0006, .001, e) * sm(bow, bow - .0022, e)); k.lerp(lipL, .8 * w * sm(.0006, -.001, e) * sm(-.0108, -.0078, e)); k.lerp(dark, .85 * w * gs(e, .0011)) }
      k.lerp(dark, .9 * f * g2(U - .0088, y + .0588, .0042, .0026));
      return k }
    // Kulit: kisi lebih rapat di wajah; rona pipi, hidung, dan bibir diwarnai per titik.
    const NU = 150, NV = 132, p = [], c = [], ix = [], d = V(0, 0, 0)
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU * 2 - 1, v = j / NV * 2 - 1, a = Math.PI * (.32 * u + .68 * u * u * u), t0 = 1.98, tv = .5 * v + .5 * v * v * v, t = tv < 0 ? t0 * (1 + tv) : t0 + (Math.PI - t0) * tv
      d.set(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)); const q = face(d), [x, y] = q, k = skinCol(x, y, d.z > .1 ? 1 : 0, d.y); p.push(...q); c.push(k.r, k.g, k.b); if (i && j) { const m = NU + 1, s = j * m + i; ix.push(s - m - 1, s - 1, s - m, s - m, s - 1, s) }
    }
    mesh(geo(p, c, ix), o, skin)
    for (const s of [-1, 1]) { // telinga dengan daun, lekuk, dan cuping
      const e = new THREE.Group(); e.position.set(s * .1165, -.018, -.012); e.rotation.set(-.14, s * -.42, s * .1); e.scale.x = s; o.add(e)
      mesh(blob(d => [[d.x * .0062 - (d.x > 0 ? .0045 * Math.exp(-((d.y ** 2 + d.z ** 2) / .3)) : 0), d.y * .029, d.z * .0185 * (d.y < 0 ? 1 + d.y * .35 : 1)], d.x > .2 && Math.hypot(d.y - .05, d.z - .1) < .55 ? '#8f5a3f' : SKIN2], 24, 20), e, skin)
      mesh(tube([[.003, -.002, .012], [.004, .012, .0165], [.005, .025, .009], [.005, .029, -.004], [.004, .021, -.0155], [.003, .003, -.0185], [.002, -.014, -.0135], [.002, -.024, -.004]], .0037, SKIN, 34, 8), e, skin); mesh(tube([[.004, .017, -.005], [.005, .006, -.0095], [.0045, -.007, -.008], [.004, -.014, .001]], .0028, SKIN, 18, 8), e, skin); mesh(ball(.0015, -.0235, .001, .0036, .0062, .0058, SKIN, 14, 10), e, skin); mesh(ball(.004, -.005, .013, .0036, .006, .0036, SKIN, 10, 8), e, skin)
    }
    // Mata: bola mata berpola iris, kelopak atas dan bawah yang benar-benar menutup.
    const iris = tex(256, 256, (g, W) => { const c = W / 2, r = 51; g.fillStyle = '#e9e2da'; g.fillRect(0, 0, W, W); let q = g.createRadialGradient(c, c, 40, c, c, 125); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(150,95,80,.65)'); g.fillStyle = q; g.fillRect(0, 0, W, W); q = g.createRadialGradient(c, c + 8, 8, c, c, r); q.addColorStop(0, '#5a3420'); q.addColorStop(.6, '#3a2014'); q.addColorStop(.88, '#1f110b'); q.addColorStop(1, 'rgba(20,11,8,.55)'); g.fillStyle = q; g.beginPath(); g.arc(c, c, r + 1, 0, 7); g.fill(); for (let i = 0; i < 90; i++) { const a = rnd() * 7; g.strokeStyle = `rgba(150,92,52,${.25 * rnd()})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(c + Math.cos(a) * 20, c + Math.sin(a) * 20); g.lineTo(c + Math.cos(a) * 40, c + Math.sin(a) * 40); g.stroke() } g.fillStyle = '#070403'; g.beginPath(); g.arc(c, c, 19, 0, 7); g.fill() })
    const eyeM = new THREE.MeshPhongMaterial({ map: iris, shininess: 90, specular: '#5a5a5a' }), R = .032, R1 = .0334, AW = .0212, upY = x => .0094 * Math.pow(Math.max(0, 1 - (x / AW) ** 2), .62), loY = x => -.0068 * Math.pow(Math.max(0, 1 - (x / AW) ** 2), .8)
    const capG = (() => { const p = [], uv = [], ix = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 28; i++) { const t = j / 10, a = i / 28 * Math.PI * 2, x = t * Math.cos(a) * .0228, y = t * Math.sin(a) * .0122; p.push(x, y, Math.sqrt(R * R - x * x - y * y)); uv.push(.5 + x / R * .5, .5 + y / R * .5); if (i && j) { const m = 29, s = j * m + i; ix.push(s - m - 1, s - 1, s - m, s - m, s - 1, s) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g })()
    J.eyes = []; J.lids = []
    for (const s of [-1, 1]) {
      const e = new THREE.Group(), q = on(s * EX, EY); e.position.set(q[0], q[1], q[2] - .0262);  o.add(e)
      const b = mesh(capG, e, eyeM); b.castShadow = false; J.eyes.push(b); const gl = mesh(ball(0, 0, 0, .0021, .0024, .0006, '#ffffff', 8, 6), e, new THREE.MeshBasicMaterial({ vertexColors: true }), .0042, .0036, R + .0004); gl.castShadow = false; J.eyes['g' + s] = gl
      for (const up of [1, 0]) {
        const N = 30, M = 9, c = [], ix = [], col = C(SKIN); for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * .0268, xx = Math.abs(s * EX + x); col.copy(skinCol(xx, EY + (up ? 1 : -1) * (.004 + .0165 * j / M), 1, 0)).lerp(shade, up ? .3 * gs(j - 4.4, 1.3) : .1 * gs(j - 3, 1.5)); if (j < 2 && Math.abs(x) < AW * 1.03) col.set(up ? '#1a0f0b' : '#a56e58'); c.push(col.r, col.g, col.b); if (i && j) { const m = N + 1, t = j * m + i; up ? ix.push(t - m - 1, t - m, t - 1, t - m, t, t - 1) : ix.push(t - m - 1, t - 1, t - m, t - m, t - 1, t) } }
        const g = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * (M + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const m = mesh(g, e, skin); m.castShadow = false
        // Tepi luar kelopak menempel di kulit wajah; bagian tengah mengikuti bola mata.
        const FY = up ? .0205 : -.019, B = new Float32Array((N + 1) * (M + 1))
        const skinZ = (X, Y) => on(q[0] + X, q[1] + Y)[2] - e.position.z, tab = []; for (let j = 0; j <= 16; j++) for (let i = 0; i <= N; i++) tab.push(skinZ((i / N * 2 - 1) * .0268, -.021 + .042 * j / 16))
        const zAt = (i, y) => { const v = clamp((y + .021) / .042 * 16, 0, 15.999), j = Math.floor(v), t = v - j; return tab[j * (N + 1) + i] * (1 - t) + tab[(j + 1) * (N + 1) + i] * t }
        J.lids.push(k => { for (let j = 0, n = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * .0268, tl = x * s * .075, lo = loY(x), y0 = (up ? lo + (upY(x) - lo) * k : lo) + tl, f = j < 1 ? 0 : (j - 1) / (M - 1), y = y0 + (FY - y0) * (j < 2 ? 0 : f), r = j ? R1 + (up ? .0007 : .0003) * (j == 1) : R - .0012, zb = Math.sqrt(Math.max(1e-6, r * r - x * x - y * y)), bl = Math.max(sm(.08, .95, f), sm(AW * .9, .0262, Math.abs(x))); P[n++] = x; P[n++] = y; const eb = Math.hypot(x / .0232, (y - tl) / .0122); B[n / 3 | 0] = sm(.3, .85, bl); let z = zb + (zAt(i, y) + .0004 - .0011 * sm(.86, 1, Math.max(f, Math.abs(x) / .0268)) - zb) * bl - (up ? .0011 * k * Math.exp(-(((f - .4) / .11) ** 2)) * sm(AW, AW * .6, Math.abs(x)) : 0); if (j && eb < 1) z = Math.max(z, Math.sqrt(R * R - x * x - y * y) + .0007); P[n++] = z }
          g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const nn = g.attributes.normal, h = .0268 * 2 / N; for (let j = 0, n = 0; j <= M; j++) for (let i = 0; i <= N; i++, n++) { const y = P[n * 3 + 1], i0 = Math.max(0, i - 1), i1 = Math.min(N, i + 1), v = V(-(zAt(i1, y) - zAt(i0, y)) / (h * (i1 - i0)), -(zAt(i, y + .0025) - zAt(i, y - .0025)) / .005, 1).normalize(), b = B[n]; v.lerp(V(nn.getX(n), nn.getY(n), nn.getZ(n)), 1 - b).normalize(); nn.setXYZ(n, v.x, v.y, v.z) } nn.needsUpdate = true })
      }
    }
    J.lids.forEach(f => f(1))
    // Helai pipih: dipakai untuk rambut dan alis.
    const S = { p: [], n: [], c: [], ix: [] }, strand = (pts, side, nor, w, col) => { const b = S.p.length / 3, L = pts.length; pts.forEach((q, i) => { const t = i / (L - 1), ww = w * (t < .75 ? 1 : 1 - (t - .75) * 3.4), sd = side[i]; for (const g of [-1, 1]) { S.p.push(q[0] + sd[0] * ww * g, q[1] + sd[1] * ww * g, q[2] + sd[2] * ww * g); S.n.push(...nor[i]); S.c.push(col.r, col.g, col.b) } if (i) { const k = b + i * 2; S.ix.push(k - 2, k - 1, k, k - 1, k + 1, k) } }) }
    // Rambut lurus hitam: poni rata di atas alis, pendek di sekitar telinga, menipis di tengkuk.
    const line = a => { const f = ang(a); return f < .98 ? .036 + .002 * Math.sin(a * 5 + 1) - .006 * sm(.5, .95, f) : f < 1.72 ? .03 - .046 * sm(.98, 1.2, f) + .05 * sm(1.3, 1.5, f) : .034 - .105 * sm(1.66, 2.1, f) }, ang = t => Math.abs(Math.atan2(Math.sin(t), Math.cos(t)))
    const base = C(HAIR), lit = C('#4a3a30'), thick = (a, t) => .0075 + .0065 * sm(0, .55, 1 - t) + .0045 * Math.max(0, Math.cos(a)) * sm(.35, .9, t) - .0055 * sm(1.4, 2.3, ang(a)) * sm(.6, 1, t)
    const hairAt = (a, t, end, th) => { const q0 = end * t; d.set(Math.sin(q0) * Math.sin(a), Math.cos(q0), Math.sin(q0) * Math.cos(a)); const q = face(d, 1), l = 1 + th / Math.hypot(...q); return [q[0] * l, q[1] * l, q[2] * l] }, endOf = y => Math.acos(clamp(y / (HY * 1.06), -.98, .98))
    { const p = [], c = [], ix = [], n = 120, m = 18; for (let j = 0; j <= m + 1; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, t = Math.min(1, j / m); p.push(...hairAt(a, t, endOf(line(a) + .007), j > m ? -.002 : thick(a, t) - .0025)); c.push(base.r * .8, base.g * .8, base.b * .8); if (i && j) { const w = n + 1, s = j * w + i; ix.push(s - w - 1, s - 1, s - w, s - w, s - 1, s) } } mesh(geo(p, c, ix), o, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 12, specular: '#0d0c0b', side: THREE.DoubleSide })) }
    for (let i = 0; i < 2700; i++) {
      const a0 = rnd() * Math.PI * 2, clump = Math.round(a0 * 14) / 14, fr = sm(1.1, .5, ang(a0)), t0 = i % 3 ? rnd() * .45 : rnd() * .8, end = endOf(line(a0) + .012 * (rnd() - .5) + .0045 * Math.sin(clump * 23) - .002 * fr), lay = rnd() * .0042, sw = (rnd() - .5) * .1 + .1 * fr, tl = (rnd() - .5) * .9, P = [], sd = [], nr = [], k = base.clone().lerp(lit, rnd() * rnd() * .9), L = 7
      for (let q = 0; q < L; q++) { const u = q / (L - 1), t = t0 + (1 - t0) * u, a = a0 + sw * t * t + (clump - a0) * .4 * t * t, h = hairAt(a, t, end, thick(a, t) + lay * (1 - .5 * u) - (q ? 0 : .003)); P.push(h); const co = Math.cos(a), si = Math.sin(a), l = Math.hypot(...h); sd.push([co, 0, -si]); const n = V(h[0] / l + co * tl * .5, h[1] / l, h[2] / l - si * tl * .5).normalize(); nr.push([n.x, n.y, n.z]) }
      strand(P, sd, nr, .0011 + rnd() * .001, k)
    }
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = rnd() * .018, x = Math.cos(a) * r, z = -.03 + Math.sin(a) * r, l = .02 + rnd() * .022, b = a + rnd() - .5, y = HY + .012; strand([0, .35, .7, 1].map(t => [x + Math.cos(b) * l * t * t, y + l * .62 * t - .012 * t * t * t, z + Math.sin(b) * l * t * t]), [0, 1, 2, 3].map(() => [-Math.sin(b), 0, Math.cos(b)]), [0, 1, 2, 3].map(() => [Math.cos(b) * .4, .9, Math.sin(b) * .4]), .0009, base) }
    const alis = C('#2a1b13'); for (const s of [-1, 1]) for (let i = 0; i < 130; i++) { const t = rnd(), x = .02 + t * .046, y = .0225 + .0062 * Math.sin(Math.PI * Math.min(1, t * .85 + .12)) - .0045 * sm(.65, 1, t) + (rnd() - .5) * .0055 * (1 - .65 * t), l = .0052, a = .75 - 1.0 * t + (rnd() - .5) * .25, q0 = on(s * x, y, .0006), q1 = on(s * (x + Math.cos(a) * l * .5), y + Math.sin(a) * l * .5, .0012), q2 = on(s * (x + Math.cos(a) * l), y + Math.sin(a) * l * .9, .0009); strand([q0, q1, q2], [0, 0, 0].map(() => [-Math.sin(a) * s, Math.cos(a), 0]), [0, 0, 0].map(() => [s * .3, .2, .93]), .00036, alis) }
    { const g = geo(S.p, S.c, S.ix); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.n, 3)); const m = J.helai = mesh(g, o, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 12, specular: '#4c4844', side: THREE.DoubleSide })); m.castShadow = false }
  }

  // ---- Gerak: tiap gaya memberi sudut sendi; perpindahannya diperhalus.
  const K = ['y', 'z', 'rx', 'ry', 'cx', 'cy', 'hx', 'hy', 'hz', 'aLx', 'aLz', 'aRx', 'aRz', 'fL', 'fR', 'lLx', 'lRx', 'lLz', 'lRz', 'kL', 'kR', 'sk', 'eye', 'aLy', 'aRy', 'fLz', 'fRz', 'wL', 'wR', 'ft', 'gL', 'gR', 'pL', 'pR', 'pk', 'oL', 'oR', 'bL', 'bR'], cur = Object.fromEntries(K.map(k => [k, 0])); cur.sk = cur.eye = 1
  let lid = 1, name = 'diam', T = 0, ph = 0, vel = 0
  const REST = { aLz: .14, aRz: .14, fL: .22, fR: .22, sk: 1, eye: 1, gL: .3, gR: .3 }, SIT = { ...REST, y: -.4, lLx: -1.45, lRx: -1.45, kL: 1.4, kR: 1.4, lLz: .1, lRz: .1, sk: .32 }
  // Anggota gerak dua ruas menuju titik (y, z) di depan tokoh: kaki [paha, lutut], tangan [bahu, siku].
  const kaki = (dy, dz) => { const d = clamp(Math.hypot(dy, dz), .09, .3985), c = Math.PI - Math.acos(clamp((.08 - d * d) / .08, -1, 1)); return [Math.atan2(-dz, -dy) - c / 2, c] }
  const tangan = (dy, dz) => { const u = .142, l = .195, d = clamp(Math.hypot(dy, dz), .1, .334), f = Math.PI - Math.acos(clamp((u * u + l * l - d * d) / (2 * u * l), -1, 1)); return [Math.atan2(-dz, -dy) + Math.acos(clamp((u * u + d * d - l * l) / (2 * u * d), -1, 1)), f] }
  // Lengan ke titik di ruang: dx ke arah luar bahu, dy, dz. Hasil: [bahu depan, siku, bahu samping].
  const lengan = (dx, dy, dz, l = .195) => { const u = .142, d = clamp(Math.hypot(dx, dy, dz), .1, u + l - .002), f = Math.PI - Math.acos(clamp((u * u + l * l - d * d) / (2 * u * l), -1, 1)), h = u + l * Math.cos(f), z = l * Math.sin(f), p = Math.asin(clamp(dx * d / Math.max(.01, Math.hypot(dx, dy, dz)) / Math.max(.05, h), -.95, .95)); const a = Math.atan2(dz, dy) - Math.atan2(z, -h * Math.cos(p)); return [Math.atan2(Math.sin(a), Math.cos(a)), f, p] }
  // Kedua tangan ke titik [dari bahu ke luar, tinggi dari lantai, ke depan], dengan badan condong cx dan pinggul turun y.
  // sL, sR: siku diputar keluar. Letak tangan tetap sama.
  // Bahu ikut terangkat saat tangan naik. pas: 1 bila titik tujuannya pergelangan, 0 bila tengah telapak.
  const raih2 = (L, R, y = 0, cx = 0, z = 0, sL = 0, sR = 0, pL = 0, pR = 0) => { const c = Math.cos(cx), s = Math.sin(cx), f = (q, w, pas) => { const dy = q[1] - (.49 + y + .258 * c), dz = q[2] - z - .258 * s, Y0 = dy * c + dz * s, Zz = -dy * s + dz * c, cw = Math.cos(w), sw = Math.sin(w), b = sm(.03, .28, Y0), Y = Y0 - .036 * b, X = q[0] + .012 * b, o = lengan(X * cw + Zz * sw, Y, -X * sw + Zz * cw, .195 - .057 * pas); o.push(b); return o }, a = f(L, sL, pL), b = f(R, sR, pR); return { bL: a[3], bR: b[3], aLx: a[0], fL: a[1], aLz: a[2], aLy: -sL, aRx: b[0], fR: b[1], aRz: b[2], aRy: sR } }
  // Bingkai dari titik telapak dan genggaman, relatif ke titik berdiri. w: seberapa kuat tangan mengikuti pegangan.
  function pijak({ kL, kR, tL, tR, w = 1, y = 0, cx = .1, hx = 0 }) {
    const [a, b] = kaki(kL[0] + .05 - .45 - y, kL[1]), [c, d] = kaki(kR[0] + .05 - .45 - y, kR[1]), t = raih2(tL, tR, y, cx), m = (p, q) => p + (q - p) * w
    return { ...REST, gL: .3 + .55 * w, gR: .3 + .55 * w, y, cx, hx, lLx: a, kL: b, lRx: c, kR: d, aLx: m(0, t.aLx), fL: m(.22, t.fL), aRx: m(0, t.aRx), fR: m(.22, t.fR), aLz: m(.14, t.aLz), aRz: m(.14, t.aRz), sk: 1 - .35 * sm(.5, 1.2, Math.max(-a, -c)) }
  }
  // ---- Sikap: telapak kaki, pinggul, dan tangan ditentukan sebagai titik nyata, lalu sendinya dihitung.
  // hy, hz: pinggul. aL, aR: mata kaki [tinggi, depan]. pL, pR: kemiringan telapak kaki. tL, tR: tangan [ke luar bahu, tinggi, depan]. qL, qR: arah telapak tangan.
  const TEGAK = { hy: .47, hz: 0, cx: 0, hx: .26, hw: 0, aL: [.05, 0], aR: [.05, 0], pL: 0, pR: 0, tL: [.035, .425, .025], tR: [.035, .425, .025], sL: 0, sR: 0, g: .3, gR: .3, w: 0, dagu: 0, pasL: 0, pasR: 0 }
  const TANAH = { aL: [.085, -.02], aR: [.085, -.02], pL: 1.2, pR: 1.2, g: .06, gR: .06, w: 1, qL: 'lantai', qR: 'lantai' }
  const SIKAP = {
    tegak: TEGAK,
    sTakbir: { ...TEGAK, hx: .1, tL: [.015, .885, .085], tR: [.015, .885, .085], g: .04, gR: .04, w: 1, qL: 'kiblat', qR: 'kiblat' },
    sSedekap: { ...TEGAK, hx: .3, tL: [-.135, .625, .19], tR: [-.15, .642, .222], sL: .75, sR: .75, g: .12, gR: .42, w: 1, qL: 'perut', qR: 'perut' },
    sRukuk: { ...TEGAK, hz: -.075, cx: 1.44, hx: -.1, tL: [-.058, .262, .068], tR: [-.058, .262, .068], g: .3, gR: .3, w: 1, qL: 'lutut', qR: 'lutut' },
    sItidal: { ...TEGAK, hx: .2 },
    // Turun sujud: tangan menyentuh sajadah lebih dulu, lalu lutut, lalu dahi. Naiknya kebalikannya.
    sTangan: { ...TANAH, hy: .315, hz: -.01, cx: 1.72, hx: -.35, aL: [.062, -.008], aR: [.062, -.008], pL: .32, pR: .32, tL: [.045, .03, .455], tR: [.045, .03, .455] },
    sLutut: { ...TANAH, hy: .272, hz: .135, cx: 1.7, hx: -.3, tL: [.045, .03, .46], tR: [.045, .03, .46] },
    sSujud: { ...TANAH, hy: .27, hz: .135, cx: 2.06, hx: -.3, tL: [.055, .03, .465], tR: [.055, .03, .465], sL: .25, sR: .25 },
    sDuduk: { ...TANAH, hy: .182, hz: .022, cx: .05, hx: .3, aL: [.05, -.03], pL: 2.75, tL: [-.05, .192, .145], tR: [-.05, .192, .145], g: .1, gR: .1, qL: 'paha', qR: 'paha' },
    // Bangkit dari sujud bertumpu pada kepalan tangan.
    sKepal: { ...TANAH, hy: .272, hz: .12, cx: 1.55, hx: -.25, tL: [.03, .066, .4], tR: [.03, .066, .4], g: 1, gR: 1, qL: 'kepal', qR: 'kepal' },
    sBangkit: { ...TANAH, hy: .33, hz: .02, cx: 1.5, hx: -.25, aL: [.066, -.012], aR: [.066, -.012], pL: .4, pR: .4, tL: [.03, .07, .38], tR: [.03, .07, .38], g: 1, gR: 1, qL: 'kepal', qR: 'kepal' },
    // Melepas dan memakai sepatu, menaruh keranjang, dan wudu. Titik tangan dan kakinya diatur per langkah.
    copot: { ...TEGAK, hy: .235, hz: -.075, cx: 1.05, hx: .1, tL: [.0, .2, .14], tR: [.0, .2, .14], gR: .6, w: 0 },
    taruh: { ...TEGAK, hy: .27, hz: -.06, cx: .95, hx: .05, tR: [.0, .21, .12], w: 0 },
    air: { ...TEGAK, hx: .36, cx: .16, sL: .4, sR: .4, w: .85, g: .2, gR: .2, qL: 'apit', qR: 'apit' }, tadah: { ...TEGAK, hx: .34, cx: .16, sL: .4, sR: .4, w: .9, g: .38, gR: .38, qL: 'tadah', qR: 'tadah' }, usap: { ...TEGAK, hx: .2, w: .9, g: .16, gR: .16, qL: 'muka', qR: 'muka' }, kepala: { ...TEGAK, hx: .32, w: .8, g: .14, gR: .14, qL: 'lantai', qR: 'lantai' }, telinga: { ...TEGAK, hx: .15, w: .9, g: .4, gR: .4, qL: 'telinga', qR: 'telinga' },
    basuhKaki: { ...TEGAK, hy: .325, hz: -.11, cx: 1.12, hx: .05, w: .5, qL: 'paha', qR: 'paha', g: .5, gR: .5 },
    // Menggelar sajadah, mengambil dari saku, dan melepas sepatu.
    saku: { ...TEGAK, hx: .35, hw: -.3, tL: [.02, .5, .1], tR: [.02, .462, .098], gR: .5, w: 0 },
    pegang: { ...TEGAK, hx: .4, tL: [-.045, .6, .225], tR: [-.045, .6, .225], g: .55, gR: .55, w: 1, qL: 'apit', qR: 'apit' },
    jongkok: { ...TANAH, hy: .24, hz: -.055, cx: .95, hx: .1, aL: [.066, -.02], aR: [.066, -.02], pL: .42, pR: .42, tL: [.01, .045, .19], tR: [.01, .045, .19] },
    dorong: { ...TANAH, hy: .275, hz: .0, cx: 1.5, hx: -.1, aL: [.066, -.02], aR: [.066, -.02], pL: .42, pR: .42, tL: [.02, .04, .44], tR: [.02, .04, .44] },
    sepatu: { ...TANAH, hy: .24, hz: -.05, cx: 1.05, hx: .15, aL: [.06, -.015], aR: [.06, -.015], pL: .3, pR: .3, tL: [-.02, .085, .11], tR: [-.02, .085, .11], g: .6, gR: .6, w: .5 } }
  SIKAP.sKanan = { ...SIKAP.sDuduk, hw: -1.2, hx: .12 }; SIKAP.sKiri = { ...SIKAP.sDuduk, hw: 1.2, hx: .12 }
  // Titik dan arah telapak yang menempel di permukaan kepala, mengikuti kemiringan leher.
  // s: 1 kiri, -1 kanan. d: arah di kepala [ke luar, atas, depan]. jr: arah jari di kepala. Hasil: titik pergelangan dan arah telapak.
  const diKepala = (s, d, jr, { cx = 0, hx = 0, y = 0, lift = 0, rambut = 1 } = {}) => {
    const l = Math.hypot(...d), D = [s * d[0] / l, d[1] / l, d[2] / l], A = [.0935 + .012 * rambut, .117 + .013 * rambut, .106 + .01 * rambut], p = D.map((v, i) => v * A[i]); let n = D.map((v, i) => v / A[i]); const ln = Math.hypot(...n); n = n.map(v => v / ln)
    const F = [s * jr[0], jr[1], jr[2]], t = F[0] * n[0] + F[1] * n[1] + F[2] * n[2]; let f = F.map((v, i) => v - n[i] * t); const lf = Math.hypot(...f) || 1; f = f.map(v => v / lf); const a = cx + hx, c = Math.cos(a), q = Math.sin(a), rot = v => [v[0], v[1] * c - v[2] * q, v[1] * q + v[2] * c], N = rot(n), J1 = rot(f)
    const C = rot([0, .104, .012]), g = [0, .352 * Math.cos(cx) - .008 * Math.sin(cx), .352 * Math.sin(cx) + .008 * Math.cos(cx)], O = rot(p), T = [0, 1, 2].map(i => C[i] + g[i] + O[i] + N[i] * (.0165 + lift) - J1[i] * .03); T[1] += .49 + y; return { t: [s * T[0] - .118, T[1], T[2]], q: [N.map(v => v * s), J1.map(v => -v)] } }
  const mix = (a, b, t) => Array.isArray(a) && typeof a[0] == 'number' ? a.map((v, i) => v + (b[i] - v) * t) : typeof a == 'number' ? a + (b - a) * t : t > .35 ? b : a
  let skA = TEGAK, skB = TEGAK, skN = '', skT = 1, skD = 1, skC = { ...TEGAK }
  // Pindah ke sikap baru selama d detik.
  const sikap = (n, d = .8, ov) => { if (n == skN) { if (ov) Object.assign(skB, ov); return } skA = { qL: 'lantai', qR: 'lantai', ...skC }; skB = { qL: skA.qL, qR: skA.qR, ...SIKAP[n], ...ov }; skN = n; skT = 0; skD = d }
  const bingkaiSikap = dt => { skT = Math.min(1, skT + dt * Hero.laju / skD); const u = skT * skT * (3 - 2 * skT); for (const k in skB) skC[k] = mix(skA[k] ?? skB[k], skB[k], u); const q = skC, a = kaki(q.aL[0] - q.hy + .02, q.aL[1] - q.hz), b = kaki(q.aR[0] - q.hy + .02, q.aR[1] - q.hz), y = q.hy - .47; Hero.telapak.L = { q: q.qL }; Hero.telapak.R = { q: q.qR }
    return { ...REST, y, z: q.hz, cx: q.cx, hx: q.hx, hy: q.hw, lLx: a[0], kL: a[1], lRx: b[0], kR: b[1], lLz: .03, lRz: .03, pL: q.pL, pR: q.pR, pk: 1, gL: q.g, gR: q.gR, oL: q.w, oR: q.w, ...raih2(q.tL, q.tR, y, q.cx, q.hz, q.sL || 0, q.sR || 0, q.pasL || 0, q.pasR || 0) } }
  // Arah telapak tangan [sumbu x, sumbu y] di koordinat tokoh; jari ke arah -y, telapak ke arah -s·x.
  const ARAH = { lantai: s => [[0, s, 0], [0, 0, -1]], paha: s => [[0, s * .94, s * .34], [0, .34, -.94]], perut: s => [[0, 0, s], [s, .12, 0]], kiblat: s => [[0, 0, -s], [0, -1, 0]], lutut: s => [[0, 0, s], [0, 1, 0]], apit: s => [[s, 0, 0], [0, 0, -1]], kepal: s => [[0, .15, s], [0, 1, -.15 * s]], tadah: s => [[0, -s, 0], [0, 0, -1]], muka: s => [[0, 0, s], [0, -1, 0]], telinga: () => [[1, 0, 0], [0, -1, 0]], tekan: s => [[0, s, 0], [-s, 0, -.5]] }
  // Kerja dengan benda nyata: Hero.kerja = { L, R (titik genggam di koordinat induk), dL, dR (arah benda), cx, hx, hw, gL, gR, duduk }.
  const kerja = () => { const k = Hero.kerja, b = k.duduk ? SIT : REST, P = root.position, a = root.rotation.y, lok = (p, s) => { const x = p[0] - P.x, z = p[2] - P.z; return [s * (x * Math.cos(a) - z * Math.sin(a)) - .118, p[1] - P.y, x * Math.sin(a) + z * Math.cos(a)] }, ar = d => d && [d[0] * Math.cos(a) - d[2] * Math.sin(a), d[1], d[0] * Math.sin(a) + d[2] * Math.cos(a)]
    Hero.telapak.L = k.dL ? { d: ar(k.dL) } : { q: k.qL || 'lantai' }; Hero.telapak.R = k.dR ? { d: ar(k.dR) } : { q: k.qR || 'lantai' }; const y = k.y ?? (b.y || 0); return { ...b, y, cx: k.cx || 0, hx: k.hx || 0, hy: k.hw || 0, gL: k.gL ?? .3, gR: k.gR ?? .3, oL: k.dL || k.qL ? 1 : 0, oR: k.dR || k.qR ? 1 : 0, ...raih2(lok(k.L, 1), lok(k.R, -1), y, k.cx || 0, 0, k.sL || 0, k.sR || 0), ...(k.langkah ? { lLx: -.3 * Math.sin(k.langkah), lRx: .3 * Math.sin(k.langkah), kL: .12 + .45 * Math.max(0, Math.cos(k.langkah)), kR: .12 + .45 * Math.max(0, -Math.cos(k.langkah)) } : {}), ...(k.sendi || {}) } }
  const JUNTAI = () => ({ ...SIT, kL: 1.16 + .16 * Math.sin(T * 1.7), kR: 1.16 - .16 * Math.sin(T * 1.7) })
  const BAWA = () => { Hero.telapak.L = { q: 'apit' }; Hero.telapak.R = { q: 'apit' }; return { oL: 1, oR: 1, gL: .5, gR: .5, ...raih2([-.045, .6, .225], [-.045, .6, .225]) } }
  let sikapF = { ...REST }
  const POSE = {
    skrip: () => Hero.frame, sikap: () => sikapF,
    juntai: () => ({ ...JUNTAI(), aLx: -.5, aRx: -.5, fL: .5, fR: .5, hy: .28 * Math.sin(T * .5) }),
    mancing: () => { const g = Hero.genggam, d = [0, g[2] - g[0], g[3] - g[1]]; Hero.telapak.L = { d }; Hero.telapak.R = { d }; return { ...(Hero.berdiri ? REST : JUNTAI()), gL: .92, gR: .92, oL: 1, oR: 1, ...raih2([-.118, g[2], g[3]], [-.078, g[0], g[1]], Hero.berdiri ? 0 : -.4), hx: .06 } },
    kerja,
    wudu: () => { const p = T % 4.5; return p < 1.5 ? { ...REST, ...raih2([-.09 + .015 * Math.sin(T * 12), .7, .27], [-.09 - .015 * Math.sin(T * 12), .7, .27], 0, .1), hx: .3, cx: .1 } : p < 3 ? { ...REST, ...raih2([-.075, .9 + .02 * Math.sin(T * 9), .17], [-.075, .9 + .02 * Math.sin(T * 9), .17], 0, .1), hx: .28, cx: .1 } : { ...REST, aLx: -.75, fL: 1.25, aLy: -.5, ...(({ aRx, fR, aRz }) => ({ aRx, fR, aRz }))(raih2([0, 0, 0], [-.17, .72 + .04 * Math.sin(T * 9), .2], 0, .1)), hx: .3, cx: .1 } },
    minum0: () => { const s = Hero.teguk; return { ...SIT, ...raih2([-.02, .27, .24], [.07 - .15 * s, .3 + .19 * s, .25 - .065 * s], -.4, .04), cx: .04, hx: .12 - .32 * s } },
    petik: () => ({ ...REST, gL: .5, gR: .65, y: -.17, cx: .62, lLx: -.95, lRx: -.95, kL: 1.88, kR: 1.88, aLx: -.75, aRx: -1.05 + .12 * Math.sin(T * 9), fL: .35, fR: .2, aLz: .02, aRz: 0, hx: -.1, sk: .8 }),
    raih: () => ({ ...REST, gR: .5, aRx: -2.75 + .08 * Math.sin(T * 9), aRz: .05, fR: .12, aLx: -.3, fL: .5, hx: -.38, y: .006 }),
    diam: () => ({ ...REST, ...(Hero.bawa ? BAWA() : {}), hy: .3 * Math.sin(T * .6), hx: .04 * Math.sin(T * .9), cy: .05 * Math.sin(T * .6), y: .003 * Math.sin(T * 2.4) }),
    jalan: () => { const s = Math.sin(ph), r = clamp((vel - 1.4) / 1.4, 0, 1), A = .5 + .35 * r; return { ...REST, ...(Hero.bawa ? BAWA() : {}), lLx: -s * A, lRx: s * A, kL: .12 + Math.max(0, Math.cos(ph)) * (.7 + .5 * r), kR: .12 + Math.max(0, -Math.cos(ph)) * (.7 + .5 * r), ...(Hero.bawa ? {} : { aLx: s * A * .9, aRx: -s * A * .9, fL: .3 + r, fR: .3 + r }), cx: .06 + .13 * r, hx: -.05 - .08 * r, y: Math.abs(Math.cos(ph)) * (.014 + .02 * r) - .012, cy: .08 * s, sk: 1 } },
    // Melambai: siku di samping, lengan bawah tegak mengayun kiri kanan, telapak menghadap ke depan.
    lambai: () => ({ ...REST, aRz: 1.12, aRx: -.12, fR: .1, fRz: 1.72 + .42 * Math.sin(T * 7.5), wR: -Math.PI / 2, gR: .06, hz: -.06 + .02 * Math.sin(T * 7.5), hy: -.05 }),
    tunjuk: () => ({ ...REST, aLx: -1.55, aLz: .25, fL: .05, hy: .12, cy: .1 }),
    hangat: () => ({ ...REST, aLx: -1.05, aRx: -1.05, aLz: .02, aRz: .02, fL: .35 + .05 * Math.sin(T * 3), fR: .35 + .05 * Math.sin(T * 3 + 1), cx: .08, hx: .1 }),
    duduk: () => ({ ...SIT, aLx: -.55, aRx: -.55, fL: .55, fR: .55, hy: .28 * Math.sin(T * .5), kL: 1.35 + .22 * Math.sin(T * 1.7), kR: 1.35 - .22 * Math.sin(T * 1.7) }),
    setir: () => ({ ...SIT, gL: .92, gR: .92, aLx: -1.12, aRx: -1.12, aLz: -.02, aRz: -.02, fL: .3 - .3 * Hero.steer, fR: .3 + .3 * Hero.steer, hy: .3 * Hero.steer + .08 * Math.sin(T * .8), hz: -.08 * Hero.steer }),
    masak: () => ({ ...REST, aRx: -1.28 + .1 * Math.sin(T * 5), aRz: -.02 + .1 * Math.cos(T * 5), fR: .35, aLx: -.75, fL: .75, hx: .12, cx: .06 }),
    makan: () => { const s = .5 + .5 * Math.sin(T * 4.2); return { ...SIT, aRx: -.75 - .5 * s, aRz: -.4 * s, fR: .85 + .8 * s, aLx: -.75, fL: .6, hx: .16 - .06 * s, cx: .08 + .08 * s } },
    cuci: () => ({ ...REST, aLx: -1.1, aRx: -1.1, aLz: -.14, aRz: -.14, fL: .3 + .08 * Math.sin(T * 11), fR: .3 - .08 * Math.sin(T * 11), hx: .22, cx: .1 }),
    sikat: () => ({ ...REST, gR: .95, aRx: -1.2, aRz: -.2 + .025 * Math.sin(T * 14), fR: 1.8 + .02 * Math.sin(T * 14), aLx: -.6, fL: .5, hx: .05, hz: .05 * Math.sin(T * 1.4) }),
    panjat: () => { const s = Math.sin(T * 7); return { ...REST, aLx: -2.1 + .5 * s, aRx: -2.1 - .5 * s, fL: .5, fR: .5, lLx: -.7 - .5 * s, lRx: -.7 + .5 * s, kL: 1 + .4 * s, kR: 1 - .4 * s, hx: -.15, sk: .8 } },
    baring: () => ({ ...REST, rx: -Math.PI / 2, aLz: .3, aRz: .3, hy: .22 * Math.sin(T * .5), kL: .1, kR: .1 }),
    // Gaya katak: tangan menyapu keluar lalu merapat, kaki menekuk lalu menendang. Hero.fase: putaran gerak.
    renang: () => { const p = Hero.fase % 1, kun = [[0, [-.075, 1.06, .07]], [.12, [-.05, 1.05, .08]], [.32, [.2, .92, .1]], [.5, [.13, .7, .2]], [.62, [-.055, .66, .18]], [.86, [-.075, 1.05, .08]], [1, [-.075, 1.06, .07]]]; let i = 1; while (kun[i][0] < p) i++; const [a, A] = kun[i - 1], [b, B] = kun[i], u = sm(0, 1, (p - a) / (b - a)), h = A.map((v, j) => v + (B[j] - v) * u), f = sm(.4, .66, p) * (1 - sm(.68, .9, p)), t = .42 * sm(.62, .74, p) * (1 - sm(.78, .97, p))
      return { ...REST, rx: Hero.miring, cx: -.12, hx: Hero.menyelam ? -.35 : -.95, ...raih2(h, h, 0, -.12), lLx: -1.05 * f, lRx: -1.05 * f, kL: .08 + 1.9 * f, kR: .08 + 1.9 * f, lLz: .04 + .62 * f + t, lRz: .04 + .62 * f + t, ft: .75 * (1 - f), gL: .06, gR: .06, sk: 1 } },
    apung: () => { const s = Math.sin(T * 2.6), q = Math.cos(T * 2.6), a = [.15 + .05 * s, .7, .17 + .07 * q]; return { ...REST, rx: Hero.miring, cx: 0, hx: -.1, ...raih2(a, a), lLx: -.55 - .35 * s, lRx: -.55 + .35 * s, kL: .85 + .4 * q, kR: .85 - .4 * q, lLz: .22, lRz: .22, ft: .35, gL: .08, gR: .08 } },
    tidur: () => ({ ...REST, rx: -Math.PI / 2, aLz: .12, aRz: .12, fL: .1, fR: .1, hy: .35, eye: .08, cx: .012 * Math.sin(T * 1.5) }) }
  function pose(n) { if (POSE[n]) name = n }
  // Pergelangan diputar agar telapak menghadap arah yang benar, atau genggaman searah benda yang dipegang.
  let hemat = 0; const V0 = V(), Va = V(), Vb = V(), Vc = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), m0 = new THREE.Matrix4(), m1 = new THREE.Matrix4(), simpan = {}
  const dalamTokoh = o => { m0.identity(); for (let q = o; q && q != root; q = q.parent) { q.updateMatrix(); m0.premultiply(q.matrix) } return m0 }
  function pergelangan(n, s, w, dt) {
    const h = J['hand' + n], t = Hero.telapak[n]; if (w < .01) return; dalamTokoh(J['fore' + n]); q0.setFromRotationMatrix(m0)
    if (t.d) { Vc.set(...t.d).normalize(); Va.set(0, -1, 0).applyQuaternion(q0); Vb.copy(Va).addScaledVector(Vc, -Va.dot(Vc)); if (Vb.lengthSq() < .02) return; Vb.normalize().negate(); Va.crossVectors(Vb, Vc) } else { const [x, y] = typeof t.q == 'string' ? ARAH[t.q](s) : t.q; Va.set(...x).normalize(); Vb.set(...y); Vb.addScaledVector(Va, -Vb.dot(Va)).normalize(); Vc.crossVectors(Va, Vb) }
    m1.makeBasis(Va, Vb, Vc); q1.setFromRotationMatrix(m1).premultiply(q0.invert()); const e = simpan[n] || (simpan[n] = q1.clone()); e.slerp(q1, 1 - Math.exp(-dt * 14)); h.quaternion.slerp(e, Math.min(1, w))
  }
  // Tangan yang harus benar-benar memegang sesuatu: bahu dan siku dihitung ulang supaya kepalan tepat di titik p (koordinat induk tokoh).
  // Jarak pergelangan ke titik genggam, disimpan sesudah pergelangan diputar dan dipakai di bingkai berikutnya.
  const simpanGenggam = n => { const T = TPT[n], k = n == 'L' ? -1 : 1; if (T.w <= 0 && !Hero.tepat[n]) return; dalamTokoh(J['hand' + n]); Pa.set(0, 0, 0).applyMatrix4(m0); if (T.j == 2) Pb.set(Hero.GB[0] * k, Hero.GB[1], 0); else if (T.j) Pb.set(.026 * k, -.07, .012); else Pb.set(.02 * k, -.052, 0); T.o.copy(Pb.applyMatrix4(m0).sub(Pa)) }
  // Hero.tepat[n] = { p, jepit, on }, diisi ulang setiap bingkai; kalau tidak diisi, tangan kembali perlahan ke sikap biasa.
  const TPT = { L: { w: 0, p: V(), o: V() }, R: { w: 0, p: V(), o: V() } }, Pa = V(), Pb = V(), Pc = V(), Pd = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion()
  function lenganTepat(n, dt) { const T = TPT[n], t = Hero.tepat[n], s = n == 'L' ? 1 : -1; if (t) { T.p.set(...t.p); } T.w += ((t ? t.w ?? 1 : 0) - T.w) * (1 - Math.exp(-dt * (t ? 16 : 9))); Hero.tepat[n] = null; if (T.w < .01) { T.w = 0; return }
    if (t) T.j = t.jepit; const a = J['arm' + n], f = J['fore' + n]
    Pc.copy(T.p).sub(root.position).applyQuaternion(qa.copy(root.quaternion).invert()).sub(T.o); dalamTokoh(a.parent); m1.copy(m0).invert(); Pc.applyMatrix4(m1).sub(a.position)
    const l1 = .142, l2 = .138, d = clamp(Pc.length(), .09, l1 + l2 - .002), fl = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1)); Pc.normalize(); Pa.set(0, -(l1 + l2 * Math.cos(fl)), l2 * Math.sin(fl)).normalize(); qa.setFromUnitVectors(Pa, Pc)
    // Siku ke luar dan ke bawah.
    Pb.set(0, -1, 0).applyQuaternion(qa); Pb.addScaledVector(Pc, -Pb.dot(Pc)); Pd.set(s * .55, -1, -.35); Pd.addScaledVector(Pc, -Pd.dot(Pc)); if (Pb.lengthSq() > 1e-6 && Pd.lengthSq() > 1e-4) { Pb.normalize(); Pd.normalize(); const sd = Pa.crossVectors(Pb, Pd).dot(Pc); qb.setFromAxisAngle(Pc, Math.atan2(sd, Pb.dot(Pd))); qa.premultiply(qb) }
    a.quaternion.slerp(qa, T.w); f.quaternion.slerp(qb.setFromAxisAngle(Pd.set(1, 0, 0), -fl), T.w) }
  // Saat berjalan, kaki tumpuan selalu tepat di tanah: pinggul naik turun mengikuti telapak yang paling rendah.
  let tpk = 0; const tapakkan = dt => { let m = 0; if (name == 'jalan' && !Hero.loncat) { m = 9; for (const g of J.sepatu) { dalamTokoh(g); for (const z of [-.045, .1]) m = Math.min(m, V0.set(0, .002, z).applyMatrix4(m0).y) } m = clamp(m, -.08, .14) } tpk += (m - tpk) * (1 - Math.exp(-dt * (name == 'jalan' ? 160 : 12))); if (Math.abs(tpk) > 1e-4) J.hip.position.y -= tpk }
  const taruhLipat = () => { dalamTokoh(J.handL); Va.set(-.018, -.05, 0).applyMatrix4(m0); dalamTokoh(J.handR); Vb.set(.018, -.05, 0).applyMatrix4(m0); if (Hero.lipat == 'saku') Va.copy(Vb).x += .02; Va.lerp(Vb, .5); dalamTokoh(J.body); m0.copy(m0).invert(); J.lipat.position.copy(Va.applyMatrix4(m0)); const k = Hero.lipat == 'saku' ? .72 : 1; J.lipat.scale.set(k, k, k) }
  // ---- Kain: jaket, lengan, dan celana mengikuti badan, bukan kulit keras.
  let goyX = 0, goyZ = 0, vx = 0, vz = 0; const lalu = V(), kini = V()
  // Leher, kerah, dan tudung mengikuti anggukan kepala: makin ke atas makin ikut.
  const qk = new THREE.Quaternion(), ql = new THREE.Quaternion(), pl = V(), PL = V(0, .345, .006); let lkh = ''
  function leher() { const c = cur, k = [c.hx, c.hy, c.hz].map(v => v.toFixed(3)).join(); if (k == lkh) return; lkh = k; qk.setFromEuler(J.head.rotation)
    for (const e of J.leher) { const [m, w] = e, a = m.geometry.attributes.position, r = e[2] || (e[2] = a.array.slice()), p = a.array; for (let i = 0; i < p.length; i += 3) { const u = w * sm(w == 1 ? .27 : .24, w == 1 ? .365 : .34, r[i + 1]); ql.identity().slerp(qk, u); pl.set(r[i], r[i + 1], r[i + 2]).sub(PL).applyQuaternion(ql).add(PL); p[i] = pl.x; p[i + 1] = pl.y; p[i + 2] = pl.z } a.needsUpdate = true; m.geometry.computeVertexNormals() } }
  // Lengan baju dan celana dibentuk ulang di sepanjang tulangnya, membulat di bahu, siku, panggul, dan lutut.
  const Ra = V(), Rs = V(), Re = V(), Rw = V(), Rd = V(), Rq = new THREE.Quaternion()
  function selangKain(e) {
    if (e.biasa ? Hero.pakaian != 'biasa' : Hero.pakaian != 'renang') return; const { n, s, L } = e
    if (e.tangan) { const a = J['arm' + n], f = J['fore' + n], b = cur['b' + n]; Rs.copy(a.position); Ra.set(s * .066, .262 + .02 * b, -.002); Re.set(0, -.142, 0).applyQuaternion(a.quaternion).add(Rs); Rq.copy(a.quaternion).multiply(f.quaternion); Rw.set(0, -.138, 0).applyQuaternion(Rq).add(Re); Rd.set(0, 0, 1); Tubuh.lekuk(L, Ra, Rs, Re, Rw, Rd, { gulung: Hero.gulung['a' + n] * (e.biasa ? 1 : 0), gulungS: .168, jatuh: e.biasa ? .1 : 0 }) }
    else { const l = J['leg' + n], k = J['knee' + n]; Rs.copy(l.position); Ra.set(s * .053, .04, 0); Re.set(0, -.2, 0).applyQuaternion(l.quaternion).add(Rs); Rq.copy(l.quaternion).multiply(k.quaternion); Rw.set(0, -.2, 0).applyQuaternion(Rq).add(Re); Rd.set(0, 0, 1); Tubuh.lekuk(L, Ra, Rs, Re, Rw, Rd, { gulung: Hero.gulung['k' + n] * (e.biasa ? 1 : 0), gulungS: .298, jatuh: e.biasa ? .05 : 0 }) }
  }
  const ujungAnggota = () => { // kapsul [a, b, jari-jari] di koordinat dada: lengan bawah, tangan, dan paha
    dalamTokoh(J.chest); const inv = m1.copy(m0).invert().clone(), l = [], t = (j, x, y, z) => { dalamTokoh(j); return V(x, y, z).applyMatrix4(m0).applyMatrix4(inv) }
    for (const n of ['L', 'R']) { const e = t(J['fore' + n], 0, 0, 0), h = t(J['hand' + n], 0, 0, 0), f = t(J['hand' + n], 0, -.07, 0); const b = t(J['arm' + n], 0, -.055, 0); l.push([b, e, .05, 0, .03], [e, h, .05, 0, .045], [h, f, .03, 0, .06]); l.unshift([t(J['leg' + n], 0, 0, 0), t(J['knee' + n], 0, 0, 0), .071, 1]) } return l }
  function kain(dt) {
    if (Hero.pakaian == 'renang') return; const K0 = J.kain, p = K0.m.geometry.attributes.position.array, r = K0.p0, c = cur, caps = ujungAnggota(), cx = Math.max(-.4, c.cx), pasang = K0.siap ? 1 - Math.exp(-dt * 15) : 1; K0.siap = 1
    root.getWorldPosition(kini); if (dt > 0 && kini.distanceTo(lalu) < .5) { const gx = (kini.x - lalu.x) / dt, gz = (kini.z - lalu.z) / dt, a = root.rotation.y, lx = gx * Math.cos(a) - gz * Math.sin(a), lz = gx * Math.sin(a) + gz * Math.cos(a); vx += (-lx * .028 - goyX) * 60 * dt - vx * 7 * dt; vz += (-lz * .028 + .006 * Math.sin(ph * 2) * Math.min(1, vel) - goyZ) * 60 * dt - vz * 7 * dt; goyX = clamp(goyX + vx * dt, -.05, .05); goyZ = clamp(goyZ + vz * dt, -.05, .05) } lalu.copy(kini)
    const cc = Math.cos(c.cx), sc = Math.sin(c.cx), y0 = .49 + c.y, tegak = Math.abs(c.rx) < .2, sit = sm(.6, 1.25, Math.max(-c.lLx, -c.lRx)) * (c.y < -.33 && c.pk < .5 ? 1 : 0)
    for (let i = 0; i < p.length; i += 3) {
      let x = r[i], y = r[i + 1], z = r[i + 2]; const k = sm(.09, -.07, y), h = sm(.02, -.15, y)
      if (k > 0) { // bagian bawah jaket jatuh mengikuti pinggul dan paha, tidak ikut kaku dengan dada
        const pa = c.lLx * sm(-.03, .03, x) + c.lRx * sm(.03, -.03, x), dpn = sm(-.03, .06, z), lp = sm(.75, 1.05, -pa) * (Math.abs(cx) < .5 ? 1 : 0), A = k * (-cx * .93 + Math.min(0, pa) * (.86 - .5 * lp) * dpn * sm(.03, -.05, y)); x += Math.sign(x) * .062 * lp * dpn * h * (1 - sm(.09, .15, Math.abs(x))); if (sit) y *= 1 - .72 * sit * h * (1 - dpn)
        const yy = y - .045, co = Math.cos(A), si = Math.sin(A); y = .045 + yy * co - z * si; z = yy * si + z * co; x += goyX * h * h; z += goyZ * h * h
      }
      for (const [a, b, R, paha, mk] of caps) { if (paha ? r[i + 1] > .06 : r[i + 1] > .27) continue; const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, l2 = ux * ux + uy * uy + uz * uz, t = clamp(((x - a.x) * ux + (y - a.y) * uy + (z - a.z) * uz) / l2, 0, 1), dx = x - a.x - ux * t, dy = y - a.y - uy * t, dz = z - a.z - uz * t, d = Math.hypot(dx, dy, dz); if (d >= R || d < 1e-4) continue
        if (paha) { const q = (R - d) / d; x += dx * q; y += dy * q; z += dz * q } else if (r[i + 1] < .07 && r[i + 2] > 0 && Math.min(c.lLx, c.lRx) < -.75 && Math.abs(cx) < .6) { const s = Math.min(.1, dy + Math.sqrt(Math.max(0, dy * dy + R * R - d * d))); y -= s } else { const l = Math.hypot(x, z) || 1, ix = -x / l, iz = -z / l, b2 = dx * ix + dz * iz, s = Math.min(mk, -b2 + Math.sqrt(Math.max(0, b2 * b2 + R * R - d * d))); x += ix * s; z += iz * s } } // lengan menekan kain ke arah badan
      if (tegak && c.pk > .5) { const t = y0 + y * cc - z * sc - .012; if (t < 0) { y -= t * cc; z += t * sc } }
      p[i] += (x - p[i]) * pasang; p[i + 1] += (y - p[i + 1]) * pasang; p[i + 2] += (z - p[i + 2]) * pasang
    }
    // Haluskan sedikit supaya lekukannya landai seperti kain berisi.
    const n = K0.n, R = K0.r, D = K0.d || (K0.d = new Float32Array(p.length)); for (let i = 0; i < p.length; i++) D[i] = p[i] - r[i]; for (let j = 1; j < R - 1; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 3, L = (i ? o - 3 : o), Q = (i < n - 1 ? o + 3 : o); for (let q = 0; q < 3; q++) p[o + q] = r[o + q] + D[o + q] * .5 + (D[L + q] + D[Q + q] + D[o - n * 3 + q] + D[o + n * 3 + q]) * .125 }
    K0.m.geometry.attributes.position.needsUpdate = true; K0.m.geometry.computeVertexNormals()
    for (const { g, p: a, ix } of K0.ikut) { const o = g.attributes.position.array; for (let i = 0, j = 0; i < o.length; i += 3, j++) { const b = ix[j]; o[i] = a[i] + p[b] - r[b]; o[i + 1] = a[i + 1] + p[b + 1] - r[b + 1]; o[i + 2] = a[i + 2] + p[b + 2] - r[b + 2] } g.attributes.position.needsUpdate = true; if (o.length < 3000) g.computeVertexNormals() }
  }
  function tick(dt) { Hero.detik++;
    T += dt; ph += dt * (vel * 3.1 + 2.4); if (name == 'sikap') sikapF = bingkaiSikap(dt); else { skC = { ...TEGAK }; skN = '' } const t = POSE[name](), k = 1 - Math.exp(-dt * (name == 'skrip' || name == 'sikap' ? 34 : name == 'jalan' ? 16 : name == 'kerja' ? (Hero.kerja.cepat ? 45 : 13) : 9)); for (const q of K) cur[q] += ((t[q] ?? 0) - cur[q]) * k
    const c = cur; J.body.rotation.x = c.rx; J.hip.position.y = .47 + c.y; J.hip.position.z = c.z; J.hip.rotation.y = c.ry; J.chest.rotation.set(c.cx, c.cy, 0); J.head.rotation.set(c.hx, c.hy, c.hz); J.armL.position.set(.118 - .012 * c.bL, .258 + .036 * c.bL, 0); J.armR.position.set(-.118 + .012 * c.bR, .258 + .036 * c.bR, 0)
    J.armL.rotation.set(c.aLx, c.aLy, c.aLz); J.armR.rotation.set(c.aRx, c.aRy, -c.aRz); J.foreL.rotation.set(-c.fL, 0, c.fLz); J.foreR.rotation.set(-c.fR, 0, -c.fRz); J.handL.rotation.y = c.wL; J.handR.rotation.y = c.wR; tapakkan(dt); for (const n of ['L', 'R']) lenganTepat(n, dt)
    J.legL.rotation.set(c.lLx, 0, c.lLz); J.legR.rotation.set(c.lRx, 0, -c.lRz); J.kneeL.rotation.x = c.kL; J.kneeR.rotation.x = c.kR; J.footL.rotation.x = clamp(-c.lLx - c.kL, -.5, .5) * .6 * (c.ft ? 0 : 1) + c.ft; J.footR.rotation.x = clamp(-c.lRx - c.kR, -.5, .5) * .6 * (c.ft ? 0 : 1) + c.ft
    if (c.pk > .01) { J.footL.rotation.x += (c.pL - c.lLx - c.kL - J.footL.rotation.x) * c.pk; J.footR.rotation.x += (c.pR - c.lRx - c.kR - J.footR.rotation.x) * c.pk }
    if (Hero.jinjing) { c.gL = .95; if (name != 'sikap' && name != 'kerja') { J.armL.rotation.set(c.cx * -.9 + (name == 'jalan' ? .05 * Math.sin(ph) : 0), 0, .2); J.foreL.rotation.set(-.12, 0, 0); c.oL = 0 } }
    J.airTangan.forEach(q => q.visible = !!Hero.air); let baru = Hero.tetes ? Math.random() < dt * 26 : false; for (const q of J.tetes) { const u = q.userData; if (u.t > 0) { u.t -= dt; u.v.y -= 6 * dt; q.position.addScaledVector(u.v, dt); if (u.t <= 0 || q.position.y < .01) { q.visible = false; u.t = 0 } } else if (baru) { baru = false; const t = Hero.tetes, n = Math.random() < .5 ? 0 : 1; if (t.length) q.position.set(...t); else { dalamTokoh(n ? J.handR : J.handL); q.position.set(0, -.06, 0).applyMatrix4(m0) } q.position.x += (Math.random() - .5) * .04; q.position.z += (Math.random() - .5) * .04; u.v.set(0, -.2, 0); u.t = .6; q.visible = true } }
    for (const n of ['L', 'R']) { const [a, b, j, s] = J.jari[n], g = c['g' + n]; a.rotation.z = -s * 1.5 * g; b.rotation.z = -s * 1.55 * g; j.rotation.set(-.35 * g, 0, -s * 1.15 * g); pergelangan(n, s, c['o' + n], dt); simpanGenggam(n); const q = J['hand' + n].quaternion, tw = 2 * Math.atan2(q.y, q.w), w = Math.atan2(Math.sin(tw), Math.cos(tw)); J.puntir[n][0].rotation.y = w * .33; J.puntir[n][1].rotation.y = w * .7 } leher()
    J.lentur.forEach(selangKain)
    if (Hero.dekat || (hemat = (hemat + 1) % 5) == 0) kain(dt)
    J.brush.visible = name == 'sikat'; const kj = name == 'kerja' ? Hero.kerja.alat || '' : ''; for (const q of ['sendok', 'garpu', 'sutil']) J[q].visible = kj.includes(q); if (kj && Hero.kerja.ujung) for (const q of ['sendok', 'garpu', 'sutil']) if (J[q].visible && Hero.kerja.ujung[q]) { V0.set(...Hero.kerja.ujung[q]); root.parent && root.parent.localToWorld(V0); J[q].updateWorldMatrix(true, false); J[q].lookAt(V0) }
    J.suap.visible = kj && Hero.kerja.suap; J.lipat.visible = !!Hero.lipat; if (Hero.lipat) taruhLipat(); J.selimut.visible = name == 'tidur'; const bl = T % 3.7 < .13 ? .04 : 1, ey = Math.round(Math.min(c.eye, bl) * 40) / 40; if (ey != lid) { lid = ey; J.lids.forEach(f => f(ey)); J.eyes['g1'].visible = J.eyes['g-1'].visible = ey > .5 }
    const gx = .06 * Math.sin(Math.floor(T / 1.9) * 2.4), gy = .02 * Math.sin(Math.floor(T / 1.9) * 5.1); J.eyes.forEach(e => { e.rotation.y += (gx - e.rotation.y) * Math.min(1, dt * 14); e.rotation.x += (gy - e.rotation.x) * Math.min(1, dt * 14) })
    const on = name == 'jalan' && vel > .1; J.lampu.forEach(([m, i, s]) => { const v = on && Math.sin(T * 13 + i * 1.6 + s) > .1 ? 1 : 0; m.emissive.setRGB(v, v * (i % 3 ? .55 : .16), 0) })
  }
  // Bingkai siap pakai untuk peralihan duduk dan berdiri.
  const F = { duduk: { ...SIT, aLx: -.55, aRx: -.55, fL: .55, fR: .55 }, setir: { ...SIT, gL: .92, gR: .92, aLx: -1.12, aRx: -1.12, aLz: -.02, aRz: -.02, fL: .3, fR: .3 }, diam: { ...REST }, rangkak: { ...REST, rx: 1.42, aLx: -2.5, aRx: -2.3, fL: 1.1, fR: .9, lLx: -.5, kL: 1, kR: .3, hx: -.5 }, baring: { ...REST, rx: -Math.PI / 2, aLz: .3, aRz: .3, kL: .1, kR: .1 }, lompat: { ...REST, aLx: -2.3, aRx: -2.3, aLz: .5, aRz: .5, fL: .3, fR: .3, lLx: -.75, lRx: -.55, kL: 1.15, kR: 1.0, hx: -.1 } }
  const campur = (a, b, t) => Object.fromEntries(K.map(k => [k, (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * t])), lompat = f => { for (const k of K) cur[k] = f[k] ?? 0 }
  return { root, J, build, pose, tick, pijak, F, campur, lompat, frame: { ...REST }, genggam: [.3, .22, .36, .3], tepat: { L: null, R: null }, detik: 0, GB: [.008, -.05], teguk: 0, telapak: { L: { q: 'lantai' }, R: { q: 'lantai' } }, sikap, diKepala, kerja: { L: [0, 0, 0], R: [0, 0, 0] }, bawa: false, lipat: '', dekat: true, laju: 1, air: false, tetes: null, tingkat: 0, gulung: { aL: 0, aR: 0, kL: 0, kR: 0 }, titik(j, x, y, z) { dalamTokoh(J[j]); return V(x, y, z).applyMatrix4(m0) }, tegakkanDi(o, j) { dalamTokoh(J[j]); q0.setFromRotationMatrix(m0); o.quaternion.copy(q0.invert()) }, tegakkan(o, n) { dalamTokoh(J['hand' + n]); q0.setFromRotationMatrix(m0); o.quaternion.copy(q0.invert()) },
    lengan(n, v) { Hero.gulung['a' + n] = v; const m = J.manset[n]; m.position.y = .098 * v; m.scale.set(1 + .32 * v, 1, 1 + .32 * v) }, alas(v, i) { v = +v; for (const k of i == null ? [0, 1] : [i]) { J.sepatu[k].visible = v == 0; J.kaos[k].visible = v == 1; J.telanjang[k].visible = v == 2 } Hero.tingkat = v }, pakaian: 'biasa', fase: 0, miring: .2, menyelam: false, get rx() { return cur.rx }, baju(n) { Hero.pakaian = n; J.biasa.forEach(m => m.visible = n == 'biasa'); J.renang.forEach(m => m.visible = n == 'renang') }, bawaan(n) { for (const k in J.bahan) J.bahan[k].forEach(m => m.visible = k == n) }, steer: 0, get kini() { return name == 'sikap' ? skN : '' }, set vel(v) { vel = v }, get name() { return name } }
})()
