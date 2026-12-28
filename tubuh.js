// Alat membuat tubuh yang kulitnya menyambung: bentuk dicampur halus lalu dibalut satu permukaan, dan digerakkan lewat tulang.
const Tubuh = (() => {
  const hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }
  // Gabungan halus dua jarak; k: lebar peralihan.
  const padu = (a, b, k) => { const h = cl(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h) }
  const bola = (x, y, z, c, r) => hyp(x - c[0], y - c[1], z - c[2]) - r, elips = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = hyp(a, b, d); return (k - 1) * Math.min(r[0], r[1], r[2]) * (k < 1 ? 1 : .5 + .5 / k) + (k > 1 ? (k - 1) * .25 * Math.min(r[0], r[1], r[2]) : 0) }
  // Kapsul meruncing dari a (jari-jari ra) ke b (rb).
  const kapsul = (x, y, z, a, b, ra, rb) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = cl(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return hyp(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - ra - (rb - ra) * t }
  // Kulit dari fungsi jarak f di dalam kotak [x0, y0, z0, x1, y1, z1]: satu titik per sel yang dilewati permukaan.
  function kulit(f, [x0, y0, z0, x1, y1, z1], h, warna, bobot) {
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, D = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), I = (i, j, k) => (k * ny + j) * nx + i
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[I(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h)
    const p = [], n = [], c = [], si = [], sw = [], ix = [], col = new THREE.Color(), e = h * .5
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0, sx = 0, sy = 0, sz = 0, q = 0; const v = [D[I(i, j, k)], D[I(i + 1, j, k)], D[I(i, j + 1, k)], D[I(i + 1, j + 1, k)], D[I(i, j, k + 1)], D[I(i + 1, j, k + 1)], D[I(i, j + 1, k + 1)], D[I(i + 1, j + 1, k + 1)]]
      for (let a = 0; a < 8; a++) if (v[a] < 0) m |= 1 << a; if (!m || m == 255) continue
      for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const u = v[a], w = v[a | b]; if ((u < 0) != (w < 0)) { const t = u / (u - w); sx += (a & 1) + (b == 1 ? t : 0); sy += (a >> 1 & 1) + (b == 2 ? t : 0); sz += (a >> 2 & 1) + (b == 4 ? t : 0); q++ } }
      let x = x0 + (i + sx / q) * h, y = y0 + (j + sy / q) * h, z = z0 + (k + sz / q) * h, gx, gy, gz, l
      for (let it = 0; it < 2; it++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); l = hyp(gx, gy, gz) || 1; const d = f(x, y, z) * Math.min(1, 2 * e / l); gx /= l; gy /= l; gz /= l; if (!it) { const s = cl(d, -h * .6, h * .6); x -= gx * s; y -= gy * s; z -= gz * s } }
      id[I(i, j, k)] = p.length / 3; p.push(x, y, z); n.push(gx, gy, gz); col.set(warna(x, y, z, gx, gy, gz)); c.push(col.r, col.g, col.b); if (bobot) { const w = bobot(x, y, z).filter(q => q[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const q of w) t += q[1]; for (let a = 0; a < 4; a++) { si.push(w[a] ? w[a][0] : 0); sw.push(w[a] ? w[a][1] / t : 0) } }
    }
    const sisi = (a, b, c, d, balik) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; balik ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c) }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = D[I(i, j, k)] < 0
      if (o != D[I(i + 1, j, k)] < 0) sisi(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j - 1, k)], id[I(i, j, k)], !o)
      if (o != D[I(i, j + 1, k)] < 0) sisi(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k - 1)], id[I(i, j, k)], !o)
      if (o != D[I(i, j, k + 1)] < 0) sisi(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i - 1, j, k)], id[I(i, j, k)], !o) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (bobot) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)) } g.setIndex(ix); return g
  }
  // Cermin kiri-kanan. tukar: pasangan nomor tulang yang ditukar.
  const cermin = (g, tukar = {}) => { const q = g.clone(), p = q.attributes.position, n = q.attributes.normal, s = q.attributes.skinIndex, ix = Array.from(q.index.array); for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)) } if (s) for (let i = 0; i < s.array.length; i++) if (s.array[i] in tukar) s.array[i] = tukar[s.array[i]]; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t } q.setIndex(ix); return q }
  // Pasang kulit pada tulang. Kerangka harus sedang dalam sikap asal dan akar di titik nol.
  const pasang = (g, tulang, mat, induk) => { const m = new THREE.SkinnedMesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; induk.add(m); let r = induk; while (r.parent) r = r.parent; r.updateMatrixWorld(true); m.bind(tulang.isSkeleton ? tulang : new THREE.Skeleton(tulang), new THREE.Matrix4()); return m }

  // ---- Selang kain: tabung yang mengikuti garis tulang dan menekuk membulat di tiap sendi.
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Tn = new THREE.Vector3(), Tp = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), Pt = new THREE.Vector3(), Kv = new THREE.Vector3(), Ax = new THREE.Vector3(), Qr = new THREE.Quaternion()
  // cincin: [[s, rx, rz, warna]], s = jarak dari sendi pertama (minus: ke arah badan). bump(sudut, s) menambah tebal.
  function selang(cincin, { n = 26, bump, h = [.05, .05] } = {}) {
    const R = cincin.length, w = n + 1, p = new Float32Array(R * w * 3), c = new Float32Array(R * w * 3), uv = new Float32Array(R * w * 2), ix = [], ox = new Float32Array(R * w), oz = new Float32Array(R * w), col = new THREE.Color(), s0 = cincin[0][0], s1 = cincin[R - 1][0]
    cincin.forEach(([s, rx, rz, k], j) => { col.set(k); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 - Math.PI, b = bump ? bump(i == n ? -Math.PI : a, s) : 0, o = j * w + i; ox[o] = Math.sin(a) * (rx + b); oz[o] = Math.cos(a) * (rz + b); c[o * 3] = col.r; c[o * 3 + 1] = col.g; c[o * 3 + 2] = col.b; uv[o * 2] = i / n; uv[o * 2 + 1] = (s - s0) / (s1 - s0); if (i && j) ix.push(o - w - 1, o - w, o - 1, o - w, o, o - 1) } })
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix)
    return { g, R, w, ox, oz, s: cincin.map(q => q[0]), h, k: '' }
  }
  // titik: [akar, sendi1, sendi2, ujung]. dpn: arah depan di pangkal. gulung: 0..1, gulungY: s tempat gulungan mulai.
  function lekuk(L, akar, S, E, W, dpn, o = {}) {
    const kunci = [akar, S, E, W].map(v => `${(v.x * 2500) | 0},${(v.y * 2500) | 0},${(v.z * 2500) | 0}`).join() + (o.gulung || 0).toFixed(2) + (o.turun || 0).toFixed(3); if (kunci == L.k) return false; L.k = kunci
    const [h1, h2] = L.h, d0 = new THREE.Vector3().subVectors(S, akar).normalize(), d1 = new THREE.Vector3().subVectors(E, S), l1 = d1.length(); d1.divideScalar(l1); const d2 = new THREE.Vector3().subVectors(W, E).normalize(), P = L.g.attributes.position.array, { w, R, ox, oz } = L
    const tekuk = (C, a, b, h, s) => { const u = (s + h) / (2 * h), v = 1 - u; Pt.copy(C).addScaledVector(a, -h * v * v).addScaledVector(b, h * u * u); Tn.copy(a).multiplyScalar(v).addScaledVector(b, u); const l = Tn.length() || 1e-4; Kv.subVectors(b, a).multiplyScalar(.5 / h).addScaledVector(Tn, -Kv.dot(Tn) / (l * l)); Tn.divideScalar(l); Kv.addScaledVector(Tn, -Kv.dot(Tn)).divideScalar(Math.max(.35, l * l)) }
    N.copy(dpn); let awal = 1
    for (let j = 0; j < R; j++) {
      let s = L.s[j], gb = 0; if (o.gulung && s > o.gulungS) { gb = Math.min(1, (s - o.gulungS) * 14) * o.gulung; s = o.gulungS + (s - o.gulungS) * (1 - .9 * o.gulung) }
      Kv.set(0, 0, 0); if (s < -h1) { Pt.copy(S).addScaledVector(d0, s); Tn.copy(d0) } else if (s < h1) tekuk(S, d0, d1, h1, s); else if (s < l1 - h2) { Pt.copy(S).addScaledVector(d1, s); Tn.copy(d1) } else if (s < l1 + h2) tekuk(E, d1, d2, h2, s - l1); else { Pt.copy(E).addScaledVector(d2, s - l1); Tn.copy(d2) }
      if (awal) { N.addScaledVector(Tn, -N.dot(Tn)).normalize(); awal = 0 } else { Ax.crossVectors(Tp, Tn); const l = Ax.length(); if (l > 1e-6) { Qr.setFromAxisAngle(Ax.divideScalar(l), Math.asin(Math.min(1, l)) + (Tp.dot(Tn) < 0 ? Math.PI / 2 : 0)); N.applyQuaternion(Qr) } N.addScaledVector(Tn, -N.dot(Tn)).normalize() } Tp.copy(Tn)
      Bn.crossVectors(N, Tn); const kl = Kv.length(); if (kl > 1e-4) Kv.divideScalar(kl); const mx = kl > 1 ? .86 / kl : 9, e = Math.min(1, kl * .045), tb = 1 + .16 * gb, datar = 1 - Math.abs(Tn.y)
      for (let i = 0; i < w; i++) { const q = j * w + i, a = ox[q] * tb, b = oz[q] * tb; let x = Bn.x * a + N.x * b, y = Bn.y * a + N.y * b, z = Bn.z * a + N.z * b; if (kl > 1) { const t = x * Kv.x + y * Kv.y + z * Kv.z; let m = t; if (t > mx * .55) m = mx * .55 + mx * .45 * Math.tanh((t - mx * .55) / (mx * .45)); const kr = e * (t > 0 ? .1 * Math.sin(s * 260) : .03 * Math.sin(s * 170 + i)) ; m += t * kr - t; x += Kv.x * m; y += Kv.y * m; z += Kv.z * m } if (o.jatuh && y < 0) y *= 1 + o.jatuh * datar; const u = q * 3; P[u] = Pt.x + x; P[u + 1] = Pt.y + y; P[u + 2] = Pt.z + z }
    }
    halusNormal(L.g, w, R); return true
  }
  // Garis normal dirata-ratakan di jahitan tabung supaya tidak tampak garis patah.
  const halusNormal = (g, w, R) => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const n = g.attributes.normal.array; for (let j = 0; j < R; j++) { const a = j * w * 3, b = (j * w + w - 1) * 3; for (let q = 0; q < 3; q++) n[a + q] = n[b + q] = n[a + q] + n[b + q]; const l = hyp(n[a], n[a + 1], n[a + 2]) || 1; for (let q = 0; q < 3; q++) n[b + q] = n[a + q] = n[a + q] / l } g.attributes.normal.needsUpdate = true }
  return { padu, bola, elips, kapsul, kulit, cermin, pasang, selang, lekuk, halusNormal, sm, cl }
})()
