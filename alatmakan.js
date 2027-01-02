/* Gerakan memakai sendok, garpu, dan sedotan. Dihitung di kerangka badan: x ke kiri, y ke atas, z ke depan.
   Sendok menyerok dari sisi tangan, diratakan, dibawa datar, masuk mulut dari depan, lalu ditarik keluar kosong. Garpu di tangan kiri mendorong makanan ke sendok. */
const AlatMakan = (() => {
  const { sin, cos, min, max, PI } = Math, sm = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), cl = (v, a, b) => min(b, max(a, v))
  const LAMA = 3.7, D = PI / 180, arah = (th, ph) => [sin(th) * cos(ph), sin(ph), cos(th) * cos(ph)], pangkal = (ujung, d, k) => ujung.map((v, i) => v - d[i] * .1 * k)
  // u: 0 sampai 1 dalam satu suapan. isi: makanan di piring, mulut: letak bibir, k: ukuran badan.
  const suap = (u, { isi, mulut, k = 1, t = 0, kuah = 0 }) => {
    const turun = sm(0, .09, u) * (1 - sm(.27, .37, u)), serok = sm(.09, .24, u), m = sm(.33, .53, u) * (1 - sm(.7, .93, u)), masuk = sm(.5, .575, u) * (1 - sm(.615, .69, u)), keluar = sm(.6, .67, u) * (1 - sm(.72, .85, u)), kunyah = sm(.72, .8, u) * (1 - sm(.96, 1, u)), balik = sm(.9, 1, u), s1 = serok * (1 - balik)
    const P = [isi[0] - .032 + .036 * s1, isi[1] + .004 + (.042 + .03 * kuah) * (1 - turun) - .006 * sin(PI * serok) * turun, isi[2] - .012 + .016 * s1], M = [mulut[0], mulut[1] - .003 + .007 * keluar, mulut[2] + (.026 - .024 * masuk) * k], R = mix(P, M, m); R[1] += .022 * sin(PI * m) * k; R[2] += .012 * sin(PI * m) * k
    const th = (52 + 76 * m) * D, ph = (-(kuah ? 50 : 40) * turun * (1 - .55 * serok) - (kuah ? 12 : 7) * (1 - m) - 11 * keluar - 3 * m) * D, dR = arah(th, ph)
    const dorong = turun * sm(.08, .15, u), G = [isi[0] + .052 - .03 * s1 * dorong, isi[1] + .008 + .03 * (1 - dorong) + .002 * sin(t * 1.7), isi[2] + .012 - .008 * s1], dL = arah(-50 * D, (-44 + 16 * (1 - dorong)) * D)
    return { R, dR, gR: pangkal(R, dR, k), L: G, dL, gL: pangkal(G, dL, k), muat: sm(.13, .24, u) * (1 - sm(.6, .615, u)), cx: .12 + .05 * turun + .05 * m, hx: .2 - .09 * m + .035 * kunyah * sin(t * 8.6) * .5, hw: .05 * sin(t * .9) * kunyah, sR: .34 * m } }
  // Letak sendok dan garpu saat ditaruh di tepi piring. pusat: tengah piring.
  const diPiring = (pusat, k = 1, kuah = 0) => { const y = kuah ? .064 : .022, R = [pusat[0] - .03, pusat[1] + (kuah ? .03 : .02), pusat[2] + .004], L = [pusat[0] + .034, pusat[1] + (kuah ? .034 : .02), pusat[2] + .004], a = [pusat[0] - .083, pusat[1] + y, pusat[2] - .07], b = [pusat[0] + .083, pusat[1] + y, pusat[2] - .07], n = (p, q) => { const d = p.map((v, i) => v - q[i]), l = Math.hypot(...d); return d.map(v => v / l) }, dR = n(R, a), dL = n(L, b); const r = { R, L, dR, dL, muat: 0, cx: .16, hx: .24, hw: 0, sR: 0 }; r.gR = pangkal(R, dR, k); r.gL = pangkal(L, dL, k); return r }
  const campur = (a, b, t, k = 1) => { const r = {}; for (const n of ['R', 'L']) { r[n] = mix(a[n], b[n], t); const d = mix(a['d' + n], b['d' + n], t), l = Math.hypot(...d) || 1; r['d' + n] = d.map(v => v / l); r['g' + n] = pangkal(r[n], r['d' + n], k) } for (const n of ['muat', 'cx', 'hx', 'hw', 'sR']) r[n] = a[n] + (b[n] - a[n]) * t; return r }
  // Jadi masukan untuk sikap 'kerja'.
  const kerja = (q, duduk = true) => ({ duduk, cepat: true, L: q.gL, R: q.gR, dL: q.dL, dR: q.dR, jL: [-.45, .82, .33], jR: [.5, .8, .2], gL: .93, gR: .93, cx: q.cx, hx: q.hx, hw: q.hw, sR: q.sR, alat: 'sendok garpu', ujung: { sendok: q.R, garpu: q.L }, suap: q.muat })

  // ---- Sedotan: batangnya berayun di mulut gelas dan ujungnya selalu mengejar bibir.
  const V = new THREE.Vector3(), W = new THREE.Vector3(), ATAS = new THREE.Vector3(0, 1, 0)
  const pasangSedotan = (o, dasar, warna, panjang, miring = -.2, r = .0036) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, panjang, 9).translate(0, panjang / 2, 0), new THREE.MeshLambertMaterial({ color: warna })); m.castShadow = true; g.add(m); g.position.set(...dasar); g.rotation.z = miring; g.userData = { l: panjang, q0: g.quaternion.clone(), c0: new THREE.Color(warna), m }; o.add(g); o.sedot = g; return g }
  // Letak ujung sedotan terhadap bendanya, kalau batangnya condong ke arah pemain sebesar c radian.
  const ujungSedotan = (o, c) => { const g = o.sedot, l = g.userData.l; return [g.position.x, g.position.y + l * cos(c), g.position.z - l * sin(c)].map((v, i) => v * o.scale.getComponent(i)) }
  const arahkan = (o, bibir, s, isap = 0, warna) => { const g = o.sedot; if (!g) return; const d = g.userData; o.updateMatrixWorld(true); V.copy(bibir); o.worldToLocal(V).sub(g.position); W.set(0, 1, 0).applyQuaternion(d.q0); const l = V.length(), t = V.multiplyScalar(1 / (l || 1)); W.lerp(t, s).normalize(); g.quaternion.setFromUnitVectors(ATAS, W); g.scale.y = 1 + (cl(l / d.l, .82, 1.22) - 1) * s; d.m.material.color.copy(d.c0); if (isap > 0 && warna) d.m.material.color.lerp(W2.set(warna), .6 * isap) }, W2 = new THREE.Color()
  // Satu kali menyedot. s: gelas terangkat ke mulut, isap: sedang menyedot.
  const hisap = u => { const s = sm(.1, .3, u) * (1 - sm(.78, .95, u)), a = sm(.33, .38, u) * (1 - sm(.7, .74, u)); return { s, isap: a * (.72 + .28 * sin(u * 34)), jari: sm(.16, .31, u) * (1 - sm(.76, .88, u)), telan: sm(.74, .78, u) * (1 - sm(.84, .9, u)) } }
  return { LAMA, suap, diPiring, campur, kerja, pasangSedotan, ujungSedotan, arahkan, hisap, mix, sm }
})()
