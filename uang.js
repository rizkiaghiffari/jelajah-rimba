// Uang Ray: harga barang, harga jual ikan, dan tulisan rupiah. Saldonya disimpan di G.uang pada play.js.
const Uang = (() => {
  const rp = n => (n < 0 ? '-' : '') + 'Rp' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.'), rb = n => n >= 1e6 ? `${String(n / 1e6).replace('.', ',')}jt` : `${String(n / 1e3).replace('.', ',')}rb`
  const KAMAR = 300000, SOLAR = 6800, BENSIN = 10000, BBM = { solar: [['Biosolar', 6800, 0, 'Tenaga biasa'], ['Dexlite', 24200, .55, 'Tarikan lebih kuat dan lebih irit'], ['Pertamina Dex', 25750, 1, 'Paling bertenaga dan paling irit']], bensin: [['Pertalite', 10000, 0, 'Tenaga biasa'], ['Pertamax', 16300, .55, 'Tarikan lebih kuat dan lebih irit'], ['Pertamax Turbo', 20000, 1, 'Paling bertenaga dan paling irit']] }, TANGKI = 120, BELANJA = 700000
  // Kiriman papa: 3 malam di Tectona, 2 kali tangki penuh, dan belanja dapur seminggu, dibulatkan ke atas.
  const KIRIMAN = Math.ceil((3 * KAMAR + 2 * TANGKI * SOLAR + BELANJA) / 50000) * 50000
  const ION = { tomat: 8, wortel: 8, jagung: 6, kangkung: 5, bayam: 5, terong: 7, pisang: 15, jeruk: 15, mangga: 15, ikan: 30, ayam: 35, telur: 15, tempe: 8, susu: 10, jus: 12, roti: 18, kentang: 12, kol: 10, apel: 25, anggur: 30, udang: 45, sosis: 20, tahu: 6, mi: 4, yoghurt: 10, air: 4, teh: 5, biskuit: 9, wafer: 8, keripik: 12, kacang: 8, cokelat: 14, jusjeruk: 12, jusmangga: 12, jusapel: 13, jussirsak: 13, soda: 8, kantin: 8, isotonik: 8, kopisusu: 10, kecap: 14, saus: 12, sambal: 13, garam: 4, merica: 9, penyedap: 6, bumbunasgor: 3, bumburendang: 7, bumbusoto: 6, santan: 6, beras: 78, minyak: 20, gula: 19, tepung: 14, mentega: 10, sarden: 13, kornet: 26, jagungkaleng: 17, buahkaleng: 28, kopi: 16, tehcelup: 9, sirup: 24, sabun: 5, sampo: 24, odol: 13, tisu: 12, deterjen: 23, ...Object.fromEntries(Busana.JUAL.map(k => [k, Busana.D[k].h])) }
  // Indomart: pilihannya sedikit, harganya sedikit di atas Ion Market.
  const MART = { roti: 19, susu: 11, jus: 13, telur: 17, pisang: 17, jeruk: 17, apel: 27, mi: 4.5, yoghurt: 11, air: 4.5, teh: 5.5, biskuit: 10, wafer: 9, keripik: 13, kacang: 9, cokelat: 15, jusjeruk: 13, jusmangga: 13, jusapel: 14, jussirsak: 14, soda: 9, kantin: 9, isotonik: 9, kopisusu: 11, kecap: 15, saus: 13, sambal: 14, garam: 4.5, merica: 10, penyedap: 6.5, bumbunasgor: 3.5, bumburendang: 8, bumbusoto: 6.5, santan: 6.5, beras: 79, minyak: 21, gula: 20, tepung: 15, mentega: 11, sarden: 14, kornet: 27, jagungkaleng: 18, buahkaleng: 29, kopi: 17, tehcelup: 10, sirup: 25, sabun: 5.5, sampo: 25, odol: 14, tisu: 13, deterjen: 24 }
  const PASAR = { tomat: 6, jagung: 5, kangkung: 4, bayam: 4, terong: 5, pisang: 12, jeruk: 12, mangga: 12, ikan: 25, ayam: 32, telur: 12, tempe: 6 }
  const MENU = {
    kopi: { roti: 18, pisang: 15, goreng: 25, cokelat: 18, kopisusu: 18, esteh: 8, alpukat: 18 },
    citra: { ikan: 40, ayam: 30, udang: 40, mi: 25, esjeruk: 12, kelapa: 15, esteh: 7, tehpanas: 5 },
    timur: { rujak: 15, pisang: 15, goreng: 25, ikan: 35, selasih: 15, selasihbiru: 15, kelapa: 15, esteh: 7 },
    pmp: { pisang: 12, kentang: 15, roti: 12, mi: 15, mikuah: 15, guraka: 10, tehpanas: 5, kopisusu: 10, esteh: 6, esjeruk: 10, kelapa: 15 },
    pentol: { kuah: 10, goreng: 10, pedas: 10 }, camilan: { pisang: 5, kacang: 5, keripik: 10, roti: 8, telur: 4 }, minuman: { air: 5, teh: 6, sirup: 5, jeruk: 7, melon: 7 } }
  const SEWA = { mio: 100000, vario: 120000, beat: 110000, innova: 600000, rush: 450000 }
  const barang = (k, di) => (di == 'mart' ? MART : di ? PASAR : ION)[k] * 1e3, menu = (t, k) => k ? MENU[t][k] * 1e3 : 0
  // Harga jual ikan. Air tawar: per sentimeter. Laut: per ekor untuk ukuran sedang, mengikuti kisaran harga di pasar Ambon yang dilaporkan berita.
  // Ikan yang lebih panjang naik lebih cepat dari panjangnya karena beratnya jauh bertambah.
  const PERCM = [500, 600, 800, 400, 1100, 1400, 1100, 1300, 1500], EKOR = { 9: 4000, 10: 35000, 11: 60000, 12: 35000, 13: 60000, 14: 7000, 15: 4000, 16: 55000, 17: 7000, 18: 80000, 19: 110000 }
  const besar = q => q.cm >= 38, sedang = i => (Kebun.IKAN[i][1] + Kebun.IKAN[i][2]) / 2, dasarIkan = i => EKOR[i] || PERCM[i] * sedang(i)
  // Pedagang pasar membeli semua ikan dengan harga biasa. Bos Ion Market lebih suka yang besar.
  const ikan = (q, bos) => Math.max(1000, Math.round(dasarIkan(q.i) * (q.cm / sedang(q.i)) ** 2.2 * (bos ? besar(q) ? 1.15 : .9 : 1) / 500) * 500)
  return { rp, rb, KAMAR, SOLAR, BENSIN, BBM, TANGKI, KIRIMAN, SEWA, barang, menu, ikan, besar, dasarIkan }
})()
