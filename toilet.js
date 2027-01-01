// Toilet pelanggan di setiap minimarket dan supermarket: bilik kecil di luar dinding belakang, dengan pintu dari dalam toko.
const Toilet = (() => {
  const PI = Math.PI, Q = PI / 2, LB = .8, TG = 2.05, LT = .1
  // du, dv: tengah ambang pintu di denah toko; b: arah masuk bilik. tb: setengah tebal dinding.
  const MART = { u: 5.99, v: -10.3, b: Q, tb: .13 }, SW = { u: 8.1, v: -23.99, b: PI, tb: .15 }
  const D = [...Indomart.T.map(({ i, L }) => ({ id: 'im' + i, L, ...MART })), { id: 'ion', L: Tempat.ION, ...SW }, ...Swalayan.T.map(({ id, L }) => ({ id, L, ...SW }))]
  // Titik dunia dari ambang: l ke kiri arah masuk, f ke dalam bilik.
  for (const d of D) { const s = Math.sin(d.b), c = Math.cos(d.b); d.a = d.L.a + d.b; d.uv = (l, f) => [d.u + l * c + f * s, d.v - l * s + f * c]; d.t = (l, f) => d.L.t(...d.uv(l, f)); d.y = d.L.y + LT; d.f = 0; d.ke = 0; [d.x, d.z] = d.t(0, 0) }
  const cari = id => D.find(d => d.id == id)
  // Dinding dengan lubang pintu. Dipakai bangunan toko saat menggambar dindingnya: panjang di sumbu u atau v.
  const dinding = (t, box, c, sumbu, tetap, tebal, a, b, y0, y1, p) => { const q = (m0, m1, h0, h1) => { if (m1 - m0 < .01 || h1 - h0 < .01) return; const P = m1 - m0, H = h1 - h0, m = (m0 + m1) / 2, h = (h0 + h1) / 2; sumbu == 'u' ? t(box(P, H, tebal), c, m, h, tetap) : t(box(tebal, H, P), c, tetap, h, m) }; q(a, p - LB / 2, y0, y1); q(p + LB / 2, b, y0, y1); q(p - LB / 2, p + LB / 2, LT + TG, y1); q(p - LB / 2, p + LB / 2, y0, LT) }
  // Gagang di sisi luar (sisi toko) atau dalam, titik dunia.
  const gagang = (d, dalam) => { const r = LB - .12, a = d.f * 1.5, k = (dalam ? 1 : -1) * .066, [X, Z] = d.t(LB / 2 - r * Math.cos(a) + k * Math.sin(a), d.tb - .03 + r * Math.sin(a) + k * Math.cos(a)); return [X, d.y + .98, Z] }
  function build(scene) {
    const M = World.M, box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#2c2a26' }), W = 1.6, P = 1.9, T = 2.55
    const l = [], t = (g, c, ...m) => l.push([g, c, M(...m)]), putih = '#eef0ec', z0 = 0
    // Kulit bilik, keramik, dan isinya: kloset duduk, bak air, ember dan gayung, cermin, serta gantungan baju.
    for (const s of [-1, 1]) { t(box(.1, T, P), putih, s * (W / 2 + .05), T / 2 - .1, P / 2); t(box(.012, 1.5, P - .1), '#a9cdd4', s * (W / 2 - .008), .75, P / 2) } t(box(W + .2, T, .1), putih, 0, T / 2 - .1, P + .05); t(box(W - .05, 1.5, .012), '#a9cdd4', 0, .75, P - .008); t(box(W + .3, .1, P + .3), '#8b918f', 0, T - .08, P / 2); t(box(W, .12, P), '#9aa3a2', 0, -.055, P / 2); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) t(box(.38, .004, .36), '#b4bcba', -.6 + i * .4, .007, .2 + k * .38)
    t(cy(.17, .11, .36, 18), '#ffffff', -.28, .18, 1.38, 1, 1, 1.15); t(new THREE.TorusGeometry(.16, .035, 8, 22).rotateX(Q), '#f4f6f6', -.28, .38, 1.36, 1, 1, 1.15); t(box(.38, .34, .17), '#ffffff', -.28, .56, 1.76); t(box(.4, .03, .19), '#f1f3f3', -.28, .745, 1.76); t(box(.34, .4, .03), '#f6f8f8', -.28, .6, 1.64, 1, 1, 1, 0, -.12)
    t(box(.56, .6, .56), '#a9cdd4', .5, .3, 1.6); t(box(.46, .02, .46), '#7fc0d4', .5, .59, 1.6); t(cy(.13, .1, .24), '#3f7fc8', .5, .12, 1.12); t(cy(.06, .05, .09, 10), '#e85a8a', .42, .64, 1.45); t(box(.02, .02, .2), '#e85a8a', .42, .66, 1.3); t(cy(.015, .015, .14, 7).rotateX(Q), '#aab2b6', .5, .85, 1.82)
    t(box(.4, .5, .015), '#cfe0e6', .0, 1.5, P - .02); t(box(.5, .05, .03), '#8a6a45', -.79, 1.55, .8, 1, 1, 1, Q); for (const z of [.65, .95]) t(cy(.012, .012, .08, 6).rotateZ(Q), '#aab2b6', -.75, 1.53, z); t(box(.5, .05, .1), '#fffdf2', 0, T - .17, P / 2)
    // Kusen di dinding toko.
    for (const s of [-1, 1]) t(box(.07, TG, .3), '#6d7c84', s * (LB / 2 + .03), TG / 2, 0); t(box(LB + .13, .07, .3), '#6d7c84', 0, TG + .03, 0)
    const bilik = World.merge(l), dl = [[box(LB - .03, TG - .03, .04), '#5f8fa3', M(-(LB - .03) / 2 - .005, TG / 2, 0)], [box(LB - .2, .5, .05), '#7ba7b8', M(-LB / 2, .42, 0)], [box(LB - .2, .7, .05), '#7ba7b8', M(-LB / 2, 1.5, 0)]]; for (const s of [-1, 1]) dl.push([box(.05, .16, .012), '#c9ced1', M(-LB + .1, .98, s * .026)], [cy(.01, .01, .05, 7).rotateX(Q), '#c9ced1', M(-LB + .1, .98, s * .045)], [box(.13, .018, .018), '#c9ced1', M(-LB + .15, .98, s * .066)])
    const daun = World.merge(dl)
    for (const d of D) { const g = d.g = new THREE.Group(); g.position.set(d.x, d.y, d.z); g.rotation.y = d.a; const m = new THREE.Mesh(bilik, mt); m.position.z = .0; m.castShadow = m.receiveShadow = true; g.add(m); const e = d.daun = new THREE.Group(); e.position.set(LB / 2, 0, d.tb - .03); const q = new THREE.Mesh(daun, mt); q.castShadow = true; e.add(q); g.add(e)
      const p = Namlea.alat.papan('TOILET', .62, .2, '#1f5f7f', '#ffffff', ''); p.position.set(0, TG + .2, -d.tb - .03); p.rotation.y = PI; p.material.emissive && p.material.emissive.set('#555'); g.add(p); g.visible = false; scene.add(g)
      for (const [a, f] of [[-.8, .5], [-.8, 1.4], [.8, .5], [.8, 1.4], [0, 1.9]]) { const [x, z] = d.t(a, f + .1); World.solids.push({ x, z, r: .45, s: 2 }) } } }
  const tick = (dt, c) => { for (const d of D) { if (!d.g) return; d.g.visible = Math.hypot(d.x - c.x, d.z - c.z) < 60; d.daun.rotation.y = d.f * 1.5 } }
  return { D, LB, TG, MART, SW, cari, dinding, gagang, build, tick }
})()
