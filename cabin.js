// Isi boks yang bisa dipakai: dapur dan kamar mandi. Koordinat dalam mm model truk, sama seperti SPOT.
const Cabin = (() => {
  const g = new THREE.Group(), P = (x, y, z) => [x / 1e3, z / 1e3, -y / 1e3], Q = Math.PI / 2
  const tank = { air: 80, bat: 90 }, done = { masak: 0, makan: 0, toilet: 0 }
  let on = () => {}, sfx = () => {}, say = () => {}
  let cook = null, eat = null, wc = null, view = null, kat = null, nasi = null
  const meja = {} // hidangan di meja, satu tempat untuk tiap jenis
  const o = {}, box = (x, y, z) => new THREE.BoxGeometry(x / 1e3, z / 1e3, y / 1e3), cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a / 1e3, b / 1e3, h / 1e3, n)
  const part = (name, list, at, parent = g) => { // tiap benda punya titik asal di alasnya
    const m = new THREE.Mesh(World.merge(list.map(([q, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => [q, c, World.M(...P(x, y, z), 1, 1, 1, ry, rx, rz)])), new THREE.MeshLambertMaterial({ vertexColors: true, color: '#b3aea4', side: THREE.DoubleSide }))
    m.position.set(...P(...at)); parent.add(m); o[name] = m; return m
  }
  const clear = (c, op) => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })
  const TOP = 2337, HOB = 2344, B1 = [-790, 490], B2 = [-790, 750], TBL = 2180, RC = [-790, 1860, 2322]

  function build(node) {
    node.body.add(g); nd = node; swing(0, 0)
    // Peralatan masak.
    part('pan', [[cyl(135, 105, 46, 24), '#33383a', 0, 0, 24], [cyl(118, 100, 4, 24), '#1f2324', 0, 0, 46], [box(190, 26, 16), '#6b4426', 215, 0, 42]], [...B1, HOB])
    part('pot', [[cyl(112, 108, 130, 24), '#c9cfce', 0, 0, 65], [cyl(100, 100, 4, 24), '#8c9594', 0, 0, 130], [box(268, 30, 12), '#4b5050', 0, 0, 104]], [...B2, HOB])
    part('kettle', [[cyl(62, 100, 135, 20), '#c94f2c', 0, 0, 68], [cyl(26, 30, 20), '#2c2f30', 0, 0, 145], [cyl(12, 20, 110), '#c94f2c', 0, -110, 95, .9], [box(16, 150, 14), '#2c2f30', 0, 0, 210], [box(16, 14, 80), '#2c2f30', 0, 70, 172], [box(16, 14, 80), '#2c2f30', 0, -70, 172]], [...B2, HOB])
    for (const [n, b] of [['ring1', B1], ['ring2', B2]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(.125, .011, 8, 32), new THREE.MeshBasicMaterial({ color: '#ff6a2a' })); m.rotation.x = Q; m.position.set(...P(...b, HOB + 3)); m.visible = false; g.add(m); o[n] = m }
    // Isian: cairan, nasi atau mi, dan taburan.
    const disc = new THREE.Mesh(cyl(112, 100, 8, 24), new THREE.MeshLambertMaterial({ color: '#fff' })); g.add(disc); o.fill = disc
    const bits = new THREE.Group(); g.add(bits); o.bits = bits
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 92 * Math.sqrt((i + .5) / 46), m = new THREE.Mesh(i % 3 ? new THREE.IcosahedronGeometry(.011, 0) : box(30, 14, 9), new THREE.MeshLambertMaterial({ color: '#fff' })); m.position.set(...P(Math.cos(a) * r, Math.sin(a) * r, 0)); m.rotation.set(i, i * 2, i * 3); m.userData = { a, r }; bits.add(m) }
    // Wadah saji; salinannya diletakkan di meja saat masakan jadi.
    part('plate', [[cyl(125, 78, 18, 26), '#f6f1e4', 0, 0, 9]], [...B1, HOB]); part('bowl', [[cyl(100, 52, 72, 26), '#e07a3a', 0, 0, 36]], [...B1, HOB]); part('kecil', [[cyl(62, 36, 40, 22), '#6d4a35', 0, 0, 20]], [...B1, HOB]); part('mug', [[cyl(42, 38, 92, 20), '#f3ecdc', 0, 0, 46], [box(14, 52, 50), '#f3ecdc', 0, 52, 48]], [...B1, HOB])
    { const m = new THREE.Mesh(cyl(36, 30, 104, 20), clear('#dff1f5', .42)); m.geometry.translate(0, .052, 0); m.position.set(...P(...B1, HOB)); g.add(m); o.gelas = m }
    part('grill', [[box(250, 330, 22), '#2a2c2e', 0, 0, 12], ...[-105, -70, -35, 0, 35, 70, 105].map(x => [box(12, 320, 16), '#3d4042', x, 0, 30]), [box(170, 24, 16), '#6b4426', 205, 0, 24]], [...B1, HOB])
    // Laci sajadah di lemari depan kamar mandi, dan bangku pijakan di dapur, rice cooker, dan wastafel.
    { const q = new THREE.Group(); g.add(q); o.laci = q; const kayu = '#d8c9a8', l = [[box(16, 380, 170), '#e2dccb', 0, 0, 0], [box(250, 340, 10), kayu, 130, 0, -70], [box(250, 10, 110), kayu, 130, 170, -20], [box(250, 10, 110), kayu, 130, -170, -20], [box(10, 340, 110), kayu, 252, 0, -20], [box(14, 130, 14), '#55595b', -26, 0, 20], [box(22, 12, 12), '#55595b', -14, 55, 20], [box(22, 12, 12), '#55595b', -14, -55, 20]]; const m = new THREE.Mesh(World.merge(l.map(([a, c, x, y, z]) => [a, c, World.M(...P(x, y, z))])), new THREE.MeshLambertMaterial({ vertexColors: true, color: '#c9c4ba' })); q.add(m)
      const t = o.tikarLaci = new THREE.Mesh(World.merge([[box(115, 150, 34), '#1f5a44', World.M(...P(110, -60, -46))], [box(117, 152, 7), '#d9b45a', World.M(...P(110, -60, -38))]]), m.material); q.add(t); { const w = o.setelanLaci = new THREE.Group(); for (const n of ['renang', 'biasa']) { const e = new THREE.Mesh(World.merge(n == 'renang' ? [[box(125, 150, 26), '#16313d', World.M(...P(110, 90, -50))], [box(121, 146, 26), '#17808c', World.M(...P(110, 90, -26))], [box(121, 40, 6), '#ea7a2c', World.M(...P(110, 90, -11))]] : [[box(125, 150, 30), '#345c8c', World.M(...P(110, 90, -48))], [box(121, 146, 36), '#1f1f23', World.M(...P(110, 90, -16))], [box(121, 40, 6), '#c6c1b5', World.M(...P(110, 90, 4))]]), m.material); e.visible = n == 'renang'; e.name = n; w.add(e) } q.add(w) } q.position.set(...P(548, -1000, 1960)) }
    o.bajuLaci = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(box(62, 150, 17), new THREE.MeshLambertMaterial({ color: '#fff' })); m.position.set(...P(212, i % 2 ? 85 : -75, -54 + 19 * Math.floor(i / 2))); m.visible = false; o.laci.add(m); return m })
    const bangku = (x, y, a, b, h) => { const l = [[box(a, b, 26), '#b98a55', x, y, h - 13], [box(a * .8, b - 60, 14), '#8f6536', x, y, h * .45]]; for (const s of [-1, 1]) for (const t of [-1, 1]) l.push([box(30, 30, h - 26), '#8f6536', x + s * (a / 2 - 26), y + t * (b / 2 - 40), (h - 26) / 2]); part('bangku' + y, l, [0, 0, 1420]) }
    bangku(-360, 440, 250, 1000, 220); bangku(-385, 1860, 240, 360, 220); bangku(-560, -790, 230, 330, 160)
    // Kulkas laci di samping dapur, dan keran rendah untuk membasuh kaki di kamar mandi.
    { const q = new THREE.Group(); g.add(q); o.kulkas = q; const pt = '#e9edec', l = [[box(20, 540, 330), '#c9cfce', 0, 0, 0], [box(300, 500, 10), pt, 160, 0, -150], [box(300, 10, 250), pt, 160, 250, -30], [box(300, 10, 250), pt, 160, -250, -30], [box(10, 500, 250), pt, 305, 0, -30], [box(16, 200, 16), '#55595b', -30, 0, 110], [box(26, 14, 14), '#55595b', -16, 88, 110], [box(26, 14, 14), '#55595b', -16, -88, 110], [box(6, 60, 60), '#5fa9bd', -12, 0, -20], [box(8, 6, 44), '#ffffff', -14, 0, -20], [box(8, 44, 6), '#ffffff', -14, 0, -20]]; q.add(new THREE.Mesh(World.merge(l.map(([a, c, x, y, z]) => [a, c, World.M(...P(-x, y, z))])), new THREE.MeshLambertMaterial({ vertexColors: true, color: '#d2d0ca' }))); q.position.set(...P(-518, 1300, 1900)); o.isiKulkas = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.036, 10, 8), new THREE.MeshLambertMaterial({ color: '#fff' })); m.position.set(...P(-70 - 85 * (i % 3), -190 + 95 * Math.floor(i / 3), -108 + 6 * (i % 2))); m.visible = false; q.add(m); return m }) }
