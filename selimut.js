// Selimut kasur: selembar kain yang selalu ada di kasurnya. Bisa dilipat ke arah kaki, lalu ditarik menutupi badan Ray, dan dirapikan lagi.
// Rangka: titik asal di tepi kaki, setinggi muka kasur; +z ke arah bantal, +x ke samping.
const Selimut = (() => {
  const { abs, max, min, sin, sign } = Math, sm = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
  // L: panjang, W: lebar, dekat: sisi Ray (1 atau -1), jatuh: juntai di sisi itu, kaki: jarak telapak kaki Ray dari tepi, badan: letak Ray ke samping, buka: sejauh apa kainnya terlipat.
  const buat = ({ L, W, dekat = 1, jatuh = 0, kaki = .8, badan: badan0 = 0, rapat = false, buka = .72, dasar = '#d99a26', garis = '#b87a18', lebar = .045, tiap = .3 }) => {
    const nu = 30, nv = 46, T = W + jatuh, P = new Float32Array((nu + 1) * (nv + 1) * 3), U = [], ix = [], g = new THREE.BufferGeometry()
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { U.push(i / nu, j / nv); if (i && j) { const w = nu + 1, t = j * w + i; ix.push(t - w - 1, t - 1, t - w, t - w, t - 1, t) } }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(ix)
    const c = document.createElement('canvas'); c.width = 64; c.height = 512; const k = c.getContext('2d'); k.fillStyle = dasar; k.fillRect(0, 0, 64, 512); k.fillStyle = garis; for (let z = tiap * .5; z < L; z += tiap) k.fillRect(0, 512 * (1 - z / L), 64, 512 * lebar / L); k.fillRect(0, 0, 64, 9); k.globalAlpha = .06; for (let i = 0; i < 900; i++) { k.fillStyle = i % 2 ? '#000' : '#fff'; k.fillRect(Math.random() * 64, Math.random() * 512, 2, 2) }
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false
    const s = { buka: 0, badan: 0, tarik: 0 }, mau = { buka: 0, badan: 0, tarik: 0 }; let lalu = ''
    // Gundukan badan di bawah kain: telapak kaki, betis, paha, lalu perut dan dada.
    const gunduk = (x, z) => { const S = Selimut.skala, badan = badan0 - (rapat ? Selimut.geser : 0), d = (z - kaki + (S - 1) * .86) / S, h = d < -.12 || d > .95 ? 0 : .255 * sm(-.12, .02, d) * (1 - .16 * sm(.08, .2, d) + .4 * sm(.16, .36, d) - (.16 + .4 * max(0, S - 1.157)) * sm(.6, .86, d)), w = .19 + .08 * sm(.12, .34, d); return s.badan * h * S / (1 + ((x - badan) / w / S) ** 6) }
    const tepi = x => { const n = sm(-.5, .32, x * dekat / W); return L - s.buka * buka * (.2 + .8 * n) }
    const bentuk = () => { const kk = [s.buka, s.badan, s.tarik, Selimut.skala, Selimut.geser].map(v => v.toFixed(3)).join(); if (kk == lalu) return; lalu = kk
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const l = L * j / nv; let x = -W / 2 + T * i / nu, y = .012, z = l; if (dekat < 0) x = W / 2 - T * i / nu; const X = min(W / 2, abs(x)) * sign(x || 1), lb = max(0, abs(x) - W / 2), E = tepi(X), d = l - E; if (d > 0) { z = E - max(0, d - .035); y += .042 * sm(0, .05, d) } z = max(.02 + .02 * sm(.04, 0, z), z)
        y += gunduk(X, z + s.tarik) + .004 * sin(X * 21 + z * 9) * (.4 + s.badan) + .003 * sin(z * 37 - X * 11); if (lb > 0) { const r = min(1, lb / .03); x = X + sign(x) * (.012 + .016 * r); y = y * (1 - r) + (.012 - lb) * r + (d > 0 ? .0 : 0) } const o = (j * (nu + 1) + i) * 3; P[o] = x; P[o + 1] = y; P[o + 2] = z + s.tarik }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals() }
    // Titik tepi kain di dekat Ray yang dipegang tangannya. n: geser ke samping.
    const pegang = (n = 0) => { m.updateWorldMatrix(true, false); const x = dekat * (W / 2 - .1) + n * 0, z = tepi(x) + s.tarik; return m.localToWorld(new THREE.Vector3(x, .03 + gunduk(x, z), z - .02)) }
    const tick = dt => { for (const n of ['buka', 'badan', 'tarik']) { const v = mau[n] - s[n], j = (n == 'buka' ? .72 : 1.4) * dt; s[n] = abs(v) <= j ? mau[n] : s[n] + sign(v) * j } bentuk() }
    bentuk(); return { mesh: m, s, mau, tick, bentuk, pegang, langsung(b = 0, d = 0) { s.buka = mau.buka = b; s.badan = mau.badan = d; s.tarik = mau.tarik = 0; bentuk() } } }
  return { buat, skala: 125 / 108, geser: 0 }
})()
