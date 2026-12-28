// Permainan: kendali, kamera, urutan berkemah, dan tampilan.
{
  const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z), T = Truck, S = T.S, clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const id = n => String(Math.round(n) || 0)
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' })
  renderer.outputEncoding = THREE.LinearEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  let dpr = Math.min(devicePixelRatio || 1, 1.75)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .3, 1500); scene.fog = new THREE.Fog('#c9d6c3', 60, 260)
  const hemi = new THREE.HemisphereLight('#e6efe2', '#6a5a3c', .74), sun = new THREE.DirectionalLight('#fff0cf', .82); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .05
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 90 }); scene.add(hemi, sun, sun.target)
  const W = World.build(scene), H = Hero.root; Kebun.build(scene); Danau.build(scene, W)

  const G = { mutu: 'auto', jam: 420, sudah: {}, suci: false, tunggu: 0, mode: 'title', view: 0, gas: 0, steer: 0, brake: 0, cut: false, parked: false, time: 0, cutN: 0, holeN: 0, scr: 0, slept: 0, seen: {}, cp: 0, done: {}, maxTilt: 0, dusk: 0, spot: null, orbit: { a: 0, e: 0, z: 1 }, look: { a: 0, e: 0 }, still: 0 }
  // Di Namlea timur garis lintangnya bisa melewati awal jalur rimba; LZ membuatnya tetap terhitung wilayah kota.
  const LZ = () => S.p.x < -330 && S.p.z > -100 ? -100 : S.p.z
  const need = Math.min(12, World.brush.filter(b => b.trail).length)
  const C3 = [...World.CAMPS, ...World.PARKIR], at = i => G.parked && World.near(S.p.z) == C3[i], CD = Cabin.done
  const run = (a, b) => () => (S.p.z - a) / (b - a)
  // [nama, tulisan, kemajuan 0..1, jarak di mana tujuan ini dianggap dilewati]
  const GOALS = [
    ['semak', () => `Turunkan pemotong dan pangkas ${need} semak`, () => G.cutN / need, 74],
    ['batu', () => 'Lewati kebun batu, pilih jalur yang rendah', run(72, 116)],
    ['lereng', () => 'Lewati lereng miring pelan-pelan', run(116, 156)],
    ['sungai', () => 'Seberangi sungai', run(158, 180)],
    ['parkir', () => 'Parkir di Tepi Danau, di antara patok jingga', () => at(0) ? 1 : clamp((S.p.z - 182) / 66, 0, .95), 272],
    ['pintu', () => 'Buka pintu samping, tangganya turun sendiri', () => (T.open.step + T.open.door) / 2, 272],
    ['dermaga', () => 'Jalan-jalan dengan Rimba ke ujung dermaga', () => G.seen.dermaga ? 1 : G.mode == 'foot' ? .4 : 0, 278],
    ['mancing', () => 'Pancing seekor ikan dari ujung dermaga', () => G.seen.ikan ? 1 : G.fish ? .5 : 0, 278],
    ['perahu', () => 'Naik perahu, dayung ke tengah danau, dan pancing ikan besar', () => G.seen.ikanBesar ? 1 : G.di == 'perahu' ? .5 : 0, 278],
    ['selam', () => 'Ganti baju renang, lalu menyelam di danau', () => G.seen.selam ? 1 : G.di == 'renang' ? .7 : Hero.pakaian == 'renang' ? .4 : 0, 278],
    ['panen', () => `Petik 3 sayur atau buah di kebun perkemahan (${Math.min(3, G.seen.panen || 0)} dari 3)`, () => (G.seen.panen || 0) / 3, 278],
    ['makan', () => `Siapkan 3 hidangan, lalu makan di meja (${Math.min(3, Cabin.makanan)} dari 3)`, () => G.seen.kenyang ? 1 : Math.min(3, Cabin.makanan) * .3, 278],
    ['lubang', () => `Hindari lubang, cari celahnya (${G.holeN} kena)`, run(296, 352)],
    ['jembatan', () => 'Seberangi jembatan kayu, lurus dan pelan', run(366, 397)],
    ['parkir2', () => 'Berkemah di Hutan Kayu Putih', () => at(1) ? 1 : clamp((S.p.z - 397) / 40, 0, .95), 458],
    ['toilet', () => 'Pakai toilet, siram, dan cuci tangan', () => CD.toilet ? 1 : 0, 466],
    ['besar', () => `Berkelok di antara batu besar (${G.scr} tersenggol)`, run(468, 543)],
    ['kayu', () => 'Lewati batang kayu dan jembatan panjang', run(543, 619)],
    ['parkir3', () => 'Berkemah di Bukit Pandang', () => at(2) ? 1 : clamp((S.p.z - 619) / 72, 0, .95)],
    ['bangku', () => 'Duduk di bangku dan lihat lembah', () => G.seen.bangku ? 1 : G.mode == 'foot' ? .4 : 0],
    ['awning', () => 'Bentangkan awning', () => (T.open.awn + T.open.legs) / 2],
    ['tidur', () => 'Naik ke loteng dan tidur sampai pagi', () => G.slept ? 1 : G.mode == 'rest' ? .8 : G.mode == 'inside' ? .4 : 0]]
  // Tujuan di wilayah selatan, dipakai selama truk berada di selatan garis awal.
  const SELATAN = [
    ['rsud', () => 'Lihat gedung RSUD Namlea yang belum selesai', () => S.p.x > 13 && S.p.z < 15 ? 1 : clamp((-14 - S.p.z) / 40, 0, .9), -58],
    ['timur', () => 'Lewati sisi timur Bukit Tatanggo', () => (-20 - S.p.z) / 66],
    ['ion', () => at(6) ? 'Turun, lalu belanja di Ion Market' : 'Belanja di Ion Market, Jl. A. Yani', () => G.seen.ion ? 1 : at(6) ? .6 : S.p.x < -330 ? .3 : 0],
    ['kopi', () => 'Mampir ngopi di Hallo Kopi, sebelah Ion Market', () => G.seen.kopi ? 1 : at(6) ? .5 : 0],
    ['tugu', () => 'Kelilingi bundaran Tugu Tani', () => Math.hypot(S.p.x - Kota.C[0], S.p.z - Kota.C[1]) < 17 ? 1 : 0],
    ['buruuj', () => 'Sholat di Masjid Agung Al Buruuj', () => G.seen.buruuj ? 1 : at(9) ? .6 : 0],
    ['citra', () => 'Makan di rumah makan Citra Wangi, Jl. Yos Sudarso', () => G.seen.citra ? 1 : at(7) ? .6 : 0],
    ['ikhwan', () => 'Sholat di Masjid Al Ikhwan, Jl. Yos Sudarso', () => G.seen.ikhwan ? 1 : at(8) ? .6 : 0],
    ['kota', () => 'Lewati simpang A. Yani dan boulevard Yos Sudarso', () => (-110 - S.p.z) / 355],
    ['turun', () => 'Turuni tikungan tajam Jl. Dermaga', () => S.p.z < -500 && S.p.x > 25 && S.p.z > -600 ? 1 : (-440 - S.p.z) / 210],
    ['parkir4', () => 'Parkir di area parkir Pelabuhan Laut Namlea', () => at(3) ? 1 : S.p.x > 150 ? .6 : .3],
    ['laut', () => 'Turun, jalan ke bangku mancing, dan pancing ikan laut', () => G.seen.laut ? 1 : G.fish ? .7 : G.mode == 'foot' ? .4 : 0],
    ['parkir5', () => 'Parkir di Pelabuhan Ferry Namlea', () => at(4) ? 1 : S.p.x < -60 ? .6 : .2]]
  // Misi pembuka: keluar dari kapal, isi solar, lalu ke utara. Aktif setelah adegan kapal.
  const meter = n => n > 60 ? `${Math.round(n / 10) * 10} m lagi` : 'sudah dekat'
  const AWAL = [
    ['turunkapal', () => 'Keluar dari kapal lewat palka depan', () => Cerita.didalamKapal(S.p.x, S.p.z) ? .3 : S.p.z > -880 || S.p.x > -90 ? 1 : .7],
    ['tectona', () => G.mode == 'salat' ? 'Beristirahat di Tectona Homestay' : G.mode == 'foot' ? 'Masuk ke kamar Tectona untuk istirahat' : at(5) ? 'Turun, lalu masuk ke penginapan' : `Istirahat dulu di Tectona Homestay, ${meter(G.sisa ?? 900)}`, () => LZ() > -40 ? 1 : at(5) ? .7 : clamp(1 - (G.sisa ?? 900) / 910, 0, .6)],
    ['bensin', () => G.isi ? `Mengisi solar, ${Math.round(Cerita.liter)} liter` : Cerita.dekatPom(S.p.x, S.p.z) ? 'Berhenti di samping pompa, lalu isi solar' : `Isi solar di SPBU, ikuti panah, ${meter(G.sisa2 ?? 400)}`, () => LZ() > 6 ? 1 : G.isi ? Cerita.liter / 121 : clamp(1 - (G.sisa2 ?? 400) / 410, 0, .9)],
    ['keutara', () => `Lanjut ke belakang Tatanggo, ${meter(Math.max(0, 6 - S.p.z))}`, () => LZ() > 6 ? 1 : clamp((LZ() + 106) / 112, 0, .95)]]
  const CPT = [0, -30, -110, -200, -300, -400, -490], titik = () => G.ts || CPS[G.cp]
  const CPS = [World.START, 70, 116, 160, 184, 226, 272, 292, 364, 410, 456, 464, 541, 568, 584, 622, 664]

  // ---- Titik di dalam boks, dalam koordinat model (mm): mata dan arah lihat.
  const mm = p => V(p[0] / 1e3, p[2] / 1e3, -p[1] / 1e3)
  // at, to: kamera. h: tempat Rimba, y: arah hadapnya, p: geraknya.
  const SPOT = {
    luar: { n: 'Turun ke luar', at: [-540, 520, 2950], to: [950, -30, 1950], h: [980, -30, 1420], y: -Math.PI / 2, p: 'diam' },
    pintu: { n: 'Dekat pintu', at: [200, -480, 2960], to: [40, 900, 2130], h: [30, 560, 1420], y: 0, p: 'lambai' },
    sajadah: { n: 'Lorong', at: [-60, 1130, 2820], to: [300, 60, 1800], h: [-160, 195, 1420], y: Math.PI / 2, p: 'diam' },
    sepatu: { n: 'Dekat pintu', at: [-330, 420, 2820], to: [700, -160, 1650], h: [720, -140, 1420], y: Math.PI / 2, p: 'diam' },
    kulkas: { n: 'Kulkas', at: [470, 640, 2950], to: [-330, 1290, 1960], h: [-90, 1300, 1420], y: -Math.PI / 2, p: 'diam' },
    pancuran: { n: 'Shower', at: [-880, -690, 2860], to: [-440, -1010, 2060], h: [-470, -1062, 1470], y: Math.PI, p: 'diam' },
    laci: { n: 'Lemari laci', at: [-120, -300, 2900], to: [420, -1060, 1990], h: [190, -1000, 1420], y: Math.PI / 2, p: 'diam' },
    rice: { n: 'Rice cooker', at: [330, 1330, 3050], to: [-700, 1860, 2360], h: [-370, 1860, 1640], y: -Math.PI / 2, p: 'diam' },
    dapur: { n: 'Dapur', at: [430, -190, 3130], to: [-690, 560, 2330], h: [-360, 440, 1640], y: -Math.PI / 2, p: 'diam' },
    toilet: { n: 'Kamar mandi', at: [-300, -1150, 2890], to: [-880, -720, 2280], h: [-545, -790, 1580], y: -Math.PI / 2, p: 'diam' },
    meja: { n: 'Meja makan', at: [-120, 480, 2850], to: [860, 1080, 2170], h: [805, 1290, 1935], y: 0, p: 'duduk', rest: true },
    ranjang: { n: 'Ranjang bawah', at: [-300, 1300, 2820], to: [-390, 2650, 2400], h: [-390, 2570, 2215], y: 0, p: 'duduk', rest: true, tidur: { h: [420, 2800, 2310], y: Math.PI / 2, at: [-330, 1780, 3020], to: [-300, 2900, 2200] } },
    loteng: { n: 'Loteng tidur', at: [330, 2480, 4000], to: [-430, 3080, 3600], h: [420, 3000, 3630], y: Math.PI / 2, p: 'baring', rest: true },
    sopir: { n: 'Kursi sopir', at: [330, -4020, 2520], to: [-760, -3560, 2120], h: [-690, -3600, 1850], y: 0, p: 'setir' } }
  const LINK = { luar: ['pintu'], pintu: ['dapur', 'toilet', 'meja', 'ranjang', 'loteng', 'sopir', 'luar'], dapur: ['meja', 'toilet', 'loteng', 'pintu'], meja: ['dapur', 'toilet', 'loteng', 'pintu'], ranjang: ['loteng', 'dapur', 'toilet', 'pintu'], loteng: ['ranjang', 'dapur', 'toilet', 'pintu'], sopir: ['toilet', 'pintu'], toilet: ['pancuran', 'dapur', 'meja', 'loteng', 'pintu'], pancuran: ['toilet', 'laci', 'dapur', 'pintu'], laci: ['pancuran', 'toilet', 'dapur', 'pintu'], sepatu: ['pintu'], kulkas: ['dapur', 'meja', 'pintu'], rice: ['dapur', 'meja', 'pintu'], sajadah: ['dapur', 'meja', 'ranjang', 'loteng', 'pintu', 'luar'] }, DEPAN = ['luar', 'pintu', 'sopir', 'toilet', 'pancuran', 'sajadah', 'laci', 'sepatu']
  const HALL = [0, 700, 3000], VIA = { // titik perantara tiap tempat dari lorong tengah
    luar: [[-60, 100, 2980]], pintu: [], sajadah: [], sepatu: [], kulkas: [], laci: [], rice: [], dapur: [], toilet: [[180, -860, 2960], [-120, -930, 2900]], pancuran: [[180, -900, 2960], [-120, -930, 2900]], meja: [[250, 1290, 2980]], ranjang: [[-60, 2150, 2980]], loteng: [[250, 1950, 2980], [250, 2080, 3560], [230, 2450, 3870]], sopir: [[180, -1150, 2980], [160, -1700, 2560], [160, -2700, 2600]] }
  // Jalur kaki Rimba, dari lorong tengah ke tiap tempat.
  const LANTAI = [0, 700, 1420], KAKI = { luar: [[420, -30, 1420]], pintu: [], sajadah: [], sepatu: [], kulkas: [], laci: [], rice: [], dapur: [], toilet: [[180, -860, 1420]], pancuran: [[180, -960, 1420], [-235, -960, 1470]], meja: [[330, 1000, 1420]], ranjang: [[0, 2100, 1420]], loteng: [[250, 1500, 1420]], sopir: [[180, -1150, 1420], [150, -1700, 1560], [150, -2750, 1560], [-250, -3350, 1420]] }
  let walk = null, face = 0
  const inTruck = () => { if (H.parent != T.node.body) T.node.body.add(H); H.visible = true }, onLand = () => { if (H.parent != scene) scene.add(H); H.visible = true }
  const turn = (to, dt, k = 9) => { let d = to - face; d = Math.atan2(Math.sin(d), Math.cos(d)); face += d * (1 - Math.exp(-dt * k)); H.rotation.y = face }
  // Sepatu dilepas begitu masuk boks dan dipakai lagi sebelum keluar atau menyetir.
  const boks = k => !['luar', 'sopir'].includes(k), prasyarat = to => boks(to) && Hero.tingkat == 0 ? masukBoks() : !boks(to) && Hero.tingkat > 0 ? pakaiDiBoks() : []
  const go = to => { const l = prasyarat(to); l.length ? urut('Dekat pintu…', [...l, menuju(to)]) : jalan(to) }
  const jalan = to => {
    const wait = G.spot == 'toilet' && Cabin.ready(); if (wait) return say(wait)
    if (to == 'luar') { T.want.step = T.want.door = 1; if (T.open.step < 1 || T.open.door < 1) say('Pintu samping dibuka, tangganya ikut turun.') }
    const from = G.spot, basah = [from, to].every(k => ['toilet', 'pancuran'].includes(k)), pts = [G.eye.clone(), ...(basah ? [] : [...VIA[from]].reverse().map(mm))]
    if (basah) pts.push(mm([-420, -900, 2920])); else if (!(DEPAN.includes(from) && DEPAN.includes(to))) pts.push(mm(HALL)); else if (![from, to].some(k => ['pintu', 'sajadah', 'laci', 'sepatu'].includes(k))) pts.push(mm([260, -350, 2990]))
    pts.push(...(basah ? [] : VIA[to].map(mm)), mm(SPOT[to].at))
    if (to == 'loteng' || from == 'loteng') { T.want.ladder = 1; T.want.gate = 1 }
    if (to == 'sopir' || from == 'sopir') T.want.pass = 1
    // Rimba: berdiri dulu kalau sedang duduk, jalan lurus ke tujuan, panjat tangga kalau perlu, lalu duduk atau menghadap.
    const lt = q => [q[0] / 1e3, -q[1] / 1e3, q[2] / 1e3], A = SPOT[from], B = SPOT[to], duduk = p => p == 'duduk' || p == 'setir', l = [], titik = basah ? [] : [...KAKI[from]].reverse().map(lt)
    if (BANGKU[from]) l.push(hadap(-Math.PI / 2), panjat(bangku(from), 1)); else if (from == 'loteng') l.push(baringLoteng(1), panjat(LOTENG, 1)); else if (duduk(A.p)) { const q = titik.shift(); l.push(alih(Hero.F[A.p], Hero.F.diam, V(q[0], q[2], q[1]), Math.atan2(q[0] - H.position.x, q[1] - H.position.z), .9)) }
    if (basah) ; else if (!(DEPAN.includes(from) && DEPAN.includes(to))) titik.push(lt(LANTAI)); else if (![from, to].some(k => ['pintu', 'sajadah', 'laci', 'sepatu'].includes(k))) titik.push([.26, .35, 1.42])
    if (!basah) titik.push(...KAKI[to].map(lt)); if (BANGKU[to]) { const [xf, yf] = BANGKU[to]; titik.push([xf, -B.h[1] / 1e3, yf]) } else if (!duduk(B.p) && to != 'loteng') titik.push(lt(B.h)); l.push(ke(titik))
    if (BANGKU[to]) l.push(hadap(-Math.PI / 2), panjat(bangku(to))); else if (to == 'loteng') l.push(hadap(Math.PI), tunggu(() => T.open.ladder > .97), panjat(LOTENG), baringLoteng()); else if (duduk(B.p)) l.push(alih(Hero.F.diam, Hero.F[B.p], mm(B.h), B.y, .9)); else l.push(hadap(B.y))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); let D = 0, P = H.position; for (const q of l) D += q.dur || .4; for (const q of titik) { D += Math.hypot(q[0] - P.x, q[1] - P.z) / 1.15 + .1; P = V(q[0], 0, q[1]) }
    walk = { curve, l, i: 0, t: 0, D, to }; G.look.a = G.look.e = 0; panel()
  }
  // ---- Gerak bertahap: jalan, berbalik, memanjat, dan duduk. Semua memakai koordinat truk.
  const halus = t => t * t * (3 - 2 * t), putar = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t, hadapkan = a => { face = a; H.rotation.y = a }
  const main = (sc, dt) => { const s = sc.l[sc.i]; if (!s) return true; dt *= calm ? 2 : 1; if (!s.on) { s.on = 1; s.t = 0; s.mulai && s.mulai() } s.t += dt; if (s.dur ? (s.f(Math.min(1, s.t / s.dur)), s.t >= s.dur) : s.f(dt)) sc.i++; return sc.i >= sc.l.length }
  const buat = f => ({ f: () => { f(); return true } }), tunggu = (f, p = 'diam') => ({ f: () => { Hero.pose(p); return f() } })
  // Jalan lewat titik [x, z, tinggi]; tanpa tinggi berarti mengikuti tanah. Badan berbalik dulu, baru melangkah.
  const ke = pts => { let j = 0, v = 0; return { f: dt => {
    const P = H.position; let q = pts[j]; if (!q) return true; let dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz); const akhir = j == pts.length - 1
    if (d < (akhir ? .035 : .16)) { j++; if (akhir) { if (q[2] != null) P.y = q[2]; Hero.pose('diam'); return true } return false }
    const a = Math.atan2(dx, dz), er = Math.abs(Math.atan2(Math.sin(a - face), Math.cos(a - face))); if (d > .08) turn(a, dt, 8); const mau = er > 1 && d > .08 ? 0 : Math.min(1.3 * Math.max(.25, Math.cos(er)), akhir ? .3 + d * 2.4 : 9); v += (mau - v) * (1 - Math.exp(-dt * 9)); const m = Math.min(d, v * dt)
    P.x += dx / d * m; P.z += dz / d * m; if (q[2] != null) P.y += (q[2] - P.y) * Math.min(1, m / d * 1.6); else P.y += (footY(P.x, P.z) - P.y) * (1 - Math.exp(-dt * 14)); Hero.vel = Math.max(v, .5); Hero.pose('jalan'); return false } } }
  const hadap = a => ({ f: dt => { const er = Math.atan2(Math.sin(a - face), Math.cos(a - face)); if (Math.abs(er) < .04) { hadapkan(a); return true } hadapkan(face + clamp(er * 7, -4.2, 4.2) * dt); Hero.vel = .5; Hero.pose(Math.abs(er) > .3 ? 'jalan' : 'diam'); return false } })
  // Peralihan antara dua sikap (duduk, berdiri) sambil berpindah tempat.
  const alih = (A, B, p1, a1, dur) => { const p0 = V(), s = { dur, mulai() { p0.copy(H.position); s.a0 = face }, f(u) { const t = halus(u); H.position.lerpVectors(p0, p1, t); hadapkan(putar(s.a0, a1, t)); Hero.frame = Hero.campur(A, B, t); Hero.frame.cx = (Hero.frame.cx || 0) + .28 * Math.sin(Math.PI * t); Hero.pose('skrip') } }; return s }
  // Tangga: tiap pijakan punya tinggi, letak telapak, dan letak badan. Naik dan turun selalu menghadap tangga.
  const pijakan = (l, k, r) => l.map(y => ({ y, k, r }))
  // pg: pegangan tiap pijakan, [kiri, kanan] sebagai [x, z, y]: rel tangga dulu, lalu kusen, lantai, atau jok, bukan udara kosong.
  const SAMPING = { a: -Math.PI / 2, pg: [[1.27, .95], [1.27, 1.13], [1.25, 1.31], [1.2, 1.6], [1.2, 1.82], [1.19, 2.02], [1.16, 2.12]].map(([x, y], i) => i < 3 ? [[x, .29, y], [x, -.23, y]] : [[x, .37, y], [x, -.3, y - .06]]), lv: () => [{ y: footY(1.62, .03), k: [1.62, .03], r: [1.62, .03] }, ...pijakan([.255, .495, .745, .965, 1.195], [1.3, .03], [1.42, .03]), { y: 1.42, k: [1.0, .03], r: [.98, .03] }] }
  const KABIN = { a: Math.PI / 2, pg: [[[-1.22, 3.9, .93], [-1.22, 4.1, .93]], [[-1.19, 3.87, 1.24], [-1.19, 4.13, 1.24]], [[-1.17, 3.88, 1.37], [-1.17, 4.12, 1.37]], [[-1.13, 3.88, 1.37], [-1.21, 4.32, 1.74]], [[-.97, 3.74, 1.76], [-1.19, 4.31, 1.95]]], lv: () => [{ y: footY(-1.62, 4), k: [-1.62, 4], r: [-1.62, 4] }, ...pijakan([.29, .575, .905], [-1.24, 4], [-1.38, 4]), { y: 1.33, k: [-1.0, 3.86], r: [-.98, 3.84] }] }
  // Bangku pijakan: [x di lantai, tinggi lantai]. Turunnya mundur satu langkah.
  const BANGKU = { dapur: [-.05, 1.42], rice: [-.06, 1.42], toilet: [-.27, 1.47] }, kosong = [[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]]
  const bangku = k => ({ a: -Math.PI / 2, pg: kosong, bebas: 1, lv: () => { const [x, y] = BANGKU[k], h = SPOT[k].h, z = Math.abs(H.position.y - h[2] / 1e3) < .05 ? H.position.z : -h[1] / 1e3; return [{ y, k: [x, z], r: [x, z] }, { y: h[2] / 1e3, k: [h[0] / 1e3 - .01, z], r: [h[0] / 1e3, z] }] } })
  const LOTENG = { a: Math.PI, pg: [1.42, 1.7, 1.98, 2.26, 2.54, 2.82].map(y => { const t = Math.min(3.28, y + .8); return [.06, .44].map(x => [x, -1.73 - (t - 1.54) * .34, t]) }), lv: () => [{ y: 1.42, k: [.25, -1.5], r: [.25, -1.5] }, ...[1.7, 1.98, 2.26, 2.54, 2.82].map(y => ({ y, k: [.25, -1.68 - (y - 1.54) * .34], r: [.25, -1.57 - (y - 1.54) * .34] }))] }
  function daki(L, lv, q) {
    const n = lv.length - 1, i = Math.min(n - 1, Math.floor(q)), u = q - i, A = lv[i], B = lv[i + 1], sm = World.sm, mix = (a, b, t) => a + (b - a) * t, sx = Math.sin(L.a), cz = Math.cos(L.a)
    const tb = sm(.12, .88, u), ty = sm(.22, .95, u), rx = mix(A.r[0], B.r[0], tb), rz = mix(A.r[1], B.r[1], tb), ry = mix(A.y, B.y, ty), maju = (x, z) => (x - rx) * sx + (z - rz) * cz
    const telapak = t => { const v = sm(0, .72, t), h = sm(.28, 1, t), b = Math.sin(Math.PI * t); return [mix(A.y, B.y, v) + .035 * b - ry, mix(maju(...A.k), maju(...B.k), h) - .05 * b] }
    // sisi 0 kiri, 1 kanan; hasil: jarak ke luar bahu, tinggi, dan jarak ke depan
    const pegang = (sisi, t) => { const p = L.pg[i][sisi], r = L.pg[i + 1][sisi], X = mix(p[0], r[0], t), Z = mix(p[1], r[1], t), Y = mix(p[2], r[2], t) + .05 * Math.sin(Math.PI * t), lat = (X - rx) * cz - (Z - rz) * sx; return [(sisi ? -lat : lat) - .118, Y - ry, maju(X, Z) - .05 * Math.sin(Math.PI * t)] }
    const a = telapak(sm(0, .46, u)), b = telapak(sm(.5, .97, u)), t1 = sm(.06, .5, u), t2 = sm(.52, .95, u), g = i % 2, w = L.bebas ? 0 : Math.min(1, sm(.1, .7, q), L == LOTENG ? 1 : 1 - sm(n - .5, n - .02, q)), cd = .1 + (L == LOTENG ? .2 * sm(n - 1.5, n, q) : 0)
    H.position.set(rx, ry, rz); hadapkan(L.a); Hero.frame = Hero.pijak({ kL: g ? b : a, kR: g ? a : b, tL: pegang(0, g ? t1 : t2), tR: pegang(1, g ? t2 : t1), w, cx: cd * w, y: -.012 - .02 * Math.sin(Math.PI * u), hx: -.12 * w }); Hero.pose('skrip'); return Hero.frame
  }
  const panjat = (L, turun) => { let lv; const n = L.lv().length - 1; return { cap: 'panjat', dur: n * (L.lama || .8), mulai() { lv = L.lv() }, f(u) { daki(L, lv, (turun ? 1 - u : u) * n) } } }
  // Dari puncak tangga merangkak ke kasur, lalu berguling telentang. Turun: urutan yang sama dibalik.
  const baringLoteng = balik => { let A, pa; const pb = V(.25, 3.62, -2.4), pc = mm([420, 3000, 3630]), C = { ...Hero.F.baring, rx: Math.PI / 2, ry: Math.PI }, R = Hero.F.rangkak; return { cap: 'baring', dur: 2.2,
    mulai() { const p = H.position.clone(), lv = LOTENG.lv(); A = daki(LOTENG, lv, lv.length - 1); pa = H.position.clone(); if (balik) { H.position.copy(p); hadapkan(Math.PI * 1.5); Hero.lompat(C) } },
    f(u) { const v = balik ? 1 - u : u, t = halus(clamp(v / .5, 0, 1)), k = halus(clamp(v / .5 - 1, 0, 1)); if (v < .5) { H.position.lerpVectors(pa, pb, t); hadapkan(Math.PI); Hero.frame = Hero.campur(A, R, t) } else { H.position.lerpVectors(pb, pc, k); hadapkan(Math.PI * (1 + .5 * k)); Hero.frame = Hero.campur(R, C, k) } Hero.pose('skrip'); if (!balik && u >= 1) { hadapkan(Math.PI / 2); Hero.lompat(Hero.F.baring) } } } }
  // ---- Adegan di luar: turun dari kabin, naik ke kabin, naik dan turun tangga samping.
  const KURSI = V(-.69, 1.84, 3.62), adegan = (l, cam, then) => { const q = H.parent == scene ? T.root.worldToLocal(H.position.clone()) : null; if (q) { inTruck(); H.position.copy(q); hadapkan(face - (S.yaw || 0)) } G.mode = 'scene'; G.sit = null; G.sc = { l, i: 0, cam, then }; panel() }
  const keTanah = () => { if (H.parent == scene) return; const q = T.root.localToWorld(H.position.clone()); onLand(); H.position.copy(q); hadapkan(face + (S.yaw || 0)) }
  const cab = v => buat(() => { T.want.cab = v; sfx('geser') }), kamera = c => buat(() => { if (G.sc) G.sc.cam = c; if (c == 'ikut') { G.fy = face + (S.yaw || 0) + Math.PI; G.orbit = { a: 0, e: 0, z: 1 } } })
  const turunKabin = () => { G.view = 0; G.tasDi = null; adegan([cab(1), tunggu(() => T.open.cab > .9, 'setir'), alih(Hero.F.setir, Hero.F.diam, V(-.98, 1.33, 3.84), Math.PI / 2, 1.1), panjat(KABIN, 1), ke([[-1.8, 3.62], [-2.05, 3]]), cab(0), hadap(-1.2), buat(() => G.wave = 1.6), tunggu(() => T.open.cab < .04 && !(G.wave > 0), 'lambai')], 'kabin', () => { keTanah(); stroll(); say('Pintu samping ada di sisi seberang truk.') }) }
  const naikKabin = (awal, then) => adegan([kamera('ikut'), ke([...awal, [-2.05, 3]]), kamera('kabin'), cab(1), tunggu(() => T.open.cab > .9), ke([[-1.8, 3.62], [-1.64, 3.98]]), hadap(Math.PI / 2), panjat(KABIN), alih(Hero.F.diam, Hero.F.setir, KURSI, 0, 1.1), cab(0), tunggu(() => T.open.cab < .04, 'setir')], 'ikut', then)
  const MEMUTAR = [[2.3, 3], [2.2, 6.5], [-2.2, 6.6], [-2.4, 4.8]], diJok = () => { G.tasDi = { p: [.62, 1.99, 3.62], par: T.node.body } }, duduk = () => { diJok(); G.sc = null; T.root.updateMatrixWorld(true); G.mode = 'seat'; inTruck(); H.position.copy(KURSI); hadapkan(0); panel() }
  const kePintu = () => adegan([kamera('ikut'), ke([[-2.4, 4.8], [-2.2, 6.6], [2.2, 6.5], [2.35, 3], [2.35, .05]]), hadap(1.25)], 'ikut', () => { G.sc = null; G.mode = 'camp'; G.eyeC = null; keTanah(); G.wave = 2; panel() })
  // Dari jok ke belakang lewat lorong, tanpa keluar truk.
  const lorong = () => { G.tasDi = null; G.mode = 'inside'; G.spot = 'sopir'; G.eye = mm(SPOT.sopir.at); G.aim = mm(SPOT.sopir.to); T.want.pass = 1; panel() }
  // Tinggi tanah di titik truk (x, z), dalam koordinat truk.
  const footY = (x, z) => { const q = T.local(x, 0, z); q.y = World.base(q.x, q.z); return T.root.worldToLocal(q).y }
  const enter = () => adegan([ke([[1.95, .03], [1.62, .03]]), hadap(-Math.PI / 2), panjat(SAMPING)], 'samping', () => { G.sc = null; G.mode = 'inside'; G.spot = 'luar'; G.eye = mm(SPOT.luar.at); G.aim = mm(SPOT.luar.to); go('pintu') })
  const keluar = () => { walk = null; G.antre = null; G.spot = null; G.eyeC = null; adegan([panjat(SAMPING, 1), ke([[2.0, .04], [2.35, .05]]), hadap(1.25)], 'samping', () => { G.sc = null; G.mode = 'camp'; keTanah(); G.wave = 2; panel() }) }
  const beside = () => { onLand(); T.local(2.35, 0, .05, H.position); H.position.y = ground(H.position.x, H.position.z); face = (S.yaw || 0) + 1.25; H.rotation.y = face }
  const leave = () => { G.sc = null; G.mode = 'camp'; G.spot = null; beside(); G.wave = 3; walk = null; cam.near = .3; cam.fov = 58; panel() }

  // ---- Pesan, tujuan, dan panel berkemah.
  let sayT; const say = (t, d = 2600) => { $('say').textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), d) }
  const near = (a, b) => Math.abs(a - b) < .02, still = () => ['step', 'door', 'awn', 'legs', 'ban'].every(k => near(T.open[k], T.want[k]))
  const awning = v => { const w = T.want; if (v) { T.fitLegs(); w.awn = 1; G.awn = 1 } else { w.legs = 0; G.awn = 0 } sfx('geser') }, serep = v => { if (v) T.ukurBan(); T.want.ban = v ? 1 : 0; sfx('geser') }, kemas = () => { G.pack = true; if (T.want.awn) awning(0); T.want.ban = 0; T.want.door = 0 }
  function panel() {
    const box = $('camp'), camp = ['camp', 'inside', 'rest', 'seat', 'scene', 'salat'].includes(G.mode); box.hidden = !camp; $('pads').hidden = G.mode != 'drive' && G.mode != 'foot'; $('pads').classList.toggle('foot', G.mode == 'foot'); G.near = null; const ins = didalam(); $('gauge').hidden = G.mode != 'drive'; $('cam').hidden = G.mode != 'drive'; $('mobil').hidden = !['drive', 'camp', 'seat', 'foot', 'inside'].includes(G.mode) || !!G.di; if ($('mobil').hidden || G.mode == 'scene') tutupFitur(); $('again').disabled = $('peta').hidden = ins || G.mode == 'scene' || G.mode == 'salat'; box.textContent = ''; tasUI()
    if (!camp) return
    const text = t => { const p = document.createElement('p'); p.textContent = t; box.append(p) }, btn = (i, t, fn, main, off) => { const b = document.createElement('button'); b.id = 'c-' + i; b.textContent = t; if (main) b.className = 'go'; b.disabled = !!off; b.onclick = () => { fn(); panel() }; box.append(b) }
    const w = T.want, busy = !still(), isi = u => { const q = document.createElement('p'); q.className = 'stok'; q.textContent = u.stok; box.append(q); if (u.bar) { const d = document.createElement('div'); d.className = 'bar'; if (u.bar.ok) d.style.background = `linear-gradient(90deg,transparent ${u.bar.ok[0] * 100}%,#6fae4a 0 ${u.bar.ok[1] * 100}%,#8d3322 0)`; const k = document.createElement('u'); k.id = 'cbar'; d.append(k); box.append(d) } }
    if (G.mode == 'salat') { const s = G.salat; if (!s.menu) text(`${s.judul}: ${s.kata}`); if (s.menu) return s.menu(text, btn); btn('cepat', Hero.laju > 1 ? 'Kecepatan biasa' : 'Percepat', () => Hero.laju = Hero.laju > 1 ? 1 : 2.2); return }
    if (G.mode == 'scene') { if (!G.sc || !G.sc.kata) box.hidden = true; return }
    if (G.mode == 'seat') {
      const kc = World.near(S.p.z); if (G.pack) return text('Berkemas: awning, ban serep, dan pintu.')
      text(`${kc.n}: ${kc.d}. Mesin mati, truk direm.`); btn('turun', 'Turun lewat pintu sopir', turunKabin, true); btn('lorong', 'Ke belakang lewat lorong', lorong); btn('jalan', w.ban || w.awn || w.door ? 'Kemas dan jalan lagi' : 'Jalan lagi', () => { kemas() }); return
    }
    if (G.mode == 'camp') {
      const kc = World.near(S.p.z)
      if (G.pack) return text('Berkemas: awning, ban serep, dan pintu. Setelah itu Rimba naik ke kabin.')
      text(!w.door ? `${kc.n}: ${kc.d}. Mesin mati, truk direm. Buka pintu, tangganya turun sendiri.` : !w.awn ? 'Pintu terbuka dan tangga sudah turun. Bentangkan awning, atau langsung masuk.' : 'Awning terbentang dan kakinya menapak di tanah.')
      if (!w.door) btn('door', 'Buka pintu', () => w.door = 1, true, busy)
      else { btn('in', 'Masuk ke camper', enter, true, busy); btn('awn', w.awn ? 'Gulung awning' : 'Buka awning', () => awning(!w.awn), false, busy); btn('door', 'Tutup pintu', () => w.door = 0, false, busy) }
      if (Cabin.tank.air < 95) btn('air', 'Isi tangki air', () => { Cabin.tank.air = 100; sfx('air', 2); say('Tangki air penuh.') }, false, busy)
      btn('foot', 'Jalan-jalan', stroll, false, busy)
      btn('pack', w.ban || w.awn || w.door ? 'Kemas dan jalan lagi' : 'Jalan lagi', () => { kemas() }, false, busy)
    } else if (G.mode == 'inside') {
      if (walk) return text('Menuju ' + SPOT[walk.to].n.toLowerCase())
      if (G.antre && G.antre.length) { text(G.antreKata); return btn('cepat', Hero.laju > 1 ? 'Kecepatan biasa' : 'Percepat', () => Hero.laju = Hero.laju > 1 ? 1 : 2.2) }
      const u = Cabin.ui(G.spot)
      if (u) { text(u.text); isi(u); for (const [i, t, fn, main, off] of u.buttons) btn(i, t, fn, main, off); if (u.lock) return } else text(SPOT[G.spot].n + '. Geser layar untuk melihat sekeliling.')
      if (SPOT[G.spot].rest) btn('rest', G.spot == 'meja' ? 'Duduk santai 1 jam' : malam() ? 'Tidur sampai Subuh' : jamH() < 9 ? 'Rebahan 1 jam' : 'Tidur siang 1 jam', rebah, !(G.spot == 'meja' && Cabin.dish))
      if (G.spot == 'pintu' || G.spot == 'sajadah') { const p = T.want.door > .5, j = T.want.win > 0; btn('pintu', p ? 'Tutup pintu' : 'Buka pintu', () => { T.want.door = p ? 0 : 1; G.raih = 1.3; G.raihKe = Math.PI / 2; sfx('geser') }); btn('jendela', j ? 'Tutup jendela' : 'Buka jendela', () => { T.want.win = j ? -1 : 1; G.raih = 1.3; G.raihKe = -Math.PI / 2; sfx('geser') }) }
      { const n = waktuSholat(); if (n) btn('salat', `Sholat ${n}`, sholatDalam, true) }
      if (G.spot == 'pancuran') { const rn = Hero.pakaian == 'renang'; if (!G.suci && !rn) btn('wudu', 'Wudu', () => urut('Wudu', wuduDalam()), true); btn('mandi', rn ? 'Mandi, lalu ganti pakaian biasa' : 'Mandi', () => rn ? ganti('biasa', true) : mandi(), rn); if (!rn) btn('ganti', 'Ganti baju renang', () => ganti('renang')) }
      if (G.spot == 'laci' && Hero.pakaian != 'renang') for (const k of ['asli', ...G.lemari]) if (k != G.jaket) btn('jk-' + k, `Ganti ke ${JAKET[k][0]}`, () => gantiJaket(k)); if (G.spot == 'laci') { const rn = Hero.pakaian == 'renang'; btn('ganti', rn ? 'Ganti pakaian biasa' : 'Ambil baju renang', () => ganti(rn ? 'biasa' : 'renang'), true) }
      if (G.spot == 'sopir') { btn('jalan', 'Duduk siap jalan', duduk, true); btn('turun', 'Turun lewat pintu sopir', turunKabin) }
      for (const k of LINK[G.spot]) btn('to-' + k, SPOT[k].n, () => go(k))
    } else { text(G.spot == 'meja' ? 'Duduk santai di meja makan.' : G.tidurMalam ? 'Selamat tidur, Rimba. Pintu dan jendela sudah tertutup.' : 'Istirahat sebentar.'); btn('wake', 'Bangun', () => bangun(), true) }
  }
  // ---- Jam dan hari. G.jam: menit sejak tengah malam hari pertama; satu detik bermain sama dengan satu menit.
  const didalam = () => G.mode == 'inside' || G.mode == 'rest' || (G.mode == 'salat' && G.salat.dalam), jamH = () => G.jam / 60 % 24, hari = () => 1 + Math.floor(G.jam / 1440), malam = () => jamH() >= 18.5 || jamH() < 4.4
  const tulisJam = () => { const m = Math.floor(G.jam % 1440); return `Hari ${hari()}, ${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}` }
  // Waktu sholat perkiraan untuk Namlea (3,25 LS, 127,08 BT, WIT): rata-rata setahun, dalam jam.
  const SHOLAT = [['Subuh', 5.13, 6.45, 2], ['Dzuhur', 12.53, 15.8, 4], ['Asar', 15.84, 18.5, 4], ['Magrib', 18.58, 19.74, 3], ['Isya', 19.78, 28.9, 4]]
  const kini = () => { let h = jamH(); const d = h < 5 ? hari() - 1 : hari(); if (h < 5) h += 24; const s = SHOLAT.find(q => h >= q[1] && h < q[2]); return s && [s, `${d}-${s[0]}`] }, awalWaktu = () => { const k = kini(); if (!k) return false; let h = jamH(); if (h < 5) h += 24; return (h - k[0][1]) * 60 < 45 }, nanti = () => { const h = jamH(), s = SHOLAT.find(q => q[1] > h) || SHOLAT[0]; return [s[0], ((s[1] - h + 24) % 24) * 60] }, waktuSholat = () => { const k = kini(); return k && !G.sudah[k[1]] ? k[0][0] : '' }
  function berjalan(dt) {
    let r = 1; if (['title', 'tipped', 'intro'].includes(G.mode)) r = 0; else if (G.mode == 'rest') r = G.tidurMalam ? 70 : 30; else if (G.tunggu > 0) { r = 30; G.tunggu -= 30 * dt; if (G.tunggu <= 0) { G.tunggu = 0; aksi() } } else if (G.mode == 'salat' || (G.antre && G.antre.length)) r = .15
    const a = G.jam; G.jam += r * dt; const h0 = a / 60 % 24, h = jamH()
    for (const [n, t] of SHOLAT) if (h0 < t && h >= t && h - h0 < 2 && G.mode != 'rest') say(`Waktu ${n} sudah masuk.`, 3600)
    if (G.mode == 'rest') { G.rebah += r * dt; if (G.tidurMalam ? h >= 5.15 && h < 12 : G.rebah >= 60) bangun(true) }
    const sm = World.sm; G.dusk = h < 12 ? 1 - sm(5.2, 6.6, h) : sm(17.8, 19.1, h); if ((G.jt = (G.jt || 0) - dt) < 0) { G.jt = .3; $('jam').textContent = tulisJam(); const n = G.mode == 'foot' && !G.di && !G.sit && !G.fish && !G.petik && waktuSholat(); $('solat').hidden = !n; if (n) $('solat').textContent = `Sholat ${n}`; if (G.mode == 'inside' && !walk && waktuSholat() != G.wk) { G.wk = waktuSholat(); panel() } }
  }
  // ---- Tidur: pintu dan jendela ditutup dulu.
  const aman = () => T.want.door == 0 && T.want.win == -1 && T.want.cab == 0
  const mulai = () => { G.mode = 'rest'; G.rebah = 0; G.tidurMalam = G.spot != 'meja' && malam(); panel() }
  const urut = (kata, l) => { Hero.laju = 1; G.antreKata = kata; G.antre = l; panel() }, jeda = t => { let s = 0; return dt => (s += dt) > t }, menuju = k => { let on = 0; return () => { if (!on) { const l = prasyarat(k); if (l.length) { G.antre.unshift(...l); return false } on = 1; if (G.spot != k) { jalan(k); if (!walk) G.antre = [] } return false } return !walk } }
  const rebah = () => {
    if (G.spot == 'meja' || !malam() || aman()) return mulai()
    const s = G.spot; say('Pintu dan jendela ditutup dulu sebelum tidur.', 3000)
    urut('Menutup pintu dan jendela…', [menuju('pintu'), () => { G.raih = 1.2; G.raihKe = Math.PI / 2; T.want.door = 0; sfx('geser'); return true }, jeda(1.4), () => { G.raih = 1.2; G.raihKe = -Math.PI / 2; T.want.win = -1; sfx('geser'); return true }, jeda(1.4), menuju(s), () => { mulai(); return true }])
  }
  const bangun = sendiri => { const m = G.tidurMalam; G.mode = 'inside'; if (m) { G.suci = false; Kebun.tumbuh(); Cabin.tank.bat = Math.max(Cabin.tank.bat, 85); if (sendiri) { G.slept = 1; if (G.done.parkir3) finish(); else say('Waktu Subuh sudah masuk. Selamat pagi, Rimba.', 3600) } } else Cabin.tank.bat = Math.min(100, Cabin.tank.bat + 15); G.tidurMalam = false; panel() }
  // ---- Sholat di lorong camper atau di luar, menghadap kiblat dari Namlea: 291,5 derajat, barat agak ke utara (barat = +x, utara = +z).
  const KIBLAT = Math.atan2(.93, .367), tikar = new THREE.Group(); let lembar, alasLembar
  { const c = document.createElement('canvas'); c.width = 256; c.height = 570; const g = c.getContext('2d'); g.fillStyle = '#1f5a44'; g.fillRect(0, 0, 256, 570); g.strokeStyle = '#d9b45a'; g.lineWidth = 6; g.strokeRect(14, 14, 228, 542); g.lineWidth = 2; g.strokeRect(24, 24, 208, 522); g.fillStyle = '#7c2436'; g.beginPath(); g.moveTo(48, 520); g.lineTo(48, 230); g.quadraticCurveTo(52, 130, 128, 70); g.quadraticCurveTo(204, 130, 208, 230); g.lineTo(208, 520); g.closePath(); g.fill(); g.strokeStyle = '#e8cf8a'; g.lineWidth = 5; g.stroke(); g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128, 300, 14 + i * 9, 0, 7); g.stroke() } for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(128, 300); g.lineTo(128 + 58 * Math.cos(a), 300 + 58 * Math.sin(a)); g.stroke() } g.fillStyle = '#e8cf8a'; for (let x = 6; x < 256; x += 9) { g.fillRect(x, 0, 3, 10); g.fillRect(x, 560, 3, 10) }
    lembar = new THREE.Mesh(new THREE.PlaneGeometry(.44, .98, 12, 32).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, .49), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })); lembar.receiveShadow = true; tikar.add(lembar); alasLembar = lembar.geometry.attributes.position.array.slice() }
  // Lipatan sajadah: dua sisi (w), lalu dilipat dua (b), lalu dilipat dua lagi (a). 1 terlipat, 0 terbuka.
  const bentang = (w, a, b) => { const p = lembar.geometry.attributes.position.array, r = alasLembar, W0 = .0733, wt = Math.PI * w, at = Math.PI * a, bt = Math.PI * b
    for (let i = 0; i < p.length; i += 3) { let x = r[i], z = r[i + 2], y = 0, n = 0; if (z > .49) { const d = z - .49; z = .49 + d * Math.cos(bt); y = d * Math.sin(bt); n = 1 } y += .004 * n * b; if (z > .245 && (b > .99 || a < .01 || r[i + 2] > .245)) { const d = z - .245, y0 = y; z = .245 + d * Math.cos(at) - y0 * Math.sin(at); y = d * Math.sin(at) + y0 * Math.cos(at) + .012 * a } const X = Math.abs(x); if (X > W0) { const d = X - W0, y0 = y; x = Math.sign(x) * (W0 + d * Math.cos(wt) - y0 * Math.sin(wt)); y = d * Math.sin(wt) + Math.abs(y0 * Math.cos(wt)) + .018 * w } p[i] = x; p[i + 1] = y; p[i + 2] = z }
    lembar.geometry.attributes.position.needsUpdate = true; lembar.geometry.computeVertexNormals() }
  // [sikap, tulisan, lama diam, lama bergerak]
  const gerakan = n => {
    const l = [['sTakbir', 'takbiratul ihram', 1.1, .8]], sujud = r => [['sSujud', `${r}, sujud`, 1.5, .6]]
    for (let i = 1; i <= n; i++) {
      const r = `rakaat ${i} dari ${n}`; l.push(['sSedekap', `${r}, berdiri`, i == 1 ? 3 : 2.4, 1], ['sRukuk', `${r}, rukuk`, 1.6, 1.1], ['sItidal', `${r}, iktidal`, .9, 1], ['sTangan', `${r}, turun sujud`, .12, .95], ['sLutut', `${r}, turun sujud`, .1, .55], ...sujud(r), ['sLutut', `${r}, bangun dari sujud`, 0, .5], ['sDuduk', `${r}, duduk di antara dua sujud`, 1.2, .8], ['sLutut', `${r}, turun sujud`, .05, .7], ...sujud(r))
      if (i == n || (i == 2 && n > 2)) l.push(['sLutut', `${r}, bangun dari sujud`, 0, .5], ['sDuduk', i == n ? 'tasyahud akhir' : 'tasyahud awal', i == n ? 2.8 : 2.2, .8]); if (i < n) l.push(['sKepal', 'bangkit, bertumpu pada kepalan tangan', .25, .75], ['sBangkit', 'bangkit, bertumpu pada kepalan tangan', .1, .75]); else l.push(['sKanan', 'salam ke kanan', 1.1, .8], ['sKiri', 'salam ke kiri', 1.1, 1.2], ['sDuduk', 'selesai', .4, .7], ['sKepal', 'bangkit berdiri', .1, .75], ['sBangkit', 'bangkit berdiri', .05, .7], ['tegak', 'bangkit berdiri', .1, .9])
    } return l
  }
  // ---- Langkah-langkah kecil. Tiap langkah: { kata, f(dt, t) }, selesai saat f mengembalikan true. Titik memakai [kiri, depan] dari tokoh.
  const lokal = (l, f) => [H.position.x + l * Math.cos(face) + f * Math.sin(face), H.position.z - l * Math.sin(face) + f * Math.cos(face)], Sk = (n, d, ov) => { Hero.vel = 0; Hero.pose('sikap'); Hero.sikap(n, d, ov) }, sm = World.sm, camp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const diam = (n, d, kata, lama = 0) => ({ kata, f: (dt, t) => { Sk(n, d); return t > d + lama } }), gerak = (o, kata) => ({ kata, f: dt => o.f(dt) }), aksi1 = f => ({ f: () => { f(); return true } }), hadapKe = a => gerak(hadap(a))
  const maju = (j, kata) => { let s = 0; return { kata, f: dt => { const v = Math.min(.5 * dt, Math.abs(j) - s); s += v; H.position.x += Math.sin(face) * v * Math.sign(j); H.position.z += Math.cos(face) * v * Math.sign(j); Hero.vel = .35; Hero.pose('jalan'); return s >= Math.abs(j) - 1e-4 } } }
  // Sepatu dan kaus kaki yang sedang tidak dipakai.
  let SPT = null; const rak = () => { if (SPT) return SPT; return SPT = Hero.J.sepatu.map((g, i) => { const q = new THREE.Group(), c = g.clone(), k = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8).scale(.028, .02, .045), new THREE.MeshLambertMaterial({ color: '#dcd7cb' })); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); k.castShadow = true; q.add(c); q.visible = false; k.visible = false; q.userData = { k, l: [-.25 - .092 * i, .17, 0] }; return q }) }
  // Melepas (atau memakai) sepatu dan kaus kaki satu kaki dengan tangan kanan. i: 0 kiri, 1 kanan.
  const urusKaki = (i, { sp = true, ks = false, at = [-.25, .17, 0], pasang = false }) => {
    const A = sp ? 1.35 : 0, D = A + (ks ? 1.2 : 0), fx = i ? -.057 : .057, dst = [at[0] - .092 * i, at[2] || 0, at[1]], nama = sp && ks ? 'sepatu dan kaus kaki' : sp ? 'sepatu' : 'kaus kaki'
    return { kata: `${pasang ? 'memakai' : 'melepas'} ${nama} ${i ? 'kanan' : 'kiri'}`, f: (dt, t) => {
      const u = pasang ? D - t : t, q = rak()[i], k = q.userData.k, taruh = (o, p, y) => { const [x, z] = lokal(p[0], p[2]); if (o.parent != H.parent) H.parent.add(o); o.position.set(x, H.position.y + p[1], z); o.rotation.y = face + (y || 0) }
      const kakiS = [fx, .088, .121], lepasS = [fx * .7, .075, .235], b = u - A; let tgn
      if (sp && u < A) { const p = u < .7 ? camp3(kakiS, lepasS, sm(.42, .7, u)) : camp3(lepasS, dst, sm(.7, 1.2, u)); p[1] += .07 * Math.sin(Math.PI * sm(.7, 1.2, u)); if (u > .42) { Hero.alas(Hero.pakaian == 'renang' ? 2 : 1, i); q.visible = true; taruh(q, p) } else { Hero.alas(0, i); q.visible = false } tgn = [p[0], p[1] + .075, p[2] - .015] }
      if (sp && u >= A) { q.visible = true; taruh(q, dst); tgn = [dst[0], dst[1] + .075, dst[2] - .015] }
      if (ks && (b > 0 || !tgn)) { const a0 = [fx, .115, .15], a1 = [fx * .8, .11, .265], a2 = [dst[0], dst[1] + (sp ? .06 : .02), dst[2] - (sp ? .03 : 0)], p = b < .62 ? camp3(a0, a1, sm(.36, .62, b)) : camp3(a1, a2, sm(.62, 1.05, b)); p[1] += .06 * Math.sin(Math.PI * sm(.62, 1.05, b)); if (b > .42) { Hero.alas(2, i); k.visible = true; taruh(k, p) } else { Hero.alas(1, i); k.visible = false } tgn = [p[0], p[1] + .035, p[2] - .02] }
      const an = [.138, .115]; Sk('copot', .42, { [i ? 'aR' : 'aL']: an, [i ? 'aL' : 'aR']: [.05, -.01], tR: [-(tgn[0]) - .118, tgn[1], tgn[2]] }); return t >= D } }
  }
  const beresKaki = () => { Hero.alas(0); if (SPT) SPT.forEach(q => { q.visible = q.userData.k.visible = false }) }
  // Keranjang ditaruh di tanah dan diambil lagi dengan tangan kiri.
  const taruhTas = (l = .32, f = .04) => ({ kata: 'menaruh keranjang', f: (dt, t) => { if (!Kebun.penuhi() || (G.tasDi && t < .05)) return true; Sk('taruh', .6, { tL: [l - .118, .215, f] }); if (t > .62 && !G.tasDi) { const [x, z] = lokal(l, f); G.tasDi = { p: [x, H.position.y + .2, z], par: H.parent } } return t > .8 } })
  const ambilTas = () => { let tL; return { kata: 'mengambil keranjang', f: (dt, t) => { if (!Kebun.penuhi() || !G.tasDi && !tL) return true; if (!tL) { const dx = G.tasDi.p[0] - H.position.x, dz = G.tasDi.p[2] - H.position.z; tL = [dx * Math.cos(face) - dz * Math.sin(face) - .118, .215, dx * Math.sin(face) + dz * Math.cos(face)] } Sk('taruh', .6, { tL }); if (t > .62) G.tasDi = null; return t > .75 } } }
  // Membuka lipatan sajadah di depan kaki (tegak lurus badan), atau melipatnya kembali.
  const lipatan = tutup => ({ kata: tutup ? 'melipat sajadah' : 'membuka lipatan sajadah', f: (dt, t) => {
    const D = 4.1, u = tutup ? D - t : t, w = 1 - sm(1, 1.7, u), a = 1 - sm(1.9, 2.6, u), b = 1 - sm(2.8, 3.7, u), z0 = .13; if (!G.tikarOn) { G.tikarOn = 1; const [x, z] = lokal(0, z0); H.parent.add(tikar); tikar.position.set(x, H.position.y + .006, z); tikar.rotation.y = face }
    Hero.lipat = u < .85 ? 'apit' : ''; tikar.visible = u >= .85; bentang(w, a, b); let x = .075, y = .05, z = z0 + .11, cx = 1.0, q = 'lantai', g = .3
    if (u < .92) { x = .072; y = .07 + (1 - sm(0, .85, u)) * .0; q = 'apit'; g = .5 } else if (u < 1.85) { const A = Math.PI * w; x = .0733 + .147 * Math.cos(A); y = .03 + .147 * Math.sin(A) } else if (u < 2.72) { const A = Math.PI * a; x = .15; y = .035 + .245 * Math.sin(A); z = z0 + .245 + .24 * Math.cos(A) - .01; cx = 1.0 + .35 * (1 - a) } else { const A = Math.PI * b, Z = z0 + .49 + .47 * Math.cos(A); x = .15; y = Z > .56 ? .05 : .035 + .47 * Math.sin(A); z = Math.min(.5, Z); cx = 1.1 + .35 * sm(.2, .5, z) }
    Sk('jongkok', .8, { tL: [x - .118, y, z], tR: [x - .118, y, z], qL: q, qR: q, g, gR: g, cx, hy: .25, hz: -.06 + .05 * sm(.3, .5, z), w: .7 }); return t >= D } })
  const dariSaku = { kata: 'mengambil sajadah dari saku jaket', f: (dt, t) => { if (t < 1.05) Sk('saku', .65); else Sk('pegang', .75); Hero.lipat = t < .85 ? '' : t < 1.45 ? 'saku' : 'apit'; return t > 2 } }, keSaku = { kata: 'menyimpan sajadah ke saku jaket', f: (dt, t) => { if (t < .85) Sk('pegang', .75); else if (t < 1.75) Sk('saku', .7); else Sk('tegak', .6); Hero.lipat = t < 1.15 ? 'apit' : t < 1.65 ? 'saku' : ''; return t > 2.4 } }
  const geraknya = n => gerakan(n).map(([p, kata, tahan, lama]) => diam(p, lama, kata, tahan)), tanpaTikar = aksi1(() => { G.tikarOn = 0; tikar.visible = false })
  // ---- Wudu, berurutan dari telapak tangan sampai mata kaki. W: letak air relatif ke tokoh.
  const wudu = W => {
    const L = (x, y, z) => [x - .118, y, z], R = (x, y, z) => [-x - .118, y, z], y0 = W.y, z0 = W.z, w = (t, f = 9) => Math.sin(t * f), selesai = () => { Hero.air = false; Hero.tetes = null }
    const siram = (kata, D, f) => ({ kata, f: (dt, t) => { Hero.air = false; Hero.tetes = null; f(t); if (t > D) { selesai(); return true } return false } })
    const lap = (n, v) => { Hero.lengan(n, v) }, garis = (n, u) => { const p = Hero.titik('fore' + n, 0, .01 - .135 * (1 - u), 0); return [p.x, p.y, p.z] }
    const gosok = (n, kata) => { const k = n == 'R', lain = k ? 'L' : 'R'; return siram(kata, 3.2, t => { const p = garis(n, .5 - .5 * Math.cos(Math.max(0, t - .5) * 4.4)), A = k ? R(-.03, y0 - .005, z0 + .04) : L(.03, y0 - .005, z0 + .04), B = k ? L(p[0] + .02, p[1] + .028, p[2]) : R(p[0] - .02, p[1] + .028, p[2]); Sk('air', .5, { ['t' + n]: A, ['t' + lain]: B, ['q' + n]: 'tadah', ['q' + lain]: 'lantai', g: .3, gR: .3, w: .7 }); if (t > .5) Hero.tetes = p }) }
    const cedok = (kata, y1, z1, buang) => siram(kata, 3, t => { if (t < .75) { Sk('tadah', .5, { tR: R(-.01, y0 - .01, z0 - .005), tL: L(.07, .6, .2) }); Hero.air = t > .5 } else if (t < 1.75) { Sk('tadah', .5, { tR: R(0, y1, z1), hx: .12, cx: .06 }); Hero.air = t < 1.4 } else { buang(t - 1.75) } })
    const kaki = (n, kata) => { const k = n == 'R', m = k ? 'L' : 'R', fx = k ? -1 : 1; return siram(kata, 3.3, t => { const g = .5 - .5 * Math.cos(t * 4.2), h = [.057 * fx, W.ky + .035 + .05 * (1 - g), W.kz + .075 * g - .015]; W.air(t < 3 ? 'bawah' : ''); Sk('basuhKaki', .6, { ['a' + n]: [W.ky, W.kz], ['a' + m]: [.05, -.03], pL: 0, pR: 0, ['t' + n]: k ? R(...h) : L(...h), ['t' + m]: [-.03, .26, .06] }); if (t > .5) Hero.tetes = [.057 * fx, W.ky - .03, W.kz + .03] }) }
    return [
      { kata: 'menggulung lengan baju', f: (dt, t) => { W.lihat && W.lihat('wudu'); const k = t < 1.15, n = k ? 'R' : 'L', u = sm(.4, 1.1, k ? t : t - 1.15), p = garis(n, u * .8); lap(n, u); Sk('air', .35, k ? { tR: R(-.03, .62, .24), tL: L(p[0] + .025, p[1] + .02, p[2]), qR: 'apit', qL: 'lantai' } : { tL: L(.03, .62, .24), tR: R(p[0] - .025, p[1] + .02, p[2]), qL: 'apit', qR: 'lantai' }); return t > 2.35 } },
      { kata: 'menggulung celana', f: (dt, t) => { W.lihat && W.lihat('basuh'); const u = sm(.5, 1.1, t); Hero.gulung.kL = Hero.gulung.kR = u; Sk('copot', .5, { aL: [.05, .01], aR: [.05, .01], tL: [-.04, .1 + .1 * u, .07], tR: [-.04, .1 + .1 * u, .07] }); return t > 1.3 } },
      { kata: 'membuka keran', f: (dt, t) => { W.lihat && W.lihat('wudu'); Sk('air', .6, { tL: L(.06, .6, .2), tR: R(-.02, W.kr[0], W.kr[1]), w: .4 }); if (t > .75) W.air('atas'); return t > .95 } },
      siram('membasuh telapak tangan', 3, t => { Sk('air', .5, { tL: L(.017, y0 + .006 * w(t, 8), z0 - .03 + .022 * w(t, 10)), tR: R(-.017, y0 - .006 * w(t, 8), z0 - .03 - .022 * w(t, 10)) }); if (t > .4) Hero.tetes = [] }),
      cedok('berkumur', .815, .175, t => { Sk('air', .4, { cx: .42, hx: .5, tR: R(-.05, .66, .22), tL: L(.07, .6, .2) }); if (t > .3 && t < .9) Hero.tetes = [0, .74, .3] }),
      cedok('membersihkan hidung', .86, .175, t => { Sk('usap', .4, { tL: L(.012, .85, .185), tR: R(-.06, .62, .2), cx: .36, hx: .42, g: .6 }); if (t > .35 && t < .9) Hero.tetes = [0, .78, .28] }),
      siram('membasuh muka', 3.6, t => { const u = t % 1.8; if (u < .65) { Sk('tadah', .45, { tL: L(.02, y0 - .01, z0 - .02), tR: R(-.02, y0 - .01, z0 - .02) }); Hero.air = u > .4 } else { const g = sm(.95, 1.7, u); Sk('usap', .35, { tL: L(.038 + .018 * g, .895 - .07 * g, .168), tR: R(-.038 - .018 * g, .895 - .07 * g, .168), hx: .16, cx: .08 }); if (u > .9) Hero.tetes = [0, .82, .18] } }),
      gosok('R', 'membasuh tangan kanan sampai siku'), gosok('L', 'membasuh tangan kiri sampai siku'),
      siram('mengusap kepala', 2.9, t => { if (t < .6) { Sk('air', .4, { tL: L(.03, y0, z0 - .02), tR: R(-.03, y0, z0 - .02) }) } else { const u = sm(.9, 1.6, t) * (1 - sm(1.7, 2.4, t)); Sk('kepala', .4, { tL: L(.045, 1.0 + .045 * Math.sin(Math.PI * Math.min(1, .25 + u * .8)), .13 - .2 * u), tR: R(-.045, 1.0 + .045 * Math.sin(Math.PI * Math.min(1, .25 + u * .8)), .13 - .2 * u) }) } }),
      siram('mengusap telinga', 2, t => { Sk('telinga', .45, { tL: L(.122, .885 + .012 * w(t, 7), .02 + .012 * Math.cos(t * 7)), tR: R(-.122, .885 + .012 * w(t, 7), .02 + .012 * Math.cos(t * 7)) }) }),
      kaki('R', 'membasuh kaki kanan sampai mata kaki'), kaki('L', 'membasuh kaki kiri sampai mata kaki'),
      { kata: 'menutup keran', f: (dt, t) => { Sk('air', .6, { tL: L(.06, .6, .2), tR: R(-.02, W.kr[0], W.kr[1]), w: .4 }); if (t > .7) W.air(''); return t > .9 } },
      { kata: 'merapikan lengan baju dan celana', f: (dt, t) => { W.lihat && W.lihat('basuh'); const u = 1 - sm(.4, 1.2, t); Hero.gulung.kL = Hero.gulung.kR = u; lap('L', u); lap('R', u); Sk(t < 1.1 ? 'copot' : 'tegak', .5, t < 1.1 ? { aL: [.05, .01], aR: [.05, .01], tL: [-.04, .2 - .1 * (1 - u), .07], tR: [-.04, .2 - .1 * (1 - u), .07] } : null); if (t > 1.7) { G.suci = true; return true } return false } }]
  }
  // ---- Penjalan urutan di luar truk, dipakai untuk wudu dan sholat.
  const mulaiUrutan = (judul, l, selesai, kam) => { Hero.laju = 1; G.salat = { judul, l, i: 0, t: 0, dalam: false, kata: l[0].kata || '', selesai }; G.mode = 'salat'; G.near = null; G.wave = 0; if (kam != null) { G.fy = kam; G.orbit = { a: 0, e: .06, z: .68 }; G.eyeC = null } panel() }
  function salat(dt) { const s = G.salat, d = dt * Hero.laju, q = s.l[s.i]; if (q.kata && q.kata != s.kata) { s.kata = q.kata; panel() } s.t += d; if (q.f(d, s.t)) { s.i++; s.t = 0; if (s.i >= s.l.length) { const f = s.selesai; G.salat = null; Hero.laju = 1; f() } } }
  // Langkah yang sama di dalam camper, lewat antrean.
  const dl = q => { let t = 0; return dt => { G.kuasa = true; if (q.kata && G.antreKata != q.kata[0].toUpperCase() + q.kata.slice(1)) { G.antreKata = q.kata[0].toUpperCase() + q.kata.slice(1); panel() } t += dt; return q.f(dt, t) } }, menuju0 = k => { let on = 0; return () => { if (!on) { on = 1; if (G.spot != k) jalan(k); return G.spot == k && !walk } return !walk } }
  const masukBoks = () => { const tas = Kebun.penuhi(); return [menuju0('sepatu'), dl(taruhTas(.3, .05)), dl(urusKaki(0, {})), dl(urusKaki(1, {})), dl(diam('tegak', .6)), dl(ambilTas()), dl(diam('tegak', .4)), ...(tas ? [menuju0('kulkas'), bongkar()] : [])] }
  const pakaiDiBoks = () => [menuju0('sepatu'), dl(urusKaki(1, { pasang: true })), dl(urusKaki(0, { pasang: true })), dl(aksi1(beresKaki)), dl(diam('tegak', .6))]
  // Isi keranjang dipindah satu per satu ke kulkas laci.
  const bawaan = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 9), new THREE.MeshLambertMaterial({ color: '#fff' }))
  const bongkar = () => { let t = 0, l = null, n0 = -1; return dt => {
    if (!l) { l = Object.entries(Kebun.tas).flatMap(([k, n]) => { const m = Math.min(n, 3); return Array.from({ length: m }, (_, i) => [k, Math.floor(n * (i + 1) / m) - Math.floor(n * i / m)]) }); G.antreKata = 'Memindahkan isi keranjang ke kulkas'; if (bawaan.parent != Hero.J.handR) { Hero.J.handR.add(bawaan); bawaan.position.set(.022, -.062, 0) } panel() }
    t += dt; const C = .95, T1 = 1.15, T2 = T1 + l.length * C, v = sm(.5, 1.05, t) * (1 - sm(T2 + .3, T2 + .9, t)), gx = -.488 + .27 * v, pg = [gx, 2.01, -1.3], Lh = [-.13, 1.9, -1.03]; if (t < T2 + .9) Cabin.tarikKulkas(v); if (Math.abs(t - .5) < dt || Math.abs(t - T2 - .3) < dt) sfx('geser')
    let Rh = pg, dR = [0, 0, 1], gR = .9, bw = null
    if (t > T1 && t < T2) { const i = Math.floor((t - T1) / C), u = (t - T1) / C - i, mulut = [-.15, 1.86, -1.06], isi = [-.36, 2.0, -1.34 + .06 * (i % 3)]; Rh = u < .42 ? camp3(isi, mulut, sm(0, .34, u)) : camp3(mulut, isi, sm(.46, .84, u)); Rh[1] += .09 * Math.sin(Math.PI * (u < .42 ? sm(0, .34, u) : sm(.46, .84, u))); gR = u > .32 && u < .86 ? .62 : .2; dR = null; if (u > .36 && u < .88) bw = l[i][0]; if (u > .88 && n0 < i) { n0 = i; Kebun.tambah(l[i][0], -l[i][1]); Kebun.simpan(l[i][0], l[i][1]); sfx('geser') } }
    if (t >= T2 && n0 < l.length - 1) { for (let i = n0 + 1; i < l.length; i++) { Kebun.tambah(l[i][0], -l[i][1]); Kebun.simpan(l[i][0], l[i][1]) } n0 = l.length }
    bawaan.visible = !!bw; if (bw) { bawaan.material.color.set(Kebun.BARANG[bw].c); bawaan.scale.set(1, .85, bw == 'ikan' ? 2 : 1) } const ada = Kebun.penuhi()
    G.tanganku = { L: ada ? Lh : [-.12, 1.88, -1.12], R: Rh, dL: ada ? [1, 0, 0] : null, qL: 'paha', dR, qR: 'lantai', gL: ada ? .95 : .3, gR, cx: .24, hx: .3 }; if (t > T2 + 1.1) { G.tanganku = null; bawaan.visible = false; say('Semua bahan sudah masuk kulkas.'); return true } return false } }
  const kakiBelakang = () => Hero.J.sepatu && Hero.tingkat
  // ---- Wudu di keran perkemahan dan di kamar mandi camper.
  const wuduLuar = lalu => { if (bajuBasah()) return; const c = World.near(S.p.z), [x0, z0] = tk(c), ka = c.ka || 0, lk = (a, b) => [x0 + a * Math.cos(ka) + b * Math.sin(ka), z0 - a * Math.sin(ka) + b * Math.cos(ka)], dl0 = (X, Z) => (X - x0) * Math.cos(ka) - (Z - z0) * Math.sin(ka), [bx, bz] = lk(.56, 0), y = ground(bx, bz), w = Kebun.kucur[C3.indexOf(c)], jauh = Math.hypot(H.position.x - bx, H.position.z - bz), tt = q => [...q, ground(...q)], jalur = c.lewat && jauh > 7 ? c.lewat.map(tt) : dl0(H.position.x, H.position.z) < .3 ? [[...lk(.1, 1.1), y], [...lk(.9, .7), y]] : [], K0 = -Math.PI / 2 + ka
    const W = { y: .6, z: .372, ky: .2, kz: .27, kr: [.78, .4], air: v => { w.visible = !!v } }, at = [-.27, .08, 0]
    mulaiUrutan('Wudu', [gerak(ke([...jalur, [bx, bz, y]]), 'menuju keran'), hadapKe(K0), taruhTas(.34, .02), urusKaki(0, { ks: true, at }), urusKaki(1, { ks: true, at }), diam('tegak', .6), ...wudu(W), urusKaki(1, { ks: true, at, pasang: true }), urusKaki(0, { ks: true, at, pasang: true }), aksi1(beresKaki), diam('tegak', .6), ambilTas(), diam('tegak', .5)], () => { G.mode = 'foot'; panel(); if (typeof lalu == 'function') return lalu(c.lewat && jauh > 7 ? [...c.lewat].reverse().map(tt) : []); say('Wudu selesai.'); aksi() }, K0 + (c.masjid ? 1.95 : -1.15)) }
  const S0 = () => S1.p, S1 = T.S
  const wuduDalam = () => { const at = [-.12, .1, 0], W = { y: .6, z: .372, ky: .2, kz: .27, kr: [.79, .386], lihat: v => Cabin.pandang(v), air: v => { Cabin.alirkan(v); Cabin.pandang(v == 'bawah' ? 'basuh' : 'wudu') } }, kk = (i, pasang) => dl(urusKaki(i, { sp: false, ks: true, at, pasang })); return [dl(aksi1(() => { Cabin.pandang('basuh'); Cabin.tank.air = Math.max(0, Cabin.tank.air - 2) })), kk(0), kk(1), dl(diam('tegak', .6)), ...wudu(W).map(dl), kk(1, true), kk(0, true), dl(diam('tegak', .6)), dl(aksi1(() => { Cabin.pandang(); Cabin.alirkan(''); SPT.forEach(q => { q.userData.k.visible = false }); say('Wudu selesai.') }))] }
  // ---- Mandi dan berganti pakaian selalu di balik pintu tertutup; kamera menunggu di lorong.
  const kataAntre = t => () => { G.antreKata = t; panel(); return true }, didalamMandi = (air, f) => [dl(diam('tegak', .3)), () => { Cabin.pandang('luar'); Cabin.pintuMandi(true); return true }, jeda(.95), kataAntre(air ? 'Rimba sedang mandi. Kamera menunggu di luar' : 'Rimba sedang berganti pakaian. Kamera menunggu di luar'), () => { G.sembunyi = true; Hero.bawa = false; Hero.lipat = ''; if (air) { Cabin.tank.air = Math.max(0, Cabin.tank.air - 8); sfx('air', 5); Cabin.uap(true) } return true }, jeda(air ? 5.5 : 3), () => { Cabin.uap(false); f && f(); return true }, jeda(.8), () => { G.sembunyi = false; Cabin.pintuMandi(false); return true }, jeda(1.1), () => { Cabin.pandang(); return true }]
  const airCukup = () => Cabin.tank.air >= 9 || (say('Tangki air kurang. Isi air di luar truk dulu.'), false)
  const mandi = () => { if (airCukup()) urut('Bersiap mandi…', [menuju('pancuran'), ...didalamMandi(true), () => { say('Segar sekali.'); return true }]) }
  const ganti = (ke, air) => { if (air && !airCukup()) return; const lama = ke == 'renang' ? 'biasa' : 'renang', nm = { renang: 'baju renang', biasa: 'pakaian biasa' }
    urut(`Mengambil ${nm[ke]} dari lemari…`, [menuju('laci'), pakaiLaci(false, ke), kataAntre('Membawanya ke kamar mandi'), menuju('pancuran'), ...didalamMandi(air, () => { Hero.baju(ke); Hero.alas(ke == 'renang' ? 2 : 1); Hero.bahan = lama; Hero.bawaan(lama); Hero.lipat = 'apit'; Hero.bawa = true }), kataAntre(`Menyimpan ${nm[lama]} ke lemari`), menuju('laci'), pakaiLaci(true, lama), () => { say(ke == 'renang' ? 'Baju renang siap. Danau ada di ujung dermaga.' : 'Sudah rapi lagi.', 3200); return true }]) }
  // Jaket yang bisa dibeli: nama dan tiga warnanya (bahu, dada, bawah).
  const JAKET = { asli: ['jaket hijau zaitun', null], merah: ['jaket merah', ['#ece6d8', '#a8322c', '#2a1c1e']], biru: ['jaket biru laut', ['#dfe6ea', '#2a6496', '#172338']], kuning: ['jaket kuning', ['#f1ead6', '#cf9420', '#2b2a2c']] }; G.lemari = G.lemari || []; G.jaket = 'asli'
  const pakaiJaket = k => { G.jaket = k; if (Hero.J.jaket) Hero.J.jaket.ganti(JAKET[k][1] || Hero.J.jaket.warna) }
  const gantiJaket = k => urut(`Mengambil ${JAKET[k][0]} dari lemari…`, [menuju('laci'), kataAntre('Membawanya ke kamar mandi'), menuju('pancuran'), ...didalamMandi(false, () => pakaiJaket(k)), menuju('laci'), () => { say(`${JAKET[k][0][0].toUpperCase() + JAKET[k][0].slice(1)} pas sekali.`); return true }])
  const bajuBasah = () => Hero.pakaian == 'renang' && (say('Mandi dan ganti pakaian biasa dulu di kamar mandi camper.', 3400), true)
  // Laci di lemari depan kamar mandi: tarik gagang, ambil atau simpan sajadah, lalu dorong lagi.
  const pakaiLaci = (simpan, bahan = 'sajadah') => { let t = 0; const sj = bahan == 'sajadah', isiLaci = v => sj ? Cabin.laci(null, v) : Cabin.setelan(v ? bahan : ''); return dt => { t += dt; Hero.bawaan(bahan); const sm = World.sm, v = sm(.55, 1.15, t) * (1 - sm(2.75, 3.35, t)), gx = .5 - .2 * v, m = sm(1.25, 1.7, t) * (1 - sm(2.1, 2.5, t)), pegangan = t < 3.55, R = [[.36, 2.0, 1.12], [.445, 1.99, sj ? 1.06 : .96]]; Cabin.laci(v)
    G.tanganku = { L: pegangan ? [gx, 1.985, .95] : [.22, 1.88, .86], R: R[0].map((q, i) => q + (R[1][i] - q) * m), dL: [0, 0, 1], qR: 'lantai', gL: sm(.35, .6, t) * .95, gR: t > 1.75 != simpan ? .75 : .25, cx: .3 - .12 * sm(2.5, 3.4, t), hx: .3 }
    if (simpan ? t < 1.8 : t > 1.8) { Hero.lipat = 'saku'; if (!simpan) isiLaci(false) } else { Hero.lipat = ''; if (simpan) isiLaci(true) } if (simpan) Hero.bawa = false; if (Math.abs(t - .55) < dt || Math.abs(t - 2.75) < dt) sfx('geser')
    if (t > 3.7) { G.tanganku = null; if (!simpan) { Hero.lipat = 'apit'; Hero.bawa = true } return true } return false } }
  const jejer = () => { const k = kini(); if (!k) { say('Waktu sholatnya sudah lewat.'); return null } return k }
  const sholatDalam = () => { const k = jejer(); if (!k) return; const [n, , , r] = k[0]; if (bajuBasah()) return; urut('Bersiap sholat…', [menuju(G.suci ? 'laci' : 'pancuran'), ...(G.suci ? [] : wuduDalam()), menuju('laci'), pakaiLaci(false), menuju('sajadah'), dl(hadapKe(KIBLAT - (S1.yaw || 0))), dl(aksi1(() => { Hero.bawa = false; Hero.lipat = 'apit' })), dl(lipatan()), dl(diam('tegak', .8)), dl(maju(.35, 'melangkah ke sajadah')), ...geraknya(r).map(dl), dl(maju(-.35, 'mundur dari sajadah')), dl(lipatan(true)), dl({ f: (dt, t) => { tanpaTikar.f(); Sk('pegang', .7); return t > .75 } }), dl(aksi1(() => { Hero.bawa = true; G.sudah[k[1]] = 1; say(`Alhamdulillah, sholat ${n} selesai.`, 3000); G.antreKata = 'Menyimpan sajadah ke laci'; panel() })), menuju('laci'), pakaiLaci(true)]) }
  const sholatLuar = () => { const k = jejer(); if (!k || bajuBasah()) return; Hero.bawaan('sajadah'); if (!G.suci) return say('Wudu dulu di keran air dekat kebun, atau di kamar mandi camper.', 3600); const P = H.position, [n, , , r] = k[0]; if (Math.abs(P.x - tk(World.near(S.p.z))[0]) < .9 && Math.abs(P.z - tk(World.near(S.p.z))[1]) < .9) return say('Geser sedikit dari keran supaya sajadahnya tidak basah.')
    const at = [-.3, .24, 0]; mulaiUrutan(`Sholat ${n}`, [hadapKe(KIBLAT), taruhTas(.36, -.02), diam('tegak', .5), dariSaku, lipatan(), diam('tegak', .7), urusKaki(0, { at }), urusKaki(1, { at }), diam('tegak', .7), maju(.35, 'melangkah ke sajadah'), ...geraknya(r), maju(-.35, 'mundur dari sajadah'), urusKaki(1, { at, pasang: true }), urusKaki(0, { at, pasang: true }), aksi1(beresKaki), lipatan(true), tanpaTikar, keSaku, ambilTas(), diam('tegak', .5)], () => { G.sudah[k[1]] = 1; say(`Alhamdulillah, sholat ${n} selesai.`, 3000); G.mode = 'foot'; panel(); aksi() }, KIBLAT - 1.2) }
  const usai = () => { G.kam3 = null; Tempat.tampil(null); bersihMeja(); G.toko = null; Inap.langsung(0); if (G.di || G.mode == 'salat') lepasDanau(); G.sembunyi = false; Cabin.uap(false); Hero.bawaan('sajadah'); G.antre = null; G.tunggu = 0; G.salat = null; G.tikarOn = 0; tikar.visible = false; beresKaki(); for (const n of ['L', 'R']) { Hero.lengan(n, 0); Hero.gulung['k' + n] = 0 } Hero.laju = 1; Hero.air = false; Hero.tetes = null; Hero.bawa = false; Hero.lipat = ''; G.tanganku = null; bawaan.visible = false; Kebun.kucur.forEach(w => w.visible = false); Cabin.laci(0, true); Cabin.tarikKulkas(0); Cabin.alirkan(''); Cabin.pandang() }
  const finish = () => { const m = Math.floor(G.time / 60), s = Math.floor(G.time % 60), h = Object.values(S.hits).reduce((a, b) => a + b, 0); say(`Perjalanan ${m} menit ${s} detik, ${G.cutN} semak dipangkas, miring paling besar ${G.maxTilt.toFixed(0)}°, ${G.holeN} lubang kena, ${G.scr} batu tersenggol, kolong tersentuh ${h} kali.`, 9000) }
  const jauhParkir = () => { const c = World.near(S.p.z); return Math.hypot(S.p.x - (c.x || 0), S.p.z - c.z) }
  const park = () => { if (jauhParkir() > 13) return say(LZ() < -8 ? 'Parkirlah di area parkir.' : 'Parkirlah di antara patok jingga perkemahan.'); if (Math.abs(S.speed) > .25) return say('Berhenti dulu sebelum parkir.'); if (Math.max(Math.abs(S.roll), Math.abs(S.pitch)) > 6) return say('Tanahnya terlalu miring untuk berkemah.'); G.parked = true; G.cut = false; T.want.head = 0; $('cut').setAttribute('aria-pressed', false); G.view = 0; G.orbit.a = 0; G.orbit.e = 0; engine(false); G.eyeC = null; duduk() }
  // ---- Jalan kaki di perkemahan.
  const pier = (x, z) => { const c = C3[0]; return x < -14.4 && x > -30.2 && Math.abs(z - c.z - 2) < 1 }, ground = (x, z) => pier(x, z) ? .69 : World.dek(x, z) ?? World.lantaiTec(x, z) ?? Tempat.lantai(x, z) ?? World.base(x, z)
  const stroll = () => { G.mode = 'foot'; G.sit = G.near = null; aksi(); G.fy = (S.yaw || 0) + 1.35; G.orbit = { a: 0, e: 0, z: 1 }; G.eyeC = null; say('Geser tuas untuk berjalan, geser layar untuk melihat.'); panel() }
  // Tempat yang bisa didatangi: [id, x, z, jarak, tulisan, gerak, arah, tinggi duduk, x dan z duduk].
  const tk = c => c.keran || [-5.6, c.z - 10.2]
  const places = () => { const c = World.near(S.p.z), z = c.z, l = c.x ? Pel.PANCING.filter(p => C3[3 + p[3]] == c).map(([x, z, a]) => ['pancing', x - .3 * Math.sin(a), z - .3 * Math.cos(a), 1.7, 'Duduk di bangku mancing', 'duduk', a, World.DARAT + .465, x, z]) : [['api', 8.2, z + 1.5, 2.1, 'Hangatkan badan', 'hangat']]
    if (c.darat) { const [x, q] = Inap.T(...Inap.DEPAN); l.length = 0; l.push(['inap', x, q, 2.1, malam() ? 'Menginap sampai pagi' : 'Istirahat 2 jam', '']) }
    { const t = (id, tulisan, kunci = id) => { const [L, u, v] = Tempat.PINTU[id], [x, q] = L.t(u, v); l.push([kunci, x, q, 2.3, tulisan, '']) }; if (c.id) l.length = 0; if (c.id == 'ion') { t('ion', 'Belanja di Ion Market'); t('kopi', 'Pesan di Hallo Kopi') } if (c.id == 'citra') t('citra', 'Makan di Citra Wangi'); if (c.masjid) { const n = waktuSholat(), a = n && awalWaktu(), d = !n && nanti(); t(c.masjid, G.tunggu ? 'Menunggu azan…' : n ? `Sholat ${n}${a ? ' berjamaah' : ' di masjid'}` : `Tunggu azan ${d[0]}`, 'masjid' + (G.tunggu ? 'w' : n ? (a ? 'j' : 's') + n : 't' + d[0])) } }
    if (z == 250) l.push(['perahu', Danau.SANDAR.x, z + 2, 1.5, 'Naik perahu', ''], ['renang', Danau.TANGGA.x, z + 2, 1.25, 'Berenang', ''], ['dermaga', -28.9, z + 2, 1.5, 'Duduk di ujung dermaga', 'juntai', -Math.PI / 2, .665, -29.96, z + 2]); if (z == 436) l.push(['meja', 8.1, z - 6, 1.6, 'Duduk di meja piknik', 'duduk', Math.PI / 2, World.base(9, z - 6) + .5, 8.15, z - 5.6]); if (z == 690) l.push(['bangku', -13, z, 1.6, 'Duduk di bangku', 'duduk', -Math.PI / 2, World.base(-13, z) + .52, -13.09, z + .3])
    if (!G.suci) l.push(['keran', ...tk(c), 1.5, 'Wudu', '']); const d = T.local(2.1, 0, .05); l.push(['truk', d.x, d.z, 1.9, 'Urus truk dan masuk', '']); T.local(-2.05, 0, 3.2, d); l.push(['kabin', d.x, d.z, 1.7, 'Ke pintu samping', '']); return l }
  const act = () => {
    if (G.near && G.near[0] == 'inap' && !G.sit) return istirahat()
    if (G.petik) return; if (G.fish) return kail(); if (G.di) return danau1()
    if (G.sit) { const p = G.sit; G.sit = null; G.tasDi = null; if (p[0] == 'pancing') { H.position.set(p[8] - .75 * Math.sin(p[6]), World.DARAT, p[9] - .75 * Math.cos(p[6])) } else if (p[8] != null) { H.position.set(p[1] + (p[0] == 'dermaga' ? .4 : p[0] == 'meja' ? -.6 : .7), 0, p[9]); H.position.y = ground(H.position.x, H.position.z) } return aksi() }
    const p = G.near; if (!p) return; if (p[0] == 'keran') return wuduLuar(); if (p[0] == 'ion') return belanja(); if (p[0] == 'kopi' || p[0] == 'citra') return makanDi(p[0]); if (p[0].startsWith('masjid')) return keMasjid(p); if (p[0] == 'kabin') return kePintu(); if (p[0] == 'perahu') return naikPerahu(); if (p[0] == 'renang') return masukAir()
    if (p[0] == 'truk') return adegan([ke([[2.35, .05]]), hadap(1.25)], 'ikut', () => { G.sc = null; G.mode = 'camp'; G.eyeC = null; keTanah(); panel() })
    if (p[0] == 'petik') { G.petik = { q: p[9], t: 0 }; G.near = null; return aksi() }
    G.tunggu = 0; G.sit = p; { const x = H.position.x + .35 * Math.cos(face), z = H.position.z - .35 * Math.sin(face); G.tasDi = p[0] == 'dermaga' ? { p: [-29.55, .9, p[9] + .42], par: scene } : { p: [x, ground(x, z) + .2, z], par: scene } } if (p[8] != null) H.position.set(p[8], p[7], p[9]); else { face = Math.atan2(p[1] - H.position.x, p[2] - H.position.z) } G.seen[p[0]] = 1; say({ api: 'Hangat sekali.', dermaga: 'Airnya tenang. Ikan besar ada di tengah danau, naik perahu dulu.', meja: 'Teduh di bawah pinus.', bangku: 'Lembahnya terlihat sampai jauh.', pancing: 'Lautnya dalam di sini. Lempar kailnya, yuk.' }[p[0]]); aksi()
  }
  const act2 = () => { if (G.fish) return selesaiMancing(); if (G.di) return danau2(); if (G.sit && (G.sit[0] == 'dermaga' || G.sit[0] == 'pancing')) return mulaiMancing(); if (G.sit) { G.tunggu = 60; say('Menunggu satu jam.'); return aksi() } if (G.near && (G.near[0] == 'dermaga' || G.near[0] == 'pancing')) { act(); return mulaiMancing() } if (G.near && G.near[0] == 'kabin') naikKabin([], () => { duduk() }) }
  const aksi = () => {
    const b = $('act'), c = $('act2'), F = G.fish, n = G.near && G.near[0]; if (G.di && !F) { const [p, q] = tombolDanau(); b.hidden = !p; b.textContent = p; c.hidden = !q; c.textContent = q; $('sapa').hidden = true; return } b.hidden = G.petik || G.wudu || !(G.sit || G.near || F); b.textContent = F ? { siap: 'Lempar kail', lempar: 'Melempar…', tunggu: 'Tarik', gigit: 'Tarik sekarang!', gulung: `Gulung tali, ${F.n} dari ${F.max || 6}`, dapat: 'Masuk keranjang' }[F.s] : G.sit ? 'Berdiri' : G.near ? G.near[4] : ''
    const t = F ? 'Selesai mancing' : ['dermaga', 'pancing'].includes(G.sit ? G.sit[0] : n) ? 'Memancing' : G.sit ? (G.tunggu ? '' : 'Tunggu 1 jam') : n == 'kabin' ? 'Naik ke kabin sopir' : ''; c.hidden = !t || !!G.petik || !!G.wudu; c.textContent = t; $('sapa').hidden = !!(F || G.petik || G.sit || G.wudu)
  }
  const tasUI = () => { const t = Kebun.isi(), n = G.di == 'renang'; $('bag').hidden = G.mode != 'foot' || (n ? !RN.selam : !t); $('bag').textContent = n ? `Napas ${Math.ceil(RN.napas * 100)}%, dalam ${Math.max(0, Danau.AIR - RN.y).toFixed(1).replace('.', ',')} m` : 'Keranjang: ' + t }
  // ---- Memancing dari ujung dermaga.
  const AIR = .12, kp = V(), kt = V(), k0 = V(), jenis = ['siap', 'lempar', 'tunggu', 'gigit', 'gulung', 'dapat']
  const fase = (s, t = 0) => { Object.assign(G.fish, { s, t, n: 0 }); aksi() }
  const mulaiMancing = () => { Danau.muka(air()); G.fish = { s: 'siap', t: 0, n: 0, a: .7, ikan: null }; G.wave = 0; G.fy = arahKail() + Math.PI + .2; G.orbit = { a: 0, e: .1, z: 1.2 }; say('Lempar kail, lalu tunggu sampai pelampungnya tenggelam.', 3600); aksi() }
  const selesaiMancing = () => { Danau.muka(AIR); G.fish = null; for (const m of [Kebun.pancing, Kebun.tali, Kebun.pelampung, Kebun.ikan, ...Kebun.riak]) m.visible = false; aksi() }
  const arahKail = () => G.di == 'perahu' ? PR.a + Math.PI : G.sit && G.sit[0] == 'pancing' ? G.sit[6] : -Math.PI / 2, laut = () => !!(G.sit && G.sit[0] == 'pancing'), air = () => laut() ? World.LAUT : AIR, tengah = () => G.di == 'perahu' && Danau.jauh(PR.x, PR.z) < 12, dw = V(), depanKail = (r, s = 0) => { const a = arahKail(); H.getWorldPosition(dw); return [dw.x + Math.sin(a) * r + Math.cos(a) * s, dw.z + Math.cos(a) * r - Math.sin(a) * s] }
  const kail = () => {
    const F = G.fish
    if (F.s == 'siap') { fase('lempar'); { let r = 4.6 + Math.random() * 1.6, s = Math.random() * 2 - 1, p; do { p = depanKail(r, s); r -= .3 } while (r > 2.4 && World.base(...p) > -.4); kt.set(p[0], air(), p[1]) } F.nanti = 2.6 + Math.random() * 3.6; sfx('geser') }
    else if (F.s == 'tunggu') { say('Terlalu cepat. Tunggu sampai pelampungnya tenggelam.'); fase('siap') }
    else if (F.s == 'gigit') { const j = laut() ? 9 + Math.floor(Math.random() * 5) : 0; F.laut = !!j; F.besar = j ? j > 11 : tengah(); F.max = F.besar ? 10 : 6; F.ikan = Kebun.bentuk(j || (F.besar ? 4 + Math.floor(Math.random() * 5) : Math.floor(Math.random() * 4))); say(F.besar ? 'Tarikannya kuat, ikan besar! Gulung terus.' : 'Kena! Gulung talinya.'); fase('gulung') }
    else if (F.s == 'gulung') { F.n++; sfx('derit'); if (F.n >= F.max) { Kebun.tambah('ikan', F.besar ? 2 : 1); if (!F.laut) G.seen.ikan = (G.seen.ikan || 0) + 1; if (F.laut) G.seen.laut = 1; else if (F.besar) G.seen.ikanBesar = 1; sfx('ting'); { const p = depanKail(1.3); Danau.ciprat(p[0], p[1], F.besar ? 26 : 10, F.besar ? 1.2 : .8) } say(F.besar ? `Dapat ${F.ikan[0]} besar, ${F.ikan[1]} cm! Cukup untuk dua masakan.` : `Dapat ${F.ikan[0]}, ${F.ikan[1]} cm. Masuk keranjang.`, 3400); tasUI(); fase('dapat') } else aksi() }
    else if (F.s == 'dapat') fase('siap')
  }
  function mancing(dt) {
    const F = G.fish, K = Kebun; F.t += dt; const t = F.t, now = performance.now() / 1e3; K.pancing.visible = K.tali.visible = true; K.ikan.visible = F.s == 'dapat' || (F.s == 'gulung' && F.n > 2)
    const mau = { siap: .5, lempar: t < .38 ? -.55 : 1.12, tunggu: 1.0, gigit: 1.16 + .05 * Math.sin(t * 34), gulung: .62 + .1 * Math.sin(t * 9), dapat: .12 }[F.s]; F.a += (mau - F.a) * (1 - Math.exp(-dt * (F.s == 'lempar' ? 13 : 7)))
    const by = .27, bz = .16, c = Math.cos(F.a), d = Math.sin(F.a); K.pancing.position.set(-.02, by, bz); K.joran.rotation.set(F.a, 0, F.s == 'dapat' ? -.42 : 0); Hero.genggam = [by + .06 * c, bz + .06 * d, by + .17 * c, bz + .17 * d]; H.updateMatrixWorld(true)
    const uj = K.senar(kp, 0); let len = .75, sag = 0
    if (F.s == 'siap') kp.set(uj.x + .05 * Math.sin(now * 1.6), uj.y - .7, uj.z + .05 * Math.cos(now * 1.3))
    else if (F.s == 'lempar') { if (t < .42) k0.copy(kp.set(uj.x, uj.y - .5, uj.z)); else { const u = Math.min(1, (t - .42) / .75); kp.lerpVectors(k0, kt, u); kp.y += 1.5 * 4 * u * (1 - u) * .5; if (u >= 1) { fase('tunggu'); F.r = 0; sfx('siram', .4) } } }
    else if (F.s == 'tunggu') { const icip = t > F.nanti - 1.3 && Math.sin(t * 7) > .72 ? .035 : 0; kp.copy(kt); kp.y += .012 * Math.sin(now * 2.3) - icip; sag = .22; if (icip && !(F.r2 > t)) { F.r2 = t + .8; F.r = 0 } if (t > F.nanti) { fase('gigit'); F.r = 0; say('Pelampung tenggelam!', 1500); sfx('siram', .5) } }
    else if (F.s == 'gigit') { kp.set(kt.x + .06 * Math.sin(t * 21), kt.y - .13, kt.z + .06 * Math.cos(t * 17)); if (F.r > .5) F.r = 0; if (t > 2.4) { say('Ikannya lepas. Coba lagi.'); fase('siap') } }
    else if (F.s == 'gulung') { const u = Math.min(1, (F.g = (F.g || 0) + (F.n / F.max - (F.g || 0)) * (1 - Math.exp(-dt * 6)))); const p = depanKail(G.di ? 1.9 : 1.24), m = F.besar ? 2.2 : 1; kp.set(kt.x + (p[0] - kt.x) * u + .12 * m * Math.sin(t * 5), air() - .05, kt.z + (p[1] - kt.z) * u + .25 * m * (1 - .6 * u) * Math.sin(t * 3.1)); if (F.besar && Math.random() < dt * 5) Danau.ciprat(kp.x, kp.z, 5, .8); if (F.r > .7) F.r = 0 }
    else { const u = halus(Math.min(1, t / .8)); k0.set(uj.x + .04 * Math.sin(now * 3), uj.y - .62, uj.z + .04 * Math.cos(now * 2.6)); const p = depanKail(G.di ? 1.9 : 1.24); kp.set(p[0], air(), p[1]); kp.lerp(k0, u) }
    if (F.s != 'gulung') F.g = 0
    K.pelampung.visible = F.s != 'dapat'; K.pelampung.position.copy(kp); K.senar(kp, sag); K.ikan.position.copy(kp); if (F.s == 'dapat') K.ikan.rotation.set(.12 * Math.sin(t * 9) * Math.exp(-t * .5), .9 + .5 * Math.sin(t * 2.2), .2 * Math.sin(t * 11) * Math.exp(-t * .6)); else K.ikan.rotation.set(0, 0, -1.4 + .3 * Math.sin(t * 13))
    F.r = (F.r ?? 9) + dt; K.riak.forEach((m, i) => { const u = F.r / 1.5 - i * .22; m.visible = u > 0 && u < 1; if (m.visible) { m.position.set(kp.x, air() + .015, kp.z); m.scale.setScalar(.1 + u * .85); m.material.opacity = .55 * (1 - u) } })
  }
  // ---- Danau: naik perahu, mendayung, berenang, dan menyelam. G.di: '' | 'perahu' | 'renang'.
  const DM = .69, BD = Danau.perahu, PR = { x: Danau.SANDAR.x, z: Danau.SANDAR.z, a: Danau.SANDAR.a, v: 0, w: 0, f: 1.6, k: [0, 0], c: [.12, .12], t: 0, pulang: false }, RN = { x: 0, y: 0, z: 0, v: 0, vy: 0, selam: false, lvl: 0, napas: 1, pulang: false, b: 0 }
  const adg = (o, kata) => { const sc = { l: [o], i: 0 }; return { kata, f: dt => main(sc, dt) } }, sela = (r, v) => v + (r - v)
  // Perahu di bak dermaga: turun mundur menghadap dermaga sambil memegang dua tiang tambat.
  const KEPERAHU = { a: Math.PI, lama: 1.7, pg: [1.05, 1.28].map(y => [-.34, .34].map(x => [Danau.SANDAR.x + x, 252.9, y])), lv: () => [{ y: Danau.BANGKU, k: [Danau.SANDAR.x, 253.5], r: [Danau.SANDAR.x, 253.42] }, { y: DM, k: [Danau.SANDAR.x, 252.6], r: [Danau.SANDAR.x, 252.58] }] }
  const NAIKAIR = { a: 0, lama: .75, pg: [-.05, .2, .5, .8, 1.1, 1.3].map(y => [.2, -.2].map(x => [Danau.TANGGA.x + x, y > 1.2 ? 251.16 : 251.02, y])), lv: () => [...[-.75, -.45, -.15, .15, .45].map(y => ({ y, k: [Danau.TANGGA.x, 250.98], r: [Danau.TANGGA.x, 250.8] })), { y: DM, k: [Danau.TANGGA.x, 251.5], r: [Danau.TANGGA.x, 251.52] }] }
  const diDarat = () => { H.updateWorldMatrix(true, false); const p = H.getWorldPosition(V()), a = H.parent == BD ? face + PR.a : face; onLand(); H.position.copy(p); hadapkan(a) }
  const tampilPerahu = dt => { PR.t += dt; const m = G.di == 'perahu' ? 1 : .35; BD.position.set(PR.x, .012 * m * Math.sin(PR.t * 1.4), PR.z); BD.rotation.order = 'YXZ'; BD.rotation.set(.012 * m * Math.sin(PR.t * 1.1) - .02 * clamp(PR.v, -1, 1), PR.a, .016 * m * Math.sin(PR.t * .9 + 1) + .05 * PR.w) }
  const kembaliPerahu = () => { Object.assign(PR, { x: Danau.SANDAR.x, z: Danau.SANDAR.z, a: Danau.SANDAR.a, v: 0, w: 0, pulang: false, sandar: 0 }); Danau.tambat(true); tampilPerahu(0); for (const i of [0, 1]) Danau.setDayung(i, 1.72, -.02) }
  const lepasDanau = () => { if (G.di == 'perahu' || H.parent == BD) diDarat(); G.di = ''; RN.selam = Hero.menyelam = false; Hero.J.kacamata.visible = false; kembaliPerahu() }
  const naikPerahu = () => { const X = Danau.SANDAR.x; Danau.setDayung(0, 1.72, -.02); Danau.setDayung(1, 1.72, -.02); mulaiUrutan('Naik perahu', [gerak(ke([[X, 252.1, DM], [X, 252.58, DM]]), 'mendekat ke tepi dermaga'), hadapKe(Math.PI), adg(panjat(KEPERAHU, 1), 'turun ke perahu sambil memegang tiang'), hadapKe(Math.PI / 2), gerak(ke([[X + .3, 253.62, Danau.LANTAI]]), 'melangkah ke tengah perahu'), hadapKe(Math.PI / 2), adg(alih(Hero.F.diam, Hero.F.duduk, V(X - Danau.DUDUK, Danau.BANGKU, Danau.SANDAR.z), Math.PI / 2, 1), 'duduk dan memegang dayung'), aksi1(() => { G.tasDi = { p: [-.2, Danau.LANTAI + .2, -.58], par: BD } })], () => {
    BD.add(H); H.position.set(0, Danau.BANGKU, Danau.DUDUK); hadapkan(Math.PI); G.di = 'perahu'; G.mode = 'foot'; G.near = null; Danau.tambat(false); PR.f = .12; G.fy = PR.a + Math.PI; G.orbit = { a: 0, e: .04, z: 1 }; say('Geser tuas untuk mendayung. Ikan besar ada di tengah danau.', 3800); panel(); aksi() }, 0) }
  const turunPerahu = () => { const X = Danau.SANDAR.x; diDarat(); G.di = ''; Danau.tambat(true); mulaiUrutan('Turun dari perahu', [adg(alih(Hero.F.duduk, Hero.F.diam, V(X + .3, Danau.LANTAI, 253.62), Math.PI / 2, 1), 'berdiri pelan-pelan'), aksi1(() => { G.tasDi = null }), gerak(ke([[X, 253.44, Danau.BANGKU]]), 'melangkah ke bangku'), hadapKe(Math.PI), adg(panjat(KEPERAHU), 'naik ke dermaga'), gerak(ke([[X, 252, DM]]), 'naik ke dermaga')], () => { G.mode = 'foot'; kembaliPerahu(); say('Perahu sudah ditambatkan.'); panel(); aksi() }, 0) }
  kembaliPerahu()
  const kotak = (x, z, r) => x > -30.3 - r && x < -13.5 && z > 251.05 - r && z < 252.95 + r
  const muatPerahu = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a); for (const [l, r] of [[-1.35, .2], [-.7, .5], [0, .55], [.7, .45], [1.4, .12]]) { const X = x + s * l, Z = z + c * l; if (kotak(X, Z, r) || World.base(X, Z) > -.3 || Danau.jauh(X, Z) > 22) return false } return true }
  // Titik antara untuk pulang ke dermaga tanpa menabraknya. sisi: 1 sisi perahu, -1 sisi tangga.
  const rute = (x, z, sisi, tx, tz) => (z - 252) * sisi < .9 ? (x > -31.6 ? [-33, 252 - sisi * 2.6] : [-32.8, 252 + sisi * 3]) : Math.abs(x - tx) > 4 && (z - 252) * sisi < 2.2 ? [Math.max(tx - 3, x + 2), 252 + sisi * 2.6] : [tx, tz]
  const tuas = () => [(keys.l ? 1 : 0) - (keys.r ? 1 : 0) || G.jx || 0, (keys.u ? 1 : 0) - (keys.d ? 1 : 0) || G.jy || 0]
  const dekatSandar = () => Math.hypot(PR.x - Danau.SANDAR.x, PR.z - Danau.SANDAR.z) < 3.4 && PR.z > 253.2
  function stepPerahu(dt) {
    let [tx, ty] = tuas(); const sm = World.sm
    if (G.fish) { if (Math.hypot(tx, ty) > .5) selesaiMancing(); else { Hero.vel = 0; Hero.pose('mancing'); hadapkan(Math.PI); H.position.set(0, Danau.BANGKU, Danau.DUDUK); PR.v *= Math.exp(-dt); PR.w *= Math.exp(-dt * 2); for (const i of [0, 1]) { PR.c[i] += (-.02 - PR.c[i]) * Math.min(1, dt * 3); PR.k[i] += (1.72 - PR.k[i]) * Math.min(1, dt * 3); Danau.setDayung(i, PR.k[i], PR.c[i]) } return tampilPerahu(dt) } }
    if (PR.pulang && Math.hypot(tx, ty) > .5) { PR.pulang = false; aksi() }
    if (PR.pulang) { // mendayung sendiri sampai dekat, lalu merapat
      if (dekatSandar() || PR.sandar) { if (!PR.sandar) PR.sandar = { u: 0, x: PR.x, z: PR.z, a: PR.a }; const q = PR.sandar; q.u = Math.min(1, q.u + dt / 3.4); const u = halus(q.u); PR.x = q.x + (Danau.SANDAR.x - q.x) * u; PR.z = q.z + (Math.max(Danau.SANDAR.z, 0) - q.z) * u; PR.a = putar(q.a, Danau.SANDAR.a, sm(0, .8, q.u)); PR.v = PR.w = 0; ty = q.u < .5 ? .25 : 0; if (q.u >= 1) { PR.pulang = false; PR.sandar = 0; tampilPerahu(0); return turunPerahu() } }
      else { const [gx, gz] = rute(PR.x, PR.z, 1, Danau.SANDAR.x + 1, 254.6), e = Math.atan2(Math.sin(Math.atan2(gx - PR.x, gz - PR.z) - PR.a), Math.cos(Math.atan2(gx - PR.x, gz - PR.z) - PR.a)); tx = clamp(e * 1.6, -1, 1); ty = Math.max(.15, Math.cos(e)) }
    }
    const m = Math.min(1, Math.hypot(tx, ty)), aktif = m > .08; let dorong = 0, belok = 0
    // Fase kayuhan: 0..pi bilah di air, pi..2pi kembali. Berhenti dengan bilah terangkat.
    if (aktif) PR.f += dt * (2.7 + 1.5 * m); else { const e = ((4.6 - PR.f) % 6.283 + 6.283) % 6.283; PR.f += Math.min(e, dt * 2.6) }
    const th = PR.f % 6.283, s = Math.sin(th)
    for (const i of [0, 1]) {
      const k = aktif ? clamp(ty + (i ? -tx : tx), -1, 1) : 0; PR.k2 = PR.k2 || [0, 0]; PR.k2[i] += (k - PR.k2[i]) * (1 - Math.exp(-dt * 5)); const q = PR.k2[i], arah = q < 0 ? -1 : 1, air = clamp(arah * s * 1.6, -.4, 1), kuat = Math.min(1, Math.abs(q) * 1.4)
      const ayun = .17 + .33 * (aktif ? Math.max(.35, Math.abs(q)) : .3) * Math.cos(th), celup = .165 + (kuat > .1 ? .15 * kuat * air : -.02), sbl = PR.c[i]; const lp = PR.sandar && PR.sandar.u > .3, lj = 1 - Math.exp(-dt * (lp ? 4 : 16)); PR.k[i] += ((lp ? 1.72 : ayun) - PR.k[i]) * lj; PR.c[i] += ((lp ? -.02 : celup) - PR.c[i]) * lj; Danau.setDayung(i, PR.k[i], PR.c[i], -.9 * sm(.1, -.3, air))
      const g = Danau.gagang(i, PR.k[i], PR.c[i]), masuk = PR.c[i] > .285; if (masuk) { const f = arah * Math.max(0, arah * s) * kuat; dorong += f; belok += f * (i ? -1 : 1) } if (masuk != (sbl > .285)) { const w = BD.localToWorld(V(...g.ujung)); Danau.riak(w.x, w.z, .55, .55); if (masuk) Danau.ciprat(w.x, w.z, 5, .45); if (masuk && !i) sfx('siram', .35) }
      Hero.kerja[i ? 'R' : 'L'] = g.p; Hero.kerja[i ? 'dR' : 'dL'] = g.d
    }
    PR.v += (dorong * .95 - PR.v * .52) * dt; PR.w += (belok * 1.05 - PR.w * 1.15) * dt
    const a = PR.a + PR.w * dt, x = PR.x + Math.sin(PR.a) * PR.v * dt, z = PR.z + Math.cos(PR.a) * PR.v * dt
    if (!PR.sandar) { if (muatPerahu(x, z, a)) { PR.x = x; PR.z = z; PR.a = a } else if (muatPerahu(x, z, PR.a)) { PR.x = x; PR.z = z; PR.w *= -.3 } else { PR.v *= -.25; PR.w *= .5; if (!muatPerahu(PR.x, PR.z, PR.a)) { const d = Math.hypot(PR.x + 42, PR.z - 254) || 1; PR.x -= (PR.x + 42) / d * dt * .4; PR.z -= (PR.z - 256) / d * dt * .4 } } }
    if ((PR.r = (PR.r || 0) - dt * Math.abs(PR.v)) < 0) { PR.r = .75; Danau.riak(PR.x + Math.sin(PR.a) * 1.3, PR.z + Math.cos(PR.a) * 1.3, 1.1, .3) }
    tampilPerahu(dt); H.position.set(0, Danau.BANGKU, Danau.DUDUK); hadapkan(Math.PI); const lean = .17 + .27 * Math.cos(th) * (aktif ? 1 : .3); Object.assign(Hero.kerja, { duduk: true, cepat: true, cx: lean, hx: .1 - lean * .8, hw: 0, gL: .9, gR: .9, alat: '', suap: false, ujung: null, qL: null, qR: null, sL: 0, sR: 0 }); Hero.vel = 0; Hero.pose(PR.sandar && PR.sandar.u > .42 ? 'duduk' : 'kerja')
    G.fy += Math.atan2(Math.sin(PR.a + Math.PI - G.fy), Math.cos(PR.a + Math.PI - G.fy)) * (1 - Math.exp(-dt * 1.6))
    const ds = dekatSandar(), td = tengah(); if (ds != PR.ds || td != PR.td) { if (td && !PR.td) say('Sudah di tengah danau. Di sini ikannya besar-besar.', 3000); PR.ds = ds; PR.td = td; aksi() }
  }
  // ---- Berenang. RN: titik di tengah badan; badan berputar mengelilinginya.
  const ATLET = .55, badanRenang = () => { const r = Hero.rx, y = ATLET * Math.cos(r), f = ATLET * Math.sin(r); H.position.set(RN.x - Math.sin(face) * f, RN.y - y, RN.z - Math.cos(face) * f) }
  const SPAT = [-.27, .1, 0]
  const masukAir = () => {
    if (Hero.pakaian != 'renang') return say('Ganti baju renang dulu. Bajunya ada di lemari depan kamar mandi camper.', 4200)
    const X = Danau.TANGGA.x; let p0, cip
    mulaiUrutan('Berenang', [gerak(ke([[X + .1, 252.2, DM]]), 'mendekat ke tepi'), hadapKe(Math.PI), taruhTas(.34, .02), urusKaki(0, { at: SPAT }), urusKaki(1, { at: SPAT }), diam('tegak', .5), { kata: 'memakai kacamata renang', f: (dt, t) => { Sk('usap', .45, { tL: [-.06, .885, .17], tR: [-.06, .885, .17] }); if (t > .6) Hero.J.kacamata.visible = true; return t > 1.1 } }, diam('tegak', .4), gerak(ke([[X + .75, 251.75, DM], [X + .75, 251.3, DM]]), 'bersiap melompat'), hadapKe(Math.PI),
      { kata: 'melompat ke air', f: (dt, t) => { if (!p0) p0 = H.position.clone(); const a = halus(clamp(t / .45, 0, 1)), u = clamp((t - .45) / .85, 0, 1); if (t < .45) { Hero.frame = Hero.campur(Hero.F.diam, { ...Hero.F.diam, ...Hero.pijak({ kL: [0, 0], kR: [0, 0], tL: [.1, .5, -.15], tR: [.1, .5, -.15], y: -.13, cx: .45, hx: -.2 }) }, a) } else { Hero.frame = Hero.campur(Hero.frame, Hero.F.lompat, Math.min(1, dt * 9)); H.position.set(p0.x, p0.y + 2.1 * u - 3.75 * u * u, p0.z - 1.9 * u); if (u > .62 && !cip) { cip = 1; Danau.ciprat(H.position.x, H.position.z, 46, 1.5); for (let i = 0; i < 3; i++) Danau.riak(H.position.x, H.position.z, 1 + i * .7, .7); sfx('siram', .9) } } Hero.pose('skrip'); return u >= 1 } }], () => {
      Object.assign(RN, { x: H.position.x, y: H.position.y + ATLET, z: H.position.z, v: 0, vy: -1, selam: false, lvl: 0, napas: 1, pulang: false }); Hero.miring = .12; G.di = 'renang'; G.mode = 'foot'; G.near = null; say('Geser tuas untuk berenang. Tekan Menyelam untuk melihat dasar danau.', 3800); panel(); aksi() }, .5) }
  const keluarAir = () => { const X = Danau.TANGGA.x; let p0, a0; G.di = ''; RN.selam = Hero.menyelam = false; Hero.miring = .12
    mulaiUrutan('Naik ke dermaga', [{ kata: 'meraih tangga', f: (dt, t) => { if (!p0) { p0 = V(RN.x, RN.y, RN.z); a0 = face } const u = halus(clamp(t / 1.3, 0, 1)); hadapkan(putar(a0, 0, u)); Hero.pose('apung'); const r = Hero.rx, x = p0.x + (X - p0.x) * u, z = p0.z + (250.8 - p0.z) * u, y = p0.y + (-.75 + ATLET - p0.y) * u; H.position.set(x, y - ATLET * Math.cos(r), z - ATLET * Math.sin(r) * (1 - u)); return t > 1.35 } }, adg(panjat(NAIKAIR), 'naik tangga'), { kata: 'melepas kacamata renang', f: (dt, t) => { Sk('usap', .45, { tL: [-.06, .885, .17], tR: [-.06, .885, .17] }); if (t > .6) Hero.J.kacamata.visible = false; return t > 1 } }, diam('tegak', .4), gerak(ke([[X + .1, 252.2, DM]]), 'mengambil sepatu'), hadapKe(Math.PI), urusKaki(1, { at: SPAT, pasang: true }), urusKaki(0, { at: SPAT, pasang: true }), aksi1(beresKaki), diam('tegak', .5), ambilTas(), diam('tegak', .4)], () => { G.mode = 'foot'; say('Mandi dan ganti pakaian di camper, ya.', 3400); panel(); aksi() }, Math.PI - .75) }
  const dekatTangga = () => Math.hypot(RN.x - Danau.TANGGA.x, RN.z - 250.4) < 2.1 && RN.z < 251
  const muatRenang = (x, z) => !kotak(x, z, .32) && World.base(x, z) < -.75 && Danau.jauh(x, z) < 21 && (() => { const dx = x - PR.x, dz = z - PR.z, l = dx * Math.sin(PR.a) + dz * Math.cos(PR.a), s = dx * Math.cos(PR.a) - dz * Math.sin(PR.a); return Math.abs(l) > 1.8 || Math.abs(s) > .85 })()
  function stepRenang(dt) {
    let [tx, ty] = tuas(), m = Math.min(1, Math.hypot(tx, ty)), a = G.fy + G.orbit.a + (G.side || 0) + Math.PI + Math.atan2(tx, ty)
    if (RN.pulang && m > .5) { RN.pulang = false; aksi() }
    if (RN.pulang) { RN.selam = false; if (dekatTangga() && RN.y > -.45) return keluarAir(); const [gx, gz] = rute(RN.x, RN.z, -1, Danau.TANGGA.x, 250.2); a = Math.atan2(gx - RN.x, gz - RN.z); m = 1 }
    const maju = m > .08, r0 = Hero.rx; if (maju) turn(a, dt, 3.6)
    const dasar = World.base(RN.x, RN.z), bawah = RN.y < -.55, tujuan = RN.selam ? Math.max(Danau.AIR - .55 - .85 * (RN.lvl + 1), dasar + .38) : Danau.AIR + .035 - .35 * Math.cos(r0); Hero.menyelam = RN.selam || bawah
    RN.vy += ((clamp((tujuan - RN.y) * (RN.selam ? 1.3 : 2.4), -.75, .85)) - RN.vy) * (1 - Math.exp(-dt * 3)); RN.y += RN.vy * dt
    Hero.miring = maju ? clamp((RN.selam || bawah ? 1.52 : 1.42) - (RN.selam || bawah ? RN.vy * .75 : 0), .7, 2.15) : RN.selam ? (Math.abs(RN.vy) > .25 ? 1.75 : .75) : .1
    const renang = maju || (RN.selam && Math.abs(RN.vy) > .25); Hero.fase += dt * (renang ? .72 : .5); const p = Hero.fase % 1; Hero.pose(renang ? 'renang' : 'apung')
    const mau = maju ? m * (.55 + .75 * World.sm(.62, .8, p) * (1 - World.sm(.8, 1, p) * .5) + .35 * World.sm(.2, .45, p) * (1 - World.sm(.45, .6, p))) : 0; RN.v += (mau - RN.v) * (1 - Math.exp(-dt * 3.2))
    const x = RN.x + Math.sin(face) * RN.v * dt, z = RN.z + Math.cos(face) * RN.v * dt; if (muatRenang(x, z)) { RN.x = x; RN.z = z } else if (muatRenang(x, RN.z)) RN.x = x; else if (muatRenang(RN.x, z)) RN.z = z; else { RN.v = 0; if (!muatRenang(RN.x, RN.z)) { const c = RN.z < 252 ? 246 : 258; RN.z += Math.sign(c - RN.z) * dt * .6; RN.x += Math.sign(-36 - RN.x) * dt * .2 } }
    badanRenang(); if (maju) G.fy += Math.sin(face - Math.PI - G.fy) * dt * .8 * Math.max(0, Math.cos(face - Math.PI - G.fy) + .4)
    if (!bawah && (RN.b -= dt * (.6 + RN.v)) < 0) { RN.b = .62; Danau.riak(RN.x + Math.sin(face) * .3, RN.z + Math.cos(face) * .3, .75, .4); if (maju) Danau.ciprat(RN.x + Math.sin(face) * .45, RN.z + Math.cos(face) * .45, 3, .35) }
    if (bawah) { G.seen.selam = 1; RN.napas -= dt / 32; if ((RN.g = (RN.g || 0) - dt) < 0) { RN.g = 1.1 + Math.random() * 1.2; const q = Hero.titik('head', 0, -.06, .16); Danau.buih(H.localToWorld(q), 5, .05) } if (RN.napas <= 0 && RN.selam) { RN.selam = false; RN.napas = 0; say('Napas habis. Rimba naik ke permukaan.', 3000); aksi() } } else RN.napas = Math.min(1, RN.napas + dt / 4)
    if ((RN.u = (RN.u || 0) - dt) < 0) { RN.u = .25; tasUI(); const k = tombolDanau().join(); if (k != RN.k) { RN.k = k; aksi() } }
  }
  const stepDanau = dt => G.di == 'perahu' ? stepPerahu(dt) : stepRenang(dt)
  const bisaTurun = () => World.base(RN.x, RN.z) + .38 < Danau.AIR - .55 - .85 * (RN.lvl + 1) - .1
  const tombolDanau = () => G.di == 'perahu' ? [PR.pulang ? 'Merapat ke dermaga…' : dekatSandar() ? 'Bersandar di dermaga' : 'Kembali ke dermaga', PR.pulang ? '' : 'Memancing'] : RN.selam ? [bisaTurun() ? 'Lebih dalam' : '', 'Naik ke permukaan'] : [RN.pulang ? 'Kembali ke tangga…' : dekatTangga() ? 'Naik ke dermaga' : 'Kembali ke dermaga', RN.pulang ? '' : 'Menyelam']
  const danau1 = () => { if (G.di == 'perahu') { PR.pulang = true; PR.sandar = 0 } else if (RN.selam) { if (bisaTurun()) RN.lvl++ } else RN.pulang = true; aksi() }
  const danau2 = () => { if (G.di == 'perahu') { PR.pulang = false; return mulaiMancing() } if (RN.selam) RN.selam = false; else { if (RN.napas < .5) return say('Ambil napas dulu sebentar.'); RN.selam = true; RN.lvl = 0; RN.pulang = false; Danau.ciprat(RN.x, RN.z, 10, .6) } aksi(); tasUI() }
  function stepFoot(dt) {
    if (G.di) return stepDanau(dt)
    const tx = (keys.l ? 1 : 0) - (keys.r ? 1 : 0) || G.jx || 0, ty = (keys.u ? 1 : 0) - (keys.d ? 1 : 0) || G.jy || 0, m = Math.min(1, Math.hypot(tx, ty)), P = H.position
    if (G.petik) {
      const k = G.petik, q = k.q, tinggi = q.h > .7, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz); turn(Math.atan2(dx, dz), dt, 9)
      if (q.cx != q.x && d > .4 && !k.t && (k.n = (k.n || 0) + dt) < 2) { const m = Math.min(1.1 * dt, d - .38); P.x += dx / d * m; P.z += dz / d * m; Hero.vel = 1.1; Hero.pose('jalan'); return } // mendekat ke buah
      k.t += dt; Hero.vel = 0; Hero.pose(k.t > 1.05 ? 'diam' : tinggi ? 'raih' : 'petik')
      if (k.t > .75 && q.ada) { Kebun.petik(q); G.seen.panen = (G.seen.panen || 0) + 1; sfx('ting'); say(`${Kebun.BARANG[q.k].n[0].toUpperCase() + Kebun.BARANG[q.k].n.slice(1)} masuk keranjang.`, 1500); tasUI() }
      if (k.t > 1.35) { G.petik = null; aksi() } return
    }
    if (G.fish) { if (m > .5) selesaiMancing(); else { Hero.vel = 0; Hero.pose('mancing'); turn(arahKail(), dt); return } }
    if (G.sit) { if (m > .5) act(); else { Hero.vel = 0; Hero.pose(G.sit[5]); turn(G.sit[6] ?? face, dt); return } }
    const v = m < .08 ? 0 : m < .75 ? 1.35 * m / .75 : 1.35 + (m - .75) * 6.2; Hero.vel = v
    if (v) {
      const cy = G.fy + G.orbit.a + (G.side || 0) + Math.PI, a = cy + Math.atan2(tx, ty); turn(a, dt, 10); let x = P.x + Math.sin(a) * v * dt, z = P.z + Math.cos(a) * v * dt
      for (const t of World.solid(P.z, P.x)) { const d = Math.hypot(x - t.x, z - t.z), q = t.r + .24; if (d < q && d > 1e-4) { x = t.x + (x - t.x) / d * q; z = t.z + (z - t.z) / d * q } }
      const c = World.near(S.p.z); for (const [bx, bz, q] of c.x ? [] : [[8.2, c.z + 1.5, 1.05], ...(c.z == 436 ? [[9, c.z - 6, 1.35]] : c.z == 690 ? [[-13, c.z, .55]] : [])]) { const d = Math.hypot(x - bx, z - bz); if (d < q && d > 1e-4) { x = bx + (x - bx) / d * q; z = bz + (z - bz) / d * q } }
      e1.set(x, P.y, z); T.root.worldToLocal(e1); if (Math.abs(e1.x) < 1.6 && e1.z > -4.4 && e1.z < 5.9) { const ox = 1.6 - Math.abs(e1.x), oz = Math.min(e1.z + 4.4, 5.9 - e1.z); if (ox < oz) e1.x = 1.6 * Math.sign(e1.x || 1); else e1.z = e1.z + 4.4 < 5.9 - e1.z ? -4.4 : 5.9; T.root.localToWorld(e1); x = e1.x; z = e1.z }
      // Dermaga, tepi danau, dan batas perkemahan.
      for (const bx of c.x ? [] : [-7.6, -9.3]) { const ex = .62 - Math.abs(x - bx), ez = 2.3 - Math.abs(z - c.z + 7); if (ex > 0 && ez > 0) { if (ex < ez) x += ex * Math.sign(x - bx || 1); else z += ez * Math.sign(z - c.z + 7) } } // tepi bedengan
      const wasP = pier(P.x, P.z) && P.x < -15.6; if (wasP) { z = clamp(z, C3[0].z + 1.2, C3[0].z + 2.8); x = Math.max(x, -29.6) }
      if (c.z == 250 && x < -12.6 && x > -16 && Math.abs(z - c.z - 2) < 2.4 && !wasP) z += clamp(c.z + 2 - z, -v * dt * .8, v * dt * .8) // diarahkan ke pangkal dermaga
      const deep = (a, b) => c.z == 250 && !pier(a, b) && a < -10 && World.base(a, b) < .3; let wet = deep(x, z); if (wet) { if (!deep(P.x, z)) { x = P.x; wet = false } else if (!deep(x, P.z)) { z = P.z; wet = false } }
      const lt = World.dek(x, z) !== null, far = c.x ? Math.hypot(x - c.x, z - c.z) > c.jauh || (!lt && World.base(x, z) < 1.25) : Math.hypot(x, z - c.z) > 27 && !pier(x, z), steep = ground(x, z) - P.y > .9 * v * dt + .42
      if (wet || far || steep) { if (!(G.fw > performance.now())) { G.fw = performance.now() + 4000; say(wet ? 'Itu air dalam. Berenang dari tangga di dermaga.' : c.darat ? `Jangan jauh-jauh dari ${c.id ? c.n : 'penginapan'}.` : c.x ? 'Itu tepi air. Tetap di halaman atau di lantai dermaga.' : 'Jangan jauh-jauh dari perkemahan.') } } else { P.x = x; P.z = z }
      G.fy += Math.sin(a - Math.PI - G.fy) * dt * .7 * Math.max(0, Math.cos(a - Math.PI - G.fy) + .4)
    }
    P.y += (ground(P.x, P.z) + .005 - P.y) * (1 - Math.exp(-dt * 14)); Hero.pose(v > .05 ? 'jalan' : G.wave > 0 ? 'lambai' : 'diam')
    const n = places().find(p => Math.hypot(P.x - p[1], P.z - p[2]) < p[3]) || null, q = !n && Kebun.dekat(P.x, P.z), nn = q ? ['petik', q.x, q.z, 1, Kebun.BARANG[q.k].kerja, '', 0, 0, 0, q] : n; if ((nn && nn[0]) != (G.near && G.near[0]) || (q && G.near[9] != q)) { G.near = nn; aksi() }
  }
  // Gerak Rimba untuk tiap keadaan permainan.
  function hero(dt) {
    G.wave = Math.max(0, (G.wave || 0) - dt); Hero.vel = 0
    if (G.mode == 'foot') stepFoot(dt)
    else if (G.mode == 'title' && !G.kapal) { onLand(); T.local(1.5, 0, 6.7, H.position); H.position.y = World.base(H.position.x, H.position.z); face = (S.yaw || 0) + .35; H.rotation.y = face; Hero.pose('lambai') }
    else if (G.mode == 'camp') { Hero.pose(G.wave > 0 ? 'lambai' : T.want.awn && T.open.awn < 1 ? 'tunjuk' : 'diam'); H.position.y = ground(H.position.x, H.position.z) }
    else if (G.mode == 'salat') { H.visible = true; salat(dt) }
    else if (G.mode == 'scene') { const c = G.sc; H.visible = true; if (c && main(c, dt)) { c.then(); if (G.sc == c && G.mode != 'scene') G.sc = null } }
    else if (G.mode == 'inside' || G.mode == 'rest') {
      if (G.kuasa && !walk) { H.visible = true; G.kuasa = false }
      else if (walk) { H.visible = true; if (!walk.hsel) walk.hsel = main(walk, dt); else Hero.pose(SPOT[walk.to].p || 'diam')
      } else {
        const s = SPOT[G.spot], a = Cabin.act, z = G.mode == 'rest' && s.tidur; const kj = G.tanganku || (a == 'makan' || a == 'minum' || G.spot == 'dapur' ? Cabin.tangan : null), tj = mm(z ? z.h : s.h); if (kj && kj.z != null) tj.z = kj.z; const geser = G.spot == 'dapur' && !kj ? 0 : tj.z - H.position.z; if (G.spot == 'dapur') { H.position.z += clamp(geser, -.55 * dt, .55 * dt); H.position.x = tj.x; H.position.y = tj.y } else H.position.lerp(tj, 1 - Math.exp(-dt * 6)); turn(z ? z.y : s.y, dt); if (kj) Hero.kerja = kj
        H.visible = a != 'pakai' && a != 'siram' && !G.sembunyi
        if (G.raih > 0) { G.raih -= dt; turn(G.raihKe, dt, 14) }
        Hero.vel = .6; Hero.pose(G.raih > 0 ? 'raih' : G.spot == 'dapur' && Math.abs(geser) > .06 ? 'jalan' : kj ? 'kerja' : a == 'wudu' ? 'wudu' : G.mode == 'rest' && G.spot != 'meja' ? 'tidur' : a == 'tangan' ? 'cuci' : a == 'sikat' ? 'sikat' : s.p == 'lambai' ? (G.time % 1, performance.now() % 9000 < 2600 ? 'lambai' : 'diam') : s.p)
      }
    } else { inTruck(); H.position.copy(KURSI); H.rotation.y = face = 0; Hero.steer = clamp(S.steer * 1.8, -1, 1); Hero.pose('setir'); H.visible = G.view != 1 }
    Hero.tick(dt); Tempat.tick(dt, Hero.kini); const ada = Kebun.penuhi() && G.mode != 'title', tg = Kebun.keranjang; Hero.jinjing = ada && !G.tasDi; tg.visible = ada
    if (ada) { if (Hero.jinjing) { if (tg.parent != Hero.J.handL) Hero.J.handL.add(tg); tg.position.set(-.02, -.045, 0); Hero.tegakkan(tg, 'L') } else { if (tg.parent != G.tasDi.par) G.tasDi.par.add(tg); tg.position.set(...G.tasDi.p); tg.quaternion.set(0, 0, 0, 1) } } else if (G.tasDi && !['seat', 'drive'].includes(G.mode) && !G.di && G.mode != 'salat') G.tasDi = null
    if (G.fish) mancing(dt)
  }

  const drive = () => { usai(); diJok(); T.want.win = 0; G.sc = null; walk = null; if (G.fish) selesaiMancing(); G.sit = G.petik = null; G.mode = 'drive'; G.parked = false; G.pack = false; engine(true); panel() }
  const tipped = fell => { G.mode = 'tipped'; $('map').hidden = true; $('pads').hidden = true; $('cover').hidden = false; $('ctitle').textContent = 'Truk terguling'; $('ctext').textContent = 'Truk ini tinggi dan berat, jadi jauhi tepi jalur dan jalan pelan di lereng.'; if (fell == 2) { $('ctitle').textContent = 'Truk masuk ke laut'; $('ctext').textContent = 'Tetap di halaman pelabuhan atau di lantai dermaga.' } else if (fell) { $('ctitle').textContent = 'Jatuh dari jembatan'; $('ctext').textContent = 'Lantai jembatan hanya selebar sekitar 4 meter. Luruskan truk sebelum naik, lalu jalan pelan di tengah.' } $('cnote').hidden = true; $('start').textContent = 'Ulang dari titik terakhir'; $('start').focus() }
  const respawn = z => { { const a = Math.atan(World.cx(z + 1) - World.cx(z - 1)), u = z < -14 && z > -500 ? Kota.lajur(z) * (G.awal ? 1 : -1) : 0; T.place(World.cx(z) + u * Math.cos(a), z - u * Math.sin(a), a + (z < 0 && !(G.awal && u) ? Math.PI : 0)) } if (z == -16) T.place(20, -18, Math.PI / 2); { const p = Pel.TITIK[z]; if (p) T.place(...p) } World.fokus(S.p.x); yaw = S.yaw; G.eyeC = null; for (const k in T.want) T.want[k] = T.open[k] = 0; T.joints(); G.cut = false; $('cut').setAttribute('aria-pressed', false) }

  // ---- Kendali.
  const stick = $('stick'), knob = $('knob'); let sid = null
  const mv = e => { const r = stick.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .72), y = (e.clientY - r.top - R) / (R * .72); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; G.jx = -(Math.abs(x) < .12 ? 0 : (x - Math.sign(x) * .12) / .88); G.jy = Math.abs(y) < .14 ? 0 : -(y - Math.sign(y) * .14) / .86 }
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); mv(e); e.preventDefault() })
  stick.addEventListener('pointermove', e => { if (e.pointerId === sid) mv(e) })
  for (const n of ['pointerup', 'pointercancel']) stick.addEventListener(n, e => { if (e.pointerId === sid) { sid = null; G.jx = G.jy = 0; knob.style.transform = '' } })
  const hold = (el, f) => { el.addEventListener('pointerdown', e => { f(1); el.setPointerCapture(e.pointerId) }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, () => f(0)) }
  hold($('brake'), v => G.jb = v)
  const keys = {}, KEY = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'b' }
  // ---- Menu fitur truk di ikon mobil.
  const tenang = () => G.mode != 'drive' || Math.abs(S.speed) < .3
  const fitur = () => {
    if ($('fitur').hidden) return; const w = T.want, o = T.open, set = (k, v, t, off) => { const b = $(k); b.setAttribute('aria-pressed', !!v); b.dataset.s = t; b.disabled = !!off }, gerak = (a, b) => Math.abs(a - b) > .02, jln = !tenang()
    set('cut', G.cut, G.cut ? 'turun' : 'terangkat', G.mode != 'drive'); set('lampu', G.nyala, G.lampu == null ? (G.nyala ? 'nyala, otomatis' : 'otomatis') : G.lampu ? 'nyala' : 'mati'); set('wiper', G.wiper, G.wiper ? 'jalan' : 'mati')
    set('awning', w.awn && G.awn, gerak(o.awn, w.awn) || gerak(o.legs, w.legs) ? 'bergerak' : w.awn ? 'terbuka' : 'tergulung', jln); set('serep', w.ban, gerak(o.ban, w.ban) ? 'bergerak' : w.ban ? 'di tanah' : 'terpasang', jln); set('pintusamping', w.door, gerak(o.door, w.door) ? 'bergerak' : w.door ? 'terbuka' : 'tertutup', jln || G.mode == 'salat' || G.mode == 'rest')
  }
  const tutupFitur = () => { $('fitur').hidden = true; document.body.classList.remove('fitur'); $('mobil').setAttribute('aria-expanded', false) }
  $('mobil').onclick = () => { const v = $('fitur').hidden; $('fitur').hidden = !v; document.body.classList.toggle('fitur', v); $('mobil').setAttribute('aria-expanded', v); G.ft = 0; fitur() }
  $('lampu').onclick = () => { G.lampu = !G.nyala; G.nyala = G.lampu; fitur(); say(G.lampu ? 'Lampu truk dinyalakan.' : 'Lampu truk dimatikan.', 1500) }
  $('wiper').onclick = () => { G.wiper = !G.wiper; fitur(); say(G.wiper ? 'Wiper menyapu kaca depan.' : 'Wiper dimatikan.', 1500) }
  $('awning').onclick = () => { awning(!(T.want.awn && G.awn)); fitur(); if (G.mode == 'camp' || G.mode == 'seat') panel() }; $('serep').onclick = () => { serep(!T.want.ban); say(T.want.ban ? 'Ban serep diturunkan dengan derek kecil.' : 'Ban serep dinaikkan lagi.', 2200); fitur(); if (G.mode == 'camp' || G.mode == 'seat') panel() }
  $('pintusamping').onclick = () => { T.want.door = T.want.door ? 0 : 1; sfx('geser'); fitur(); if (G.mode == 'camp' || G.mode == 'seat') panel() }
  // ---- Menyapa: Rimba melambai, orang terdekat menoleh dan membalas.
  const sapa = () => {
    if (G.sit || G.sapa > G.time2) return; const h = jamH(), wkt = h < 4 ? 'malam' : h < 10.5 ? 'pagi' : h < 15 ? 'siang' : h < 18.3 ? 'sore' : 'malam', o = Warga.terdekat(H.position); G.wave = 2.6; G.sapa = G.time2 + 3.2
    if (o) { face = Math.atan2(o.x - H.position.x, o.z - H.position.z); H.rotation.y = face; G.fy = face + Math.PI + .5; G.orbit = { a: 0, e: -.08, z: .85 } } say(`Rimba: "Assalamualaikum, selamat ${wkt}${o ? '' : ' semuanya'}!"`, 1900); G.jawab = { t: 1.7, o }
  }
  addEventListener('keydown', e => { const k = KEY[e.code]; if (k && (G.mode == 'drive' || G.mode == 'foot')) { keys[k] = 1; e.preventDefault() } if (e.repeat || G.mode == 'title') return; if (e.code == 'Escape' && !$('map').hidden) return $('mapx').click(); if (e.code == 'Escape' || e.code == 'KeyP') return $('atur').hidden ? bukaAtur() : $('lanjut').click(); if (dijeda()) return; if (e.code == 'KeyN') return $('peta').click(); if (e.code == 'KeyC') $('cam').click(); if (e.code == 'KeyL') $('lampu').click(); if (e.code == 'KeyV') $('wiper').click(); if (e.code == 'KeyF' && G.mode == 'drive') $('cut').click(); if (e.code == 'KeyE') G.mode == 'drive' ? park() : G.mode == 'foot' && act(); if (e.code == 'KeyM') $('snd').click() })
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys[k] = 0 }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; G.jb = 0 })
  $('cut').onclick = () => { if (G.mode != 'drive') return say('Pemotong dipakai saat truk berjalan.'); G.cut = !G.cut; T.want.head = G.cut ? 1 : 0; $('cut').setAttribute('aria-pressed', G.cut); fitur(); say(G.cut ? 'Pemotong turun. Kecepatan dibatasi 5 km/jam.' : 'Pemotong diangkat.') }
  $('park').onclick = () => bisaIsi() ? isiSolar() : park(); $('lewati').onclick = () => tamatCerita(); $('act').onclick = act; $('act2').onclick = act2; $('solat').onclick = sholatLuar; $('sapa').onclick = sapa
  const URUTAN = [0, 3, 1, 2] // belakang, lihat depan, jok sopir, dekat roda
  $('cam').onclick = () => { if (G.mode == 'inside' || G.mode == 'rest') return; G.view = URUTAN[(URUTAN.indexOf(G.view) + 1) % URUTAN.length]; G.orbit.a = G.orbit.e = 0; if (G.mode == 'drive') say(['Kamera ikut di belakang', 'Kamera dari jok sopir', 'Kamera dekat roda', 'Kamera lihat depan'][G.view], 1400) }
  $('again').onclick = () => { tutupAtur(); usai(); G.sc = null; walk = null; if (G.fish) selesaiMancing(); if (G.mode == 'inside' || G.mode == 'rest') leave(); respawn(titik()); drive(); say('Kembali ke titik terakhir.') }
  // ---- Istirahat di Tectona Homestay: buka pintu, lepas sepatu, tidur, lalu keluar lagi.
  const istirahat = () => {
    const { R: t, arahR: arah, T: TT, K, LT, KASUR, UL } = Inap, tegak = innerHeight > innerWidth, y = World.TEC.y + LT, p = (u, v) => [...t(u, v), y], W = (u, v, h = 0) => { const [x, z] = t(u, v); return V(x, y + h, z) }, lama = malam() ? ((5.2 * 60 - G.jam % 1440) % 1440 + 1440) % 1440 : 120, pagi = malam(), q = (u, v, h = LT) => [...TT(u, v), World.TEC.y + h], kamT = (a, b, fov) => aksi1(() => { const w = ([u, v, h]) => { const [x, z] = TT(u, v); return V(x, y + h, z) }; G.kam3 = { a: w(a), b: w(b), fov } }), DU = 4.75, DV = -12.72
    const kam = (a, b, fov = 70) => aksi1(() => { G.kam3 = a && { a: W(...a), b: W(...b), fov } }), pintu = v => ({ kata: v ? 'membuka pintu kamar' : 'menutup pintu', f: (dt, q) => { if (q > .45) Inap.pintu(v); Hero.vel = .5; Hero.pose(q < 1.1 ? 'raih' : 'diam'); return q > 1.5 && Math.abs(Inap.buka - v) < .02 } })
    let j0; const tidur = { kata: pagi ? 'tidur sampai pagi' : 'tidur siang', f: (dt, q) => { if (j0 == null) j0 = G.jam; Hero.pose('tidur'); const k = halus(clamp((q - .8) / 6, 0, 1)); G.jam = Math.max(G.jam, j0 + lama * k); return q > 7.6 } }
    const duduk1 = [alih(Hero.F.diam, Hero.F.duduk, W(DU, DV - .05, KASUR), arah(0), 1), alih(Hero.F.duduk, Hero.F.baring, W(5.05, -13.6, KASUR + .15), arah(-Math.PI / 2), 1.5)], bangun1 = [alih(Hero.F.baring, Hero.F.duduk, W(DU, DV - .05, KASUR), arah(0), 1.5), alih(Hero.F.duduk, Hero.F.diam, W(DU, DV + .42), arah(0), .9)]
    mulaiUrutan('Tectona Homestay', [gerak(ke([q(UL, 10.7), q(UL, 9.1)]), 'masuk ke penginapan'), kamT([-1.35, .75, 2.3], [-4.6, 5.6, .8], tegak ? 80 : 66), gerak(ke([q(UL, 7.6), q(-4.7, 3.2), q(-6.7, 1.5), q(-6.7, .3)]), 'melewati lobi'), kamT([-6.5, -7.6, 1.85], [-6.8, -.6, .8], tegak ? 62 : 52), gerak(ke([q(-6.7, -.9), p(K.pintu, -8.75)]), 'berjalan ke pintu kamar'), hadapKe(arah(Math.PI)), pintu(1), kam([5.9, -10.05, 2.35], [3.1, -12.4, .55], innerHeight > innerWidth ? 78 : 62), gerak(ke([p(K.pintu, -9.6), p(2.75, -11.2)]), 'masuk kamar'), aksi1(() => Inap.pintu(0)), gerak(ke([p(4.3, -11.75), p(DU, DV + .42)]), 'menuju tempat tidur'), hadapKe(arah(0)), taruhTas(.42, .02), urusKaki(0, { at: SPAT }), urusKaki(1, { at: SPAT }), kam([2.35, -10.5, 1.95], [5.2, -13.5, .55], innerHeight > innerWidth ? 66 : 50), adg(duduk1[0], 'duduk di tepi kasur'), adg(duduk1[1], 'berbaring'), tidur, adg(bangun1[0], 'bangun'), adg(bangun1[1], 'berdiri'), kam([5.9, -10.05, 2.35], [3.1, -12.4, .55], innerHeight > innerWidth ? 78 : 62), urusKaki(1, { at: SPAT, pasang: true }), urusKaki(0, { at: SPAT, pasang: true }), aksi1(beresKaki), ambilTas(), gerak(ke([p(4.1, -11.6), p(2.75, -10.75)]), 'menuju pintu'), hadapKe(arah(0)), pintu(1), kamT([-6.5, -7.6, 1.85], [-6.8, -.6, .8], tegak ? 62 : 52), gerak(ke([p(K.pintu, -9.4), p(K.pintu, -8.6), q(-6.7, -.6), q(-6.7, .4)]), 'keluar kamar'), aksi1(() => Inap.pintu(0)), kamT([-7.3, 1.1, 2.3], [-3.6, 7.4, .8], tegak ? 80 : 66), gerak(ke([q(-6.5, 1.6), q(-4.7, 3.2), q(UL, 7.6), q(UL, 9.3)]), 'melewati lobi'), kam(null), aksi1(() => { G.fy = Inap.arah(0) + Math.PI; G.orbit = { a: 0, e: 0, z: 1 }; G.eyeC = null }), gerak(ke([q(UL, 11.2), q(UL, 11.7, .1), q(UL, 12.8, .04)]), 'keluar penginapan')], () => { G.kam3 = null; G.mode = 'foot'; G.eyeC = null; G.done.tectona = 1; G.fy = Inap.arah(0) + Math.PI; G.orbit = { a: 0, e: 0, z: 1 }; say(pagi ? 'Selamat pagi! Badan segar, perjalanan dilanjutkan.' : G.done.bensin ? 'Badan segar lagi. Lanjut ke belakang Tatanggo!' : 'Badan segar lagi. Sekarang isi solar di SPBU.', 3600); panel(); aksi() }, Inap.arah(Math.PI) + Math.PI)
  }
  // ---- Tempat umum: belanja, makan, dan sholat di masjid. rg(L): titik, arah, dan kamera dalam rangka tempat itu.
  const rg = L => { const w = ([u, v, h]) => { const [x, z] = L.t(u, v); return V(x, L.y + h, z) }; return { w, q: (u, v, h) => [...L.t(u, v), L.y + h], ar: b => L.a + b, kam: (a, b, fov = 62) => aksi1(() => { G.kam3 = a && { a: w(a), b: w(b), fov: fov + (innerHeight > innerWidth ? 13 : 0) } }) } }
  const keluarTempat = (L, b, kata) => { G.kam3 = null; G.toko = null; Tempat.tampil(null); G.mode = 'foot'; G.eyeC = null; G.fy = L.a + b + Math.PI; G.orbit = { a: 0, e: 0, z: 1 }; G.near = null; if (kata) say(kata, 3600); panel(); aksi() }
  // Ion Market. r: jalan dari lorong depan ke rak; a: arah menghadap rak.
  const RAK = {
    buah: { n: 'Sayur dan buah', r: [[7.1, -6.3], [7.74, -10.2]], a: Math.PI / 2, kam: [[5.9, -6.2, 2.5], [8.7, -10.3, .9]], isi: ['tomat', 'wortel', 'jagung', 'kangkung', 'bayam', 'terong', 'pisang', 'jeruk', 'mangga'] },
    lauk: { n: 'Ikan, ayam, telur, tempe', r: [[2.65, -6.3], [2.65, -22.18]], a: Math.PI, kam: [[4.9, -19.9, 2.4], [2.3, -22.9, .8]], isi: ['ikan', 'ayam', 'telur', 'tempe'] },
    minum: { n: 'Susu dan jus', r: [[-1.85, -6.3], [-1.85, -20.2], [-7, -22.6]], a: Math.PI, kam: [[-4.4, -20, 2.3], [-7.6, -23.2, 1]], isi: ['susu', 'jus'] },
    roti: { n: 'Roti', r: [[2.65, -6.3], [1.26, -12]], a: -Math.PI / 2, kam: [[2.7, -8.6, 2.2], [1, -12.6, .8]], isi: ['roti'] },
    baju: { n: 'Pakaian', r: [[7.1, -6.3], [8.22, -16.3]], a: Math.PI / 2, kam: [[6, -13, 2.3], [8.9, -16.6, .9]], isi: ['merah', 'biru', 'kuning'] },
    kasir: { r: [[-4.5, -6.3], [-4.5, -5.3]], a: 0, kam: [[-1.9, -7.7, 2.2], [-4.7, -4.2, .95]] } }
  const belanja = () => {
    const { q, ar, kam } = rg(Tempat.ION), h = .1, TK = G.toko = { di: null, ambil: null, baju: [], n: 0 }, nama = k => k in JAKET ? JAKET[k][0] : Kebun.BARANG[k].n, Besar = t => t[0].toUpperCase() + t.slice(1)
    const jalan2 = ke2 => ke2 && TK.di && ['lauk', 'minum'].includes(ke2) && ['lauk', 'minum'].includes(TK.di) ? [[RAK[TK.di].r[1][0], -20.2], [RAK[ke2].r[1][0], -20.2], RAK[ke2].r[RAK[ke2].r.length - 1]].map(p => q(...p, h)) : [...(TK.di ? [...RAK[TK.di].r].reverse() : [[4.6, -6.3]]), ...(ke2 ? RAK[ke2].r : [])].map(p => q(...p, h))
    const pasang = l => { const s = G.salat; s.l = l; s.i = 0; s.t = 0; s.menu = null; s.kata = l[0].kata || ''; panel() }
    const tunggu2 = { f: dt => { const s = G.salat, a = TK.ambil; if (!s.menu) { s.menu = menu; panel() } Hero.vel = 0; if (!a) { Hero.pose('diam'); return false } a.t += dt; Hero.pose(a.t < 1.05 ? 'raih' : 'diam'); if (bawaan.parent != Hero.J.handR) { Hero.J.handR.add(bawaan); bawaan.position.set(.022, -.062, 0) } bawaan.visible = a.t > .5 && a.t < 1.35; bawaan.material.color.set(a.k in JAKET ? JAKET[a.k][1][1] : Kebun.BARANG[a.k].c); bawaan.scale.set(a.k in JAKET ? 2.2 : 1, .85, a.k == 'ikan' ? 2 : 1)
      if (a.t > 1.3 && !a.ok) { a.ok = 1; TK.n++; if (a.k in JAKET) TK.baju.push(a.k); else Kebun.tambah(a.k); sfx('ting') } if (a.t > 1.5) { TK.ambil = null; panel() } return false } }
    const ke1 = k => { const R = RAK[k], jl = jalan2(k); TK.di = k; pasang([kam(R.kam[0], R.kam[1]), gerak(ke(jl), k == 'kasir' ? 'ke kasir' : `ke rak ${R.n.toLowerCase()}`), hadapKe(ar(R.a)), k == 'kasir' ? bayar : tunggu2]) }
    const pulang = () => [gerak(ke([[-1.9, -5.7], [-1.9, -2.4]].map(p => q(...p, h))), 'menuju pintu keluar'), kam(null), aksi1(() => { G.fy = ar(0) + Math.PI + .3; G.orbit = { a: 0, e: 0, z: 1 }; G.eyeC = null }), gerak(ke([q(-3.2, .6, h), q(-3.2, 3.2, h), q(-3.2, 4.6, .05)]), 'keluar dari Ion Market')]
    const bayar = { kata: 'membayar di kasir', f: (dt, t) => { Hero.vel = 0; Hero.pose(t < 2 ? 'raih' : 'diam'); if (Math.floor(t / .7) != Math.floor((t - dt) / .7) && t < 2.6) sfx('ting'); if (t > 1.2 && !TK.lunas) { TK.lunas = 1; Tempat.kasir.w = 1.6; Tempat.kasir.ke = ar(Math.PI); say('Kasir: "Terima kasih sudah belanja di Ion Market!"', 3000) } if (t > 3.2) { G.lemari.push(...TK.baju); pasang(pulang()); return false } return false } }
    const menu = (text, btn) => { const a = TK.ambil; if (!TK.pilih) { text(`Ion Market. ${TK.n ? `Sudah ambil ${TK.n} barang.` : 'Mau ke rak mana?'}`); for (const k in RAK) if (RAK[k].n) btn('rak-' + k, RAK[k].n, () => { TK.pilih = 1; ke1(k) }); if (TK.n) btn('kasir', 'Bayar di kasir', () => ke1('kasir'), true); else btn('batal', 'Keluar', () => pasang([gerak(ke(TK.di ? jalan2('kasir') : [q(-1.9, -6.3, h)]), 'menuju pintu keluar'), ...pulang()])); return }
      const R = RAK[TK.di], ada = R.isi.filter(k => !(k in JAKET) || !(G.lemari.includes(k) || TK.baju.includes(k))); text(a ? `Mengambil ${nama(a.k)}…` : `Rak ${R.n.toLowerCase()}. ${ada.length ? 'Pilih yang mau dibeli.' : 'Semua sudah dibeli.'}`); for (const k of ada) { const n = Kebun.tas[k]; btn('beli-' + k, Besar(nama(k)) + (n ? ` (${n})` : ''), () => { TK.ambil = { k, t: 0 } }, false, !!a) } btn('raklain', 'Rak lain', () => { TK.pilih = 0 }, false, !!a); if (TK.n) btn('kasir', 'Bayar di kasir', () => { TK.pilih = 0; ke1('kasir') }, true, !!a) }
    mulaiUrutan('Ion Market', [aksi1(() => { Hero.laju = 1.5 }), kam([6.3, 7.6, 2.3], [3.2, 1.2, 1], 56), gerak(ke([q(3.25, 3.6, h), q(3.25, .8, h)]), 'masuk ke Ion Market'), kam([1.2, -6.9, 2.7], [4.2, -.6, .8], 68), gerak(ke([[4.4, -2], [5.5, -3.4], [5.5, -5.2], [4.6, -6.3]].map(p => q(...p, h))), 'lewat pintu putar'), hadapKe(ar(Math.PI)), kam([6.7, -3.2, 2.7], [3.4, -9, .6], 62), tunggu2], () => { const b = TK.baju.length; G.seen.ion = 1; keluarTempat(Tempat.ION, 0, !TK.lunas ? 'Lain kali belanja, ya.' : b ? 'Belanjaan sudah di keranjang. Jaket baru masuk lemari di depan kamar mandi camper.' : 'Belanjaan sudah di keranjang. Bawa ke kulkas camper, yuk.') }, ar(Math.PI) + Math.PI)
  }
  // ---- Makan di Hallo Kopi dan Citra Wangi: duduk, memesan, diantar pelayan, makan, lalu minum.
  const SAJIAN = { kopi: { n: 'Hallo Kopi', makan: { roti: 'Roti bakar', pisang: 'Pisang goreng', goreng: 'Nasi goreng' }, minum: { cokelat: ['Cokelat panas', '#5a321c', 1], kopisusu: ['Kopi susu', '#b98a5e', 1], esteh: ['Es teh manis', '#a5521c'], alpukat: ['Jus alpukat', '#a9c46a'] } }, citra: { n: 'Citra Wangi', makan: { ikan: 'Nasi ikan bakar', ayam: 'Nasi ayam goreng', udang: 'Nasi udang goreng', mi: 'Mi goreng' }, minum: { esjeruk: ['Es jeruk', '#f2a63a'], kelapa: ['Es kelapa muda', '#eef2ea'], esteh: ['Es teh manis', '#a5521c'], tehpanas: ['Teh hangat', '#a5521c', 1] } } }
  let sajian = []; const bersihMeja = () => { for (const o of sajian) scene.remove(o); sajian = []; if (Tempat.SMP.nampan) Tempat.SMP.nampan.visible = false; for (const p of [Tempat.barista, Tempat.pelayan]) if (p) { p.g.position.set(p.x, p.g.position.y, p.z); p.arah = null; p.jalan = p.bawa = 0 } }
  const makanDi = id => {
    const D = Tempat.DUDUK[id], L = D.L, { q, w, ar, kam } = rg(L), ST = SAJIAN[id], P = { makan: '', minum: '' }, a = ar(D.a), S0 = w([D.u, D.v, D.y + .5]), ca = Math.cos(a), sa = Math.sin(a), E = p => [S0.x + p[0] * ca + p[2] * sa, S0.y + p[1], S0.z - p[0] * sa + p[2] * ca], TB = .211, PM = [-.005, TB, .26], PG = [-.17, TB, .25], MUL = [-.002, .451, .132], org = id == 'kopi' ? Tempat.barista : Tempat.pelayan, y1 = L.y + D.y
    let piring, gelas; const taruh = (o, p, miring = 0) => { o.position.set(...E(p)); o.rotation.set(-miring, a, 0, 'YXZ') }, HK = o => { Hero.kerja = { ...o, L: E(o.L), R: E(o.R), dL: o.dL && [o.dL[0] * ca + o.dL[2] * sa, o.dL[1], -o.dL[0] * sa + o.dL[2] * ca], dR: o.dR && [o.dR[0] * ca + o.dR[2] * sa, o.dR[1], -o.dR[0] * sa + o.dR[2] * ca], ujung: o.ujung && { sendok: E(o.ujung.sendok), garpu: E(o.ujung.garpu) } }; Hero.vel = 0; Hero.pose('kerja') }
    const istirahatTangan = () => HK({ duduk: true, L: [.12, TB + .03, .17], R: [-.12, TB + .03, .17], qL: 'paha', qR: 'paha', gL: .15, gR: .15, cx: .06, hx: .12 })
    const menu = (text, btn) => { text(`${ST.n}. ${P.makan && P.minum ? 'Pesanannya sudah lengkap.' : 'Mau pesan apa? Pilih makanan dan minuman.'}`); for (const k in ST.makan) btn('pm-' + k, (P.makan == k ? '✓ ' : '') + ST.makan[k], () => P.makan = P.makan == k ? '' : k); for (const k in ST.minum) btn('pg-' + k, (P.minum == k ? '✓ ' : '') + ST.minum[k][0], () => P.minum = P.minum == k ? '' : k); if (P.makan || P.minum) btn('pesan', 'Pesan', () => { P.siap = 1; G.salat.menu = null }, true) }
    const pesan = { kata: 'memilih menu', f: () => { istirahatTangan(); if (P.siap) return true; if (G.salat.menu !== menu) { G.salat.menu = menu; panel() } return false } }
    // Pelayan berjalan membawa nampan, menaruh pesanan, lalu kembali.
    const antar = pergi => { let j = 0; const pts = (pergi ? D.pelayan : [...D.pelayan].reverse()).map(p => L.t(...p)); return { kata: pergi ? 'menunggu pesanan diantar' : 'pesanan sudah datang', f: dt => { istirahatTangan(); const g = org.g.position, p = pts[j]; org.bawa = pergi ? 1 : 0; if (!p) { org.jalan = 0; return true } const dx = p[0] - g.x, dz = p[1] - g.z, d = Math.hypot(dx, dz), m = Math.min(d, 1.5 * dt); if (d < .04) { j++; return false } g.x += dx / d * m; g.z += dz / d * m; org.jalan = 1; org.arah = Math.atan2(dx, dz); nampan(); return false } } }
    const tangan = V(), nampan = () => { const n = Tempat.SMP.nampan; org.siku.updateWorldMatrix(true, false); tangan.set(.06, -.33, .1).applyMatrix4(org.siku.matrixWorld); n.position.copy(tangan); n.visible = !!org.bawa; if (piring && !piring.di) { piring.position.copy(tangan); piring.position.x += .07; piring.position.y += .012 } if (gelas && !gelas.di) { gelas.position.copy(tangan); gelas.position.x -= .1; gelas.position.y += .012 } }
    const masak = { kata: 'menunggu pesanan disiapkan', f: (dt, t) => { istirahatTangan(); if (t > 2.4) { if (P.makan) { piring = Tempat.SMP.piring(P.makan); piring.scale.setScalar(.92); scene.add(piring); sajian.push(piring) } if (P.minum) { const m = ST.minum[P.minum]; gelas = Tempat.SMP.gelas(m[1], m[2]); scene.add(gelas); sajian.push(gelas) } nampan(); return true } return false } }
    const letak = { kata: 'pesanan ditaruh di meja', f: (dt, t) => { istirahatTangan(); org.arah = Math.atan2(S0.x - org.g.position.x, S0.z - org.g.position.z); org.jalan = 0; if (t < .4) { nampan(); return false } for (const [o, p, m] of [[piring, PM, .4], [gelas, PG, 1.1]]) if (o && t > m) { if (!o.di) { o.di = 1; o.p0 = o.position.clone() } const u = halus(clamp((t - m) / .7, 0, 1)), z = E(p); o.position.set(o.p0.x + (z[0] - o.p0.x) * u, o.p0.y + (z[1] - o.p0.y) * u + .12 * Math.sin(Math.PI * u), o.p0.z + (z[2] - o.p0.z) * u); o.rotation.y = a * u } return t > 2 } }
    const makan = { kata: 'makan', f: (dt, t) => { if (!piring) return true; const S = 3.1, N = 5, n = Math.floor(t / S), u = t / S - n; if (t >= S * N) { piring.isi.visible = false; return true } const k = Math.max(.001, 1 - (t / (S * N)) ** 1.4); piring.isi.scale.set(k, k, k); const isi = [PM[0] + .012, TB + .042, PM[2] - .008], m = sm(.36, .62, u) * (1 - sm(.8, .99, u)), am = sm(.06, .2, u) * (1 - sm(.27, .36, u)), tip = camp3(isi, MUL, m); tip[1] += .045 * (1 - am) * (1 - m) + .03 * Math.sin(Math.PI * m); tip[2] -= .02 * am * (1 - m)
      const pg = camp3([-.045, .075, .068], [-.088, -.018, -.045], m), R = tip.map((v, i) => v + pg[i]), kiri = camp3([PM[0] + .045, TB + .062, PM[2] - .005], [PM[0] + .04, TB + .034, PM[2]], am), Lh = [kiri[0] + .055, kiri[1] + .07, kiri[2] + .055]; HK({ duduk: true, L: Lh, R, dL: kiri.map((v, i) => v - Lh[i]), dR: tip.map((v, i) => v - R[i]), gL: .95, gR: .95, cx: .12 + .05 * am, hx: .2 - .1 * m, hw: 0, sR: .35 * m, alat: 'sendok garpu', ujung: { sendok: tip, garpu: kiri }, suap: u > .24 && u < .68 }); return false } }
    const minum = { kata: 'minum', f: (dt, t) => { if (!gelas) return true; const S = 3.4, N = 2, n = Math.floor(t / S), v = t / S - n; if (t >= S * N) { taruh(gelas, PG); return true } const s = sm(.22, .44, v) * (1 - sm(.74, .93, v)), p = camp3(PG, [-.012, .413, .198], s), rr = .7 * sm(.75, 1, s), dekat = sm(.02, .16, v) * (1 - sm(.93, 1, v)); p[1] += .03 * Math.sin(Math.PI * s); taruh(gelas, p, rr); if (v > .42 && v < .76) gelas.cair.scale.y = Math.max(.04, gelas.cair.scale.y - dt * .4); HK({ duduk: true, L: [.12, TB + .03, .17], R: camp3([-.12, TB + .05, .19], [p[0] - .02, p[1] + .055, p[2] - .012], dekat), qL: 'paha', dR: [0, Math.cos(rr), -Math.sin(rr)], gR: .3 + .3 * dekat, gL: .15, cx: .1 - .06 * s, hx: .18 - .34 * sm(.6, 1, s), sR: .15 }); return false } }
    const J = D.jalan, samping = [D.u - .56, D.v + .06], K1 = id == 'kopi' ? [[25.4, -5.3, 1.75], [23.5, -3.2, .85]] : [[-6.9, -7.2, 1.95], [-5.2, -4.6, 1]], K0 = id == 'kopi' ? [[26.4, 1.7, 2.2], [20.8, -.6, .8]] : [[-7.2, -5.9, 2.3], [-3.4, -.4, .9]]
    mulaiUrutan(ST.n, [kam(...K0, 58), gerak(ke([...J, samping].map(p => q(...p, D.y))), 'mencari tempat duduk'), hadapKe(a), taruhTas(.34, .02), adg(alih(Hero.F.diam, Hero.F.duduk, S0.clone(), a, 1.1), 'duduk di kursi'), kam(...K1, 44), pesan, masak, antar(true), letak, aksi1(() => { if (piring) piring.di = 1; if (gelas) gelas.di = 1; org.bawa = 0; Tempat.SMP.nampan.visible = false }), antar(false), makan, minum, aksi1(() => { org.arah = null; org.g.position.x = org.x; org.g.position.z = org.z }), adg(alih(Hero.F.duduk, Hero.F.diam, V(...[0, 1, 2].map(i => i == 1 ? y1 : L.t(...samping)[i ? 1 : 0])), a, 1), 'berdiri'), ambilTas(), kam(...K0, 58), aksi1(() => bersihMeja()), gerak(ke([...[...J].reverse().map(p => q(...p, D.y)), q(...Tempat.PINTU[id].slice(1), .05)]), 'keluar')], () => { G.seen[id] = 1; keluarTempat(L, 0, P.minum ? `Alhamdulillah, ${P.makan ? 'enak dan kenyang' : 'segar'}. Terima kasih, ${ST.n}!` : 'Alhamdulillah, enak dan kenyang.') }, ar(Math.PI) + Math.PI)
  }
  // ---- Sholat di masjid. Di awal waktu, imam dan makmum sudah siap; selain itu Rimba sholat sendiri.
  const keMasjid = p => { const id = World.near(S.p.z).masjid; if (p[0][6] == 'w') return; if (p[0][6] == 't') { G.tunggu = nanti()[1] + 1; say(`Menunggu azan ${nanti()[0]} di masjid.`, 2600); G.near = null; return aksi() } if (bajuBasah()) return; if (!G.suci) { say('Wudu dulu, ya.', 1800); const jm = awalWaktu(); return wuduLuar(balik => sholatMasjid(id, balik, jm)) } sholatMasjid(id) }
  const sholatMasjid = (id, balik = [], jm0) => {
    const k = jejer(); if (!k) return aksi(); const [n, , , r] = k[0], M0 = Tempat.MASJID[id], L = M0.L, { q, ar, kam } = rg(L), jm = jm0 || awalWaktu(), [D0, D1, D2] = M0.naik, at = [-.27, .2, 0], bur = id == 'buruuj', dalam = bur ? [[4.4, -1, 3.3], [-.3, -7, 1.7]] : [[3.7, 1.2, 2.45], [-.3, -4, .95]], luar = bur ? [[5.6, 21.5, 2.7], [0, 12.6, 1.5]] : [[4.3, 14.6, 2.3], [0, 7.6, .9]]
    mulaiUrutan(`Sholat ${n}${jm ? ' berjamaah' : ''}`, [...(balik.length ? [gerak(ke(balik), 'kembali ke masjid')] : []), aksi1(() => Tempat.tampil(jm ? id : null)), kam(...luar, 56), gerak(ke([q(...D0)]), 'menuju tangga masjid'), hadapKe(ar(Math.PI)), taruhTas(.36, 0), urusKaki(0, { at }), urusKaki(1, { at }), diam('tegak', .5), gerak(ke([q(...D1), q(...D2)]), 'naik ke serambi'), kam(...dalam, 60), gerak(ke([q(0, M0.saf2 + .35, D2[2] + .02)]), jm ? 'masuk ke saf kedua' : 'masuk ke ruang sholat'), hadapKe(KIBLAT), diam('tegak', .8, jm ? 'iqamah, saf dirapatkan' : 'berniat', jm ? 1.6 : .4), maju(.3, 'merapatkan saf'), ...geraknya(r), maju(-.3, 'selesai'), hadapKe(ar(0)), gerak(ke([q(0, D2[1] - .2, D2[2])]), 'berjalan keluar'), kam(...luar, 56), gerak(ke([q(...D1), q(...D0)]), 'turun dari serambi'), hadapKe(ar(Math.PI)), urusKaki(1, { at, pasang: true }), urusKaki(0, { at, pasang: true }), aksi1(beresKaki), diam('tegak', .5), ambilTas(), diam('tegak', .4)], () => { G.sudah[k[1]] = 1; G.seen[id] = 1; keluarTempat(L, 0, `Alhamdulillah, sholat ${n}${jm ? ' berjamaah' : ''} selesai.`) }, ar(Math.PI) + Math.PI)
  }
  // ---- Pembuka cerita.
  const pal = new THREE.Vector3(), bisaIsi = () => !G.isi && Cerita.dekatPom(S.p.x, S.p.z) && (G.awal ? !G.done.bensin : true)
  const kapalLaut = () => { respawn(-703); pal.copy(S.p); G.kapal = { t: 0 }; Cerita.setAtas(true); geserKapal(Cerita.adegan(0)); yaw = S.yaw }
  const geserKapal = j => { S.p.set(pal.x + Cerita.u[0] * j, pal.y, pal.z + Cerita.u[1] * j); S.v.set(0, 0, 0); S.w.set(0, 0, 0); T.pose(1); World.fokus(S.p.x) }
  const mulaiCerita = () => { usai(); G.sc = null; walk = null; if (G.fish) selesaiMancing(); if (G.mode == 'inside' || G.mode == 'rest') leave(); $('map').hidden = true; kapalLaut(); diJok(); G.sit = G.petik = null; G.parked = G.pack = false; G.isi = 0; G.awal = 1; for (const q of AWAL) delete G.done[q[0]]; G.jam = Math.floor(G.jam / 1440) * 1440 + 380; G.mode = 'intro'; G.tts = -1; panel(); document.body.classList.add('cerita'); $('cerita').hidden = false; sfx('klakson') }
  const tamatCerita = () => { if (G.mode != 'intro') return; G.kapal = null; Cerita.atur(0, 1, 1); respawn(-703); G.ts = -703; document.body.classList.remove('cerita'); $('cerita').hidden = true; G.view = 0; G.orbit = { a: 0, e: 0, z: 1 }; drive(); board(); say('Tuas untuk jalan. Keluar pelan-pelan lewat rampa.', 4200) }
  const jalanCerita = dt => { const k = G.kapal, t0 = k.t; if (G.mode == 'title') { k.t = 1.2; k.g = (k.g || 0) + dt; geserKapal(Cerita.adegan(k.t)); return } k.t += dt; geserKapal(Cerita.adegan(k.t)); Cerita.setAtas(k.t < 30.4); const i = Cerita.TEKS.findIndex(q => k.t >= q[0] && k.t < q[1]); if (i >= 0 && i != G.tts) { G.tts = i; const [, , siapa, a, b] = Cerita.TEKS[i]; $('siapa').textContent = siapa; $('siapa').hidden = !siapa; $('kata').textContent = b ? a + '. ' + b : a } if (t0 < 16.6 && k.t >= 16.6) sfx('klakson'); if (t0 < 18.7 && k.t >= 18.7) sfx('desis', 3); if (t0 < 24.7 && k.t >= 24.7) sfx('gedebuk'); if (k.t >= Cerita.LAMA) tamatCerita() }
  const isiSolar = () => { if (Math.abs(S.speed) > .25) return say('Berhenti dulu sebelum mengisi.'); G.isi = 1; Cerita.mulaiIsi(T); say('Petugas datang membawa selang.', 2600); $('park').hidden = true }
  const goTo = z => { if (G.mode == 'intro') tamatCerita(); usai(); if (G.isi) return say('Tunggu, solarnya sedang diisi.'); G.sc = null; walk = null; if (G.mode == 'inside' || G.mode == 'rest') leave(); G.cp = CPS.reduce((m, q, i) => q <= z + 1 ? i : m, 0); G.ts = z < 0 ? z : 0; G.tour = 1; respawn(z); $('map').hidden = true; drive() }
  $('peta').onclick = () => {
    const m = $('map'); m.hidden = !m.hidden; if (m.hidden) return; const l = $('stops'); l.textContent = ''
    const row = (n, d, z, main) => { const b = document.createElement('button'), t = document.createElement('b'), k = document.createElement('small'); t.textContent = n; k.textContent = d; b.append(t, k); if (main) b.className = 'go'; b.onclick = () => goTo(z); if (z < -600) b.style.borderColor = '#e0702a'; b.id = 'm-' + Math.round(z); l.append(b) }
    const judul = t => { const h = document.createElement('h3'); h.textContent = t; l.append(h) }
    judul('Cerita'); { const b = document.createElement('button'); b.id = 'm-cerita'; b.innerHTML = '<b>Kapal ferry</b><small>putar pembuka cerita dari awal</small>'; b.onclick = () => G.isi ? say('Tunggu, solarnya sedang diisi.') : mulaiCerita(); l.append(b) } judul('Ke selatan, jalan aspal'); row('Gedung RSUD Namlea', 'belum selesai, di utara bukit', -16); row('SPBU', 'isi solar, di jalan ke Tatanggo', -705); row('Simpang A. Yani', 'simpang empat, ujung boulevard', -222); row('Tectona Homestay', 'penginapan, bisa istirahat di kamar', -704); row('Gapura Kota Namlea', 'awal boulevard Jl. Yos Sudarso', -706); row('Jl. Dermaga', 'jalan masuk ke kedua pelabuhan', -700); row('Pelabuhan Laut Namlea', 'parkir, turun, dan mancing di dermaga', -701); row('Pelabuhan Ferry Namlea', 'parkir dekat kapal ferry, bisa mancing', -702); judul('Tempat di Kota Namlea'); row('Ion Market', 'belanja, dan Hallo Kopi di sebelahnya', -707); row('Citra Wangi', 'rumah makan legendaris', -708); row('Masjid Al Ikhwan', 'sholat, bisa berjamaah di awal waktu', -709); row('Bundaran Tugu Tani', 'monumen petani di ujung Jl. A. Yani', -711); row('Masjid Agung Al Buruuj', 'masjid terbesar di Kota Namlea', -710); judul('Ke utara, jalur rimba')
    row('Awal jalur', 'kaki utara Bukit Tatanggo, lalu semak dan sungai', World.START); row(C3[0].n, C3[0].d, 232); row('Jalan berlubang', 'lalu jembatan kayu pertama', 292); row(C3[1].n, C3[1].d, 418); row('Batu besar', 'lalu batang kayu dan jembatan panjang', 464); row(C3[2].n, C3[2].d, 671)
    $('denah').innerHTML = Pel.denah(S.p.x, S.p.z); $('ket').innerHTML = [['kapal', 'pelabuhan'], ['hotel', 'penginapan'], ['bensin', 'pom bensin'], ['belanja', 'swalayan'], ['kopi', 'kafe'], ['makan', 'rumah makan'], ['masjid', 'masjid'], ['tugu', 'monumen'], ['kemah', 'tempat berkemah']].map(([k, t]) => `<span style="white-space:nowrap">${Peta.ket(k)} ${t}</span>`).join(', ') + '.';
    petaBesar(true)
  }
  $('mapx').onclick = $('mapy').onclick = () => { $('map').hidden = true }
  // ---- Peta kecil yang berputar, peta penuh, dan tujuan berikutnya.
  const TZ = { semak: 44, batu: 116, lereng: 156, sungai: 180, parkir: 250, pintu: 250, panen: 250, makan: 250, lubang: 352, jembatan: 397, parkir2: 436, toilet: 436, besar: 543, kayu: 619, parkir3: 690, awning: 690, tidur: 690, timur: -88, kota: -460 }
  const sasaran = () => {
    const aw = !!G.awal, D = aw ? AWAL : LZ() < -14 ? SELATAN : GOALS, g = D.find((q, i) => !G.done[q[0]] && i >= (aw ? 0 : D == SELATAN ? gs : gi)); if (!g) return null; const k = g[0], pk = Pel.PARKIR
    return { turunkapal: [pk[2].x, pk[2].z], bensin: World.POM.jalur, tectona: G.mode == 'foot' ? Inap.T(...Inap.DEPAN) : [pk[2].x, pk[2].z], keutara: [World.cx(8), 8], rsud: [30, -14], turun: [pk[0].x, pk[0].z], parkir4: [pk[0].x, pk[0].z], laut: Pel.PANCING[0], parkir5: [pk[1].x, pk[1].z], ion: G.mode == 'foot' ? Tempat.ION.t(3.25, 4.6) : [pk[3].x, pk[3].z], kopi: G.mode == 'foot' ? Tempat.ION.t(18.2, 4.4) : [pk[3].x, pk[3].z], tugu: Kota.JALAN[9].t[30], buruuj: G.mode == 'foot' ? Tempat.BUR.t(0, 15.6) : [pk[6].x, pk[6].z], citra: G.mode == 'foot' ? Tempat.CIT.t(-3.2, 2.4) : [pk[4].x, pk[4].z], ikhwan: G.mode == 'foot' ? Tempat.MSJ.t(0, 10.2) : [pk[5].x, pk[5].z], dermaga: [-29, 252], mancing: [-29, 252], perahu: [Danau.SANDAR.x, 252], selam: [Danau.TANGGA.x, 252], bangku: [-13, 690] }[k] || (TZ[k] != null ? [World.cx(TZ[k]), TZ[k]] : null)
  }
  const pusat = () => G.mode == 'foot' ? [H.position.x, H.position.z] : [S.p.x, S.p.z], arahKu = () => G.mode == 'foot' ? H.rotation.y : S.yaw || 0
  let pkT = 0, ruteT = 0, garisRute = null, tujuan = null, putarPeta = null
  const cariRute = () => { tujuan = sasaran(); const [x, z] = pusat(); const R = G.awal && G.mode != 'foot' && !(G.done.tectona && G.done.bensin) && (G.done.tectona ? Cerita.rute2 : Cerita.rute); if (R && R.length) { let k = 0, b = 1e9; R.forEach((q, i) => { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < b) { b = d; k = i } }); if (b < 3600) return garisRute = [[x, z], ...R.slice(k + 2)] } garisRute = !tujuan || Math.hypot(tujuan[0] - x, tujuan[1] - z) < 9 ? null : G.mode == 'foot' ? [[x, z], tujuan] : Peta.ruteKe(x, z, ...tujuan) }
  const petaKecil = dt => {
    if ($('peta').hidden || $('hud').hidden || (pkT -= dt) > 0) return; pkT = .05; if ((ruteT -= .05) < 0) { ruteT = .5; cariRute() }
    const c = $('mini'), g = c.getContext('2d'), [x, z] = pusat(), kaki = G.mode == 'foot', v = Math.abs(S.speed); let a = arahKu(); if (kaki) { cam.getWorldDirection(fwd); a = Math.atan2(fwd.x, fwd.z) }
    putarPeta = putarPeta == null ? a : putarPeta + Math.atan2(Math.sin(a - putarPeta), Math.cos(a - putarPeta)) * .35; const s = kaki ? 1.9 : 1.15 - Math.min(.4, v * .035)
    g.setTransform(2, 0, 0, 2, 0, 0); Peta.gambar(g, { x, z, rot: putarPeta, s, w: 156, h: 104, cx: 78, cy: kaki ? 54 : 66, kotak: 1, rute: garisRute, tuju: tujuan, aku: [x, z], arah: arahKu(), truk: kaki && [S.p.x, S.p.z], trukArah: S.yaw || 0 })
  }
  const PB = { x: 0, z: 0, s: 1 }, jepit = () => { PB.s = clamp(PB.s, .22, 5); PB.x = clamp(PB.x, -960, 260); PB.z = clamp(PB.z, -920, 730) }
  const petaBesar = pusatkan => {
    const c = $('besar'), b = $('petabox').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), [x, z] = pusat(); if (pusatkan) { PB.x = x; PB.z = z; PB.s = 1.05; cariRute() } jepit(); c.width = b.width * d; c.height = b.height * d; c.style.width = '100%'; c.style.height = '100%'
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); Peta.gambar(g, { x: PB.x, z: PB.z, s: PB.s, w: b.width, h: b.height, cx: b.width / 2, cy: b.height / 2, nama: 1, rute: garisRute, tuju: tujuan, aku: [x, z], arah: arahKu(), truk: G.mode == 'foot' && [S.p.x, S.p.z], trukArah: S.yaw || 0 })
  }
  { const c = $('besar'), J = new Map(), zum = (k, px, py) => { const b = c.getBoundingClientRect(), ax = (px ?? b.left + b.width / 2) - b.left - b.width / 2, ay = (py ?? b.top + b.height / 2) - b.top - b.height / 2, s0 = PB.s; PB.s = clamp(s0 * k, .22, 5); PB.x -= ax / s0 - ax / PB.s; PB.z -= ay / s0 - ay / PB.s; petaBesar() }
    c.style.touchAction = 'none'; c.onpointerdown = e => { c.setPointerCapture(e.pointerId); J.set(e.pointerId, [e.clientX, e.clientY]) }; c.onpointerup = c.onpointercancel = e => J.delete(e.pointerId)
    c.onpointermove = e => { const q = J.get(e.pointerId); if (!q) return; if (J.size == 2) { const o = [...J].find(([k]) => k != e.pointerId)[1], a = Math.hypot(q[0] - o[0], q[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); J.set(e.pointerId, [e.clientX, e.clientY]); return zum(b / Math.max(20, a), (e.clientX + o[0]) / 2, (e.clientY + o[1]) / 2) } PB.x += (e.clientX - q[0]) / PB.s; PB.z += (e.clientY - q[1]) / PB.s; J.set(e.pointerId, [e.clientX, e.clientY]); petaBesar() }
    c.onwheel = e => { e.preventDefault(); zum(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY) }; $('zp').onclick = () => zum(1.5); $('zm').onclick = () => zum(1 / 1.5); $('za').onclick = () => petaBesar(true); addEventListener('resize', () => { if (!$('map').hidden) petaBesar() }) }

  // ---- Menu pengaturan dan simpanan. Simpanan tinggal di browser ini saja.
  const KUNCI = 'jelajah-rimba', ambil = k => { try { return JSON.parse(localStorage.getItem(`${KUNCI}-${k}`)) } catch (e) { return null } }, ingat = (k, v) => { try { localStorage.setItem(`${KUNCI}-${k}`, JSON.stringify(v)); return true } catch (e) { return false } }
  const lepasTombol = () => { for (const k in keys) keys[k] = 0; G.jx = G.jy = G.jb = 0; $('knob').style.transform = '' }
  let awalan = null
  const rekam = () => ({ v: 3, lemari: G.lemari, jaket: G.jaket, awal: G.awal, cp: G.cp, ts: G.ts, cutN: G.cutN, time: G.time, done: G.done, holeN: G.holeN, seen: G.seen, tas: Kebun.tas, kulkas: Kebun.kulkas, jam: G.jam, sudah: G.sudah, tank: Cabin.tank, cd: CD, gi, gs })
  const bacaSimpanan = () => { const d = ambil('simpanan'); return d && d.cp >= 0 && d.done ? d : null }
  const pulihkan = d0 => {
    const d = JSON.parse(JSON.stringify(d0)), isi = (o, n) => { for (const k in o) if (!(k in (n || {}))) delete o[k]; Object.assign(o, n) }; if (G.mode == 'intro') tamatCerita(); usai(); G.kapal = null; G.isi = 0; G.sc = null; walk = null; if (G.fish) selesaiMancing(); if (G.mode == 'inside' || G.mode == 'rest') leave()
    G.cp = d.cp; G.ts = d.ts || 0; G.awal = d.awal || 0; G.cutN = d.cutN || 0; G.time = d.time || 0; G.done = d.done || {}; G.holeN = d.holeN || 0; G.seen = d.seen || {}; G.jam = d.jam || G.jam; isi(Kebun.tas, d.tas); isi(Kebun.kulkas, d.kulkas); isi(G.sudah, d.sudah); Object.assign(Cabin.tank, d.tank); isi(CD, d.cd); gi = d.gi || 0; gs = d.v >= 3 ? d.gs || 0 : 0; G.lemari = d.lemari || []; pakaiJaket(d.jaket || 'asli')
    respawn(titik()); if (d.pos && !(!d.v && d.pos[1] < -4)) { T.place(...d.pos); World.fokus(S.p.x) } yaw = S.yaw; G.eyeC = null; putarPeta = null; ruteT = 0; tasUI()
  }
  const kabar = t => { $('infosimpan').textContent = t }, waktuSimpan = d => new Date(d.kapan).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  const infoAtur = () => { const d = bacaSimpanan(); $('muat').disabled = !d; kabar(d ? `Tersimpan ${waktuSimpan(d)} di browser ini.` : 'Belum ada simpanan. Simpanan disimpan di browser ini.') }
  const bukaAtur = () => { if ($('hud').hidden || G.mode == 'intro' || G.mode == 'tipped') return; $('map').hidden = true; yakin(0); infoAtur(); $('simpan').disabled = !!G.isi; $('atur').hidden = false; $('lanjut').focus() }, tutupAtur = () => { $('atur').hidden = true }
  $('gir').onclick = bukaAtur; $('lanjut').onclick = tutupAtur; $('atur').onclick = e => { if (e.target == $('atur')) tutupAtur() }
  $('simpan').onclick = () => { const d = rekam(); d.kapan = Date.now(); if (!Cerita.didalamKapal(S.p.x, S.p.z) && Math.abs(S.speed) < 1 && Math.max(Math.abs(S.roll), Math.abs(S.pitch)) < 9 && !World.BRIDGES.some(b => Math.abs(S.p.z - b.z) < 26)) d.pos = [S.p.x, S.p.z, S.yaw || 0]; if (ingat('simpanan', d)) { infoAtur(); kabar(`Permainan tersimpan, ${waktuSimpan(d)}.${d.pos ? '' : ' Nanti mulai dari titik terakhir.'}`) } else kabar('Browser ini tidak mengizinkan penyimpanan, jadi permainan tidak bisa disimpan.') }
  $('muat').onclick = () => { const d = bacaSimpanan(); if (!d) return infoAtur(); pulihkan(d); tutupAtur(); drive(); board(); say('Simpanan dimuat.') }
  const yakin = v => { $('baru').dataset.y = v ? 1 : ''; $('baru').textContent = v ? 'Tekan lagi untuk yakin' : 'Mulai dari awal' }
  $('baru').onclick = () => { if (!$('baru').dataset.y) { yakin(1); return kabar('Misi kembali ke kapal ferry. Simpanan yang ada tidak dihapus.') } tutupAtur(); pulihkan(awalan); mulaiCerita() }
  const mutu = v => { G.mutu = v; $('mutu').value = v; const penuh = Math.min(devicePixelRatio || 1, v == 'tinggi' ? 2.5 : 1.75); if (v == 'hemat') { G.lite = 1; W.quality(.5); dpr = Math.min(1, penuh) } else { G.lite = 0; W.quality(1); dpr = penuh } vw = 0 }
  $('mutu').onchange = () => { mutu($('mutu').value); ingat('gambar', G.mutu) }
  const cv = $('view'), pts = new Map(); let pinch = 0
  cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId) })
  cv.addEventListener('pointermove', e => {
    const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; pts.set(e.pointerId, [e.clientX, e.clientY])
    if (pts.size == 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) G.orbit.z = clamp(G.orbit.z * pinch / d, .5, 1.9); pinch = d; return }
    if (G.mode == 'inside' || G.mode == 'rest' || (G.view == 1 && G.mode == 'drive')) { G.look.a = G.look.a + dx * .005; G.look.e = clamp(G.look.e + dy * .004, -1.2, 1.2) } else { G.orbit.a -= dx * .006; G.orbit.e = clamp(G.orbit.e + dy * .004, -.35, .95) }
  })
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { pts.delete(e.pointerId); pinch = 0 })
  cv.addEventListener('wheel', e => { G.orbit.z = clamp(G.orbit.z * (1 + e.deltaY * .001), .5, 1.9); e.preventDefault() }, { passive: false })

  // ---- Suara sintetis, mati sampai dinyalakan.
  let au = null, on = false
  const engine = () => {}
  $('snd').onclick = () => {
    on = !on; ingat('suara', on ? 1 : 0); $('snd').textContent = on ? 'Suara nyala' : 'Suara mati'; $('snd').setAttribute('aria-pressed', on)
    if (!au) { const C = new (window.AudioContext || window.webkitAudioContext)(), out = C.createGain(); out.gain.value = 0; out.connect(C.destination)
      const osc = C.createOscillator(), osc2 = C.createOscillator(), lp = C.createBiquadFilter(), eg = C.createGain(); osc.type = 'sawtooth'; osc2.type = 'square'; lp.type = 'lowpass'; lp.frequency.value = 190; eg.gain.value = 0; osc.connect(lp); osc2.connect(lp); lp.connect(eg); eg.connect(out); osc.start(); osc2.start()
      const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      const ns = C.createBufferSource(); ns.buffer = nb; ns.loop = true; const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 480; bp.Q.value = .4; const wg = C.createGain(); wg.gain.value = .03; ns.connect(bp); bp.connect(wg); wg.connect(out); ns.start()
      au = { C, out, osc, osc2, eg, lp, wg, nb, next: 0 } }
    if (!dijeda()) au.C.resume(); aturVolume()
  }
  const aturVolume = () => { if (au) au.out.gain.setTargetAtTime(on ? +$('vol').value / 140 : 0, au.C.currentTime, .1) }, senyap = v => { if (au) v ? au.C.suspend() : au.C.resume() }
  document.addEventListener('visibilitychange', () => { if (au) document.hidden || dijeda() ? au.C.suspend() : au.C.resume() })
  $('vol').oninput = () => { aturVolume(); ingat('volume', $('vol').value) }
  const chirp = () => { const C = au.C, t = C.currentTime, o = C.createOscillator(), g = C.createGain(), night = G.dusk > .5, f = night ? 4100 + Math.random() * 300 : 2100 + Math.random() * 1500; g.gain.setValueAtTime(0, t); const n = night ? 6 : 3; for (let i = 0; i < n; i++) { const s = t + i * (night ? .06 : .13); g.gain.linearRampToValueAtTime(night ? .018 : .035, s + .015); g.gain.linearRampToValueAtTime(0, s + (night ? .045 : .1)); if (!night) { o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * (Math.random() < .5 ? 1.25 : .8), s + .09) } } if (night) o.frequency.value = f; o.connect(g); g.connect(au.out); o.start(t); o.stop(t + 1) }
  const sfx = (k, d = .4) => {
    if (!au || !on) return; const C = au.C, t = C.currentTime, g = C.createGain(); g.connect(au.out)
    if (k == 'ting' || k == 'derit') { const o = C.createOscillator(); o.type = k == 'ting' ? 'sine' : 'sawtooth'; o.frequency.setValueAtTime(k == 'ting' ? 1320 : 150 + Math.random() * 70, t); if (k == 'derit') o.frequency.linearRampToValueAtTime(95, t + .16); g.gain.setValueAtTime(k == 'ting' ? .12 : .035, t); g.gain.exponentialRampToValueAtTime(.0008, t + (k == 'ting' ? .7 : .2)); o.connect(g); o.start(t); o.stop(t + .8); return }
    if (k == 'klakson') { for (const q of [98, 131]) { const o = C.createOscillator(), f = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = q; f.type = 'lowpass'; f.frequency.value = 420; o.connect(f); f.connect(g); o.start(t); o.stop(t + 2.4) } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .15); g.gain.setValueAtTime(.22, t + 1.8); g.gain.linearRampToValueAtTime(0, t + 2.3); return }
    const n = C.createBufferSource(), f = C.createBiquadFilter(), [ty, fr, v] = { air: ['bandpass', 1500, .16], desis: ['highpass', 3800, .08], siram: ['bandpass', 650, .3], geser: ['bandpass', 900, .1], gedebuk: ['lowpass', 130, 1.1] }[k]
    n.buffer = au.nb; n.loop = true; f.type = ty; f.frequency.value = fr; if (k == 'siram') f.frequency.linearRampToValueAtTime(260, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + Math.max(.06, d - .2)); g.gain.linearRampToValueAtTime(0, t + d); n.connect(f); f.connect(g); n.start(t); n.stop(t + d + .1)
  }
  Cabin.hook({ on: () => panel(), sfx, say, ke: k => { if (G.spot != k && !walk) go(k) }, suci: () => { G.suci = true }, batal: () => { G.suci = false }, kenyang: n => { if (n >= 3) G.seen.kenyang = 1 } })
  const hear = dt => { if (!au || !on) return; const t = au.C.currentTime, run = G.mode == 'drive', rpm = 34 + Math.abs(S.speed) * 7 % 26 + Math.abs(S.speed) * 2 + Math.abs(G.gas) * 16; au.osc.frequency.setTargetAtTime(rpm, t, .08); au.osc2.frequency.setTargetAtTime(rpm * 1.51, t, .08); au.lp.frequency.setTargetAtTime(150 + Math.abs(G.gas) * 170, t, .1); au.eg.gain.setTargetAtTime(run ? .22 + .12 * Math.abs(G.gas) + (G.cut ? .1 : 0) : 0, t, .15); au.next -= dt; if (au.next < 0) { chirp(); au.next = G.dusk > .5 ? .5 + Math.random() * .5 : 1.5 + Math.random() * 4 } }

  // ---- Senja.
  const C = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t)
  const arah = V(20, 33, 18).normalize()
  function light() {
    const d = G.dusk, sk = W.sky.material.uniforms; sk.a.value = C('#7fb0c4', '#121c33', d); sk.b.value = C('#eadfbd', '#b0573a', Math.min(1, d * 1.4)).lerp(new THREE.Color('#3a2b40'), Math.max(0, d - .6) * 1.7)
    scene.fog.color = C('#c6d2c4', '#3b3140', d); hemi.intensity = .74 - .24 * d; hemi.color = C('#e6efe2', '#7288bd', d); if (Tempat.didalam(cam.position.x, cam.position.y, cam.position.z)) { hemi.intensity = .98; hemi.color.set('#fff3dc') }
    // Matahari terbit di timur (-x) dan terbenam di barat; malam hari diganti cahaya bulan.
    const th = (jamH() - 6.5) / 12.1 * Math.PI, bulan = d > .8; if (bulan) arah.set(-.45, .8, -.4).normalize(); else arah.set(-Math.cos(th), Math.max(.2, Math.sin(th) * 1.15), .5).normalize(); Nature.SUN.set(-Math.cos(th), Math.sin(th) * 1.15, .5).normalize(); sun.intensity = bulan ? .42 * World.sm(.8, .95, d) : .82 * (1 - World.sm(0, .8, d)); sun.color = bulan ? new THREE.Color('#a9bdf0') : C('#fff0cf', '#ff9a55', World.sm(.02, .7, d)); { const o = G.mode == 'intro' || (G.awal && Cerita.didalamKapal(S.p.x, S.p.z)) ? .8 : G.mode == 'drive' ? World.sm(.3, .8, d) : 0; G.nyala = G.lampu ?? o > .3; T.lampuDepan(G.lampu == null ? o : G.lampu ? 1 : 0) }
    W.stars.material.opacity = Math.max(0, d - .45) * 1.8; W.farM.material.color = C('#ffffff', '#3a3f5c', d); { const m = (G.mode == 'intro' && G.kapal.t > 17) || (G.awal && Cerita.didalamKapal(S.p.x, S.p.z)); if (m) { T.local(-1.5, 5, 6.5, W.fire.position); W.fire.distance = 24; W.fire.color.set('#fff1d6'); W.fire.intensity = 1.1; G.lk = 1 } else { if (G.lk) { G.lk = 0; W.fire.distance = 16; W.fire.color.set('#ff9a45'); W.apiUlang() } W.fire.intensity = .5 + 1.5 * d } }
    const ins = didalam(); const [a, b] = T.lamps(); const lelap = G.mode == 'rest' && G.tidurMalam ? .25 : 1; a.intensity = Math.max(ins ? .55 : 0, d * 1.15) * lelap; b.intensity = Math.max(ins ? .45 : 0, d) * lelap
  }

  // ---- Langkah permainan.
  const STEP = { step: .55, door: .7, awn: .4, legs: .5, ladder: .9, gate: 1.2, pass: 1.2, head: 1.4, cab: 1.3, win: .85, ban: .3 }
  let acc = 0, hud = 0
  const e1 = V(), e2 = V(), fwd = V()
  // Dijeda selama menu pengaturan atau peta penuh terbuka.
  const dijeda = () => !$('atur').hidden || !$('map').hidden || !$('caralayar').hidden
  function update(dt) {
    if (dijeda()) return
    Inap.tick(dt); if (G.kapal) jalanCerita(dt); Cerita.tampak(S.p.z); if (G.isi) { const r = Cerita.isikan(dt); if (r == 'isi' && !(G.bn > G.time)) { G.bn = G.time + .5; sfx('air', .6) } if (r == 'selesai') { G.isi = 0; G.done.bensin = 1; say('Terima kasih, Pak! Tangkinya penuh. Lanjut ke Tatanggo.', 3200); board() } }
    if (G.mode == 'drive') { const dk = Cerita.didalamKapal(S.p.x, S.p.z); Cerita.setAtas(!(dk && G.view != 1)); if ((G.pn = (G.pn || 0) - dt) < 0) { G.pn = .2; { const b = !!G.done.tectona; if (b) G.sisa2 = Cerita.tunjuk(S.p.x, S.p.z, !!G.awal && !G.done.bensin && !G.isi, true); else G.sisa = Cerita.tunjuk(S.p.x, S.p.z, !!G.awal && !G.isi) } } }
    if (G.mode == 'drive') {
      G.time += dt
      const tx = (keys.l ? 1 : 0) - (keys.r ? 1 : 0) || G.jx || 0, ty = (keys.u ? 1 : 0) - (keys.d ? 1 : 0) || G.jy || 0; G.steer = tx; const buka = T.open.awn > .01 || T.open.ban > .01 || T.open.door > .01 || T.open.step > .01; if (buka && ty) { if (T.want.awn && G.awn) awning(0); T.want.ban = 0; T.want.door = 0; if (!(G.bk > G.time)) { G.bk = G.time + 4; say('Sebentar, awning, ban serep, dan pintu dirapikan dulu.') } } G.gas = G.isi || buka ? 0 : ty; G.brake = keys.b || G.jb || G.isi || buka ? 1 : ty * S.speed < -.4 ? .8 : !ty && Math.abs(S.speed) < .35 ? 1 : 0
      // Semak: dipangkas oleh pemotong, atau tertekan dan menahan truk.
      let drag = 0; fwd.set(0, 0, 1).applyQuaternion(S.q)
      World.brush.forEach((b, i) => { const dx = b.x - S.p.x, dz = b.z - S.p.z; if (b.cut || dx * dx + dz * dz > 49) return; const l = dx * fwd.x + dz * fwd.z, s = dx * fwd.z - dz * fwd.x; if (Math.abs(s) > 1.35) return; if (T.open.head > .8 && l > 4.2 && l < 5.6) { b.cut = true; if (b.trail) G.cutN++; W.setBrush(i); burst(b) } else if (l > -4.4 && l < 5.4) { if (b.down < 1) { b.down = Math.min(1, b.down + dt * (.4 + Math.abs(S.speed))); W.setBrush(i); drag += .55 * b.s } } })
      acc = Math.min(acc + dt, 1 / 20); const u = { gas: G.gas * (1 - Math.min(.55, drag * .12)), steer: G.steer, brake: G.brake, aspal: LZ() < -6 && World.tepi(S.p.x, S.p.z) < 5, cut: G.cut, drag: Math.min(.7, drag * .1) }
      while (acc >= 1 / 240) { T.step(1 / 240, u); acc -= 1 / 240 }
      T.pose(1 - Math.exp(-dt * 22))
      const tilt = Math.hypot(S.roll, S.pitch); G.maxTilt = Math.max(G.maxTilt, Math.min(90, tilt))
      if (Math.abs(S.roll) > 42 || Math.abs(S.pitch) > 36) { G.over = (G.over || 0) + dt; if (G.over > 1.6) { G.over = 0; tipped() } } else G.over = 0
      while (G.cp < CPS.length - 1 && LZ() > CPS[G.cp + 1]) { G.cp++; }
      World.fokus(S.p.x); if (S.p.z < -505 || Kota.jalan(S.p.x, S.p.z)[4] != Kota.JALAN[0] && LZ() < -14) { for (const k in Pel.TITIK) if (Math.hypot(S.p.x - Pel.TITIK[k][0], S.p.z - Pel.TITIK[k][1]) < 14) G.ts = +k } else if (S.p.z < -14) { let b = 1; CPT.forEach((q, i) => { if (i && Math.abs(q - S.p.z) < Math.abs(CPT[b] - S.p.z)) b = i }); if (Math.abs(CPT[b] - S.p.z) < 12) G.ts = CPT[b] } else if (LZ() > 6 && G.ts) G.ts = G.cp = 0
      if (S.p.z < -960 || S.p.z > 712) { S.v.multiplyScalar(-.2); S.p.z = clamp(S.p.z, -960, 712) } if (S.p.x < -430 && (S.p.z > 160 || S.p.z < -248)) { S.v.multiplyScalar(-.2); S.p.z = clamp(S.p.z, -248, 160) } if (S.p.x < -300 && S.p.x > -444 && S.p.z > -26) { S.v.multiplyScalar(-.2); S.p.x = -444 } { const x0 = S.p.z < -512 ? -245 : S.p.z < -250 ? -428 : -950, x1 = S.p.z < -400 ? 380 : 150; if (LZ() < -24 && (S.p.x < x0 || S.p.x > x1)) { S.v.multiplyScalar(-.2); S.p.x = clamp(S.p.x, x0, x1) } }
      if (S.p.z < -400 && S.p.y < .35) tipped(2)
      for (const b of World.BRIDGES) { const dz = Math.abs(S.p.z - b.z); if (dz < b.H + 2 && S.p.y < World.rise(b.z) + .35) tipped(true); if (dz < b.H + 6 && !(G.br > G.time)) { G.br = G.time + 25; say('Jembatan kayu: lurus di tengah dan pelan.') } if (dz < b.H && Math.abs(S.speed) > .5 && !(G.kr > G.time)) { G.kr = G.time + .35 + Math.random() * .5; sfx('derit') } }
      if (S.p.z > 296 && S.p.z < 360) for (const w of T.W) { e1.copy(w.l).applyQuaternion(S.q).add(S.p); for (const q of World.holes) if (!q.hit && Math.hypot(e1.x - q.x, e1.z - q.z) < q.r * .62) { q.hit = true; G.holeN++; sfx('gedebuk'); say('Kena lubang. Cari celah di antaranya.', 1800) } }
      const calmNow = Math.abs(S.speed) < .25; { const b = calmNow && bisaIsi(); $('park').hidden = G.isi || !(b || (calmNow && jauhParkir() < 13)); $('park').textContent = b ? 'Isi solar' : 'Parkir di sini' }
      if (S.bump) { if (S.bump == 'batu' && !(G.st > G.time)) { G.scr++; sfx('gedebuk'); say('Tersenggol batu besar. Ambil celah yang lebih lebar.', 1600) } if (S.bump == 'batu') G.st = G.time + 1.5; if (!(G.bt > G.time) && Math.abs(S.speed) < .6) { say(S.bump == 'gedung' ? 'Terhalang bangunan. Mundur sedikit.' : S.bump == 'batu' ? 'Terhalang batu besar. Mundur sedikit.' : 'Terhalang pohon. Mundur sedikit.', 1500); G.bt = G.time + 4 } S.bump = 0 }
    }
    T.want.step = T.want.door ? 1 : T.open.door > .45 ? T.want.step : 0 // tangga mengikuti pintu samping
    G.time2 = (G.time2 || 0) + dt; T.wiper(dt, G.wiper); Warga.tick(dt, G.mode == 'foot' ? H.position : S.p)
    if (G.jawab && (G.jawab.t -= dt) < 0) { const o = G.jawab.o; G.jawab = null; if (G.mode == 'foot') { if (o) say(`${o.nama}: "Waalaikumsalam! ${Warga.balas(o, H.position)}"`, 4200); else say(Danau.jauh && World.near(S.p.z) == C3[0] ? 'Tidak ada orang di dekat sini, tapi burung danau ikut menyahut.' : 'Belum ada orang di dekat sini. Dekati warga, lalu sapa lagi.', 3000) } }
    if ((G.ft = (G.ft || 0) - dt) < 0) { G.ft = .3; fitur() }
    let moved = false; for (const k in STEP) { const o = T.open, w = T.want; if (o[k] != w[k]) { o[k] += clamp(w[k] - o[k], -STEP[k] * dt, STEP[k] * dt); moved = true } }
    if (moved) { T.joints(); if (still() && ['camp', 'seat', 'drive', 'foot'].includes(G.mode)) { if (T.want.awn && G.awn && !T.want.legs) T.want.legs = 1; else if (T.want.awn && !G.awn && !T.want.legs) T.want.awn = 0;; if (G.mode == 'camp' || G.mode == 'seat') panel() } fitur() }
    if (G.pack && still() && !T.open.step && !T.open.awn && !T.open.door && !T.open.ban) { if (G.mode == 'camp') { naikKabin(MEMUTAR, () => { duduk(); drive() }) } else if (G.mode == 'seat') drive() }
    if (walk) { walk.t = Math.min(1, walk.t + dt * (calm ? 2 : 1) / walk.D); const k = World.sm(0, 1, clamp(walk.t * 1.1 - .1, 0, 1)); const lot = walk.to == 'loteng' || G.spot == 'loteng', cp = lot && walk.l[walk.i] ? walk.l[walk.i].cap : ''
      if (lot) { // loteng: kamera menunggu di lorong saat memanjat, lalu di ujung kasur saat merangkak
        const q = cp == 'baring' ? [-880, 3480, 3985] : cp == 'panjat' || (walk.to == 'loteng' && !walk.hsel) ? [-330, 560, 2950] : SPOT[walk.to].at; mm(q).sub(G.eye).multiplyScalar((walk.cp || '') != cp && (cp == 'baring' || walk.cp == 'baring') ? 1 : 1 - Math.exp(-dt * 3)).add(G.eye).toArray().forEach((v, i) => G.eye.setComponent(i, v)); walk.cp = cp } else G.eye.copy(walk.curve.getPoint(k)); const to = mm(SPOT[walk.to].to); if (lot ? !walk.hsel : k < .8) { e1.copy(H.position); e1.y += cp == 'baring' ? .15 : .75; if (e1.distanceTo(G.eye) > .15) G.aim.lerp(e1.sub(G.eye).normalize().multiplyScalar(2).add(G.eye), 1 - Math.exp(-dt * 4)) } else G.aim.lerp(to, 1 - Math.exp(-dt * 5)); if (walk.t >= 1 && walk.hsel && (walk.to != 'luar' || (T.open.step == 1 && T.open.door == 1))) { G.spot = walk.to; const fin = walk.to; walk = null; if (fin == 'loteng') T.want.gate = 0; if (fin == 'luar') keluar(); else panel() } }
    else if (didalam()) { const v = Cabin.view(G.spot) || (G.mode == 'rest' && SPOT[G.spot].tidur) || SPOT[G.spot], loncat = (G.iris || 0) != (v.near || 0); G.iris = v.near || 0; G.eye.lerp(mm(v.at), loncat ? 1 : 1 - Math.exp(-dt * 4)); G.aim.lerp(mm(v.to), loncat ? 1 : 1 - Math.exp(-dt * 5)) }
    berjalan(dt); if (G.antre && !walk && G.mode == 'inside') { const f = G.antre[0]; if (!f) G.antre = null; else if (f(dt * Hero.laju)) { if (G.antre && G.antre[0] == f) G.antre.shift(); if (G.antre && !G.antre.length) { G.antre = null; Hero.laju = 1 } if (!walk) panel() } } light()
    puffs(dt); W.tick(S.p.z); if (S.p.z < -480) Pel.ayun(performance.now() / 1e3); Kebun.layar(S.p.z); if (didalam()) Cabin.tick(dt, $('cbar')); else Cabin.tanak(dt); hear(dt); hero(dt)
    if ((hud -= dt) < 0) { hud = .15; board() }
  }
  let gi = 0, gs = 0
  function board() {
    $('kmh').textContent = id(Math.abs(S.speed) * 3.6); const r = Math.abs(S.roll), t = $('tilt'); t.textContent = `Miring ${id(r)}°, tanjakan ${id(S.pitch)}°`; t.className = r > 18 ? 'bad' : ''
    const aw = !!G.awal, sel = !aw && LZ() < -14, D = aw ? AWAL : sel ? SELATAN : GOALS, lewat = g => aw ? false : sel ? LZ() < (g[3] ?? -1e9) : S.p.z > (g[3] || 1e9); let i = aw ? 0 : sel ? gs : gi, maju = false; const mula = aw ? AWAL.filter(q => G.done[q[0]]).length : i
    while (i < D.length && (G.done[D[i][0]] || D[i][2]() >= 1 || lewat(D[i]))) { G.done[D[i][0]] = 1; i++; maju = i > mula } if (aw) { if (i >= D.length) { G.awal = 0; $('gnum').textContent = ''; return say('Solar penuh, jalur rimba di depan. Selamat menjelajah!', 4000) } } else if (sel) gs = i; else gi = i
    if (maju && i < D.length && G.mode != 'title' && !$('say').classList.contains('on')) say('Tujuan tercapai', 1500)
    const g = D[Math.min(i, D.length - 1)], ada = i < D.length; $('gnum').textContent = ada ? `${aw ? 'Misi awal' : sel ? 'Ke selatan' : 'Tujuan'} ${i + 1}/${D.length}` : 'Semua tujuan selesai'; $('gtext').textContent = ada ? g[1]() : 'Silakan berkeliling lagi'; $('gbar').style.width = clamp(ada ? g[2]() : 1, 0, 1) * 100 + '%'
  }
  // Serpihan daun dan debu.
  const bits = [], bm = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.075), new THREE.MeshLambertMaterial({ color: '#9cc04a' }), 60), bo = new THREE.Object3D(); bm.frustumCulled = false; scene.add(bm); for (let i = 0; i < 60; i++) bits.push({ p: V(0, -99, 0), v: V(0, 0, 0), t: 0 })
  let bi = 0; const burst = b => { if (!calm) for (let i = 0; i < 9; i++) { const q = bits[bi++ % 60]; q.p.set(b.x, World.base(b.x, b.z) + .4, b.z); q.v.set((Math.random() - .5) * 2, 1 + Math.random() * 1.5, (Math.random() - .5) * 2); q.t = .8 } }
  const puffs = dt => { let any = false; bits.forEach((q, i) => { if (q.t > 0) { any = true; q.t -= dt; q.v.y -= 6 * dt; q.p.addScaledVector(q.v, dt); if (q.t <= 0) q.p.y = -99; bo.position.copy(q.p); bo.rotation.set(q.t * 9, i, q.t * 7); bo.updateMatrix(); bm.setMatrixAt(i, bo.matrix) } }); if (any || !bm.userData.i) { if (!bm.userData.i) { bo.position.set(0, -99, 0); bo.updateMatrix(); for (let i = 0; i < 60; i++) bm.setMatrixAt(i, bo.matrix); bm.userData.i = 1 } bm.instanceMatrix.needsUpdate = true } }

  // ---- Kamera.
  let yaw = 0
  function look(dt) {
    if (dijeda()) return
    H.getWorldPosition(fwd); Hero.dekat = G.mode != 'drive' && cam.position.distanceTo(fwd) < 9; Hero.J.helai.visible = cam.position.distanceTo(H.position) < 14 || G.mode != 'drive' // helai rambut hanya digambar dari dekat
    const tall = innerHeight > innerWidth, k = 1 - Math.exp(-dt * 5)
    if (G.kapal) { cam.up.set(0, 1, 0); cam.near = .3; if (G.mode == 'title') { const j = Cerita.jarak + 38, q = Cerita.P(j - 60 + 5 * Math.sin((G.kapal.g || 0) * .12), tall ? -52 : -36); cam.position.set(q[0], 8, q[1]); const r = Cerita.P(j - 2, 0); cam.lookAt(r[0], tall ? -9 : 1, r[1]); cam.fov = tall ? 62 : 48 } else { cam.fov = Cerita.kamera(G.kapal.t, T.local, tall, e1, e2); cam.position.copy(e1); cam.lookAt(e2) } G.eyeC = null }
    else if (G.kam3) { const k = G.kam3; cam.up.set(0, 1, 0); cam.near = .05; cam.position.copy(k.a); e2.copy(k.b); H.getWorldPosition(fwd); fwd.y += .4; e2.lerp(fwd, .45); if (!G.aimC || G.kl != k) { G.aimC = e2.clone(); G.kl = k } G.aimC.lerp(e2, 1 - Math.exp(-dt * 4)); cam.lookAt(G.aimC); cam.fov = k.fov; G.eyeC = null }
    else if (G.isi) { const q = Cerita.sisi; cam.up.set(0, 1, 0); cam.near = .2; T.local(q * 3.1, 3.7, tall ? 5.4 : 4.6, e1); T.local(q * 1.75, tall ? .55 : .9, 1.1, e2); if (!G.eyeC) { G.eyeC = cam.position.clone(); G.aimC = e2.clone() } G.eyeC.lerp(e1, 1 - Math.exp(-dt * 2.6)); G.aimC.lerp(e2, 1 - Math.exp(-dt * 5)); cam.position.copy(G.eyeC); cam.lookAt(G.aimC); cam.fov = tall ? 62 : 50 }
    else if (didalam() || (G.view == 1 && G.mode == 'drive')) {
      const ins = G.view != 1 || G.mode != 'drive', potong = ins && !walk && G.iris, gl = potong ? 0 : 1; if (ins) { e1.copy(G.eye); e2.copy(G.aim) } else { e1.set(-.69, 2.5, 3.3); e2.set(-.6 + Math.sin(S.steer) * 1.2, 2.2, 8) }
      e2.sub(e1); const r = Math.hypot(e2.x, e2.z), a = Math.atan2(e2.x, e2.z) + G.look.a * gl, el = clamp(Math.atan2(e2.y, r) + G.look.e * gl, -1.35, 1.35)
      e2.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)).add(e1); T.local(e1.x, e1.y, e1.z, cam.position); T.local(e2.x, e2.y, e2.z, fwd); cam.up.set(0, 1, 0).applyQuaternion(T.root.quaternion); cam.lookAt(fwd); cam.near = potong || .06; cam.fov = tall ? 78 : 66
    } else {
      cam.up.set(0, 1, 0); cam.near = .3
      if (G.view == 3 && G.mode == 'drive') { T.local(0, 2.02, 4.86, cam.position); const a = -G.orbit.a, el = -.05 - G.orbit.e * .6; T.local(12 * Math.sin(a), 2.02 + 12 * Math.sin(el), 4.86 + 12 * Math.cos(a), e2); cam.up.set(0, 1, 0).applyQuaternion(T.root.quaternion); cam.lookAt(e2); cam.fov = tall ? 72 : 60; cam.near = .1; G.eyeC = null }
      else if (G.view == 2 && G.mode == 'drive') { T.local(2.6, 1.0, 5.2, e1); e1.y = Math.max(e1.y, World.h(e1.x, e1.z) + .35); cam.position.lerp(e1, 1 - Math.exp(-dt * 12)); T.local(.8, .7, 1.6, e2); cam.lookAt(e2); cam.fov = 70 }
      else {
        const sc = G.mode == 'seat' ? 'kursi' : G.mode == 'scene' && G.sc && G.sc.cam != 'ikut' && G.sc.cam
        if (sc) { // kamera adegan: diam di samping pintu yang dipakai
          const [p, q] = { kursi: [[-5.6, 2.5, 8.4], [-.75, 2.0, 3.4]], kabin: [[-4.5, 1.9, .9], [-1.35, 1.35, 3.9]], samping: [[4.4, 1.8, -2.7], [1.35, 1.35, .05]] }[sc], j = (tall ? 1.72 : .95) * G.orbit.z
          e1.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).applyAxisAngle(fwd.set(0, 1, 0), G.orbit.a).multiplyScalar(j).add(fwd.set(...q)); T.root.localToWorld(e1); e1.y = Math.max(e1.y, World.base(e1.x, e1.z) + .5); T.local(q[0], tall ? q[1] - .15 : q[1], q[2], e2); if (sc != 'kursi') { H.getWorldPosition(fwd); fwd.y += .6; e2.lerp(fwd, .5) }
          if (!G.eyeC) { G.eyeC = e1.clone(); G.aimC = e2.clone() } G.eyeC.lerp(e1, 1 - Math.exp(-dt * 3)); G.aimC.lerp(e2, 1 - Math.exp(-dt * 4)); cam.position.copy(G.eyeC); cam.lookAt(G.aimC); cam.fov = 50; cam.near = .1
        } else if (G.mode == 'foot' || G.mode == 'scene' || G.mode == 'salat') {
          const el = clamp(.3 + G.orbit.e, .04, 1.25), R = (tall ? 4.3 : 3.7) * G.orbit.z * (G.di == 'perahu' && !G.fish ? 1.3 : G.di == 'renang' ? .92 : 1); H.getWorldPosition(e2); if (G.mode == 'scene') { const a = face + (S.yaw || 0) + Math.PI - G.fy; G.fy += Math.sin(a) * dt * 1.6 } if (G.fish) { const a = arahKail(); e2.x += 1.5 * Math.sin(a); e2.z += 1.5 * Math.cos(a) } if (G.di == 'renang') { e2.set(RN.x, RN.y - .72, RN.z) } else if (G.di == 'perahu' && !G.fish) e2.y -= .25; e2.y += G.mode == 'salat' ? .55 : G.sit && G.sit[7] ? .45 : .85
          // Kamera tidak menembus truk: maju dari tokoh sampai menyentuh badan truk; kalau terlalu dekat, geser ke samping.
          const at = (a, r) => e1.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)).multiplyScalar(r).add(e2)
          const free = a => { let r = .3; for (; r < R; r += .2) { at(a, r); fwd.copy(e1); T.root.worldToLocal(fwd); if (Math.abs(fwd.x) < 1.42 && fwd.z > -4.6 && fwd.z < 5.9 && fwd.y < 4.2) break; if (Inap.halang(e1.x, e1.y, e1.z) || Tempat.halang(e1.x, e1.y, e1.z)) break } return Math.min(r, R) - (r < R ? .15 : 0) }
          let best = 0, ba = 0; for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.1]) { const r = free(G.fy + G.orbit.a + o); if (r > best + .3) { best = r; ba = o } if (best > Math.min(R, 2.2)) break }
          G.side = (G.side || 0) + (ba - (G.side || 0)) * (1 - Math.exp(-dt * 3)); at(G.fy + G.orbit.a + ba, best)
          e1.y = Math.max(e1.y, World.base(e1.x, e1.z) + .35); if (G.di == 'renang') { if (RN.y < -.75) e1.y = Math.min(e1.y, Danau.AIR - .3); else if (!RN.selam) e1.y = Math.max(e1.y, Danau.AIR + .35) } else if (G.di) e1.y = Math.max(e1.y, .9)
          if (!G.eyeC) { G.eyeC = e1.clone(); G.aimC = e2.clone() } G.eyeC.lerp(e1, 1 - Math.exp(-dt * 7)); G.aimC.lerp(e2, 1 - Math.exp(-dt * 12)); cam.position.copy(G.eyeC); cam.lookAt(G.aimC); cam.fov = 58; cam.near = .1
        } else {
        const camp = G.mode == 'camp', ti = G.mode == 'title', ty = S.yaw || 0; let d = ty - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * (1 - Math.exp(-dt * 2.2))
        const a = yaw + G.orbit.a + (camp ? 1.72 : ti ? .62 : Math.PI), el = clamp((camp ? .23 : ti ? .1 : .33) + G.orbit.e, .02, 1.3), R = (camp ? (tall ? 17.5 : 11) : ti ? (tall ? 17 : 11.5) : tall ? 17 : 14.5) * G.orbit.z
        T.local(camp ? .9 : 0, camp ? 1.9 : 1.9, camp ? .5 : ti ? 1 : 0, e2); if (tall && ti) e2.y -= 1.8; if (tall && camp) e2.y -= .7
        e1.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)).multiplyScalar(R).add(e2); e1.y = Math.max(e1.y, World.base(e1.x, e1.z) + .7)
        { const w = 1 - sm(15, 30, Math.hypot(e1.x + 3, e1.z + 472)); if (w && G.mode == 'drive') { const y = World.base(e1.x, e1.z) + 5.1; if (e1.y > y) e1.y += (y - e1.y) * w } } // merunduk di bawah gapura
        if (ti) { T.local(tall ? 1.9 : .2, 0, tall ? 10.6 : 10.9, e1); e1.y = World.base(e1.x, e1.z) + 1.25; T.local(tall ? 1.05 : 2.4, 0, 4, e2); e2.y = H.position.y + (tall ? .15 : .9) }
        if (!G.eyeC) { G.eyeC = e1.clone(); G.aimC = e2.clone() } G.eyeC.lerp(e1, k); G.aimC.lerp(e2, 1 - Math.exp(-dt * 9)); cam.position.copy(G.eyeC); cam.lookAt(G.aimC); cam.fov = 58
        } }
    }
    { const p = cam.position, b = G.di == 'renang' && p.y < Danau.AIR - .02; Danau.suasana(b, W, scene, G.dusk); if (b) { hemi.color.set('#9fe0d8'); sun.intensity *= .55 } if (World.near(S.p.z) == C3[0] || G.di || G.fish) Danau.tick(dt, cam) } cam.updateProjectionMatrix(); { const jh = (G.mode == 'foot' || G.mode == 'salat') && !G.di && H.parent == scene && H.position.distanceTo(T.root.position) > 12, o = jh ? H.position : T.root.position; sun.target.position.copy(o).add(e1.set(0, 1, 0)); sun.position.copy(o).addScaledVector(arah, 43) }
  }
  let vw = 0, vh = 0
  const fit = () => { const w = innerWidth, h = innerHeight; if (w != vw || h != vh) { vw = w; vh = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h } }
  const draw = () => { fit(); renderer.render(scene, cam) }

  // ---- Turunkan mutu kalau ponsel kewalahan.
  let last = 0, slow = 0, cnt = 0, hand = false
  const loop = t => {
    if (hand) return; requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1e3 || .016), raw = t - last; last = t
    const j = dijeda(); if (j != G.jeda) { G.jeda = j; lepasTombol(); senyap(j); if (!j) slow = cnt = 0 } update(dt); look(dt); if (!j || vw != innerWidth || vh != innerHeight) draw(); if (!j) petaKecil(dt)
    if (j || G.mutu != 'auto') return
    if (raw < 200) { slow += raw; if (++cnt == 50) { const ms = slow / 50; if (ms > 30) { if (!G.lite) { G.lite = 1; W.quality(.5) } else if (dpr > 1) { dpr = Math.max(1, dpr - .25); vw = 0 } else if (sun.shadow.mapSize.x > 1000) { sun.shadow.mapSize.set(768, 768); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null } } else if (ms > 45 && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true }) } else if (dpr > .75) { dpr = .75; vw = 0 } } slow = cnt = 0 } }
  }

  // ---- Muat bentuk truk, lalu mulai.
  const begin = () => { if (!on && ambil('suara')) $('snd').click(); if (G.kapal && G.mode == 'title') { $('cover').hidden = true; $('hud').hidden = $('tools').hidden = false; return mulaiCerita() } $('cover').hidden = true; $('hud').hidden = $('tools').hidden = false; if (G.mode == 'tipped') respawn(titik()); drive(); board() }
  $('start').onclick = begin
  const boot = async saved => {
    const res = await fetch('truck.json'), rd = res.body.getReader(), parts = []; let n = 0
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; $('load').firstElementChild.style.width = Math.min(100, n / 4800) + '%'; $('start').textContent = `Memuat truk ${(n / 1024).toFixed(0)} KB` }
    scene.add(T.build(JSON.parse(await new Blob(parts).text()))); Cabin.build(T.node); Hero.build(); scene.add(H); Kebun.pasang(scene, H); Hero.J.handL.add(Kebun.keranjang); Kebun.keranjang.position.y = -.06; Kebun.keranjang.traverse(o => o.frustumCulled = false)
    { const v = ambil('volume'), q = ambil('gambar'); if (v != null) $('vol').value = v; if (q == 'hemat' || q == 'tinggi') mutu(q) }
    awalan = JSON.parse(JSON.stringify(rekam())); const dariHot = saved && saved.cp >= 0, d = dariHot ? saved : bacaSimpanan()
    if (d) pulihkan(d); else { respawn(titik()); kapalLaut() } yaw = S.yaw; $('load').hidden = true; $('start').disabled = false; $('start').textContent = d ? 'Lanjutkan' : 'Mulai jelajah'
    if (d) { $('start0').hidden = false; $('start0').onclick = () => { pulihkan(awalan); G.awal = 0; kapalLaut(); begin() } } requestAnimationFrame(loop)
  }
  const hot = window.claude && window.claude.hot
  if (hot && hot.snapshot) hot.snapshot(rekam)
  const go0 = d => boot(d).catch(() => { $('start').textContent = 'Truk gagal dimuat'; $('ctext').textContent = 'Bentuk truk tidak bisa diambil. Muat ulang halaman ini.' })
  hot && hot.ready ? hot.ready(go0) : go0(hot && hot.data)
  // Untuk menguji: menjalankan waktu dengan tangan.
  window.uji = { rekam, pulihkan, jeda: dijeda, petaKecil, sasaran, mulaiCerita, tamatCerita, isiSolar, PR, RN, ganti, mandi, danau1, danau2, naikPerahu, masukAir, wuduLuar, sholatLuar, sholatDalam, get walk() { return walk }, get face() { return face }, act2, turunKabin, kePintu, lorong, stroll, act, places, H, cam, renderer, scene, Cabin, goTo, board, G, S, T, World, keys, begin, park, enter, go, panel, respawn, manual() { hand = true }, run(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) { update(dt); look(dt) } }, draw }
}