// Keran di area shower: keran putar di batang shower, pipa turun, dan cucuran setinggi tangan anak.
    part('keranshower', [[cyl(12, 12, 190, 10), '#b4b9bb', -470, -640, 2180], [cyl(26, 26, 14, 18), '#c9cecf', -470, -607, 2090, Q], [cyl(11, 11, 90, 10), '#b4b9bb', -470, -645, 2090, Q], [cyl(12, 11, 34, 10), '#b4b9bb', -470, -690, 2078], [box(64, 14, 16), '#c2412c', -470, -676, 2264], [cyl(15, 15, 40, 12), '#b4b9bb', -470, -655, 2264, Q], [box(150, 90, 8), '#8d9698', -470, -690, 1474], [box(130, 6, 4), '#3f4a4d', -470, -675, 1479], [box(130, 6, 4), '#3f4a4d', -470, -700, 1479]], [0, 0, 0]); { const m = new THREE.Mesh(cyl(8, 11, 588, 8), clear('#bfe6f0', .75)); m.position.set(...P(-470, -690, 1770)); m.visible = false; g.add(m); o.flowK = m }
    // Sendok dan garpu di samping piring sebelum dipakai.
    part('alatmakan', [[box(9, 150, 4), '#c9cdd0', -95, 0, 3], [cyl(14, 14, 5, 12), '#c9cdd0', -95, -72, 4], [box(9, 150, 4), '#c9cdd0', 95, 0, 3], [box(18, 36, 4), '#c9cdd0', 95, -72, 3]], [800, 1040, TBL])
    // Penanak nasi di lemari sebelah kulkas.
    part('cooker', [[cyl(118, 108, 150, 28), '#efece4', 0, 0, 82], [cyl(100, 120, 34, 28), '#dcd8cd', 0, 0, 174], [box(60, 20, 22), '#3b3f41', 0, 0, 200], [box(12, 92, 70), '#c94f2c', 112, 0, 74], [box(30, 26, 16), '#efece4', 116, 0, 128]], [...RC])
    { const m = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), new THREE.MeshBasicMaterial({ color: '#555' })); m.position.set(...P(RC[0] + 122, RC[1], RC[2] + 74)); g.add(m); o.lampu = m }
    { const q = new THREE.Mesh(World.merge(Kebun.ikanList(.2, '#b9803f', '#d9a862')), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); q.rotation.set(0, .5, Q); const w = new THREE.Group(); q.position.set(-.1, .012, 0); w.add(q); g.add(w); o.ikan = w }
    const water = new THREE.Mesh(cyl(100, 100, 3, 26), new THREE.MeshLambertMaterial({ color: '#5fa9bd' })); water.scale.z = 1.25; water.position.set(...P(-840, -1165, 1886)); g.add(water); o.wcw = water
    // Air mengalir, uap, tetes pancuran.
    const st = (n, r, h, at) => { const m = new THREE.Mesh(cyl(r, r * 1.2, h, 8), clear('#bfe6f0', .75)); m.position.set(...P(...at)); m.visible = false; g.add(m); o[n] = m }
    st('flowS', 8, 185, [-790, 90, 2427]); st('flowT', 7, 96, [-905, -770, 2374])
    o.steam = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.04, 1), clear('#ffffff', .3)); m.visible = false; g.add(m); m.userData.p = i / 12; return m })
    idle()
  }
  let nd, alir = '', uap = false
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  // Pintu lipat dan tutup kloset memakai sambungan model: 0 tertutup.
  const swing = (d, l) => { nd.bath_leaf_a.rotation.y = 1.5 * (1 - d); nd.bath_leaf_b.rotation.y = -3 * (1 - d); nd.toilet_lid.rotation.x = 1.64 * l }
  const vis = (l, v) => l.forEach(n => o[n].visible = v)
  function idle() { vis(['pan', 'pot'], true); vis(['kettle', 'ring1', 'ring2', 'fill', 'flowS', 'plate', 'bowl', 'kecil', 'mug', 'gelas', 'grill', 'ikan'], false); o.bits.visible = false; o.pot.position.set(...P(...B2, HOB)); o.pan.position.set(...P(...B1, HOB)) }

  // ---- Masakan. Tiap langkah: tekan, tunggu, aduk, atau angkat pada waktu yang pas.
  // '*' diganti warna bahan yang dipakai. Beras, bumbu, teh, dan kopi selalu ada di lemari.
  const API = { t: 'Kompor siap', b: 'Nyalakan kompor', nyala: 1 }, ANGKAT = { angkat: 8, ok: [.45, .78], t: 'Angkat saat jarum di bagian hijau' }, AIRPANCI = { t: 'Isi panci', b: 'Buka keran', air: 1, d: 1.8, isi: '#9cc6cf' }, DIDIH = { tunggu: 4, t: 'Menunggu air mendidih' }
  const ULEK = [{ t: 'Cuci tomatnya dulu', b: 'Cuci tomat', air: 1, d: 1.3 }, { t: 'Tomat sudah bersih', b: 'Masukkan tomat, cabai, dan bawang', isi: '#d8543a', bits: ['#d8362a', '#d8362a', '#8e3b63', '#5f9440'] }]
  const KAT = { nasi: 'Nasi dan mi', lauk: 'Lauk', sambal: 'Sambal', sayur: 'Sayur', minum: 'Minuman', buah: 'Buah' }
  const MENU = {
    putih: { n: 'Nasi putih', k: 'nasi', cooker: 1, air: 2, bat: 5, saji: 'plate' },
    goreng: { n: 'Nasi goreng', k: 'nasi', alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 7, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Tumis bumbu', desis: 1, isi: '#a8552a', bits: ['#c8442e', '#e8d9b8'], jarang: 1 }, { t: 'Bumbu sudah harum', b: 'Masukkan nasi', desis: 1, isi: '#e8dcc0', bits: ['#fbf5e4', '#f0e2c0'] }, { aduk: 6, t: 'Aduk sampai rata' }, { t: 'Nasi sudah kecokelatan', b: 'Tambah telur dan daun bawang', desis: 1, bits: ['#c98a45', '#d9a05a', '#ffe08a', '#5f9440'] }, ANGKAT] },
    mi: { n: 'Mi kuah telur', k: 'nasi', alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 6, saji: 'bowl', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan mi', isi: '#e6c77a', bits: ['#f0d58e', '#e9c873'] }, { t: 'Mi mulai lunak', b: 'Masukkan telur dan daun bawang', bits: ['#f0d58e', '#fff6df', '#5f9440'] }, ANGKAT] },
    bakar: { n: 'Ikan bakar', k: 'lauk', bahan: { ikan: 1 }, alat: 'grill', at: B1, ring: 'ring1', h: 36, air: 0, bat: 6, saji: 'plate', ikan: '#8a4a22', langkah: [API, { t: 'Panggangan panas', b: 'Oles bumbu dan taruh ikan', desis: 1, ikan: 1 }, { aduk: 4, b: 'Balik ikan', t: 'Balik ikan pelan-pelan' }, ANGKAT] },
    kuning: { n: 'Ikan kuah kuning', k: 'lauk', bahan: { ikan: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 6, saji: 'bowl', ikan: '#d9a83c', langkah: [AIRPANCI, API, { t: 'Air mulai panas', b: 'Masukkan kunyit dan bumbu', isi: '#e3a928', bits: ['#f2cc55', '#c8442e', '#5f9440'], jarang: 1 }, DIDIH, { t: 'Kuahnya harum', b: 'Masukkan ikan', ikan: 1 }, ANGKAT] },
    bening: { n: 'Ikan kuah bening', k: 'lauk', bahan: { ikan: 1, tomat: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 6, saji: 'bowl', ikan: '#c9c3ae', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan ikan', isi: '#d9ddc6', ikan: 1 }, { t: 'Ikan mulai matang', b: 'Tambah tomat dan kemangi', bits: ['#d8362a', '#5f9440'], jarang: 1 }, ANGKAT] },
    ayam: { n: 'Ayam goreng', k: 'lauk', bahan: { ayam: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 6, saji: 'plate', langkah: [{ t: 'Cuci ayamnya dulu', b: 'Cuci ayam', air: 1, d: 1.6, bits: ['#e8b9a0', '#dca78c'], jarang: 1 }, { ...API, isi: '#c9962f' }, { t: 'Minyak panas', b: 'Goreng ayam', desis: 1, bits: ['#b87030', '#a85f26', '#c98440'], jarang: 1 }, { aduk: 4, b: 'Balik ayam', t: 'Balik sampai kecokelatan' }, ANGKAT] },
    dadar: { n: 'Telur dadar', k: 'lauk', bahan: { telur: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 4, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Tuang telur kocok', desis: 1, isi: '#f0c24a', bits: ['#5f9440', '#c8442e', '#f7dc8a'], jarang: 1 }, ANGKAT] },
    tempe: { n: 'Tempe goreng', k: 'lauk', bahan: { tempe: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 5, saji: 'plate', langkah: [{ ...API, isi: '#c9962f' }, { t: 'Minyak panas', b: 'Goreng tempe', desis: 1, bits: ['#c98a45', '#b87a38', '#d9a05a'] }, { aduk: 4, b: 'Balik tempe', t: 'Balik sampai renyah' }, ANGKAT] },
    rotibakar: { n: 'Roti bakar', k: 'nasi', bahan: { roti: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 3, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Taruh roti', desis: 1, bits: ['#c98a45', '#e0b070', '#b87a38'] }, ANGKAT] },
    migoreng: { n: 'Mi goreng', k: 'nasi', bahan: { mi: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 5, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Tumis bumbu', desis: 1, isi: '#8a4a22', bits: ['#c8442e', '#e8d9b8', '#5f9440'], jarang: 1 }, { t: 'Bumbu sudah harum', b: 'Masukkan mi', desis: 1, isi: '#b8752e', bits: ['#d99a42', '#c98434', '#5f9440'] }, { aduk: 5, t: 'Aduk sampai rata' }, ANGKAT] },
    sosis: { n: 'Sosis goreng', k: 'lauk', bahan: { sosis: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 4, saji: 'plate', langkah: [{ ...API, isi: '#c9962f' }, { t: 'Minyak panas', b: 'Goreng sosis', desis: 1, bits: ['#b5472f', '#a03a26', '#c9604a'] }, { aduk: 4, b: 'Balik sosis', t: 'Balik sampai merekah' }, ANGKAT] },
    tahu: { n: 'Tahu goreng', k: 'lauk', bahan: { tahu: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 5, saji: 'plate', langkah: [{ ...API, isi: '#c9962f' }, { t: 'Minyak panas', b: 'Goreng tahu', desis: 1, bits: ['#e0b45c', '#d9a548', '#eac87e'], jarang: 1 }, { aduk: 4, b: 'Balik tahu', t: 'Balik sampai keemasan' }, ANGKAT] },
    udang: { n: 'Udang goreng mentega', k: 'lauk', bahan: { udang: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 5, saji: 'plate', langkah: [{ t: 'Cuci udangnya dulu', b: 'Cuci udang', air: 1, d: 1.6, bits: ['#9fb0b0', '#c9b8ae'], jarang: 1 }, { ...API, isi: '#e8c25a' }, { t: 'Mentega meleleh', b: 'Masukkan udang', desis: 1, bits: ['#ee8a5c', '#e2703e', '#f2a27a'], jarang: 1 }, { aduk: 4, t: 'Aduk sampai udangnya merah' }, ANGKAT] },
    dabu: { n: 'Dabu-dabu', k: 'sambal', bahan: { tomat: 1 }, alat: 'kecil', at: B1, h: 34, air: 1, bat: 0, saji: 'kecil', langkah: [...ULEK, { t: 'Tinggal diberi perasan jeruk', b: 'Siram minyak dan jeruk', isi: '#d9743a' }, { aduk: 3, t: 'Aduk rata' }] },
    colo: { n: 'Colo-colo', k: 'sambal', bahan: { tomat: 1 }, alat: 'kecil', at: B1, h: 34, air: 1, bat: 0, saji: 'kecil', langkah: [...ULEK, { t: 'Tinggal diberi kecap', b: 'Tambah kecap dan jeruk', isi: '#3b1c10' }, { aduk: 3, t: 'Aduk rata' }] },
    sarden: { n: 'Sarden pedas', k: 'lauk', bahan: { sarden: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 4, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Tumis bawang dan cabai', desis: 1, isi: '#a8341c', bits: ['#c8442e', '#e8d9b8'], jarang: 1 }, { t: 'Bumbu sudah harum', b: 'Tuang sarden', desis: 1, isi: '#b53a22', bits: ['#8a5a48', '#7a4a3c', '#c9604a'] }, { aduk: 4, t: 'Aduk pelan supaya ikannya utuh' }, ANGKAT] },
    kornet: { n: 'Kornet telur', k: 'lauk', bahan: { kornet: 1, telur: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 0, bat: 4, saji: 'plate', langkah: [API, { t: 'Wajan panas', b: 'Tumis kornet', desis: 1, bits: ['#b5604a', '#9c4a38', '#c97a60'] }, { t: 'Kornet sudah harum', b: 'Tuang telur kocok', desis: 1, isi: '#f0c24a', bits: ['#b5604a', '#f7dc8a', '#9c4a38'] }, { aduk: 4, b: 'Balik', t: 'Balik sampai matang' }, ANGKAT] },
    rendang: { n: 'Ayam rendang', k: 'lauk', bahan: { ayam: 1, bumburendang: 1, santan: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 3, bat: 9, saji: 'bowl', langkah: [{ t: 'Cuci ayamnya dulu', b: 'Cuci ayam', air: 1, d: 1.6, bits: ['#e8b9a0', '#dca78c'], jarang: 1 }, API, { t: 'Panci panas', b: 'Masukkan bumbu rendang dan santan', isi: '#c98a5a', bits: ['#b87030', '#a85f26'], jarang: 1 }, { aduk: 6, t: 'Aduk supaya santannya tidak pecah' }, { t: 'Kuahnya mengental', b: 'Kecilkan api', isi: '#6b3a1e', bits: ['#7a4422', '#5a2f16', '#8a5228'] }, ANGKAT] },
    soto: { n: 'Soto ayam', k: 'lauk', bahan: { ayam: 1, bumbusoto: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 7, saji: 'bowl', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan ayam dan bumbu soto', isi: '#e0b53c', bits: ['#e8c9a0', '#d9b083', '#5f9440'], jarang: 1 }, { t: 'Kuahnya harum', b: 'Tambah kol dan daun bawang', bits: ['#e8c9a0', '#c3da98', '#5f9440'] }, ANGKAT] },
    kangkung: { n: 'Tumis kangkung', k: 'sayur', bahan: { kangkung: 2 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 5, saji: 'plate', langkah: [{ t: 'Cuci kangkungnya dulu', b: 'Cuci kangkung', air: 1, d: 1.6, bits: ['#4f9440', '#3c7c30'] }, { ...API, isi: '#5c6b2c' }, { t: 'Wajan panas', b: 'Masukkan bawang dan cabai', desis: 1, bits: ['#3f7d35', '#2f6a2d', '#3f7d35', '#c8442e', '#e8d9b8'] }, { aduk: 5, t: 'Aduk sampai layu' }, ANGKAT] },
    terong: { n: 'Terong balado', k: 'sayur', bahan: { terong: 1 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 5, saji: 'plate', langkah: [{ t: 'Cuci terongnya dulu', b: 'Cuci terong', air: 1, d: 1.6, bits: ['#5b2f6e', '#e9dcc4'] }, { ...API, isi: '#a8341c' }, { t: 'Wajan panas', b: 'Masukkan bumbu balado', desis: 1, bits: ['#5b2f6e', '#c8301f', '#e0cfa8'] }, { aduk: 5, t: 'Aduk sampai bumbunya menempel' }, ANGKAT] },
    bayam: { n: 'Sayur bening bayam', k: 'sayur', bahan: { bayam: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 3, bat: 5, saji: 'bowl', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan bayam', isi: '#c9d3a8', bits: ['#3f7d35', '#2f6a2d', '#f0c63a'] }, ANGKAT] },
    sup: { n: 'Sup kentang dan kol', k: 'sayur', bahan: { kentang: 1, kol: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 6, saji: 'bowl', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan kentang', isi: '#e6d9a8', bits: ['#e0bf72', '#d9b25f'], jarang: 1 }, { t: 'Kentang mulai empuk', b: 'Tambah kol dan bumbu', bits: ['#e0bf72', '#c3da98', '#a9c97a', '#5f9440'] }, ANGKAT] },
    supjagung: { n: 'Sup jagung telur', k: 'sayur', bahan: { jagungkaleng: 1, telur: 1 }, alat: 'pot', at: B2, ring: 'ring2', h: 118, air: 4, bat: 5, saji: 'bowl', langkah: [AIRPANCI, API, DIDIH, { t: 'Air mendidih', b: 'Masukkan jagung', isi: '#f0d88a', bits: ['#f0c63a', '#e0a82a'] }, { t: 'Jagungnya empuk', b: 'Tuang telur sambil diaduk', bits: ['#f0c63a', '#fff6df', '#5f9440'] }, ANGKAT] },
    capcay: { n: 'Tumis sayur', k: 'sayur', bahan: { sayur: 2 }, alat: 'pan', at: B1, ring: 'ring1', h: 50, air: 1, bat: 5, saji: 'plate', langkah: [{ t: 'Cuci sayurnya dulu', b: 'Cuci sayur', air: 1, d: 1.6, bits: ['*', '*'] }, { ...API, isi: '#8a7a3c' }, { aduk: 6, t: 'Aduk sampai layu' }, ANGKAT] },
    air: { n: 'Air putih', k: 'minum', alat: 'gelas', at: B1, air: 1, bat: 0, saji: 'gelas', isi: '#cfe9ef', langkah: [{ t: 'Gelas sudah siap', b: 'Tuang air putih', air: 1, d: 1.2 }] },
    teh: { n: 'Teh hangat', k: 'minum', alat: 'kettle', at: B2, ring: 'ring2', h: 150, air: 2, bat: 3, saji: 'mug', isi: '#a5521c', hangat: 1, langkah: [{ t: 'Isi ketel', b: 'Buka keran', air: 1, d: 1.6 }, API, { tunggu: 5, t: 'Menunggu air mendidih' }, { t: 'Air mendidih', b: 'Seduh teh', padam: 1, d: 1.2 }] },
    kopi: { n: 'Kopi hitam', k: 'minum', alat: 'kettle', at: B2, ring: 'ring2', h: 150, air: 2, bat: 3, saji: 'mug', isi: '#3a2113', hangat: 1, langkah: [{ t: 'Isi ketel', b: 'Buka keran', air: 1, d: 1.6 }, API, { tunggu: 5, t: 'Menunggu air mendidih' }, { t: 'Air mendidih', b: 'Seduh kopi', padam: 1, d: 1.2 }] },
    jeruk: { n: 'Es jeruk', k: 'minum', bahan: { jeruk: 1 }, alat: 'gelas', at: B1, air: 1, bat: 1, saji: 'gelas', isi: '#f2a63a', langkah: [{ t: 'Cuci jeruknya dulu', b: 'Cuci jeruk', air: 1, d: 1.2 }, { aduk: 3, b: 'Peras jeruk', t: 'Peras jeruk ke gelas' }, { t: 'Tinggal diberi es', b: 'Tambah air dan es' }] },
    susu: { n: 'Susu', k: 'minum', bahan: { susu: 1 }, alat: 'gelas', at: B1, air: 0, bat: 0, saji: 'gelas', isi: '#f7f5ee', langkah: [{ t: 'Gelas sudah siap', b: 'Tuang susu', isi: '#f7f5ee' }] },
    jus: { n: 'Jus buah', k: 'minum', bahan: { jus: 1 }, alat: 'gelas', at: B1, air: 0, bat: 0, saji: 'gelas', isi: '#e0607a', langkah: [{ t: 'Gelas sudah siap', b: 'Tuang jus', isi: '#e0607a' }] },
    tehbotol: { n: 'Es teh', k: 'minum', bahan: { teh: 1 }, alat: 'gelas', at: B1, air: 0, bat: 1, saji: 'gelas', isi: '#8a4a1e', langkah: [{ t: 'Gelas sudah siap', b: 'Tuang teh kotak dan es', isi: '#8a4a1e' }] },
    yoghurt: { n: 'Yoghurt stroberi', k: 'minum', bahan: { yoghurt: 1 }, alat: 'gelas', at: B1, air: 0, bat: 0, saji: 'gelas', isi: '#f2b6c2', langkah: [{ t: 'Gelas sudah siap', b: 'Tuang yoghurt', isi: '#f2b6c2' }] },
    salad: { n: 'Salad buah', k: 'buah', bahan: { buah: 2 }, alat: 'bowl', at: B1, h: 62, air: 1, bat: 1, saji: 'bowl', langkah: [{ t: 'Cuci buahnya dulu', b: 'Cuci buah', air: 1, d: 1.6, bits: ['*', '*'], jarang: 1 }, { t: 'Buah sudah bersih', b: 'Tambah yoghurt', isi: '#f7f1e6', bits: ['*', '*', '#fbf7ee'] }, { aduk: 4, t: 'Aduk pelan' }] } }
  const cukup = r => !r.bahan || Object.entries(r.bahan).every(([j, n]) => Kebun.jumlah(j) >= n), perlu = r => 'perlu ' + Object.entries(r.bahan).map(([j, n]) => `${(Kebun.BARANG[j] || {}).n || j} ${n}`).join(' dan ')
  const tint = l => o.bits.children.forEach((m, i) => { m.material.color.set(l[i % l.length]); m.visible = true })
  function start(k) {
    const r = MENU[k]; if (tank.air < r.air) return say('Tangki air kurang. Isi air di luar truk dulu.'); if (tank.bat < r.bat) return say('Baterai kurang. Beristirahat sampai pagi untuk mengisi dari panel surya.')
    if (!cukup(r)) return say('Bahannya belum cukup.'); const pakai = Object.entries(r.bahan || {}).flatMap(([j, n]) => Kebun.ambil(j, n))
    if (r.cooker) { tank.air -= r.air; cook = { r: { ...r, alat: 'pot', at: B2, h: 118, langkah: [{ t: 'Takar berasnya', b: 'Cuci beras', air: 1, d: 2, isi: '#e9ece6', bits: ['#ffffff', '#f4f0e4'] }] }, i: 0, t: 0, n: 0, busy: 0, nyala: false, mutu: 'pas', pakai: [], cooker: true }; return on() }
    idle(); if (r.at == B1 && r.alat != 'pan') { o.pan.visible = false; o[r.alat].visible = true } if (r.alat == 'kettle') { o.pot.visible = false; o.kettle.visible = true } tank.air -= r.air; cook = { r, i: 0, t: 0, n: 0, busy: 0, nyala: false, mutu: 'pas', pakai }; on()
  }
  const step = () => cook.r.langkah[cook.i]
  function next() { cook.i++; cook.t = 0; cook.n = 0; if (cook.i >= cook.r.langkah.length) serve(); on() }
  function serve() {
    const r = cook.r; if (cook.cooker) { cook = null; idle(); nasi = { s: 'cuci', t: 0 }; kat = null; say('Beras sudah bersih. Masukkan ke rice cooker.'); return hook.ke && hook.ke('rice') }
    tank.bat -= r.bat; const col = o.bits.children.map(m => '#' + m.material.color.getHexString()); sajikan(r, cook.mutu, '#' + o.fill.material.color.getHexString(), cook.bit ? col : null); cook = null; kat = null; idle()
  }
  // Tempat di meja [x, y] dan besar wadahnya. Nasi paling dekat dengan kursi.
  const TEMPAT = { nasi: [800, 1035, .74], minum: [640, 1045, .92], sambal: [972, 1035, .85], lauk: [800, 815, .74], sayur: [612, 815, .72], buah: [990, 815, .72] }, hook = {}
  function sajikan(r, mutu, isi, col) {
    const [x, y, s] = TEMPAT[r.k], q = new THREE.Group(), lam = new THREE.MeshLambertMaterial({ vertexColors: true }), w = o[r.saji], d = { r, n: r.n, mutu, sisa: 1, q }; q.position.set(...P(x, y, TBL)); q.scale.setScalar(s)
    const m = new THREE.Mesh(w.geometry, w.material); m.castShadow = true; q.add(m); const lapis = (gg, k, h) => { const c = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ color: k })); c.position.y = h; q.add(c); return c }
    if (r.saji == 'gelas') { d.cair = lapis(cyl(32, 28, 84, 18).translate(0, .042, 0), r.isi, .008); d.cair.material.transparent = true; d.cair.material.opacity = r.n == 'Air putih' ? .55 : .95 }
    else if (r.saji == 'mug') d.cair = lapis(cyl(36, 36, 3, 20), r.isi, .084)
    else {
      const [rr, h] = { plate: [.098, .02], bowl: [.084, .058], kecil: [.05, .033] }[r.saji]
      if (r.n == 'Nasi putih') { d.isi = lapis(new THREE.SphereGeometry(1, 22, 10, 0, 6.284, 0, Math.PI / 2).scale(.082, .05, .082), '#fbf8ef', .018); col = ['#ffffff', '#f6f1e2'] } else if (r.alat != 'grill') d.isi = lapis(cyl(rr * 1e3, rr * 940, 6, 24), isi, h)
      if (col) { const l = []; for (let i = 0; i < 44; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / 44), t = rr * .92 * u, nas = r.n == 'Nasi putih', hh = nas ? .018 + .05 * Math.sqrt(Math.max(0, 1 - (t / .084) ** 2)) : h + .006; l.push([nas ? new THREE.SphereGeometry(.0055, 5, 4).scale(1.7, 1, 1) : i % 3 ? new THREE.IcosahedronGeometry(rr * .13, 0) : new THREE.BoxGeometry(rr * .36, rr * .1, rr * .16), col[i % col.length], World.M(Math.cos(a) * t, hh, Math.sin(a) * t, 1, 1, 1, i, nas ? 0 : i * .4, 0)]) } d.taburan = new THREE.Mesh(World.merge(l), lam); d.taburan.castShadow = true; q.add(d.taburan) }
      if (r.ikan) { const f = new THREE.Mesh(World.merge(Kebun.ikanList(.21, r.ikan, '#' + new THREE.Color(r.ikan).lerp(new THREE.Color('#f0d9a0'), .35).getHexString())), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), v = new THREE.Group(); f.rotation.set(0, 1.35, Q); f.position.set(-.1, 0, 0); f.castShadow = true; v.add(f); v.position.y = h + (r.saji == 'bowl' ? .012 : .022); v.rotation.y = .3; q.add(v); d.ikan = v; if (r.alat == 'grill') { d.taburan = new THREE.Mesh(World.merge([0, 1, 2].map(i => [new THREE.CylinderGeometry(.022, .022, .004, 14), i == 2 ? '#d8362a' : '#a8c95a', World.M(-.06 + i * .05, h + .004, .068 - .01 * (i % 2))])), lam); q.add(d.taburan) } }
    }
    g.add(q); meja[r.k] = d; done.masak++; const j = Object.keys(meja).length; say(`${r.n} siap di meja${mutu != 'pas' ? ', ' + mutu : ''}. ${j == 1 ? 'Bisa ditambah hidangan lain.' : `Ada ${j} hidangan.`}`, 3200)
  }
  const kosongkan = k => { g.remove(meja[k].q); delete meja[k] }, daftar = () => Object.keys(TEMPAT).filter(k => meja[k]).map((k, i) => i ? meja[k].n.toLowerCase() : meja[k].n).join(', ')
  // Rice cooker berjalan sendiri sambil memasak yang lain.
  function tanak(dt) { if (nasi && nasi.s == 'masak') { nasi.t += dt; if (nasi.t > 20) { nasi.s = 'matang'; sfx('ting'); say('Nasi di rice cooker sudah matang.'); on() } } if (o.lampu) o.lampu.material.color.set(!nasi ? '#555555' : nasi.s == 'masak' ? '#ff4a2a' : nasi.s == 'matang' ? '#5fe06a' : '#555555') }
  // Letakkan isian di wajan, panci, atau piring.
  function lay(x, y, z, s) { o.fill.position.set(...P(x, y, z)); o.fill.scale.set(s, 1, s); o.bits.position.set(...P(x, y, z + 7)); o.bits.scale.set(s, 1, s) }
  // ---- Letak tangan yang sebenarnya saat memasak, makan, dan minum, dalam koordinat truk.
  // Kursi: Ray duduk di (805, 1290) menghadap meja; mulutnya sekitar 48 cm di atas titik duduk.
  const MULUT = [.803, 2.386, -1.158], lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, v) => World.sm(a, b, v)
  // Letak bibir di koordinat badan truk, mengikuti ukuran dan gerak tokohnya.
  const bibir = () => { const p = Hero.bibir(); Hero.root.updateMatrix(); p.applyMatrix4(Hero.root.matrix); return [p.x, p.y, p.z] }
  const cangkir = () => { const v = clamp((eat.t - eat.a) / Math.max(.01, eat.b), 0, 1), s = sm(.22, .44, v) * (1 - sm(.74, .93, v)), a = P(...TEMPAT.minum.slice(0, 2), TBL), B = bibir(), m = [B[0] - .01, B[1] - .038, B[2] + .05], p = lerp(a, m, s); p[1] += .03 * Math.sin(Math.PI * s); return { p, r: .7 * sm(.75, 1, s), v, s } }
    function tanganMakan() {
    const d = eat.t < eat.a, meja2 = 2.18
    if (!d) { // minum: tangan kanan melingkari gelas, tangan kiri di tepi meja
      const q = cangkir(), g = meja.minum.r.saji == 'mug' ? .05 : .045, dekat = sm(.02, .16, q.v) * (1 - sm(.93, 1, q.v)), R = lerp([.7, meja2 + .05, -1.1], [q.p[0] - .02, q.p[1] + g + .005, q.p[2] - .012], dekat); return { duduk: true, L: [.9, meja2 + .035, -1.13], R, qL: 'paha', dR: [0, Math.cos(q.r), -Math.sin(q.r)], gR: .3 + .3 * dekat, gL: .15, cx: .1 - .06 * q.s, hx: .18 - .34 * sm(.6, 1, q.s), sR: .15 }
    }
    // Mengambil sendok garpu di samping piring, menyuap bergantian dari tiap piring, lalu menaruhnya lagi.
    const A = AlatMakan, kk = Hero.SK, S = A.LAMA, T1 = 1.3, T2 = eat.a - 1.2, t = eat.t, x0 = clamp((t - T1) / S, 0, eat.sp), n = Math.min(eat.sp - 1, Math.floor(x0)), u = t < T1 || t > T2 ? 0 : x0 - n, ada = Object.keys(meja).filter(k => k != 'minum'), utama = meja.nasi ? 'nasi' : ada[0], lain = ada.filter(k => k != utama), pk = i => i % 2 && lain.length ? lain[(i >> 1) % lain.length] : utama, ttk = i => { const k = pk(i), [x, y] = TEMPAT[k], mk = meja[k].r.saji == 'bowl'; return [P(x + 6, y + 6, TBL + (mk ? 62 : 40)), mk ? 1 : 0, clamp((1040 - y) / 230, 0, 1)] }
    const [i1, k1, j1] = ttk(n), [i2, k2, j2] = ttk(Math.min(eat.sp - 1, n + 1)), g = sm(.74, .96, u), jauh = j1 + (j2 - j1) * g, q0 = { R: P(705, 972, TBL + 8), L: P(895, 972, TBL + 8), dR: [0, 0, 1], dL: [0, 0, 1], muat: 0, cx: .2, hx: .24, hw: 0, sR: 0 }; for (const s of 'RL') q0['g' + s] = q0[s].map((v, i) => v - q0['d' + s][i] * .1 * kk)
    const gy = () => { const q = A.suap(u, { isi: lerp(i1, i2, g), mulut: bibir(), k: kk, t, kuah: k1 + (k2 - k1) * g }); q.cx += .2 * jauh * (1 - sm(.33, .53, u) * (1 - sm(.7, .93, u))); return q }, RL = [.9, meja2 + .035, -1.13], RR = [.7, meja2 + .05, -1.1]
    if (t < .7 || t > eat.a - .6) { const e = t < 1 ? sm(.05, .64, t) : 1 - sm(eat.a - .58, eat.a, t), q = { ...A.kerja(q0), alat: '', ujung: null, L: lerp(RL, q0.gL, e), R: lerp(RR, q0.gR, e), gL: .15 + .78 * sm(.55, 1, e), gR: .15 + .78 * sm(.55, 1, e), cx: .1 + .1 * e, hx: .14 + .1 * e }; if (e < .3) { q.dL = q.dR = null; q.qL = q.qR = 'paha' } return q }
    return A.kerja(t < T1 ? A.campur(q0, gy(), sm(.72, T1, t), kk) : t < T2 ? gy() : A.campur(gy(), q0, sm(T2, eat.a - .62, t), kk))
  }
  function tanganMasak() { // z: tempat berdiri di sepanjang bangku
    if (!cook) return null; const s = step(), r = cook.r, [x, y] = r.at, air = cook.busy && s.air, gerak = cook.putar > 0, t = T0 * (gerak ? 9 : 2.2)
    if (air) { const z = -.09, h = 2.196 + (['pot', 'kettle'].includes(r.alat) ? .1 : .035); return { z, L: [-.665, h, z + .085], R: [-.665, h, z - .085], qL: 'apit', qR: 'apit', gL: .55, gR: .55, cx: .22, hx: .3 } }
    const z = -y / 1e3, c = [x / 1e3, HOB / 1e3, z], bila = { z, cx: .2, hx: .34, gL: .9, gR: .9 }
    if (r.alat == 'pan' || r.alat == 'grill') { const put = [c[0] + .045 * Math.cos(t), c[1] + .055, z - .02 + .05 * Math.sin(t)], R = [put[0] + .12, put[1] + .125, put[2] - .05]; return { ...bila, L: [-.535, 2.4, z + .012], R, dL: [-1, 0, 0], dR: put.map((v, i) => v - R[i]), alat: 'sutil', ujung: { sutil: put } } }
    if (r.alat == 'pot') { const put = [c[0] + .035 * Math.cos(t), c[1] + .13, z + .035 * Math.sin(t)], R = [put[0] + .1, put[1] + .14, put[2] - .05]; return { ...bila, cx: .3, L: [c[0] + .1, c[1] + .11, z + .125], R, dL: [1, 0, 0], dR: put.map((v, i) => v - R[i]), alat: 'sutil', ujung: { sutil: put } } }
    if (r.alat == 'kettle') return { ...bila, cx: .34, L: [-.53, 2.375, z + .12], R: [-.77, c[1] + .212, z], qL: 'lantai', gL: .1, dR: [1, 0, 0] }
    const h = r.alat == 'gelas' ? .06 : r.alat == 'bowl' ? .045 : .025, w = r.alat == 'gelas' ? .04 : r.alat == 'bowl' ? .095 : .066, put = [c[0] + .02 * Math.cos(t), c[1] + h + .01, z + .02 * Math.sin(t)], R = [put[0] + .06, put[1] + .09, put[2] - .035]
    return { ...bila, cx: .34, L: [c[0] + .03, c[1] + h, z + w], R, dL: [0, 1, 0], dR: put.map((v, i) => v - R[i]), gL: .45, alat: 'sendok', ujung: { sendok: put } }
  }
  function act() {
    const s = step(); if (cook.busy) return
    if (s.aduk) { cook.n++; sfx('desis', .25); cook.putar = .5; if (cook.n >= s.aduk) next(); else on(); return }
    if (s.angkat) { const k = cook.t / s.angkat; cook.mutu = k < s.ok[0] ? 'setengah matang' : k > s.ok[1] ? 'agak gosong' : 'pas'; sfx('ting'); return next() }
    if (s.nyala) { cook.nyala = true; sfx('ting') } if (s.air) sfx('air', s.d); if (s.desis) sfx('desis', 1.4); if (s.padam) sfx('air', 1)
    if (s.isi) { cook.isi = s.isi } if (s.ikan) { cook.ikan = true; cook.warna = 0 } if (s.bits) { const w = cook.pakai.filter(q => q != 'ikan').map(q => Kebun.BARANG[q].c); let n = 0; cook.bit = true; tint(s.bits.length == 1 && s.bits[0] == '*' ? w : s.bits.map(q => q == '*' ? w[n++ % w.length] : q)); if (s.jarang) o.bits.children.forEach((m, i) => m.visible = i % 3 == 0) }
    if (s.d) { cook.busy = s.d; on() } else next()
  }
  // Makan bersama: semua makanan berkurang pelan-pelan, minuman diminum terakhir.
  function eatIt() { const l = Object.keys(meja), m = l.filter(k => k != 'minum').length; eat = { t: 0, sp: m + 1, a: m ? 2.5 + AlatMakan.LAMA * (m + 1) : 0, b: meja.minum ? 2.6 : 0, n: l.length }; on() }

  // ---- Kamar mandi.
  // Tokohnya anak-anak: saat toilet dipakai kamera menunggu di lorong, di luar pintu yang tertutup.
  const POSE = { luar: { at: [420, -620, 2850], to: [-230, -1000, 2300] }, kloset: { at: [-400, -880, 2890], to: [-880, -1110, 2080] }, keran: { at: [-300, -1150, 2890], to: [-880, -720, 2280] }, wudu: { at: [350, -890, 2290], to: [-480, -885, 2135], near: .66 }, basuh: { at: [560, -880, 1960], to: [-480, -885, 1880], near: .86 }, sikat: { at: [-1000, -960, 2620], to: [-540, -760, 2440] } }
  function bath(k) {
    if (wc && wc.t > 0) return
    if (!wc) wc = { tutup: false, kotor: false, cuci: false, t: 0 }
    if (k == 'pintu') { wc.tutup = !wc.tutup; sfx('geser') }
    if (k == 'pakai') { wc.run = 'pakai'; wc.t = 4; view = POSE.luar; wc.kotor = true; wc.cuci = true }
    if (k == 'siram') { if (tank.air < 3) return say('Tangki air habis. Isi air di luar truk.'); tank.air -= 3; wc.run = 'siram'; wc.t = 3; view = POSE.kloset; sfx('siram', 2.8) }
    if (k == 'tangan') { if (tank.air < 1) return say('Tangki air habis. Isi air di luar truk.'); tank.air--; wc.run = 'tangan'; wc.t = 3; view = POSE.keran; sfx('air', 2.6) }
    if (k == 'sikat') { if (tank.air < 1) return say('Tangki air habis. Isi air di luar truk.'); tank.air--; wc.run = 'sikat'; wc.t = 5; view = POSE.sikat }
    if (k == 'wudu') { if (tank.air < 1) return say('Tangki air habis. Isi air di luar truk.'); tank.air--; wc.run = 'wudu'; wc.t = 6; view = POSE.keran; sfx('air', 5) }
    on()
  }
  const ready = () => { if (wc && wc.kotor) return 'Siram dulu klosetnya.'; if (wc && wc.tutup) return 'Buka dulu pintu kamar mandinya.'; return '' }

  // ---- Isi panel: teks, bilah, dan tombol [id, tulisan, aksi, utama, mati].
  function ui(spot) {
    const stok = `Air ${Math.round(tank.air)}%, baterai ${Math.round(tank.bat)}%`
    if (spot == 'dapur') {
      if (cook) { const s = step(); if (cook.busy) return { lock: true, text: s.padam ? 'Menyeduh…' : s.b.startsWith('Cuci') ? 'Mencuci…' : 'Mengisi air…', stok, buttons: [] }; if (s.tunggu) return { lock: true, text: s.t, bar: {}, buttons: [], stok }; if (s.aduk) return { lock: true, text: `${s.t}: ${cook.n} dari ${s.aduk}`, buttons: [['act', s.b || 'Aduk', act, true]], stok }; if (s.angkat) return { lock: true, text: s.t, bar: { ok: s.ok }, buttons: [['act', 'Angkat sekarang', act, true]], stok }; return { lock: true, text: s.t + '.', buttons: [['act', s.b, act, true], ['batal', 'Batal', () => { cook.pakai.forEach(q => Kebun.simpan(q)); cook = null; idle(); on() }]], stok } }
      const pisah = x => Kebun.isi(Object.fromEntries(Object.entries(Kebun.kulkas).filter(q => !!Kebun.BARANG[q[0]].kering == x))), tas = pisah(false), lemari = pisah(true), ada = Object.keys(meja).length, info = (tas ? `Kulkas: ${tas}. ` : 'Kulkas kosong. ') + (lemari ? `Lemari: ${lemari}. ` : '') + stok
      if (kat) return { lock: true, text: KAT[kat] + ': mau buat apa?', stok: info, buttons: [...Object.entries(MENU).filter(([, r]) => r.k == kat).map(([k, r]) => { const c = cukup(r), sibuk = r.cooker && nasi; return ['masak-' + k, sibuk ? `${r.n} (${nasi.s == 'masak' ? 'sedang ditanak' : 'sudah di rice cooker'})` : c ? r.n : `${r.n} (${perlu(r)})`, () => start(k), c && !sibuk, !c || !!sibuk] }), ['kat-balik', 'Kembali', () => { kat = null; on() }]] }
      return { text: ada ? `Di meja: ${daftar()}.` : 'Siapkan beberapa hidangan, lalu makan di meja.', stok: info, buttons: [...Object.entries(KAT).map(([k, n]) => ['kat-' + k, meja[k] ? `${n} (sudah ada)` : n, () => { kat = k; on() }, !ada && k == 'nasi', !!meja[k]]), ...(nasi ? [['rice', nasi.s == 'matang' ? 'Ambil nasi matang' : 'Ke rice cooker', () => hook.ke('rice'), nasi.s == 'matang']] : [])] }
    }
    if (spot == 'rice') {
      if (!nasi) return { text: 'Rice cooker kosong. Cuci berasnya di dapur dulu.', stok, buttons: [] }
      if (nasi.s == 'cuci') return { text: 'Beras sudah masuk rice cooker.', stok, buttons: [['rc-nyala', 'Nyalakan rice cooker', () => { tank.bat -= 5; nasi.s = 'masak'; sfx('ting'); say('Nasi sedang ditanak. Sambil menunggu, siapkan lauknya.'); on() }, true]] }
      if (nasi.s == 'masak') return { text: 'Nasi sedang ditanak. Lampunya masih merah.', stok, buttons: [] }
      return { text: 'Nasi sudah matang.', stok, buttons: meja.nasi ? [] : [['rc-saji', 'Sajikan nasi putih', () => { nasi = null; sajikan(MENU.putih, 'pas'); on() }, true]] }
    }
    if (spot == 'meja' && (eat || Object.keys(meja).length)) return eat ? { lock: true, text: !eat.a || eat.t > eat.a ? 'Minum…' : 'Selamat makan…', stok, buttons: [] } : { text: `Di meja: ${daftar()}.`, stok, buttons: [['makan', Object.keys(meja).every(k => k == 'minum') ? 'Minum' : 'Makan sekarang', eatIt, true]] }
    if (spot == 'toilet') {
      const w = wc || {}; if (w.t > 0) return { lock: true, stok, buttons: [], text: { pakai: 'Ray di dalam. Tunggu sebentar…', siram: 'Menyiram kloset…', tangan: 'Mencuci tangan…', sikat: 'Menyikat gigi…', wudu: 'Berwudu…' }[w.run] }
      if (!w.tutup) return { text: w.kotor ? 'Jangan lupa siram.' : 'Tutup pintunya dulu.', stok, buttons: [['wc-pintu', 'Tutup pintu', () => bath('pintu'), !w.kotor], ...(w.kotor ? [['wc-siram', 'Siram', () => bath('siram'), true]] : []), ...(w.cuci && !w.kotor ? [['wc-tangan', 'Cuci tangan', () => bath('tangan')]] : [])] }
      return { lock: true, text: w.kotor ? 'Jangan lupa siram.' : w.cuci ? 'Sekarang cuci tangan.' : 'Pintu tertutup.', stok, buttons: [...(w.kotor ? [['wc-siram', 'Siram', () => bath('siram'), true]] : [['wc-pakai', 'Pakai toilet', () => bath('pakai'), !w.cuci]]), ['wc-tangan', 'Cuci tangan', () => bath('tangan'), w.cuci && !w.kotor], ['wc-sikat', 'Sikat gigi', () => bath('sikat')], ['wc-pintu', 'Buka pintu', () => bath('pintu')]] }
    }
    return null
  }

  let T0 = 0, lidA = 0, dA = 0
  const r0 = (d, s) => d.r.n == 'Nasi putih' ? Math.cbrt(s) : 1
  function tick(dt, bar) {
    T0 += dt; let steam = null
    if (cook) {
      const s = step(), r = cook.r, [x, y] = r.at
      if (cook.busy) { cook.busy -= dt; if (cook.busy <= 0) { cook.busy = 0; next() } }
      if (cook) {
        const q = step(); if (q.tunggu) { cook.t += dt; if (bar) bar.style.width = Math.min(1, cook.t / q.tunggu) * 100 + '%'; if (cook.t >= q.tunggu) next() } else if (q.angkat) { cook.t += dt; if (bar) bar.style.width = Math.min(1, cook.t / q.angkat) * 100 + '%'; if (cook.t >= q.angkat) act() }
      }
      const airNow = cook && cook.busy && s.air, SINK = 2196, [fx, fy] = airNow ? [-775, 90] : [x, y]
      o.flowS.visible = !!airNow; const a = o[r.alat]; a.position.set(...P(...[fx, fy], airNow ? SINK : HOB))
      if (cook) {
        if (r.ring) o[r.ring].visible = cook.nyala; if (cook.nyala && cook.i > 1) steam = [x, y, HOB + r.h]
        if (!['kettle', 'gelas'].includes(r.alat)) { o.fill.visible = !!cook.isi; o.fill.material.color.set(cook.isi || '#fff'); lay(fx, fy, (airNow ? SINK : HOB) + r.h, { pot: .88, bowl: .8, kecil: .5 }[r.alat] || 1); o.bits.visible = !!cook.bit }
        o.ikan.visible = !!cook.ikan; if (cook.ikan) { o.ikan.position.set(...P(x, y, HOB + r.h + 8)); o.ikan.rotation.x = cook.putar > 0 ? cook.putar * 12.57 : 0 }
        if (cook.putar > 0) { cook.putar -= dt; o.bits.rotation.y += dt * 7; o.pan.rotation.y = Math.sin(cook.putar * 25) * .06 }
      }
    }
    tanak(dt); o.alatmakan.visible = (!eat || eat.a && (eat.t < .7 || eat.t > eat.a - .6 && eat.t < eat.a)) && Object.keys(meja).some(k => k != 'minum')
    if (eat) {
      const sblm = eat.t; eat.t += dt; if (eat.a && sblm <= eat.a && eat.t > eat.a && eat.b) on(); const u = Math.min(1, eat.t / Math.max(.01, eat.a)); for (const k in meja) if (k != 'minum') { const d = meja[k], s = Math.max(0, 1 - u * 1.02); if (d.isi) { d.isi.scale.setScalar(Math.max(.001, r0(d, s))); d.isi.visible = s > .04 } if (d.taburan) { const n = d.taburan.geometry.attributes.position.count; d.taburan.geometry.setDrawRange(0, Math.floor(n / 3 * s) * 3) } if (d.ikan) d.ikan.visible = s > .3 }
      if (meja.minum) { const q = cangkir(); meja.minum.q.position.set(...q.p); meja.minum.q.rotation.x = -q.r; if (meja.minum.cair && q.v > .3) meja.minum.cair.scale.y = Math.max(.05, 1 - (q.v - .3) * 2) }
      if (eat.t >= eat.a + eat.b) { const n = eat.n, hd = Object.keys(meja), gagal = Object.values(meja).find(d => d.mutu != 'pas'); Object.keys(meja).forEach(kosongkan); eat = null; Hero.teguk = 0; done.makan++; hook.kenyang && hook.kenyang(n, hd); say(gagal ? `${gagal.n} ${gagal.mutu}, tapi tetap habis. Alhamdulillah.` : 'Alhamdulillah, enak dan kenyang.', 3000); on() }
    }
    const pn = !eat && Object.values(meja).filter(d => d.r.ring || d.r.cooker); if (!steam && pn && pn.length) { const d = pn[Math.floor(T0 / 2.2) % pn.length], [x, y] = TEMPAT[d.r.k]; steam = [x, y, TBL + 50] } if (!steam && nasi && nasi.s == 'masak') steam = [RC[0], RC[1], RC[2] + 200]; if (uap) steam = [-200, -960, 2960]
    o.steam.forEach(m => { m.visible = !!steam; if (steam) { const p = (m.userData.p + T0 * .45) % 1, k = m.userData.p * 40; m.position.set(...P(steam[0] + Math.sin(k + T0) * 45, steam[1] + Math.cos(k * 1.7) * 55, steam[2] + p * 330)); m.scale.setScalar(.4 + p * 1.2); m.material.opacity = .26 * (1 - p) } })
    if (wc) {
      if (wc.t > 0) { wc.t -= dt; if (wc.t <= 0) { const r = wc.run; wc.t = 0; wc.run = null; view = null; if (r == 'siram') wc.kotor = false; if (r == 'pakai') hook.batal && hook.batal(); if (r == 'wudu') hook.suci && hook.suci(); if (r == 'tangan') { if (wc.cuci) done.toilet++; wc.cuci = false } on() } }
      const k = wc.tutup ? 1 : 0; dA += Math.sign(k - dA) * Math.min(Math.abs(k - dA), dt * 1.1)
      if (!alir) o.flowT.visible = wc.t > 0 && wc.run == 'tangan'
      const fl = wc.t > 0 && wc.run == 'siram'; o.wcw.rotation.y += fl ? dt * 14 : 0; const s = fl ? .55 + .45 * Math.abs(Math.cos(wc.t * 1.05)) : 1; o.wcw.scale.set(s, 1, s * 1.25); o.wcw.material.color.set(fl ? '#a9dcea' : wc.kotor ? '#b9c48a' : '#5fa9bd')
    }
    const up = wc && (wc.tutup || wc.kotor || wc.t > 0) ? 1 : 0; lidA += (up - lidA) * (1 - Math.exp(-dt * 5)); swing(dA, lidA)
  }
  return { get lagiMakan() { return !eat ? '' : !eat.a || eat.t > eat.a ? 'minum' : 'makan' }, build, tick, ui, ready, tank, done, start, bath, view: spot => view || (spot == 'dapur' && cook && cook.busy && step().air ? { at: [200, 330, 3010], to: [-840, 180, 2250] } : null), tanak, meja, get tangan() { return eat ? tanganMakan() : tanganMasak() }, tarikKulkas(v) { o.kulkas.position.x = -.518 + .27 * v; const l = Object.entries(Kebun.kulkas).flatMap(([k, n]) => Array(Math.min(n, 5)).fill(k)); o.isiKulkas.forEach((m, i) => { m.visible = i < l.length; if (l[i]) { m.material.color.set(Kebun.BARANG[l[i]].c); m.scale.set(1, .85, l[i] == 'ikan' ? 1.9 : 1) } }) }, alirkan(v) { alir = v; o.flowK.visible = !!v }, pintuMandi(v) { if (!wc) wc = { tutup: false, kotor: false, cuci: false, t: 0 }; wc.tutup = v; sfx('geser') }, uap(v) { uap = v }, setelan(n) { o.setelanLaci.children.forEach(m => m.visible = m.name == n) }, pandang(v) { view = v ? POSE[v] : null }, geserBangku(v) { if (o.bangku440) o.bangku440.position.z = -.56 * v }, isiLaci(w) { const l = o.bajuLaci; if (!l) return; l.forEach((m, i) => { m.visible = i < w.length; if (m.visible) m.material.color.set(w[i]) }) }, laci(v, isi) { if (v != null) o.laci.position.x = .548 - .2 * v; if (isi != null) o.tikarLaci.visible = isi }, get makanan() { return Object.keys(meja).length }, get act() { return eat ? (eat.t > eat.a ? 'minum' : 'makan') : cook ? (cook.nyala || cook.busy ? 'masak' : 'diam') : wc && wc.t > 0 ? wc.run : '' }, get cook() { return cook }, get dish() { return Object.keys(meja).length }, get kat() { return kat }, set kat(v) { kat = v }, hook(h) { on = h.on; sfx = h.sfx; say = h.say; Object.assign(hook, h) } }
})()
