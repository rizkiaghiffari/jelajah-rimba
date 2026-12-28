// Mobil yang umum di Namlea, dibentuk dari kode menurut kelasnya: MPV kecil, MPV besar, SUV kompak, SUV besar, dan pick up. Tanpa merek.
// Depan mobil = +z. Ukuran dalam meter.
const Mobil = (() => {
  const Q = Math.PI / 2, kaca = '#27333a', hitam = '#1d2022', karet = '#17191b', krom = '#b9bfc3'
  // L panjang, W lebar, r jari-jari ban, as: [z depan, z belakang], bawah: tinggi kolong, kap: [z, y] garis kap, pinggang: tinggi garis jendela,
  // kaca: [z bawah depan, z atas depan, z atas belakang, z bawah belakang], atap: tinggi atap, tiang: letak pilar jendela.
  const JENIS = {
    mpvKecil: { L: 4.2, W: 1.66, r: .3, as: [1.36, -1.29], bawah: .24, kap: [[2.02, .74], [1.86, .86], [1.12, .99]], pinggang: 1.0, kaca: [1.2, .52, -1.78, -2.0], atap: 1.68, tiang: [.42, -.52, -1.36], lampu: [.2, .72] },
    mpvBesar: { L: 4.68, W: 1.8, r: .33, as: [1.47, -1.32], bawah: .25, kap: [[2.27, .78], [2.08, .93], [1.2, 1.05]], pinggang: 1.05, kaca: [1.3, .52, -1.98, -2.24], atap: 1.78, tiang: [.42, -.56, -1.5], lampu: [.24, .8], krom: 1 },
    suvKompak: { L: 4.38, W: 1.7, r: .35, as: [1.4, -1.3], bawah: .34, kap: [[2.1, .9], [1.95, 1.02], [1.1, 1.1]], pinggang: 1.1, kaca: [1.18, .55, -1.72, -1.96], atap: 1.74, tiang: [.42, -.5, -1.3], lampu: [.22, .86], rel: 1, serep: 1, pelapis: 1 },
    suvBesar: { L: 4.8, W: 1.88, r: .39, as: [1.5, -1.27], bawah: .4, kap: [[2.32, .98], [2.15, 1.14], [1.18, 1.22]], pinggang: 1.2, kaca: [1.28, .58, -1.86, -2.2], atap: 1.86, tiang: [.44, -.52, -1.34], lampu: [.24, .98], rel: 1, pijakan: 1, krom: 1, naik: .16 },
    suvBadan: { L: 4.82, W: 1.84, r: .39, as: [1.52, -1.3], bawah: .4, kap: [[2.36, .94], [2.24, 1.14], [1.22, 1.2]], pinggang: 1.17, kaca: [1.32, .64, -1.96, -2.2], atap: 1.86, tiang: [.44, -.56, -1.46], lampu: [.22, 1.0], rel: 1, pijakan: 1, krom: 1, pelapis: 1, dua: 1 },
    pikap: { L: 4.5, W: 1.68, r: .32, as: [1.52, -1.1], bawah: .32, kap: [[2.16, .82], [2.08, 1.0], [1.66, 1.12]], pinggang: 1.12, kaca: [1.74, 1.12, .28, .18], atap: 1.84, tiang: [], lampu: [.22, .84], bak: [.08, -2.2] },
    pikapGanda: { L: 5.2, W: 1.84, r: .39, as: [1.62, -1.45], bawah: .42, kap: [[2.5, .98], [2.34, 1.14], [1.36, 1.2]], pinggang: 1.18, kaca: [1.46, .78, -.72, -.92], atap: 1.8, tiang: [.36], lampu: [.24, .98], bak: [-1.0, -2.56], pijakan: 1, krom: 1 }
  }
  const M = (...a) => World.M(...a), kotak = (x, y, z) => new THREE.BoxGeometry(x, y, z), tab = (r, l, n = 14) => new THREE.CylinderGeometry(r, r, l, n).rotateZ(Q)
  const quad = (...q) => { const g = new THREE.BufferGeometry(), p = []; for (const [a, b, c, d] of q) p.push(...a, ...b, ...c, ...a, ...c, ...d); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g }
  const rakit = (k, cat) => {
    const J = JENIS[k], l = [], h = J.L / 2, w = J.W / 2, y0 = J.bawah, py = J.pinggang, t = (g, c, ...m) => l.push([g, c, M(...m)]), W1 = w - .02, W2 = w - .2
    // Badan bawah: siluet samping dengan lengkung roda, ditarik selebar mobil dengan sudut membulat.
    { const s = new THREE.Shape(), belakang = J.bak ? J.bak[0] : -h + .06, rr = J.r + .07; s.moveTo(-h + .1, y0 + .1); const busur = z => { for (let i = 0; i <= 8; i++) { const a = Math.PI - Math.PI * i / 8, x = z + rr * Math.cos(a), y = Math.max(y0, J.r + rr * Math.sin(a)); s.lineTo(x, y) } }
      s.lineTo(-h + .2, y0); s.lineTo(J.as[1] - rr - .02, y0); busur(J.as[1]); s.lineTo(J.as[0] - rr - .02, y0); busur(J.as[0]); s.lineTo(h - .16, y0); s.lineTo(h - .03, y0 + .12); s.lineTo(h - .02, J.kap[0][1] - .12); for (const [z, y] of J.kap) s.lineTo(z, y); s.lineTo(J.kaca[0], py)
      if (J.bak) { s.lineTo(J.bak[0] + .02, py); s.lineTo(J.bak[0] + .02, .78); s.lineTo(-h + .08, .78) } else { s.lineTo(J.kaca[3], py + (J.naik || 0) * .4); s.lineTo(-h + .05, py - .1); s.lineTo(-h + .02, y0 + .3) } s.closePath()
      const g = new THREE.ExtrudeGeometry(s, { depth: J.W - .16, bevelEnabled: true, bevelThickness: .08, bevelSize: .045, bevelOffset: -.045, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(J.W - .16) / 2); g.rotateY(-Q); l.push([g, cat, M(0, 0, 0)]) }
    // Rumah kaca: atap lebih sempit dari pinggang; tiap kaca berbingkai pilar.
    const [zf, zF, zB, zb] = J.kaca, A = J.atap, B = (u, y, z) => [u, y, z], yb = py + (J.naik || 0) * .4, sisi = (z, y) => { const v = (y - py) / (A - py); return W1 - .05 - (W1 - .05 - W2) * v }, dz = (y, a, b) => a + (b - a) * (y - py) / (A - py)
    t(quad(...[-1, 1].map(s => [B(s * W1, py - .03, zf), B(s * W2, A, zF), B(s * W2, A, zB), B(s * W1, py - .03, zb)]), [B(-W1, py - .03, zf), B(W1, py - .03, zf), B(W2, A, zF), B(-W2, A, zF)], [B(-W1, py - .03, zb), B(W1, py - .03, zb), B(W2, A, zB), B(-W2, A, zB)], [B(-W2, A, zF), B(W2, A, zF), B(W2, A, zB), B(-W2, A, zB)]), cat, 0, 0, 0)
    t(kotak(W2 * 2 - .1, .05, zF - zB - .16), cat, 0, A + .012, (zF + zB) / 2)
    { const ya = py + .05, yz = A - .07, q = [], pil = [null, ...J.tiang, null], o = .012; for (const s of [-1, 1]) for (let i = 0; i < pil.length - 1; i++) { const a0 = pil[i] == null ? dz(ya, zf, zF) - .11 : pil[i] - .045, a1 = pil[i] == null ? dz(yz, zf, zF) - .09 : pil[i] - .045, b0 = pil[i + 1] == null ? dz(ya, zb, zB) + .1 : pil[i + 1] + .045, b1 = pil[i + 1] == null ? dz(yz, zb, zB) + .12 : pil[i + 1] + .045, ak = pil[i + 1] == null ? yb - py : 0; if (a1 - b1 < .08) continue; const e = y => s * (W1 - (W1 - W2) * (y - py + .03) / (A - py + .03) + o); q.push([B(e(ya), ya, a0), B(e(yz), yz, a1), B(e(yz), yz, b1), B(e(ya + ak), ya + ak, b0)]) } t(quad(...q), kaca, 0, 0, 0)
      const muka = (z0, z1, m) => { const n = m * .014; t(quad([B(-W1 + .1, ya, dz(ya, z0, z1) + n), B(W1 - .1, ya, dz(ya, z0, z1) + n), B(W2 - .06, yz, dz(yz, z0, z1) + n), B(-W2 + .06, yz, dz(yz, z0, z1) + n)]), kaca, 0, 0, 0) }; muka(zf, zF, 1); muka(zb, zB, -1) }
    // Roda, pelek, dan ruang roda gelap.
    for (const z of J.as) for (const s of [-1, 1]) { t(tab(J.r, .2, 18), karet, s * (w - .11), J.r, z); t(tab(J.r * .66, .21, 12), '#a9afb4', s * (w - .1), J.r, z); t(tab(J.r * .3, .22, 6), '#6d7378', s * (w - .1), J.r, z); for (let i = 0; i < 5; i++) t(kotak(.215, J.r * .56, .035), '#83898e', s * (w - .1), J.r, z, 1, 1, 1, 0, i * 1.2566); t(kotak(.3, J.r * 1.7, J.r * 2.1), '#0f1112', s * (w - .3), J.r + .05, z) }
    // Muka: kisi, lampu, bumper, pelat polos.
    const [lb, ly] = J.lampu, yg = (ly + y0) / 2 + .06; t(kotak(J.W * .5, .2, .05), hitam, 0, ly - .03, h - .02); if (J.krom) for (const y of [.05, -.03, -.1]) t(kotak(J.W * .5, .022, .06), krom, 0, ly + y - .02, h - .012); t(kotak(J.W * .72, .15, .06), hitam, 0, yg - .13, h - .02)
    for (const s of [-1, 1]) { t(kotak(J.W * .2, .17, .1), hitam, s * (w - .24), ly + .02, h - .062, 1, 1, 1, 0); t(kotak(J.W * .16, .12, .1), '#eef4f5', s * (w - .24), ly + .03, h - .05); t(kotak(J.W * .06, .12, .3), '#e9eef0', s * (w - .055), ly + .04, h - .2); t(kotak(J.W * .062, .06, .08), '#f0a53a', s * (w - .053), ly - .01, h - .1); t(kotak(.12, .09, .04), '#dfe5e6', s * (w - .3), yg - .12, h - .005)
      const ek = J.bak ? .62 : py - .12; t(kotak(J.bak ? .1 : .14, J.dua ? .62 : J.bak ? .26 : .34, .07), '#b3202a', s * (w - .1), J.dua ? ek + .1 : ek - .05, -h + (J.bak ? .0 : .05)); if (!J.bak) t(kotak(.1, .08, .072), '#f0ead8', s * (w - .2), ek - .24, -h + .04)
      t(kotak(.16, .13, .1), cat, s * (w + .06), py + .1, zf - .16); t(kotak(.13, .1, .02), '#7d8b92', s * (w + .06), py + .1, zf - .215)
      for (const z of [...J.tiang.slice(0, 2), J.tiang.length ? null : .3].filter(z => z != null)) { t(kotak(.012, py - y0 - .22, .014), '#24282b', s * (w - .002), (py + y0) / 2 + .02, z); t(kotak(.02, .03, .16), J.krom ? krom : cat, s * (w + .008), py - .13, z + .16) }
      if (J.pijakan) t(kotak(.16, .05, J.as[0] - J.as[1] - J.r * 2 - .3), '#4b5054', s * (w + .02), y0 - .03, (J.as[0] + J.as[1]) / 2)
      if (J.pelapis) t(kotak(.03, .14, J.as[0] - J.as[1] - J.r * 2 - .2), J.dua ? '#8d8f8c' : '#33383b', s * (w - .002), y0 + .09, (J.as[0] + J.as[1]) / 2)
      if (J.rel) { t(kotak(.04, .035, zF - zB - .5), '#9aa0a4', s * (W2 - .1), A + .085, (zF + zB) / 2); for (const z of [zF - .3, zB + .3]) t(kotak(.05, .06, .08), '#6d7378', s * (W2 - .1), A + .05, z) } }
    t(kotak(.42, .12, .03), '#f1f1ec', 0, yg + .02, h + .005); t(kotak(.42, .12, .03), '#f1f1ec', 0, J.bak ? .56 : py - .42, -h + (J.bak ? -.02 : -.0)); t(kotak(J.W * .86, .13, .1), J.bak ? '#3a3f42' : hitam, 0, y0 + .12, -h + .04)
    if (!J.bak) { t(kotak(J.W * .5, .045, .04), J.krom ? krom : cat, 0, py - .27, -h + .02); t(kotak(.02, .02, .3), hitam, 0, A + .07, zB + .3) }
    if (J.serep) { t(new THREE.CylinderGeometry(.32, .32, .19, 18).rotateX(Q), karet, 0, .92, -h - .06); t(new THREE.CylinderGeometry(.27, .29, .21, 18).rotateX(Q), cat, 0, .92, -h - .07) }
    // Bak terbuka pick up.
    if (J.bak) { const [a, b] = J.bak, z = (a + b) / 2, D = a - b, tg = J.W > 1.8 ? .5 : .4, y = .8; t(kotak(J.W - .06, .06, D), '#5a5f62', 0, y, z); for (const s of [-1, 1]) { t(kotak(.06, tg, D), cat, s * (w - .05), y + tg / 2, z); t(kotak(.1, .04, D), J.W > 1.8 ? cat : '#d9dcdc', s * (w - .05), y + tg, z) } t(kotak(J.W - .08, tg, .06), cat, 0, y + tg / 2, b + .03); t(kotak(J.W - .08, tg, .06), cat, 0, y + tg / 2, a - .05); if (J.W < 1.8) { for (const s of [-1, 1]) for (const q of [.25, .75]) t(kotak(.075, tg - .06, .05), '#8d9294', s * (w - .045), y + tg / 2, b + D * q); t(kotak(J.W - .2, .05, .05), '#8d9294', 0, A - .05, a - .08); for (const s of [-1, 1]) t(kotak(.05, A - y - tg + .1, .05), '#8d9294', s * (w - .16), (A + y + tg) / 2 - .05, a - .08) } }
    return l
  }
  // Membulatkan bentuk: hidung dan buntut menyempit dilihat dari atas, atap sedikit cembung.
  const lengkung = (g, J) => { const P = g.attributes.position, h = J.L / 2, zc = (J.kaca[1] + J.kaca[2]) / 2, zl = (J.kaca[1] - J.kaca[2]) / 2
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const d = Math.max(0, z - (h - .95)) / .95, b = J.bak ? 0 : Math.max(0, -z - (h - .6)) / .6; x *= 1 - .17 * d * d - .09 * b * b; z -= .16 * d * Math.pow(Math.abs(x) / (J.W / 2), 3) - .07 * b * Math.pow(Math.abs(x) / (J.W / 2), 3); if (y > J.atap - .12) y -= .05 * Math.min(1.4, ((z - zc) / zl) ** 2) * (y - J.atap + .12) / .12; P.setXYZ(i, x, y, z) }
    g.computeVertexNormals() }
  const simpan = new Map(), buat = (k, cat) => { const n = k + cat; if (!simpan.has(n)) { const g = World.merge(rakit(k, cat)); lengkung(g, JENIS[k]); simpan.set(n, g) } return simpan.get(n) }
  const CAT = ['#eef0ee', '#eef0ee', '#c3c8cb', '#c3c8cb', '#1d2023', '#1d2023', '#5e6468', '#7c2329', '#8a7a62', '#2e4a6b']
  // Gabungkan beberapa mobil jadi satu bentuk. daftar: [x, y, z, arah, jenis, warna]
  const gabung = daftar => { const p = [], c = [], n = []; const v = new THREE.Vector3(), R = new THREE.Matrix3(); for (const [x, y, z, a, k, w] of daftar) { const g = buat(k, w), m = M(x, y, z, 1, 1, 1, a), P = g.attributes.position, N = g.attributes.normal; R.getNormalMatrix(m); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(R); n.push(v.x, v.y, v.z) } const C = g.attributes.color.array; for (let i = 0; i < C.length; i++) c.push(C[i]) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g }
  const daftar = [], bahan = () => bahan.m || (bahan.m = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 60, specular: '#3a3d40' }))
  const taruh = (x, y, z, a, k, w) => daftar.push([x, y, z, a, k, w])
  // Semua mobil parkir di dunia: yang didaftarkan pelabuhan dan penginapan, ditambah yang di pinggir jalan kota.
  const sebar = (scene, K) => {
    let sd = 9091; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pilih = l => l[Math.floor(rnd() * l.length)], URUT = ['mpvKecil', 'pikap', 'mpvBesar', 'suvKompak', 'mpvKecil', 'suvBesar', 'pikapGanda', 'mpvKecil', 'suvBadan', 'mpvBesar']
    const rute = [...Cerita.rute, ...Cerita.rute2].filter((q, i) => i % 2 == 0), P = World.POM, T = World.TEC; let n = 0
    Kota.JALAN.forEach((j, J) => { if (j.k == 'tanah') return; let jr = 10; const t = j.t; for (let i = 3; i < t.length - 3; i++) { jr += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (jr < 31) continue; const s = rnd() < .5 ? -1 : 1, w = (t[i][3] || j.w) + 1.55, dx = t[i + 1][0] - t[i - 1][0], dz = t[i + 1][1] - t[i - 1][1], L = Math.hypot(dx, dz), x = t[i][0] + dz / L * w * s, z = t[i][1] - dx / L * w * s; if (j.polos || (J == 0 && z > -690) || z < -1520 || (J == 0 && z < -1458)) continue
        if (Kota.jalan(x, z)[0] < 1.2 || rute.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.2) || Math.hypot(x - P.x, z - P.zz) < 24 || Math.hypot(x - T.x, z - T.zz) < 36 || K.solids.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 2.4)) continue
        jr = 0; const k = URUT[n++ % URUT.length], a = Math.atan2(dx, dz) + (s < 0 ? Math.PI : 0) + (rnd() - .5) * .06, y = World.base(x, z) + .02; taruh(x, y, z, a, k, pilih(CAT)); for (const q of [-1.15, 1.15]) K.solids.push({ x: x + q * Math.sin(a), z: z + q * Math.cos(a), r: .95, s: 2 }) } })
    const by = new Map(); for (const d of daftar) { const k = Math.floor(d[2] / 60) + ',' + Math.floor(d[0] / 90); by.has(k) ? by.get(k).push(d) : by.set(k, [d]) }
    for (const l of by.values()) { const g = gabung(l), m = new THREE.Mesh(g, bahan()), z = l.reduce((a, d) => a + d[2], 0) / l.length; m.castShadow = m.receiveShadow = true; scene.add(K.keep(m, z, true)); K.chunks[K.chunks.length - 1].far = 170 }
  }
  return { JENIS, CAT, buat, taruh, sebar, gabung, bahan, daftar }
})()
