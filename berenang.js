// Berenang di semua air: mencari titik loncat atau pantai landai, tangga besi di dermaga, dan jalan pulang ke darat.
const Air = (() => {
  const { hypot, sin, cos, abs, min, max, PI, floor } = Math, TANGGA = []
  const balok = (s, x, z, a, L, B) => { const r = B / 2 + .1, n = max(1, Math.ceil((L - B) / (B * .7))); for (let i = 0; i <= n; i++) { const d = L <= B ? 0 : -(L - B) / 2 + (L - B) * i / n; s.push({ x: x + d * cos(a), z: z - d * sin(a), r, s: 2 }) } }
  const kapal = (s, m) => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; balok(s, m.position.x, m.position.z, m.rotation.y, b.max.x - b.min.x, min(b.max.z - b.min.z, (b.max.x - b.min.x) * .5)) }
  // Penghalang per petak 8 m, supaya pencarian jalan tidak menyisir semuanya.
  const P = new Map(); let np = 0; const kunci = (i, j) => i * 65536 + j
  const padat = (x, z, m) => { const S = World.solids; for (; np < S.length; np++) { const t = S[np], R = t.r + 1; for (let i = floor((t.x - R) / 8); i <= floor((t.x + R) / 8); i++) for (let j = floor((t.z - R) / 8); j <= floor((t.z + R) / 8); j++) { const k = kunci(i, j); if (!P.has(k)) P.set(k, []); P.get(k).push(t) } } const l = P.get(kunci(floor(x / 8), floor(z / 8))); if (l) for (const t of l) if (!t.d && hypot(t.x - x, t.z - z) < t.r + m) return true; return false }
  const diDanau = (x, z) => z > 226 && z < 278 && x > -73 && x < -11, dermagaDanau = (x, z, r) => x > -30.3 - r && x < -13.5 && z > 251.05 - r && z < 252.95 + r
  // Permukaan air yang bebas di titik ini, atau null. Dermaga danau tidak tercatat di dunia, jadi diperiksa di sini.
  const muka = (x, z) => diDanau(x, z) && dermagaDanau(x, z, .05) ? null : World.airDi(x, z)
  const bisa = (x, z, dalam = .62, m = .28, perahu) => { const y = muka(x, z); if (y == null || World.base(x, z) > y - dalam || padat(x, z, m)) return false; for (const [a, b] of [[m, 0], [-m, 0], [0, m], [0, -m]]) if (muka(x + a, z + b) == null && (World.dek(x + a, z + b) != null || diDanau(x + a, z + b) && dermagaDanau(x + a, z + b, 0) || Pelni.badan(x + a, z + b) || Cantika.badan(x + a, z + b) || DanauRana.badan(x + a, z + b))) return false; return !(Kota.pecah(x, z)[0] > -1.6) && !(perahu && perahu(x, z)) }
  // Dari air dangkal, arah lurus terpendek menuju darat yang bisa dijalani.
  const naikDarat = (x, z, jauh = 26) => { let m = null, d0 = jauh; for (let k = 0; k < 16; k++) { const a = k * PI / 8, s = sin(a), c = cos(a); let h0 = World.base(x, z); for (let d = .5; d < d0; d += .5) { const X = x + s * d, Z = z + c * d, h = World.base(X, Z); if (abs(h - h0) > .42 || h < h0 - .12 || World.dek(X, Z) != null || diDanau(X, Z) && dermagaDanau(X, Z, .35) || padat(X, Z, .26) || !World.tapak(X, Z)) break; h0 = h; if (h > (diDanau(X, Z) ? .12 : World.LAUT) + .16) { d0 = d; m = [X, Z, a]; break } } } return m }
  // Cara masuk air dari tempat berdiri: loncat dari tepi yang tinggi, atau berjalan dari pantai yang landai.
  const cari = (p, face, perahu) => {
    for (const o of [0, .35, -.35, .7, -.7, 1.15, -1.15, 1.6, -1.6]) { const a = face + o, s = sin(a), c = cos(a); let tg = 0, tebal = 0, rs = 9
      for (let r = .5; r <= 3.9; r += .25) { const X = p.x + s * r, Z = p.z + c * r, y = muka(X, Z); if (r < 2.9 && padat(X, Z, .2)) { tg = 1; rs = min(rs, r) } if (y == null) { const h = World.dek(X, Z) ?? (diDanau(X, Z) && dermagaDanau(X, Z, 0) ? .69 : World.base(X, Z)); if (h > p.y + .35) break; continue } if (p.y - y < .32) break; if (!tebal) tebal = r; if (tebal > 2.8 || p.y - y > 5) break
        if (r > tebal + .55 && y - World.base(X, Z) > 1.02 && bisa(X, Z, .95, .3, perahu) && bisa(X + s * .5, Z + c * .5, .62, .28, perahu)) return { loncat: 1, a, r, y, tg, h: p.y - y, maju: max(0, min(tg ? rs - .25 : 9, tebal - .35)) } } }
    for (const o of [0, .4, -.4, .8, -.8, 1.3, -1.3]) { const a = face + o, s = sin(a), c = cos(a); let h0 = World.base(p.x, p.z), y = null; if (abs(h0 - p.y) > .2) return null
      for (let d = .25; d < 28; d += .25) { const X = p.x + s * d, Z = p.z + c * d, h = World.base(X, Z), w = muka(X, Z); if (w != null) y = w; if ((d > 3 && y == null) || h > h0 + .12 || h < h0 - .24 || World.dek(X, Z) != null || padat(X, Z, .26)) break; h0 = h; if (y != null && h < y - .72 && bisa(X, Z, .62, .28, perahu) && bisa(X + s, Z + c, .62, .28, perahu)) return { a, n: d, y } } }
    return null }
  // Penelusuran melebar dari p. ok: titik yang bisa dilewati; akhir(x, z, d): nilai tujuan atau null. Hasil: titik belok dan tujuannya.
  const jalur = (p, ok, akhir, C = 1.3, N = 9000) => { const K = new Map(), A = [[0, 0, 0, -1]], U = [[1, 0], [-1, 0], [0, 1], [0, -1]]; K.set(kunci(500, 500), 0); let best = null
    for (let i = 0; i < A.length && i < N; i++) { const [a, b, d] = A[i], x = p.x + a * C, z = p.z + b * C; if (best && d * C > best.n) break; const e = akhir(x, z, d * C); if (e && (!best || e.n + d * C < best.n)) best = { n: e.n + d * C, i, e }
      for (const [u, v] of U) { const k = kunci(a + u + 500, b + v + 500); if (K.has(k)) continue; K.set(k, 1); if (ok(p.x + (a + u) * C, p.z + (b + v) * C)) A.push([a + u, b + v, d + 1, i]) } }
    if (!best) return null; const l = []; for (let i = best.i; i > 0; i = A[i][3]) l.unshift([p.x + A[i][0] * C, p.z + A[i][1] * C])
    // Potong belokan yang tidak perlu.
    const lurus = (q, r) => { const d = hypot(r[0] - q[0], r[1] - q[1]), n = Math.ceil(d / .6); for (let i = 1; i < n; i++) if (!ok(q[0] + (r[0] - q[0]) * i / n, q[1] + (r[1] - q[1]) * i / n)) return false; return true }, h = []; let q = [p.x, p.z]; for (let i = 0; i < l.length;) { let j = i; while (j + 1 < l.length && j - i < 40 && lurus(q, l[j + 1])) j++; h.push(q = l[j]); i = j + 1 }
    return { pts: h, k: best.e.k } }
  // Lantai dermaga atau lambung kapal yang menutupi kamera saat Ray di air.
  const tutup = (x, y, z) => { const h = World.dek(x, z) ?? (diDanau(x, z) && dermagaDanau(x, z, 0) ? .69 : null); return h != null && y < h + .12 || Pelni.badan(x, z) || Cantika.badan(x, z) || DanauRana.badan(x, z) }
  const depan = t => [t.x - sin(t.a) * .75, t.z - cos(t.a) * .75]
  const keluar = (p, asal, perahu) => { const D = TANGGA.filter(t => hypot(t.x - p.x, t.z - p.z) < 130), jl = (x, z) => asal ? hypot(x - asal.x, z - asal.z) * 1.1 : 0; return jalur(p, (x, z) => bisa(x, z, .62, .28, perahu), (x, z) => { let m = null; for (const t of D) { const [a, b] = depan(t); if (hypot(a - x, b - z) < 1.25) m = { n: jl(t.x, t.z), k: { t } } } const y = muka(x, z); if (y != null && World.base(x, z) > y - .84) { const d = naikDarat(x, z); if (d) { const n = jl(d[0], d[1]); if (!m || n < m.n) m = { n, k: { d } } } } return m }) }
  // Anak tangga untuk gerak memanjat: turun sampai bawah permukaan air.
  const anak = t => { const s = sin(t.a), c = cos(t.a), q = (l, f) => [t.x + l * c + f * s, t.z - l * s + f * c], Y = []; for (let y = t.y - .24; y > t.w - .9; y -= .3) Y.unshift(y); return { a: t.a, lama: .56, pg: [...Y.map(y => min(y + .72, t.y + .46)), t.y + .6].map((y, i) => [.2, -.2].map(l => [...q(l, i == Y.length ? .14 : 0), y])), lv: () => [...Y.map(y => ({ y, k: q(0, -.04), r: q(0, -.22) })), { y: t.y, k: q(0, .46), r: q(0, .48) }] } }
  // Tangga besi di sepanjang tepi dermaga, kira-kira tiap 18 meter.
  const tambah = (x, z, a, y, w, gambar = 1) => TANGGA.push({ x, z, a, y, w, gambar })
  function build(scene) {
    const LAUT = World.LAUT, d = (x, z) => World.dek(x, z), cariTepi = (x0, x1, z0, z1, off) => { for (let x = x0; x < x1; x += 1.5) for (let z = z0; z < z1; z += 1.5) { const h = d(x, z); if (h == null || h < LAUT + .5 || h > 3.2) continue; for (let k = 0; k < 4; k++) { const u = [1, -1, 0, 0][k], v = [0, 0, 1, -1][k]; if (d(x + u * 1.5, z + v * 1.5) != null) continue
      if (TANGGA.some(t => hypot(t.x - x, t.z - z) < 18)) continue; let nx = 0, nz = 0; for (let i = 0; i < 32; i++) { const a = i * PI / 16; for (const r of [.9, 1.6]) if (d(x + u * .6 + sin(a) * r, z + v * .6 + cos(a) * r) != null) { nx += sin(a); nz += cos(a) } } const l = hypot(nx, nz); if (l < 8) continue; nx /= l; nz /= l; const a = abs(nx) > .97 ? (nx > 0 ? PI / 2 : -PI / 2) : abs(nz) > .97 ? (nz > 0 ? 0 : PI) : Math.atan2(nx, nz), s = sin(a), c = cos(a)
      let e = -3; while (e < 3 && d(x - s * e, z - c * e) != null) e += .05; const X = x - s * (e + off), Z = z - c * (e + off), lurus = [-.6, .6].every(q => d(X + q * c + s * (off + .18), Z - q * s + c * (off + .18)) != null && d(X + q * c - s * .12, Z - q * s - c * .12) == null); if (!lurus || e <= -2.9 || e >= 2.9) continue
      const nk = [1, 1.3, 1.6, 1.9, 2.3].find(f => !padat(X + s * f, Z + c * f, .28) && d(X + s * f, Z + c * f) != null); if (!nk || ![-.8, -1.4, -2.2].every(f => LAUT - World.base(X + s * f, Z + c * f) > 1 && World.airDi(X + s * f, Z + c * f) != null && !padat(X + s * f, Z + c * f, .3))) continue; tambah(X, Z, a, h, LAUT); TANGGA[TANGGA.length - 1].nk = nk } } }
    cariTepi(-620, -130, -1962, -1742, .07); cariTepi(Kota.MP.x - 46, Kota.MP.x + 46, Kota.MP.z - 46, Kota.MP.z + 46, .17)
    tambah(Danau.TANGGA.x, Danau.TANGGA.z, 0, .69, .12, 0)
    const M = World.M, cy = (r, h) => new THREE.CylinderGeometry(r, r, h, 8), mt = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: '#555' })
    for (const t of TANGGA) if (t.gambar) { const l = [], y0 = t.w - .95, h = t.y - y0; for (const s of [-1, 1]) l.push([cy(.022, h + .6), '#8d9698', M(s * .2, y0 + (h + .6) / 2, 0)], [new THREE.TorusGeometry(.12, .022, 8, 14, PI), '#8d9698', M(s * .2, t.y + .6, .12, 1, 1, 1, PI / 2)], [cy(.022, .6), '#8d9698', M(s * .2, t.y + .3, .24)]); for (let y = t.y - .24; y > t.w - .95; y -= .3) l.push([cy(.017, .4).rotateZ(PI / 2), '#a5adaf', M(0, y - .017, 0)], [new THREE.BoxGeometry(.36, .012, .07), y < t.w + .25 ? '#4f6152' : '#5b6466', M(0, y - .006, 0)])
      const m = t.m = new THREE.Mesh(World.merge(l), mt); m.position.set(t.x, 0, t.z); m.rotation.y = t.a; m.castShadow = true; m.visible = false; scene.add(m) } }
  let n = 0; const tick = c => { if ((n = (n + 1) % 20)) return; for (const t of TANGGA) if (t.m) t.m.visible = hypot(t.x - c.x, t.z - c.z) < 120 }
  return { TANGGA, balok, kapal, padat, muka, bisa, naikDarat, cari, jalur, keluar, anak, depan, tutup, tambah, build, tick, diDanau }
})()
