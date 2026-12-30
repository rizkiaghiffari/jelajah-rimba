/* Tapak: tinggi permukaan yang benar-benar terlihat (aspal, trotoar, paving, keset) di sekitar kaki Ray.
   Segitiga yang menghadap ke atas dikumpulkan per petak 8 m, dicicil sedikit demi sedikit supaya ringan di HP. */
const Tapak = (() => {
  const S = 8, petak = new Map(), v = new THREE.Vector3(), bs = new THREE.Sphere(); let scene, kerja = null, jam = 0
  const kunci = (x, z) => Math.floor(x / S) * 8192 + Math.floor(z / S)
  // Bentuk yang bergerak (kendaraan, orang, barang di tangan) tidak ikut.
  const kecuali = new Set()
  const mulai = (i, j, y) => { const x0 = i * S, z0 = j * S, l = []; v.set(x0 + S / 2, y, z0 + S / 2)
    const jl = o => { if (!o.visible || kecuali.has(o) || o.isSkinnedMesh) return; if (o.isMesh && !o.isInstancedMesh && !(Array.isArray(o.material) || o.material.transparent)) { const g = o.geometry; if (g.attributes.position) { if (!g.boundingSphere) g.computeBoundingSphere(); bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (bs.center.distanceTo(v) < bs.radius + S) l.push(o) } } for (const c of o.children) jl(c) }
    jl(scene); return { k: i * 8192 + j, x0, z0, y, l, m: 0, t: 0, kt: Array.from({ length: S * S }, () => []) } }
  const cicil = (K, n) => { while (K.m < K.l.length) { const o = K.l[K.m], g = o.geometry, p = g.attributes.position, ix = g.index, N = (ix ? ix.count : p.count) / 3, e = o.matrixWorld.elements, x1 = K.x0 + S, z1 = K.z0 + S, a = p.array, st = p.isInterleavedBufferAttribute ? 0 : p.itemSize
      if (!st) { K.m++; continue } const W = i => { i *= st; const x = a[i], y = a[i + 1], z = a[i + 2]; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]] }
      const lurus = e[0] == 1 && e[5] == 1 && e[10] == 1, dx = e[12], dy = e[13], dz = e[14]
      for (; K.t < N; K.t++) { if (n-- < 0) return false; let i = K.t * 3, b = i + 1, c = i + 2; if (ix) { i = ix.array[i]; b = ix.array[b]; c = ix.array[c] }
        if (lurus) { const px = a[i * st] + dx, qx = a[b * st] + dx, rx = a[c * st] + dx; if (px < K.x0 && qx < K.x0 && rx < K.x0 || px > x1 && qx > x1 && rx > x1) continue; const pz = a[i * st + 2] + dz, qz = a[b * st + 2] + dz, rz = a[c * st + 2] + dz; if (pz < K.z0 && qz < K.z0 && rz < K.z0 || pz > z1 && qz > z1 && rz > z1) continue; const py = a[i * st + 1] + dy; if (Math.abs(py - K.y) > 9) continue }
        const A = W(i), B = W(b), C = W(c); if (Math.max(A[0], B[0], C[0]) < K.x0 || Math.min(A[0], B[0], C[0]) > x1 || Math.max(A[2], B[2], C[2]) < K.z0 || Math.min(A[2], B[2], C[2]) > z1) continue
        const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2], ny = uz * wx - ux * wz, nx = uy * wz - uz * wy, nz = ux * wy - uy * wx, L = Math.hypot(nx, ny, nz); if (L < .004 || Math.abs(ny) < .82 * L || ny < 0 && o.material.side != THREE.DoubleSide) continue
        const T = [A[0], A[1], A[2], ux, uy, uz, wx, wy, wz, ux * wz - uz * wx], f = q => Math.max(0, Math.min(S - 1, Math.floor(q))), i0 = f(Math.min(A[0], B[0], C[0]) - K.x0), i1 = f(Math.max(A[0], B[0], C[0]) - K.x0), j0 = f(Math.min(A[2], B[2], C[2]) - K.z0), j1 = f(Math.max(A[2], B[2], C[2]) - K.z0); for (let q = i0; q <= i1; q++) for (let r = j0; r <= j1; r++) K.kt[q * S + r].push(T) }
      K.m++; K.t = 0 } return true }
  // g: tinggi tanah hitungan. Hasil: permukaan terlihat yang tertinggi di dekatnya, atau g kalau belum ada data.
  const di = (x, z, g, atas = .36) => { const p = petak.get(kunci(x, z)); if (!p) return g; const l = p.kt[Math.floor(x - p.x0) * S + Math.floor(z - p.z0)]; let y = -1e9; if (l) for (const t of l) { const dx = x - t[0], dz = z - t[2], b = (dx * t[8] - dz * t[6]) / t[9]; if (b < -.001) continue; const c = (dz * t[3] - dx * t[5]) / t[9]; if (c < -.001 || b + c > 1.001) continue; const h = t[1] + b * t[4] + c * t[7]; if (h > y && h < g + atas && h > g - .13) y = h } return y > -1e8 ? y : g }
  const tick = (dt, P, sc, tanpa, arah) => { scene = sc; jam += dt; if (!kerja) { let mau = null; const i = Math.floor(P.x / S), j = Math.floor(P.z / S), sini = petak.get(i * 8192 + j); if (!sini || jam - sini.jam > 7) mau = [i, j]; else { const a = P.x / S - i > .5 ? 1 : -1, b = P.z / S - j > .5 ? 1 : -1; for (const [p, q] of [[a, 0], [0, b], [a, b]]) if (!petak.has((i + p) * 8192 + j + q)) { mau = [i + p, j + q]; break } }
      if (!mau) return; kecuali.clear(); for (const o of tanpa) if (o) kecuali.add(o); kerja = mulai(mau[0], mau[1], P.y) }
    if (cicil(kerja, petak.has(kunci(P.x, P.z)) ? 30000 : 90000)) { kerja.jam = jam; kerja.l = null; petak.set(kerja.k, kerja); if (petak.size > 30) { let o = null; for (const p of petak.values()) if (!o || p.jam < o.jam) o = p; petak.delete(o.k) } kerja = null } }
  return { di, tick, siap: (x, z) => petak.has(kunci(x, z)), petak, buang() { petak.clear(); kerja = null } }
})()
