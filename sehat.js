/* Kebutuhan badan pemain: kenyang, cairan, buang air kecil dan besar, napas saat berlari, dan kesehatan umum.
   Ukuran sehari: makan 2 kali, minum 2 liter, buang air kecil 4 kali, buang air besar 1 kali. Makanan dan minuman yang kurang sehat boleh, asal tidak berlebihan. */
const Sehat = (() => {
  const { min, max, floor, abs } = Math, cl = (v, a = 0, b = 100) => v < a ? a : v > b ? b : v
  const TARGET = { makan: 2, ml: 2000, pipis: 4, bab: 1 }, BATAS = 3, SAKIT = 35
  const baru = () => ({ kenyang: 78, minum: 74, pipis: 22, bab: 34, umum: 92, napas: 100, lelah: 0, junk: 0, h: { d: null, makan: 0, ml: 0, pipis: 0, bab: 0 }, lalu: null, ingat: {} })
  // [kenyang, minum dalam ml, kurang sehat]. Nilai kurang sehat di bawah nol berarti menyehatkan.
  const ISI = {
    air: [0, 600, 0], teh: [3, 250, .5], susu: [12, 250, -.3], jus: [7, 250, .1], jusjeruk: [7, 250, .1], jusmangga: [8, 250, .1], jusapel: [7, 250, .1], jussirsak: [8, 250, .1], isotonik: [3, 500, .3], yoghurt: [12, 180, -.3], soda: [4, 330, 1], kantin: [4, 330, 1], kopisusu: [6, 220, .7], tumbler: [0, 350, 0],
    roti: [24, 0, 0], biskuit: [15, 0, .4], wafer: [12, 0, .8], keripik: [15, 0, 1], kacang: [15, 0, .4], cokelat: [12, 0, .8],
    // Kafe, warung, dan sarapan.
    'm-goreng': [58, 0, .3], 'm-pisang': [30, 0, .5], 'm-roti': [32, 0, .3], 'm-kentang': [32, 0, 1], 'm-mi': [50, 0, .8], 'm-mikuah': [50, 150, .7], 'm-rujak': [26, 60, -.4], 'm-ikan': [62, 0, -.3], 'm-ayam': [60, 0, .3], 'm-udang': [56, 0, .1], 'm-selai': [34, 0, .2], 'm-meses': [34, 0, .4],
    'g-air': [0, 300, 0], 'g-teh': [2, 280, .3], 'g-tehpanas': [2, 280, .3], 'g-esteh': [3, 320, .5], 'g-kopisusu': [5, 260, .5], 'g-cokelat': [8, 280, .6], 'g-alpukat': [14, 300, .2], 'g-kelapa': [5, 350, -.2], 'g-esjeruk': [4, 320, .3], 'g-guraka': [3, 260, 0], 'g-selasih': [4, 320, .4], 'g-selasihbiru': [4, 320, .4],
    // Kaki lima dan camilan.
    'j-kuah': [26, 120, .6], 'j-goreng': [26, 0, .9], 'j-pedas': [26, 0, .8], 'j-pisang': [22, 0, .5], 'j-kacang': [14, 0, .1], 'j-keripik': [14, 0, 1], 'j-roti': [22, 0, .3], 'j-telur': [16, 0, -.2], 'j-air': [0, 600, 0], 'j-teh': [3, 250, .5], 'j-sirup': [3, 280, .8], 'j-jeruk': [4, 300, .4], 'j-melon': [4, 300, .5], 'j-bulan': [24, 0, .9], 'j-perkedel': [10, 0, .4], 'j-kerupuk': [6, 0, .6], 'j-tusuk': [18, 0, .5], 'j-sate': [14, 0, 0], 'j-bakwan': [14, 0, .7], 'j-kelapa': [5, 350, -.2], 'j-jagung': [22, 0, -.1], 'j-susu': [10, 250, -.1], 'j-esteh': [3, 300, .5], 'j-durian': [12, 0, .1], 'j-langsat': [8, 40, -.2], 'j-rambutan': [8, 50, -.2], 'j-mangga': [9, 60, -.3], 'j-semangka': [8, 150, -.3], 'j-telurg': [14, 0, .4], 'j-topi1': [4, 120, .5], 'j-topi2': [4, 120, .5], 'j-topi3': [4, 120, .5], 'j-nasi': [58, 0, -.1], 'j-nasiayam': [60, 0, .1],
    // Masakan di campervan, menurut kelompoknya.
    'd-nasi': [32, 0, 0], 'd-lauk': [24, 0, 0], 'd-sambal': [3, 0, 0], 'd-sayur': [16, 60, -.5], 'd-buah': [14, 60, -.5], 'd-minum': [2, 300, 0] }
  const hari = jam => floor(jam / 1440)
  const S0 = s => { const b = baru(), d = s || {}; return { ...b, ...d, h: { ...b.h, ...(d.h || {}) }, ingat: {} } }
  // dm: menit permainan yang berlalu. tidur: kebutuhan berjalan separuh, dan tidak pernah sampai parah begitu bangun.
  const maju = (s, jam, dm, tidur) => {
    const d = hari(jam); if (s.h.d == null) s.h.d = d
    if (d != s.h.d) { const q = s.h, n = d - s.h.d; if (n == 1 && !q.awal) { const k = []; if (q.makan < 2) k.push('makan'); if (q.ml < 1500) k.push('minum'); if (q.pipis < 2) k.push('buang air kecil'); s.umum = cl(s.umum - 3 * k.length + (k.length ? 0 : 3)); s.lalu = { ...q, kurang: k } } else s.lalu = null; s.h = { d, makan: 0, ml: 0, pipis: 0, bab: 0 } }
    if (dm <= 0) return; if (dm > 600) dm = 600; const t = tidur || dm > 20, u = dm / 60 * (t ? .5 : 1), lt = (k, v, b) => { s[k] = t ? v < b ? min(s[k], b) : v : cl(v) }, la = (k, v, b) => { s[k] = t ? v > b ? max(s[k], b) : v : cl(v) }
    lt('kenyang', s.kenyang - 4.6 * u, 26); lt('minum', s.minum - 6.4 * u, 27); la('pipis', s.pipis + 8.5 * u, 84); la('bab', s.bab + 1.5 * u, 84); s.junk = max(0, s.junk - 3 * dm / 1440)
    let r = 0; if (s.kenyang < 18) r -= 1.6; if (s.minum < 18) r -= 2; if (s.pipis > 95) r -= 1.5; if (s.bab > 95) r -= 1; if (s.junk > BATAS + 1) r -= .7; if (!r && s.junk <= BATAS) r = s.umum < SAKIT ? 0 : .7; s.umum = cl(s.umum + r * dm / 60) }
  const KENYANG = 30 // mulai dihitung satu kali makan
  // Makan atau minum. l: satu nama atau beberapa nama sekaligus (satu kali makan).
  const makan = (s, l) => { l = [].concat(l).filter(k => ISI[k]); let k = 0, ml = 0, j = 0; for (const n of l) { const q = ISI[n]; k += q[0]; ml += q[1]; j += q[2] } s.kenyang = cl(s.kenyang + k); s.minum = cl(s.minum + ml * .067); s.pipis = cl(s.pipis + ml * .055); s.bab = cl(s.bab + k * .42); s.h.ml += ml; if (k >= KENYANG) s.h.makan++
    const a = s.junk; s.junk = max(0, s.junk + j); let parah = 0; if (j > 0 && s.junk > BATAS) { parah = min(j, s.junk - BATAS) * 7; s.umum = cl(s.umum - parah) } else if (j < 0) s.umum = cl(s.umum - j * 3); return { k, ml, j, parah, lewat: a <= BATAS && s.junk > BATAS } }
  const buang = s => { const b = s.bab > 48, p = s.pipis > 12; if (p) { s.h.pipis++; s.pipis = 3 } if (b) { s.h.bab++; s.bab = 4 } return b ? 'besar' : p ? 'kecil' : '' }
  const obat = s => { s.umum = max(s.umum, 78); s.junk = min(s.junk, 1); s.kenyang = max(s.kenyang, 35); s.minum = max(s.minum, 45) }
  // Kemampuan badan 0,3 sampai 1: memengaruhi lama berlari dan langkahnya.
  const daya = s => cl(.35 + .65 * min(1, s.kenyang / 45, s.minum / 45), 0, 1) * (s.umum < SAKIT ? .45 : s.umum < 60 ? .75 : 1)
  // Yang paling mengganggu saat ini: [nama, kuat 0 sampai 1].
  const keluhan = s => { const l = [['sakit', s.umum < SAKIT ? .5 + (SAKIT - s.umum) / 50 : 0], ['bab', (s.bab - 80) / 20], ['pipis', (s.pipis - 78) / 22], ['haus', (25 - s.minum) / 25], ['lapar', (25 - s.kenyang) / 25]].filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]); return l.length ? [l[0][0], min(1, .35 + l[0][1] * .65)] : null }
  // Lari: usia dalam bulan. Mengembalikan lama berlari dalam detik untuk napas penuh.
  const lama = (s, usia) => (15 + 12 * cl((usia - 60) / 150, 0, 1)) * (.45 + .55 * daya(s))
  const napas = (s, dt, lari, jalan, usia) => { if (lari) { s.napas = max(0, s.napas - 100 * dt / lama(s, usia)); s.kenyang = cl(s.kenyang - .05 * dt); s.minum = cl(s.minum - .09 * dt); if (s.napas <= 0) s.lelah = 1 } else { s.napas = min(100, s.napas + dt * 100 / (jalan ? 42 : 20) * (.5 + .5 * daya(s))); if (s.napas > 38) s.lelah = 0 } }
  const nilai = s => ({ kenyang: [s.kenyang, s.kenyang < 25 ? 2 : s.kenyang < 45 ? 1 : 0], minum: [s.minum, s.minum < 25 ? 2 : s.minum < 45 ? 1 : 0], pipis: [s.pipis, s.pipis > 78 ? 2 : s.pipis > 60 ? 1 : 0], bab: [s.bab, s.bab > 80 ? 2 : s.bab > 62 ? 1 : 0], napas: [s.napas, s.lelah ? 2 : s.napas < 35 ? 1 : 0], umum: [s.umum, s.umum < SAKIT ? 2 : s.umum < 60 ? 1 : 0] })
  const pangan = s => s.junk <= BATAS * .5 ? ['Makanan dan minumannya sehat.', 0] : s.junk <= BATAS ? ['Jajanan manis dan gorengan sudah cukup untuk hari ini.', 1] : ['Terlalu banyak jajanan kurang sehat. Perbanyak air putih, sayur, dan buah.', 2]
  return { TARGET, BATAS, SAKIT, ISI, baru, S0, maju, makan, buang, obat, daya, keluhan, napas, lama, nilai, pangan }
})()
