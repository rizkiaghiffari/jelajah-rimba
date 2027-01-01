// Tiga SPBU di Namlea: SPBU Namlea di Jl. Yos Sudarso, SPBU Simpang Lima di Jl. Jend. Ahmad Yani, dan SPBU Lala.
// Letak, arah kanopi, warna, pagar, dan lingkungannya mengikuti foto dan citra satelit Google Maps, tanpa lambang merek. Ukurannya diperkirakan.
const Spbu = (() => {
  const Q = Math.PI / 2, P0 = World.POM, PL = [P0.x, P0.zz, P0.a]
  const L1 = { x: P0.x, z: P0.zz, a: P0.a, t: P0.t, balik: (x, z) => { const p = x - PL[0], q = z - PL[1], c = Math.cos(PL[2]), s = Math.sin(PL[2]); return [p * c - q * s, p * s + q * c] } }
  // v mengarah ke jalan, tepi aspal di v = 15,5. Dua pulau pompa sejajar jalan: v = 2 dan v = -5. Lajur isi di v = 5,6 dan v = -1,5.
  const T = [['Namlea', L1], ['Simpang Lima', Kota.SPBU[0]], ['Lala', Kota.SPBU[1]]].map(([n, L], i) => { const y = World.base(L.x, L.z) + .03, s = { i, n, L, y }; s.titik = [[5.6, 2.62, 3.3], [-1.5, -4.38, -3.7]].map(([vj, vk, vs], j) => ({ s, j, y, a: L.a, jalur: L.t(0, vj), solar: L.t(-1.5, vk), bensin: L.t(1.5, vk), siap: L.t(0, vs), pinggir: L.t(-5.9, vs) })); return s })
  Pel.TITIK['-738'] = [...T[1].L.t(-13, 11), T[1].L.a + Q + .2]; Pel.TITIK['-739'] = [...T[2].L.t(-13, 11), T[2].L.a + Q + .2]
  const TITIK = T.flatMap(s => s.titik), PULAU = [2, -5], MERAH = '#c9302c', PUTIH = '#f1f2ee', ABU = '#85827a'
  const KANTOR = [[2, -15.6, 0], [2, -15.6, 0], [8.8, -15.6, 0]], TOTEM = [[17.6, 10.6], [17.6, 10.6], [-17.6, 10.6]]
  const kain = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, emissive: '#5a5a5a', emissiveMap: t }) }, huruf = (g, s, x, y, u, lebar = 9999) => { g.font = `700 ${u}px "Barlow Condensed","Arial Narrow",sans-serif`; g.fillText(s, x, y, lebar) }

  // Bentuk yang sama untuk ketiganya: kanopi, tiang, pulau, pompa.
  function kanopi() {
    const { box, cyl, geo } = Namlea.alat, M = World.M, l = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), vc = -1.5
    // Lis merah melebar ke atas, talang putih di bawahnya, langit-langit putih berpanel lampu.
    const sisi = (a, b, y0, y1, c) => { const p = (k, y) => [[-k[0], y, vc - k[1]], [k[0], y, vc - k[1]], [k[0], y, vc + k[1]], [-k[0], y, vc + k[1]]], A = p(a, y0), B = p(b, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; l.push([geo([A[i], B[i], B[j], A[i], B[j], A[j]]), c, M(0, 0, 0)]) } }
    sisi([6, 8.5], [6.55, 9.05], 5.62, 6.55, MERAH); sisi([5.96, 8.46], [6, 8.5], 5.4, 5.62, PUTIH); t(box(13.1, .06, 18.1), '#9da29e', 0, 6.5, vc); t(box(11.9, .08, 16.9), '#b9bcb6', 0, 5.44, vc)
    for (const v of PULAU) {
      // Pulau beton berujung bulat bertepi kuning.
      t(box(8.6, .2, 1.24), '#b9b6ab', 0, .08, v); for (const s of [-1, 1]) { t(cyl(.62, .2, 18), '#b9b6ab', s * 4.3, .08, v); t(box(8.6, .06, .03), '#e2b02c', 0, .15, v + s * .62) }
      for (const s of [-1, 1]) {
        t(cyl(.21, 5.4, 16), PUTIH, s * 4.05, 2.7, v); t(cyl(.25, .5, 16), '#d9dcd6', s * 4.05, .4, v); t(box(.62, 3.3, .5), PUTIH, s * 3.05, 1.8, v); t(box(.64, .34, .52), MERAH, s * 3.05, .36, v)
        for (const k of [-1, 1]) { t(box(.42, .62, .02), ['#3f8fbf', '#e8a13a'][(s + k + 2) / 2 % 2], s * 3.05, 2.35, v + k * .262); t(box(.42, .5, .02), '#f4f3ec', s * 3.05, 1.5, v + k * .262); t(box(.3, .06, .022), '#8d9398', s * 3.05, 1.6, v + k * .264) }
        // Patok merah putih dan drum pasir kuning di ujung pulau.
        for (let i = 0; i < 5; i++) t(cyl(.06, .19, 10), i % 2 ? PUTIH : MERAH, s * 5.15, .1 + i * .19, v); t(cyl(.06, .02, 10), MERAH, s * 5.15, 1.0, v)
      }
      t(cyl(.27, .72, 16), '#e6c12c', -3.75, .56, v + .02 + (v > 0 ? -.3 : .3)); t(cyl(.24, .02, 16), '#b89a63', -3.75, .92, v + (v > 0 ? -.28 : .32)); t(cyl(.09, .42, 10), '#c22b25', 3.72, .4, v + (v > 0 ? -.32 : .32)); t(box(.05, .1, .1), '#22262a', 3.72, .66, v + (v > 0 ? -.32 : .32))
      // Pompa: badan putih, dasar merah, layar, dan nosel tergantung di kedua sisi.
      for (const [u, c] of [[-1.5, '#3f7f4c'], [1.5, '#d9a32c']]) {
        t(box(1.05, .5, .62), MERAH, u, .43, v); t(box(1.03, 1.25, .6), PUTIH, u, 1.3, v); t(box(1.07, .16, .64), MERAH, u, 1.99, v); for (const k of [-1, 1]) {
          t(box(.62, .4, .02), '#1c2a30', u, 1.6, v + k * .305); for (let i = 0; i < 3; i++) t(box(.44, .06, .012), '#9fd6c0', u, 1.72 - i * .12, v + k * .32); t(box(.2, .16, .02), '#c9cecf', u + .36, 1.28, v + k * .305)
          for (const o of [-.27, .02]) { t(box(.13, .3, .05), '#2a3034', u + o, 1.12, v + k * .32); t(box(.05, .15, .08), c, u + o, 1.16, v + k * .37); t(cyl(.016, .17, 7), '#b9bfc0', u + o, 1.02, v + k * .39); const p = []; for (let i = 0; i <= 8; i++) { const q = i / 8; p.push(new THREE.Vector3(u + o + (.52 - o * 1) * q * (o < 0 ? -.45 : .6), 1.12 + .85 * q * q - 1.35 * q * (1 - q), v + k * (.4 + .1 * Math.sin(Math.PI * q)))) } l.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 14, .016, 5), '#1d1f20', M(0, 0, 0)]) } }
        // Rangka papan nama bahan bakar di atas pompa.
        for (const k of [-1, 1]) l.push([box(1.9, .5, .05), MERAH, M(u, 2.98, v + k * .3, 1, 1, 1, 0, k * -.12)]); t(box(1.86, .06, .62), '#a82722', u, 3.23, v); for (const s of [-1, 1]) t(cyl(.035, .75, 8), PUTIH, u + s * .42, 2.42, v)
      } }
    for (const v of [7.6, 3.9, .2, -3.2]) if (v > 6 || v < 3) for (const s of [-1, 1]) t(box(2.6, .012, .1), '#d9d4c2', s * 3.2, .008, v)
    return World.merge(l) }
  // Langit-langit putih dengan panel lampu; tetap terang karena menerima cahaya pantul.
  const langit = () => { const { box } = Namlea.alat, M = World.M, l = [[box(11.8, .03, 16.8), '#c9cbc6', M(0, 5.37, -1.5)]]; for (const v of [4.4, -1.5, -7.4]) for (const u of [-3, 3]) { l.push([box(2.3, .04, 1.7), '#a08f6c', M(u, 5.34, v)]); for (let i = 0; i < 5; i++) l.push([box(.09, .06, 1.7), '#ffffff', M(u - .9 + i * .45, 5.31, v)]) } return World.merge(l) }
  // Bangunan kantor kecil: kantor, toilet, dan mushola. Muka di v = 0.
  function kantor() {
    const { box, cyl } = Namlea.alat, M = World.M, l = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), W = 15, D = 4.6
    t(box(W + .8, .24, D + 2), '#c3bfb2', 0, -.02, -D / 2 + .7); t(box(W, 3.3, D), '#eeeee8', 0, 1.7, -D / 2); t(box(W + .04, .8, D + .04), MERAH, 0, .5, -D / 2); t(box(W + 1, .3, D + 2.4), '#b5b9b4', 0, 3.45, -D / 2 + .7); t(box(W + 1.06, .34, .1), MERAH, 0, 3.46, 1.92); for (const u of [-7.3, -2.5, 2.5, 7.3]) t(cyl(.1, 3.3, 10), PUTIH, u, 1.65, 1.6)
    const pintu = (u, c, w = .9) => { t(box(w + .14, 2.2, .06), '#d5d8d2', u, 1.2, .02); t(box(w, 2.08, .07), c, u, 1.16, .03); t(cyl(.025, .14, 7), '#c9ccca', u + w * .36, 1.15, .1) }, kaca = (u, w) => { t(box(w + .14, 1.2, .06), '#d5d8d2', u, 1.85, .02); t(box(w, 1.06, .07), '#33505c', u, 1.85, .03); t(box(.05, 1.06, .08), '#d5d8d2', u, 1.85, .035) }
    pintu(-5.2, '#33505c', 1.5); kaca(-6.7, 1); kaca(-3.4, 1.4); pintu(-.9, '#4f7f63'); kaca(.6, 1.2); pintu(3.6, '#5b7f9c', .8); pintu(4.9, '#5b7f9c', .8); pintu(6.3, '#7a5a42', .9); for (const u of [3.6, 4.9]) t(box(.5, .3, .07), '#33505c', u, 2.75, .02)
    t(box(1.6, .45, .5), '#8a5a34', -3.4, .32, .9); t(cyl(.2, .55, 12), '#2f7f5a', 1.9, .38, .6); t(cyl(.55, 1.3, 16), '#e07b2a', 5.4, 4.3, -3); t(cyl(.5, .12, 16), '#c9651c', 5.4, 5, -3)
    return World.merge(l) }

  function build(scene, W) {
    const { keep, solids, nanti } = W, { box, cyl, papan } = Namlea.alat, M = World.M, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#23221e' }), lampu = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#77766f' }); let B = null
    const rp = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.')
    for (const s of T) { const { L, i } = s, padat = (u, v, r) => { const [x, z] = L.t(u, v); solids.push({ x, z, r, s: 2 }) }, deret = (a, b, c, d, r = .35) => { const m = Math.ceil(Math.hypot(c - a, d - b) / .8); for (let k = 0; k <= m; k++) padat(a + (c - a) * k / m, b + (d - b) * k / m, r) }
      for (const v of PULAU) { deret(-4.6, v, 4.6, v, .5); for (const e of [-1, 1]) padat(e * 5.15, v, .14) }
      { const [ku, kv, kr] = KANTOR[i], c = Math.cos(kr), q = Math.sin(kr), k = (u, v) => padat(ku + u * c + v * q, kv - u * q + v * c, .75); for (let u = -7; u <= 7; u += 1.2) { k(u, -.7); k(u, -3.9) } for (const e of [-1, 1]) for (let v = -3.9; v < 0; v += 1.1) k(e * 6.8, v); Peta.bangun.push([...L.t(ku, kv - 2), L.a + kr, 15, 4.6]) } Peta.bangun.push([...L.t(0, -1.5), L.a, 12, 17])
      { const [u, v] = TOTEM[i]; padat(u, v, .9) } deret(-6.6, 13.7, 8, 13.7, .5); for (const e of [-1, 1]) deret(e * 17, 9, e * 17, -18, .32); deret(-17, -18, 17, -18, .32)
      nanti(L.x, L.z, 2, () => { if (!B) { B = { langit: langit(), atas: kanopi(), kantor: kantor() }
          B.solar = kain(512, 128, g => { g.fillStyle = MERAH; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; huruf(g, 'SOLAR', 256, 68, 92) }); B.bensin = kain(512, 128, g => { g.fillStyle = MERAH; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; huruf(g, 'BENSIN', 256, 68, 92) })
          B.totem = kain(256, 900, g => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 900); g.fillStyle = '#24458a'; huruf(g, 'SPBU', 128, 96, 92, 220); g.font = '600 34px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillText('bahan bakar', 128, 172); const R = [['SOLAR', rp(Uang.SOLAR)], ['BENSIN', rp(Uang.BENSIN)], ['AIR, ANGIN', ''], ['TOILET', ''], ['MUSHOLA', '']]; R.forEach(([a, b], k) => { const y = 214 + k * 112; g.fillStyle = MERAH; g.fillRect(0, y, 256, 106); g.fillStyle = '#fff'; huruf(g, a, 128, y + (b ? 32 : 54), b ? 44 : 50, 236); if (b) { g.fillStyle = '#ffe9a8'; huruf(g, 'Rp' + b, 128, y + 76, 46, 236) } }); g.fillStyle = MERAH; g.fillRect(0, 774, 256, 126) }) }
        const pasang = (g, m, u, y, v, r = 0, far = 260, b = false) => { const q = g.isMesh ? g : new THREE.Mesh(g, m), [x, z] = L.t(u, v); q.position.set(x, s.y + y, z); q.rotation.y = L.a + r; q.castShadow = b; q.receiveShadow = true; scene.add(keep(q, L.z, b, L.x - 22, L.x + 22)); W.chunks[W.chunks.length - 1].far = far; return q }
        pasang(B.langit, lampu, 0, 0, 0, 0, 200); pasang(B.atas, mat, 0, 0, 0, 0, 330, true); pasang(B.kantor, mat, KANTOR[i][0], 0, KANTOR[i][1], KANTOR[i][2], 260, true)
        for (const [m, u] of [[B.solar, -1.5], [B.bensin, 1.5]]) { const g = []; for (const v of PULAU) for (const k of [-1, 1]) { const p = new THREE.PlaneGeometry(1.8, .44); p.applyMatrix4(M(u, 2.985, v + k * .333, 1, 1, 1, k > 0 ? 0 : Math.PI, -.12)); g.push(p) } const n = g.length, pos = [], nor = [], uv = [], ix = []; g.forEach((p, k) => { pos.push(...p.attributes.position.array); nor.push(...p.attributes.normal.array); uv.push(...p.attributes.uv.array); ix.push(...[...p.index.array].map(e => e + k * 4)) }); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); pasang(G, m, 0, 0, 0, 0, 110) }
        { const p = papan('SPBU ' + s.n.toUpperCase(), 6.4, .66, MERAH, '#ffffff', ''); p.material.emissive.set('#555'); p.material.emissiveMap = p.material.map; pasang(p, null, 1.5, 6.08, 7.6, 0, 200) }
        { const [u, v] = TOTEM[i]; for (const k of [0, 1]) pasang(new THREE.PlaneGeometry(1.9, 6.7), B.totem, u + (k ? -.26 : .26), 4, v, k ? -Q : Q, 220) }
        const l = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), hitam = '#23272a', tanah = (u, v) => World.base(...L.t(u, v)) - s.y
        // Halaman beton dengan siar, jalur masuk dan keluar sampai tepi aspal.
        t(box(34, .1, 27), ABU, 0, -.05, -4.5); t(box(34.6, .1, 7.2), '#7c796f', 0, -.052, 12.2); for (let u = -12; u <= 12; u += 6) t(box(.04, .012, 26), '#6f6c64', u, .002, -4.6); for (let v = -15; v < 9; v += 6) t(box(33.6, .012, .04), '#6f6c64', 0, .002, v)
        for (const [u, d] of [[-12.6, 1], [12.6, -1]]) { t(box(.16, .012, 1.8), '#e9e6da', u, .006, 12); for (const e of [-1, 1]) t(box(.14, .012, .9), '#e9e6da', u + e * .26, .006, 12 - d * .62, 1, 1, 1, e * d * .75) }
        for (const [u, v] of [[-10, -10], [-8.6, -10], [-7.2, -10]]) { t(cyl(.42, .03, 18), '#8d3a34', u, .015, v); t(cyl(.3, .035, 18), '#5d6164', u, .016, v) } for (let k = 0; k < 3; k++) { t(cyl(.04, 3.4, 8), '#b9bfc0', -15.6 + k * .5, 1.7, -16.8); t(cyl(.07, .1, 8), MERAH, -15.6 + k * .5, 3.42, -16.8) }
        // Totem harga.
        { const [u, v] = TOTEM[i]; t(box(.5, 7.6, 2.05), '#f4f4f0', u, 3.75, v); t(box(.505, 5.2, 2.07), MERAH, u, 3.2, v); t(box(.9, .3, 2.5), '#c9c6bb', u, .1, v) }
        // Taman pemisah di tepi jalan: dinding pot rendah bergaris hitam putih, rumput, dan tanaman.
        { const a = -6.6, b = 8; t(box(b - a, .5, 2), '#6f8a3f', (a + b) / 2, .06, 13.7); for (let k = 0; k < Math.round((b - a) / .5); k++) for (const e of [-1, 1]) t(box(.5, i ? .42 : .62, .16), k % 2 ? '#f1f0ea' : '#26282a', a + .25 + k * .5, i ? .18 : .28, 13.7 + e * 1.02); for (const u of [a, b]) for (let k = 0; k < 4; k++) t(box(.16, i ? .42 : .62, .5), k % 2 ? '#26282a' : '#f1f0ea', u, i ? .18 : .28, 12.95 + k * .5)
          if (i == 0) { for (let u = a + .2; u < b; u += .17) t(box(.025, 1.15, .025), hitam, u, 1.12, 14.66); for (const y of [.66, 1.5, 1.72]) t(box(b - a, .05, .04), hitam, (a + b) / 2, y, 14.66); for (const u of [-3, 1.4, 5.6]) { t(cyl(.08, 1.4, 7), '#8b7a63', u, .9, 13.4); for (const [q, w, e] of [[-.3, 0, -.1], [.3, .06, .1], [0, .38, 0]]) t(...Nature.rimbun(.46, '#4f7f3a'), u + q, 1.65 + w, 13.4 + e) } }
          else if (i == 1) for (let k = 0; k < 13; k++) t(...Nature.rimbun(.42, k % 3 ? '#4f7f3a' : '#5f9444'), a + .9 + k * 1.05, .62, 13.7, 1, .9, 1)
          else for (let k = 0; k < 26; k++) t(...Nature.rimbun(.3 + .08 * (k % 3), ['#c9356e', '#d8506f', '#5a8840', '#4c7a38'][k * 7 % 4]), a + .6 + (k % 13) * 1.08, .5 + .16 * (k % 2), 13.25 + (k > 12 ? .85 : 0)) }
        // Pagar keliling. Lala: panel biru muda bertiang biru tua. Dua lainnya: pagar besi hitam di atas pasangan rendah.
        const pagar = (a, b, c, d) => { const R = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(R / 3)), r = Math.atan2(c - a, d - b); for (let k = 0; k <= n; k++) { const u = a + (c - a) * k / n, v = b + (d - b) * k / n, y = Math.min(0, tanah(u, v)); t(box(.26, 2.5 - y, .26), i == 2 ? '#3f6f9c' : '#c9c6bb', u, (2.5 + y) / 2 - .1, v); if (k == n) break; const m = [u + (c - a) / n / 2, v + (d - b) / n / 2], q = R / n; if (i == 2) { t(box(.12, 2, q), '#c6d9e2', m[0], 1, m[1], 1, 1, 1, r); t(box(.2, .12, q), '#3f6f9c', m[0], 2.06, m[1], 1, 1, 1, r); t(box(.16, .4 - y, q), '#5f7f95', m[0], .1 + y / 2, m[1], 1, 1, 1, r) } else { t(box(.18, .7 - y, q), i ? '#d9d2bd' : '#e6e4da', m[0], .3 + y / 2, m[1], 1, 1, 1, r); for (const h of [.8, 1.5, 2.1]) t(box(.05, .05, q), hitam, m[0], h, m[1], 1, 1, 1, r); const j = Math.floor(q / .22); for (let e = 0; e < j; e++) { const w = (e + .5) / j - .5; t(box(.028, 1.45, .028), hitam, m[0] + Math.sin(r) * q * w, 1.42, m[1] + Math.cos(r) * q * w) } } } }
        pagar(-17, 9, -17, -18); pagar(-17, -18, 17, -18); pagar(17, -18, 17, 9)
        // Gerbang besi dorong yang terbuka, menepi ke pagar samping.
        for (const e of [-1, 1]) { const u = e * 16.4; for (const y of [.3, 1.05, 1.75]) t(box(.05, .07, 5.6), hitam, u, y, 6); for (let k = 0; k < 20; k++) t(box(.03, 1.5, .03), hitam, u, 1.02, 3.3 + k * .285); for (const v of [3.4, 8.6]) t(cyl(.09, .06, 10).rotateZ(Q), '#5d6164', u, .1, v) }
        // Pos air dan angin.
        t(box(.8, 1.5, .5), MERAH, -16.2, .75, -14.6); t(box(.5, .5, .06), PUTIH, -16.2, 1.1, -14.33); t(new THREE.TorusGeometry(.2, .03, 6, 16), '#1d1f20', -16.2, .55, -14.3); t(box(.6, .9, .5), '#2f7f5a', -16.2, .45, -15.6)
        if (i == 0) { // Truk tangki tanpa merek yang sedang menurunkan solar.
          const u = -12.6, v = -13; t(box(6.4, .3, 2.1), '#2a2d30', u + .4, .95, v); t(cyl(1.02, 5, 22).rotateZ(Q), '#eceeea', u + 1, 2.1, v); t(box(5.05, .3, 2.08), MERAH, u + 1, 1.9, v, 1, 1, 1); for (const e of [-1.5, 1, 3.5]) t(cyl(1.05, .08, 22).rotateZ(Q), '#c9cecf', u + e, 2.1, v); t(box(1.7, 1.9, 2.1), '#c8352c', u - 2.6, 1.75, v); t(box(.1, .8, 1.8), '#22303a', u - 3.45, 2.1, v); for (const e of [-1, 1]) t(box(.9, .7, .06), '#22303a', u - 2.6, 2.15, v + e * 1.05); for (const x of [-2.5, 1.6, 2.8]) for (const e of [-1, 1]) t(cyl(.48, .3, 16).rotateX(Q), '#1b1d1f', u + x, .48, v + e * .92) }
        pasang(World.merge(l), mat, 0, 0, 0, 0, 300, true) })
      if (i == 0) for (const u of [-15.2, -12.6, -10]) padat(u, -13, 1.25); padat(-16.2, -14.9, .8); for (const e of [-1, 1]) deret(e * 16.4, 3.4, e * 16.4, 8.6, .25)
      // Kendaraan warga yang menunggu di tepi halaman, tidak menghalangi lajur isi.
      const Z = [[], [[13.6, -9.4, 0, 'mpvKecil', '#e9e9e6'], [10.6, -9.4, 0, 'pikap', '#23272b'], [-13.4, -12, 0, 'mpvKecil', '#6b1f22']], []][i]; for (const [u, v, r, k, c] of Z) { const [x, z] = L.t(u, v); Mobil.taruh(x, s.y, z, L.a + r, k, c); for (const e of [-1.1, 1.1]) padat(u, v + e, .95) }
      for (const [u, v] of [[[15.2, -9.4], [15.2, -10.5], [15.2, -11.6]], [[-15.2, -7], [-15.2, -8.1]], [[-15.2, -10.4], [-15.2, -11.5]]][i]) { const [x, z] = L.t(u, v); Mobil.motor(x, s.y, z, L.a + (u > 0 ? Q : -Q)); padat(u, v, .45) } }
  }
  return { T, TITIK, build }
})()
