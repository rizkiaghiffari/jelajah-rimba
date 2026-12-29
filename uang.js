// Uang Ray: harga barang, harga jual ikan, dan tulisan rupiah. Saldonya disimpan di G.uang pada play.js.
const Uang = (() => {
  const rp = n => (n < 0 ? '-' : '') + 'Rp' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.'), rb = n => n >= 1e6 ? `${String(n / 1e6).replace('.', ',')}jt` : `${String(n / 1e3).replace('.', ',')}rb`
  const KAMAR = 300000, SOLAR = 6800, TANGKI = 120, BELANJA = 700000
  // Kiriman papa: 3 malam di Tectona, 2 kali tangki penuh, dan belanja dapur seminggu, dibulatkan ke atas.
  const KIRIMAN = Math.ceil((3 * KAMAR + 2 * TANGKI * SOLAR + BELANJA) / 50000) * 50000
  const ION = { tomat: 8, wortel: 8, jagung: 6, kangkung: 5, bayam: 5, terong: 7, pisang: 15, jeruk: 15, mangga: 15, ikan: 30, ayam: 35, telur: 15, tempe: 8, susu: 10, jus: 12, roti: 18, merah: 150, biru: 150, kuning: 150 }
  const PASAR = { tomat: 6, jagung: 5, kangkung: 4, bayam: 4, terong: 5, pisang: 12, jeruk: 12, mangga: 12, ikan: 25, ayam: 32, telur: 12, tempe: 6 }
  const MENU = {
    kopi: { roti: 18, pisang: 15, goreng: 25, cokelat: 18, kopisusu: 18, esteh: 8, alpukat: 18 },
    citra: { ikan: 40, ayam: 30, udang: 40, mi: 25, esjeruk: 12, kelapa: 15, esteh: 7, tehpanas: 5 },
    timur: { rujak: 15, pisang: 15, goreng: 25, ikan: 35, selasih: 15, selasihbiru: 15, kelapa: 15, esteh: 7 },
    pmp: { pisang: 12, kentang: 15, roti: 12, mi: 15, mikuah: 15, guraka: 10, tehpanas: 5, kopisusu: 10, esteh: 6, esjeruk: 10, kelapa: 15 },
    pentol: { kuah: 10, goreng: 10, pedas: 10 }, camilan: { pisang: 5, kacang: 5, keripik: 10, roti: 8, telur: 4 }, minuman: { air: 5, teh: 6, sirup: 5, jeruk: 7, melon: 7 } }
  const SEWA = { mio: 100000, vario: 120000, innova: 600000, rush: 450000 }
  const barang = (k, pasar) => (pasar ? PASAR : ION)[k] * 1e3, menu = (t, k) => k ? MENU[t][k] * 1e3 : 0
  // Harga jual ikan per sentimeter, urut seperti Kebun.IKAN. Jenis ke-4 sampai 8, 12, dan 13 ikan besar.
  const PERCM = [500, 600, 800, 400, 1100, 1400, 1100, 1300, 1500, 500, 1000, 1500, 1300, 2400], besar = i => (i > 3 && i < 9) || i > 11
  // Pedagang pasar membeli semua ikan dengan harga biasa. Bos Ion Market lebih suka yang besar.
  const ikan = (q, bos) => Math.round(PERCM[q.i] * q.cm * (bos ? besar(q.i) ? 1.15 : .9 : 1) / 1000) * 1000
  return { rp, rb, KAMAR, SOLAR, TANGKI, KIRIMAN, SEWA, barang, menu, ikan, besar }
})()
