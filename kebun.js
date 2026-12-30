// Kebun perkemahan, keranjang, dan alat pancing. Semua bentuk dibuat dari kode.
const Kebun = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M = World.M, Q = Math.PI / 2
  const BARANG = {
    tomat: { n: 'tomat', j: 'sayur', c: '#d8362a', kerja: 'Petik tomat' }, kangkung: { n: 'kangkung', j: 'sayur', c: '#4b8f3a', kerja: 'Panen kangkung' },
    wortel: { n: 'wortel', j: 'sayur', c: '#ee7a22', kerja: 'Cabut wortel' }, jagung: { n: 'jagung', j: 'sayur', c: '#f0c63a', kerja: 'Petik jagung' },
    terong: { n: 'terong', j: 'sayur', c: '#5b2f6e', kerja: 'Petik terong' }, bayam: { n: 'bayam', j: 'sayur', c: '#3f7d35', kerja: 'Panen bayam' },
    pisang: { n: 'pisang', j: 'buah', c: '#f2d343', kerja: 'Petik pisang' }, jeruk: { n: 'jeruk', j: 'buah', c: '#f08c1e', kerja: 'Petik jeruk' }, mangga: { n: 'mangga', j: 'buah', c: '#e0a83a', kerja: 'Petik mangga' },
    ikan: { n: 'ikan', j: 'ikan', c: '#8fa3a8' },
    ayam: { n: 'ayam', j: 'ayam', c: '#e8b9a0' }, telur: { n: 'telur', j: 'telur', c: '#d9a878' }, tempe: { n: 'tempe', j: 'tempe', c: '#e0cfa2' }, roti: { n: 'roti', j: 'roti', c: '#c98a45' }, susu: { n: 'susu', j: 'susu', c: '#f6f6f2' }, jus: { n: 'jus jambu', j: 'jus', c: '#e0607a' },
    kentang: { n: 'kentang', j: 'kentang', c: '#c9a262' }, kol: { n: 'kol', j: 'sayur', c: '#a9c97a' }, apel: { n: 'apel', j: 'buah', c: '#c9302c' }, anggur: { n: 'anggur', j: 'buah', c: '#6b2f6f' },
    udang: { n: 'udang', j: 'udang', c: '#ee8a5c' }, sosis: { n: 'sosis', j: 'sosis', c: '#b5472f' }, tahu: { n: 'tahu', j: 'tahu', c: '#f3eede' }, mi: { n: 'mi instan', j: 'mi', c: '#d8362a' },
    yoghurt: { n: 'yoghurt', j: 'yoghurt', c: '#f2f4f6' }, air: { n: 'air mineral', j: 'air', c: '#b9dcea' }, teh: { n: 'teh botol', j: 'teh', c: '#8a4a1e' },
    biskuit: { n: 'biskuit kelapa', j: 'camilan', c: '#d9b26a' }, wafer: { n: 'wafer cokelat', j: 'camilan', c: '#6b3a1c' }, keripik: { n: 'keripik singkong', j: 'camilan', c: '#e8b52c' }, kacang: { n: 'kacang atom', j: 'camilan', c: '#3f8f5a' }, cokelat: { n: 'cokelat', j: 'camilan', c: '#5a2f18' } }
  const TANAM = { 250: ['tomat', 'kangkung', 'pisang'], 436: ['wortel', 'jagung', 'jeruk'], 690: ['terong', 'bayam', 'mangga'] }
  const kucur = [], tas = {}, kulkas = {}, items = [], groups = []
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), sph = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b), cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
  // Helai daun: melebar di tengah, melengkung ke luar. Pangkal di titik asal, menjulur ke +z.
  const daun = (l, w, naik = .5, lipat = .12) => { const p = [], ix = [], n = 6; for (let i = 0; i <= n; i++) { const t = i / n, b = w * Math.sin(Math.PI * Math.min(1, t * .92 + .06)) ** .8, y = l * (naik * t - naik * 1.05 * t * t * t), z = l * t * (1 - .12 * naik); p.push(-b, y + b * lipat * 3, z, 0, y, z, b, y + b * lipat * 3, z); if (i) { const k = i * 3; ix.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 2, k + 1, k - 1, k - 1, k + 1, k + 2) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g }
  const hue = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), rnd()).getHexString()
  const mesh = (list, parent, x, y, z) => { const m = new THREE.Mesh(World.merge(list), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m }
  const roset = (n, l, w, a, b, naik) => Array.from({ length: n }, (_, i) => [daun(l * (.75 + rnd() * .4), w, naik + rnd() * .35), hue(a, b), M(0, .02 + .015 * (i % 3), 0, 1, 1, 1, i * 2.4 + rnd() * .3, i % 3 ? -.15 : -.6, 0)])
  // Tiap tanaman: bagian yang tinggal, dan bagian yang bisa dipetik.
  const RUPA = {
    tomat: () => { const s = [[cyl(.012, .014, .95), '#a98a5a', M(.03, .47, 0)], [cyl(.012, .016, .8), '#5b7d38', M(0, .4, 0)]]; for (let i = 0; i < 20; i++) s.push([daun(.2 + rnd() * .08, .055, .35), hue('#3f7431', '#6b9a43'), M(0, .16 + i * .034, 0, 1, 1, 1, i * 2.4, -.1, 0)]); const f = []; for (const [x, y, z, r] of [[.1, .42, .06, .042], [.05, .37, .1, .038], [.13, .34, .02, .04], [-.02, .52, .12, .036]]) f.push([sph(r, 12, 9), hue('#c92c22', '#e8503a'), M(x, y, z, 1, .88, 1)], [cyl(.004, .02, .012, 5), '#4d7a35', M(x, y + r * .86, z)]); return [s, f, .42] },
    terong: () => { const s = [[cyl(.012, .018, .6), '#4f5f38', M(0, .3, 0)]]; for (let i = 0; i < 14; i++) s.push([daun(.24 + rnd() * .06, .075, .4), hue('#4a7440', '#6d8f56'), M(0, .2 + i * .032, 0, 1, 1, 1, i * 2.4, -.1, 0)]); const f = []; for (const [x, z, y] of [[.13, .04, .34], [-.04, .14, .3]]) f.push([sph(.04, 12, 10), '#53286a', M(x, y - .05, z, 1, 1.9, 1)], [cyl(.012, .034, .03, 6), '#5c7f3c', M(x, y + .03, z)]); return [s, f, .32] },
    jagung: () => { const s = [[cyl(.014, .022, 1.35), '#7d9a45', M(0, .67, 0)]]; for (let i = 0; i < 9; i++) s.push([daun(.52, .035, .75), hue('#5d8a35', '#86ab4b'), M(0, .2 + i * .12, 0, 1, 1, 1, i * 2.9, -.35, 0)]); for (let i = 0; i < 6; i++) s.push([cyl(.003, .005, .24, 4), '#c9a95a', M(.03 * Math.cos(i), 1.44, .03 * Math.sin(i), 1, 1, 1, 0, .25 * Math.sin(i), -.25 * Math.cos(i))]); const f = [[sph(.036, 10, 9), '#eec23a', M(.05, .82, .05, 1, 2.6, 1, 0, .25, -.25)], [daun(.2, .035, .2), '#8fb04e', M(.04, .74, .06, 1, 1, 1, .4, -1.2, 0)], [daun(.2, .035, .2), '#7da143', M(.06, .74, .03, 1, 1, 1, 1.5, -1.2, 0)], [cyl(.012, .003, .05, 5), '#7a4a26', M(.075, .93, .075)]]; return [s, f, .8] },
    kangkung: () => { const s = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + .012 * (i % 4), h = .26 + rnd() * .1; s.push([cyl(.006, .008, h, 5), '#8fb765', M(r * Math.cos(a), h / 2, r * Math.sin(a), 1, 1, 1, 0, .16 * Math.sin(a), -.16 * Math.cos(a))]); for (let j = 0; j < 4; j++) s.push([daun(.15, .026, .45), hue('#3c7c30', '#66a044'), M(r * 1.4 * Math.cos(a), h * (.5 + j * .16), r * 1.4 * Math.sin(a), 1, 1, 1, a + j * 2.1, -.45, 0)]) } return [[], s, .12] },
    bayam: () => [[], [...roset(16, .17, .05, '#2f6a2d', '#56893a', .7), ...Array.from({ length: 9 }, (_, i) => [daun(.13, .045, .5), hue('#35702f', '#6a9a45'), M(0, .1 + .012 * i, 0, 1, 1, 1, i * 2.4, -.4, 0)])], .1],
    wortel: () => [[], [[cyl(.026, .02, .05, 9), '#ea7420', M(0, .015, 0)], [cyl(.022, .004, .17, 9), '#ea7420', M(0, -.09, 0)], ...Array.from({ length: 16 }, (_, i) => [daun(.26 + rnd() * .08, .02, 1.3), hue('#4d8a33', '#79ac4a'), M(0, .03, 0, 1, 1, 1, i * 2.4, -.75, 0)])], .1] }
  const pohon = (k, x, z, y, g) => {
    const s = []; const buah = []
    if (k == 'pisang') { // batang semu dengan daun lebar dan tandan rendah
      s.push([cyl(.09, .14, 1.9, 10), '#8f9a55', M(0, .95, 0)], [cyl(.1, .13, .7, 10), '#8a7448', M(0, .35, 0)]); for (let i = 0; i < 9; i++) s.push([daun(1.35 + rnd() * .3, .2, .55, .05), hue('#5f9438', '#8bb850'), M(0, 1.85, 0, 1, 1, 1, i * 2.4, -.75 + .1 * (i % 3), 0)]); s.push([cyl(.022, .026, .75, 7), '#7d8c46', M(0, 1.62, .26, 1, 1, 1, 0, 1.0, 0)])
      for (let i = 0; i < 5; i++) { const a = i * 1.257, l = []; for (let j = 0; j < 4; j++) l.push([sph(.02, 8, 7), hue('#e8c832', '#f7e060'), M(.055 * Math.cos(a + j * .28), .012 * j, .055 * Math.sin(a + j * .28), 1, 3.2, 1, 0, .35 * Math.sin(a + j * .28), -.35 * Math.cos(a + j * .28))]); buah.push([l, 0, 1.12 + i * .075, .56]) } }
    else {
      const d = k == 'jeruk' ? ['#3f6f2e', '#5f8f3c'] : ['#38602f', '#5c8238']; s.push([cyl(.07, .11, 1.3, 8), '#6b5138', M(0, .65, 0)]); for (let i = 0; i < 6; i++) { const a = i * 1.05; s.push([cyl(.02, .04, .85, 6), '#6b5138', M(.26 * Math.cos(a), 1.4, .26 * Math.sin(a), 1, 1, 1, 0, .75 * Math.sin(a), -.75 * Math.cos(a))]) }
      for (let i = 0; i < 230; i++) { const a = i * 2.4, t = rnd(), r = .95 * Math.sqrt(1 - (2 * t - 1) ** 2) * (.72 + .28 * rnd()), yy = 1.38 + 1.15 * t; s.push([daun(k == 'jeruk' ? .24 : .34, k == 'jeruk' ? .075 : .06, .1), hue(...d), M(Math.cos(a) * r, yy, Math.sin(a) * r, 1, 1, 1, -a + Q + rnd() - .5, .35 + rnd() * .5, 0)]) }
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; buah.push([[k == 'jeruk' ? [sph(.05, 12, 10), hue('#ee8418', '#f7a030'), M(0, 0, 0, 1, .94, 1)] : [sph(.05, 12, 10), hue('#dc8f2e', '#e8bb45'), M(0, -.01, 0, .95, 1.35, .8)], [cyl(.003, .004, .14, 4), '#57703a', M(0, .11, 0)]], Math.cos(a) * .72, 1.17 + .07 * (i % 2), Math.sin(a) * .72]) }
    }
    mesh(s, g, x, y, z); for (const [l, a, b, c] of buah) { const m = mesh(l, g, x + a, y + b, z + c); items.push({ k, x: x + a, z: z + c, m, ada: true, h: b, cx: x, cz: z }) }
  }
  function build(scene) {
    const keran = (x, z, g0, y0, ka = 0) => { const y1 = y0 ?? World.base(x, z), g = new THREE.Group(), X = x, Z = z, y = 0; g.position.set(x, y1, z); g.rotation.y = ka; g0.add(g); x = z = 0; mesh([[cyl(.05, .06, .95, 8), '#6d4f30', M(0, .47, 0)], [cyl(.016, .016, .8, 8), '#8d9196', M(.055, .42, 0)], [cyl(.013, .013, .17, 8), '#a9adb0', M(.12, .8, 0, 1, 1, 1, 0, 0, Q)], [cyl(.013, .011, .06, 8), '#a9adb0', M(.2, .775, 0)], [box(.07, .014, .018), '#c2412c', M(.13, .845, 0)], [cyl(.2, .16, .13, 16), '#77766c', M(.24, .06, 0)], [cyl(.17, .17, .012, 16), '#4f7f8c', M(.24, .115, 0)]], g, x, y, z); const w = new THREE.Mesh(cyl(.008, .011, .63, 8), new THREE.MeshLambertMaterial({ color: '#bfe6f0', transparent: true, opacity: .8 })); w.position.set(x + .2, y + .435, z); w.visible = false; g.add(w); kucur.push(w); World.solids.push({ x: X, z: Z, r: .1, s: 1 }) }
    for (const c of World.CAMPS) {
      const g = new THREE.Group(), y0 = World.base(-8.4, c.z - 7), [a, b, t] = TANAM[c.z]; scene.add(g); groups.push([g, c.z])
      for (const [k, x] of [[a, -7.6], [b, -9.3]]) {
        const s = [[box(.95, .2, 4.1), '#4a3423', M(0, .06, 0)]]; for (let i = 0; i < 40; i++) s.push([new THREE.IcosahedronGeometry(.05 + rnd() * .05, 0), hue('#3d2a1c', '#5f4630'), M((rnd() - .5) * .85, .15, (rnd() - .5) * 3.9)]); for (const q of [-1, 1]) s.push([cyl(.07, .07, 4.3, 7), '#7a5a3a', M(q * .52, .08, 0, 1, 1, 1, 0, Q, 0)], [cyl(.07, .07, 1.05, 7), '#6d4f30', M(0, .08, q * 2.1, 1, 1, 1, 0, 0, Q)]); mesh(s, g, x, y0, c.z - 7)
        for (let i = 0; i < 5; i++) { const [diam, petik, h] = RUPA[k](), z = c.z - 7 + (i - 2) * .78 + (rnd() - .5) * .08, r = rnd() * 6; if (diam.length) mesh(diam, g, x, y0 + .14, z).rotation.y = r; const m = mesh(petik, g, x, y0 + .16, z); m.rotation.y = r; items.push({ k, x, z, m, ada: true, h, cx: x, cz: z }) }
      }
      keran(-5.6, c.z - 10.2, g)
      pohon(t, -9.6, c.z - 2.9, World.base(-9.6, c.z - 2.9), g); const S = World.solids; S.push({ x: -9.6, z: c.z - 2.9, r: .14, s: 1 })
      // Papan kecil.
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const q = cv.getContext('2d'); q.fillStyle = '#8a6238'; q.fillRect(0, 0, 256, 96); q.fillStyle = '#fbf1da'; q.font = '700 58px "Barlow Condensed","Arial Narrow",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('KEBUN', 128, 52)
      const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide })); p.position.set(-6.75, y0 + .78, c.z - 4.7); p.rotation.y = 1.2; g.add(p); mesh([[cyl(.035, .04, .95), '#5d4329', M(0, .42, 0)]], g, -6.78, y0, c.z - 4.71)
    }
    for (const c of World.PARKIR) { const g = new THREE.Group(); scene.add(g); groups.push([g, c.z]); keran(...c.keran, g, Tempat.lantai(...c.keran), c.ka) }
  }
  const layar = z => groups.forEach(([g, c]) => g.visible = Math.abs(c - z) < 95)
  const dekat = (x, z) => { let b = null, d0 = 1.25; for (const q of items) if (q.ada) { const pj = q.h > .9 && q.cx != q.x || q.k == 'pisang', d = Math.hypot(q.x - x, q.z - z) - (pj ? .6 : 0); if (d < d0) { d0 = d; b = q } } return b }
  const tambah = (k, n = 1) => { tas[k] = (tas[k] || 0) + n; if (tas[k] <= 0) delete tas[k] }
  const simpan = (k, n = 1) => { kulkas[k] = (kulkas[k] || 0) + n; if (kulkas[k] <= 0) delete kulkas[k] } // isi kulkas camper
  const petik = q => { q.ada = false; q.m.visible = false; tambah(q.k) }
  const tumbuh = () => items.forEach(q => { q.ada = true; q.m.visible = true })
  const jumlah = j => Object.entries(kulkas).reduce((n, [k, v]) => n + (BARANG[k].j == j || k == j ? v : 0), 0)
  const isi = (w = tas) => Object.entries(w).filter(q => q[1] > 0).map(([k, v]) => `${BARANG[k].n} ${v}`).join(', ')
  // Ambil n bahan sejenis, yang paling banyak lebih dulu supaya beragam.
  const ambil = (j, n) => { const l = []; for (let i = 0; i < n; i++) { const k = Object.keys(kulkas).filter(q => BARANG[q].j == j || q == j).sort((a, b) => kulkas[b] - l.filter(q => q == b).length * .01 - kulkas[a] + l.filter(q => q == a).length * .01 || l.includes(a) - l.includes(b))[0]; if (!k) break; simpan(k, -1); l.push(k) } return l }

  // Ikan: badan meruncing di moncong dan pangkal ekor, punggung gelap ke perut terang. Kepala di +y supaya pas saat tergantung di kail.
  // t: tebal, h: tinggi badan, garis: garis samping, ekor: warna ekor, loreng: corak di punggung.
  const ikanList = (l, a, b, { t: tb = 1, h: tg = 1, kumis, garis, ekor, loreng } = {}) => {
    const r = l / 2, s = [], NS = 15, NA = 20, K = {}, campur = u => '#' + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString(), f = t => Math.sin(Math.PI * Math.min(1, t) ** .78) ** .92
    const cincin = (t, k) => { const q = k / NA * Math.PI * 2, g = f(t); return [Math.sin(q) * (.15 * tb * g + .022 * Math.min(1, t * 9)), -1.58 * t, -Math.cos(q) * (.335 * tg * g + .045 * Math.min(1, t * 9))] }
    const kena = (t, k) => { const q = Math.abs((k + .5) / NA * 2 - 1), n = 1 - q; if (garis && n > .4 && n < .5 && t > .16 && t < .97) return garis; if (loreng && n < .3 && t > .42 && t < .95 && Math.floor(t * NS + (n > .15 ? .5 : 0)) % 2) return loreng; return n < .3 ? a : n < .42 ? campur(.3) : n < .55 ? campur(.62) : b }
    for (let i = 0; i < NS; i++) for (let k = 0; k < NA; k++) { const t0 = i / NS, t1 = (i + 1) / NS, A = cincin(t0, k), B = cincin(t0, k + 1), C = cincin(t1, k), D = cincin(t1, k + 1), w = kena((t0 + t1) / 2, k); (K[w] = K[w] || []).push(...A, ...C, ...B, ...B, ...C, ...D) }
    const sirip = (pts, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat().map(q => q * r), 3)); return [g, k, null] }, w = .15 * tb, e = ekor || b; for (const k in K) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(K[k].map(q => q * r), 3)); s.push([g, k, null]) }
    s.push(sirip([[0, -1.52, 0], [0, -2.12, .44], [0, -1.78, 0], [0, -1.52, 0], [0, -1.78, 0], [0, -2.12, -.44]], e), sirip([[0, -.46, -.31 * tg], [0, -.62, -.34 * tg - .17], [0, -.98, -.29 * tg], [0, -.98, -.28 * tg], [0, -1.04, -.28 * tg - .1], [0, -1.38, -.12 * tg]], campur(.45)), sirip([[0, -.98, .26 * tg], [0, -1.06, .27 * tg + .12], [0, -1.38, .11 * tg]], e))
    for (const x of [-1, 1]) s.push(sirip([[x * w * .95, -.5, .04], [x * (w + .13), -.82, .1], [x * w * .98, -.63, .13]], campur(.75)), [sph(r * .052, 10, 8), '#e9e4cf', M(x * r * w * .8, -r * .2, -r * .05)], [sph(r * .036, 10, 8), '#14181a', M(x * r * (w * .8 + .026), -r * .2, -r * .05)])
    if (kumis) for (const x of [-1, 1]) s.push([cyl(r * .004, r * .012, r * .4, 5), a, M(x * r * .16, -r * .06, r * .1, 1, 1, 1, 0, .9, x * .9)]); return s }
  const IKAN = [['nila', 18, 27, '#7f8f92', '#c9cfc8'], ['ikan mas', 22, 34, '#d9832f', '#f0c27a'], ['gabus', 25, 38, '#4e5540', '#b9b28e'], ['mujair', 14, 22, '#6d7468', '#b7b79e'],
    // Ikan besar, hanya di tengah danau.
    ['patin', 52, 72, '#6f7f8c', '#dfe3e0', { t: 1.15, h: .8, kumis: 1 }], ['gurame', 38, 50, '#8a7f63', '#d8cba0', { h: 1.5 }], ['toman', 55, 75, '#3f4a44', '#c7a878', { t: 1.3, h: .66 }], ['baung', 45, 60, '#5b5648', '#cbbf9a', { t: 1.35, h: .68, kumis: 1 }], ['jelawat', 40, 58, '#7d8f86', '#d98a5a', { h: .95 }],
    // Ikan laut, dari pelabuhan. Dua terakhir berukuran besar.
    ['lema', 17, 27, '#4f7f8c', '#d9dfd8', { h: .84, garis: '#c9b45a' }], ['baronang', 18, 36, '#6d7048', '#c9bd84', { h: 1.3 }], ['kakap merah', 24, 65, '#c24a3a', '#f0b8a0', { h: 1.2 }], ['komo', 28, 65, '#33506a', '#cfd6da', { t: 1.35, h: .74, loreng: '#17283a' }], ['kerapu', 26, 70, '#7a5a42', '#c9a888', { t: 1.3, h: 1.1 }],
    // Ikan khas Maluku. momar: layang, kawalinya: selar bentong, bubara: kuwe, lolosi: ekor kuning, tatihu: madidihang muda.
    ['kawalinya', 16, 28, '#5a86a0', '#e6ebea', { h: .84, garis: '#e8c83a', ekor: '#d9b93a' }], ['momar', 18, 32, '#3f7a94', '#dfe6e4', { t: 1.15, h: .6, garis: '#9fc3b4', ekor: '#d8c25a' }], ['bubara', 22, 80, '#7d8f98', '#e2e6e3', { h: 1.42, t: .95, ekor: '#c9b458' }], ['lolosi', 18, 33, '#4a8fc0', '#e8c6c0', { h: .72, garis: '#f0d23a', ekor: '#f0c62a' }], ['cakalang', 38, 72, '#2c3f6a', '#d5dade', { t: 1.45, h: .78, garis: '#6d7f9c' }], ['tatihu', 55, 95, '#27405f', '#d9dcd2', { t: 1.4, h: .8, garis: '#e2c23c', ekor: '#e6c22e' }]]
  const pancing = new THREE.Group(), joran = new THREE.Group(), ujung = new THREE.Object3D(); pancing.add(joran); pancing.visible = false
  { const m = new THREE.Mesh(World.merge([[cyl(.013, .016, .34, 8), '#3a2a1c', M(0, .1, 0)], [cyl(.004, .011, 1.45, 7), '#c9702c', M(0, .95, 0)], [cyl(.032, .032, .03, 12), '#33383a', M(.035, .2, 0, 1, 1, 1, 0, 0, Q)]]), mat); m.castShadow = true; joran.add(m); ujung.position.y = 1.66; joran.add(ujung) }
  const tali = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(48), 3)), new THREE.LineBasicMaterial({ color: '#f2f2ea', transparent: true, opacity: .8 })); tali.frustumCulled = false; tali.visible = false
  const pelampung = new THREE.Mesh(World.merge([[sph(.07, 12, 8), '#e33d2c', M(0, .03, 0)], [cyl(.072, .05, .05, 12), '#ffffff', M(0, -.01, 0)], [cyl(.008, .008, .14, 5), '#2b2b2b', M(0, .13, 0)]]), mat); pelampung.visible = false
  const riak = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 32), new THREE.MeshBasicMaterial({ color: '#e8f6f6', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Q; m.visible = false; return m })
  const ikan = new THREE.Group()
  // cm: panjang tertentu, atau diundi: yang kecil lebih sering. n: jumlah ikan yang tergantung di satu tali.
  const bentuk = (i, cm0, jml = 1) => { ikan.clear(); const [n, a, b, c, d, o] = IKAN[i], cm = cm0 || Math.round(a + Math.random() ** 1.5 * (b - a)), m = new THREE.Mesh(World.merge(ikanList(cm / 100 * (o ? 1.05 : 1.5), c, d, o)), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#666', side: THREE.DoubleSide })); m.castShadow = true; ikan.add(m); for (let k = 1; k < jml; k++) { const q = m.clone(), s = k % 2 ? 1 : -1; q.position.set(s * .035 * Math.ceil(k / 2), -.075 * k, .02 * s); q.rotation.set(.1 * s, .9 * k, .22 * s); q.scale.setScalar(.9 + .1 * Math.random()); ikan.add(q) } return [n, cm] }
  const pasang = (scene, anak) => { anak.add(pancing); scene.add(tali, pelampung, ikan, ...riak); ikan.visible = false }
  // Tali dari ujung joran ke titik p, melendut sebesar s.
  const u0 = V(0, 0, 0), senar = (p, s) => { ujung.getWorldPosition(u0); const a = tali.geometry.attributes.position; for (let i = 0; i < 16; i++) { const t = i / 15; a.setXYZ(i, u0.x + (p.x - u0.x) * t, u0.y + (p.y - u0.y) * t - s * 4 * t * (1 - t), u0.z + (p.z - u0.z) * t) } a.needsUpdate = true; return u0 }

  // Keranjang rotan di lengan.
  const keranjang = new THREE.Group(), isian = []
  { const s = []; for (let i = 0; i < 4; i++) s.push([new THREE.TorusGeometry(.075 + i * .009, .011, 6, 20), i % 2 ? '#a5763f' : '#bb8a4e', M(0, -.2 + i * .024, 0, 1, 1, 1, 0, Q, 0)]); s.push([cyl(.07, .07, .012, 16), '#8f6536', M(0, -.205, 0)], [new THREE.TorusGeometry(.098, .008, 6, 20, Math.PI), '#8f6536', M(0, -.12, 0)]); keranjang.add(new THREE.Mesh(World.merge(s), mat)); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(sph(.03, 9, 7), new THREE.MeshLambertMaterial({ color: '#fff' })); m.position.set(.045 * Math.cos(i * 1.05) * (i ? 1 : 0), -.135, .045 * Math.sin(i * 1.05) * (i ? 1 : 0)); keranjang.add(m); isian.push(m) } }
  const penuhi = tanpaIkan => { const l = Object.entries(tas).filter(q => !(tanpaIkan && q[0] == 'ikan')).flatMap(([k, n]) => Array(Math.min(n, 3)).fill(BARANG[k].c)); isian.forEach((m, i) => { m.visible = i < l.length; if (l[i]) m.material.color.set(l[i]) }); return l.length > 0 }
  return { kucur, motor: {}, kulkas, simpan, BARANG, TANAM, tas, items, build, layar, dekat, petik, tambah, tumbuh, jumlah, isi, ambil, IKAN, bentuk, ikanList, pasang, pancing, joran, tali, pelampung, riak, ikan, senar, keranjang, penuhi }
})()
