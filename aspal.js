// Aspal seluruh jaringan jalan sebagai satu permukaan yang mengikuti bentuk tanah, sudut persimpangannya membulat.
const Aspal = (() => {
  const S = 2.5
  // Jarak ke tepi aspal gabungan kota dan pelabuhan.
  const tepi = (x, z) => { let p = 99; if (z < -1470) { const [d, , l] = Pel.jalan(x, z); p = d - l * .5 - .03; if (Math.hypot(x + 520, z + 1500) < 24) return Math.min(p, Kota.tepiAspal(x, z, 99)) } return Kota.tepiAspal(x, z, p) }
  // Potong segitiga di f(titik) < 0; titik: [x, y, z, jarak].
  const potong = (t, f) => { const o = []; for (let i = 0; i < t.length; i++) { const a = t[i], b = t[(i + 1) % t.length], p = f(a[3]), q = f(b[3]); if (p < 0) o.push(a); if ((p < 0) != (q < 0)) { const u = p / (p - q); o.push([0, 1, 2, 3].map(k => a[k] + (b[k] - a[k]) * u)) } } return o }
  const build = (scene, K) => {
    const sel = new Set(), tandai = (l, w, sel = new Set()) => { for (const q of l) for (let i = Math.floor((q[0] - w) / S); i <= Math.floor((q[0] + w) / S); i++) for (let j = Math.floor((q[1] - w) / S); j <= Math.floor((q[1] + w) / S); j++) sel.add(i + ',' + j) }
    for (const j of Kota.JALAN) tandai(j.t, (j.t[0][3] ? 7.6 : j.w) + 4, sel); for (const j of Pel._J) tandai(j.t, j.l / 2 + 4, sel)
    const proses = sel => {
    const bag = new Map(), ke = (n, x, z) => { const k = n + '|' + Math.floor(x / 130) + '|' + Math.floor(z / 80); if (!bag.has(k)) bag.set(k, []); return bag.get(k) }, H = new Map(), tanah = (x, z) => { const k = x + ',' + z; let v = H.get(k); if (v == null) H.set(k, v = World.base(x, z)); return v }, D = new Map(), jarak = (x, z) => { const k = x + ',' + z; let v = D.get(k); if (v == null) D.set(k, v = tepi(x, z)); return v }
    const isi = (l, p, y) => { for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) l.push(q[0], q[1] + y, q[2]) }
    for (const s of sel) { const [i, j] = s.split(',').map(Number), x = i * S, z = j * S, halus = z > -22.5 && x > -240, sudut = [jarak(x, z), jarak(x + S, z), jarak(x, z + S), jarak(x + S, z + S)], mn = Math.min(...sudut), mx = Math.max(...sudut); let td = 99
      td = Kota.tepiTanah(x + S / 2, z + S / 2); if (mn > 3.2 && td > 4) continue
      const pj = z < -1505 && Pel.jalan(x + 1, z + 1)[0] < 5, n = !halus && mx < -2.6 ? 1 : halus ? 4 : 2, d = S / n
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const X = x + a * d, Z = z + b * d, V = (u, v) => [X + u * d, tanah(X + u * d, Z + v * d), Z + v * d, jarak(X + u * d, Z + v * d)], p = V(0, 0), q = V(1, 0), r = V(0, 1), w = V(1, 1)
        for (const t of [[p, r, q], [q, r, w]]) {
          const A = potong(t, v => v); if (A.length) { isi(ke('aspal', x, z), A, .045); if (n > 1) { const G = potong(potong(t, v => v + .24), v => -v - .37); if (G.length && !(pj && Pel.halaman(X + d / 2, Z + d / 2))) isi(ke('garis', x, z), G, .062) } }
          const B = potong(potong(t, v => v - .6), v => -v - .04); if (B.length && !(pj && Pel.halaman(X + d / 2, Z + d / 2))) isi(ke('bahu', x, z), B, .022)
          if (td < 4) { const T = t.map(o => [o[0], o[1], o[2], Math.max(Kota.tepiTanah(o[0], o[2]), .25 - o[3])]), E = potong(T, v => v); if (E.length) isi(ke('tanah', x, z), E, .03) } } } }
    const c = new THREE.Color(), WR = { aspal: '#4b4d4f', garis: '#e9e6da', bahu: '#8b7a5c', tanah: '#a48b63' }, bahan = {}; for (const [n, f] of [['aspal', -2], ['garis', -5], ['bahu', -1], ['tanah', -1]]) bahan[n] = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f })
    for (const [k, p] of bag) { const [n, a, b] = k.split('|'), W = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { c.set(WR[n]); if (n != 'garis') c.offsetHSL(0, 0, .014 * Math.sin(p[i] * .31 + p[i + 2] * .17) + .01 * Math.sin(p[i + 2] * .9 - p[i] * .6)); W[i] = c.r; W[i + 1] = c.g; W[i + 2] = c.b }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(W, 3))
      const N = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2], e = 1.2, dx = World.base(x - e, z) - World.base(x + e, z), dz = World.base(x, z - e) - World.base(x, z + e), l = Math.hypot(dx, 2 * e, dz); N[i] = dx / l; N[i + 1] = 2 * e / l; N[i + 2] = dz / l } g.setAttribute('normal', new THREE.BufferAttribute(N, 3))
      const m = new THREE.Mesh(g, bahan[n]), z0 = (+b + .5) * 80; m.receiveShadow = true; scene.add(K.keep(m, z0, false, a * 130 - 3, a * 130 + 133)); K.chunks[K.chunks.length - 1].far = n == 'bahu' ? 200 : 330 } }
    proses(sel)
    // Jalan di bagian baru dibentuk per petak 80 m saat pemain mendekat.
    const baru = new Set(), per = new Map(); for (const j of Kota.JALANB) tandai(j.t, j.w + 4, baru)
    for (const s of baru) { if (sel.has(s)) continue; const [i, j] = s.split(',').map(Number), k = Math.floor(i * S / 80) + ',' + Math.floor(j * S / 80); per.has(k) ? per.get(k).push(s) : per.set(k, [s]) }
    for (const [k, l] of per) { const [a, b] = k.split(',').map(Number); K.nanti((a + .5) * 80, (b + .5) * 80, 1, () => proses(l)) }
  }
  return { build, tepi }
})()
