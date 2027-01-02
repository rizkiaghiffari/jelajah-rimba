/* Halaman pembuka: lagu Amansira (paduan suara) dan tips bermain yang berganti di atas foto.
   Lagunya diputar sampai tombol Mulai atau Lanjutkan ditekan. Browser biasanya baru mengizinkan suara setelah layar disentuh. */
const Intro = (() => {
  const $ = k => document.getElementById(k), KUNCI = 'jelajah-rimba-bisu', KERAS = .8
  let C = null, out = null, data = null, lagu = null, sumber = null, aktif = true, bisu = false, baru = 0
  try { bisu = localStorage.getItem(KUNCI) == '1' } catch (e) { }
  const jalan = () => !!C && C.state == 'running' && !!sumber
  const tombol = () => { const b = $('lagu'); b.setAttribute('aria-pressed', !bisu); b.setAttribute('aria-label', bisu ? 'Nyalakan suara' : 'Matikan suara'); b.classList.toggle('tunggu', aktif && !bisu && !!C && C.state != 'running') }
  const simpan = v => { bisu = !!v; try { localStorage.setItem(KUNCI, bisu ? '1' : '0') } catch (e) { } tombol() }
  const putar = () => {
    if (!aktif || bisu || document.hidden) return
    if (!C) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; C = new A(); out = C.createGain(); out.connect(C.destination); C.onstatechange = tombol }
    if (C.state != 'running') { const p = C.resume(); if (p) p.catch(() => { }) }
    if (data && !lagu) { lagu = 1; C.decodeAudioData(data, q => { lagu = q; data = null; putar() }, () => { }) }
    if (lagu && lagu.duration && !sumber) { sumber = C.createBufferSource(); sumber.buffer = lagu; sumber.loop = true; sumber.connect(out); const t = C.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(KERAS, t + .6); sumber.start() }
    tombol()
  }
  const berhenti = (d, tutup) => { if (!C) return; const s = sumber, K = C; sumber = null; if (s) { const t = K.currentTime, v = out.gain.value; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(v, t); out.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + .05) } if (tutup) { C = null; setTimeout(() => K.close(), d * 1000 + 300) } }
  const henti = () => { if (!aktif) return; aktif = false; berhenti(1.4, true); tombol(); clearInterval(putaran) }
  const lanjut = () => { if (aktif) return; aktif = true; lagu = lagu && lagu.duration ? lagu : null; putar(); mulaiTips() }
  const sentuh = () => { if (aktif && !bisu && !jalan()) { baru = Date.now(); putar() } }
  for (const e of ['pointerup', 'touchend', 'keydown']) document.addEventListener(e, sentuh, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (!C || !aktif) return; if (document.hidden) C.suspend(); else putar() })
  $('lagu').onclick = () => { if (!bisu && Date.now() - baru < 700) return putar(); simpan(!bisu); if (bisu) berhenti(.25); else putar() }

  // ---- Tips bermain. Isinya mengikuti aturan, jam, dan harga yang berlaku di dalam game.
  const TIPS = [
    'Petik daun kayu putih di sekitar Bukit Tatanggo, lalu jual ke ketel. Ketelnya buka jam 08.00 sampai 17.00.',
    'Pancing ikan di mana saja, lalu jual ke pedagang di Pasar Inpres untuk menambah uang.',
    'Pemilik Ion Market sering duduk di Hallo Kopi. Ikan besar dihargainya lebih tinggi daripada di pasar.',
    'Ikan kecil lebih untung dijual di Pasar Inpres. Simpan yang besar untuk pemilik Ion Market.',
    'Keranjang bambu muat 10 kg daun kayu putih. Kalau penuh, pindahkan dulu ke kendaraan.',
    'Campervan bisa mengangkut 60 kg daun kayu putih, mobil 40 kg, dan motor 20 kg.',
    'Pohon kayu putih yang sudah dipetik bisa dipanen lagi setelah satu hari.',
    'Ada juga kebun kayu putih liar di dekat bandara. Daunnya boleh dipetik.',
    'Ada tiga ketel di sekitar Namlea: Pohon Sagu, Pohon Papaya, dan Mere.',
    'Alat pancing disimpan di bagasi bawah kasur campervan. Bawa dulu sebelum pergi memancing.',
    'Saat memancing, tunggu sampai pelampungnya tenggelam, baru tarik.',
    'Makin jauh dari pantai, ikannya makin besar. Sewa perahu di Pal 5, Nametek, atau ujung Pasar Inpres.',
    'Ikan besar di danau ada di bagian tengah. Naik perahu dulu untuk ke sana.',
    'Ikan hasil pancingan juga bisa dimasak sendiri di dapur campervan.',
    'Jalur rimba di belakang Tatanggo hanya bisa dilewati campervan.',
    'Campervan tinggi dan berat. Jalan pelan di lereng dan jauhi tepi jalur supaya tidak terguling.',
    'Luruskan campervan sebelum naik jembatan, lalu jalan pelan di tengahnya.',
    'Motor dan mobil bisa disewa di resepsionis Tectona. Campervannya boleh ditinggal di halaman.',
    'Motor sewaan paling murah, cocok untuk keliling kota. Helmnya selalu dipakai, ya.',
    'SPBU buka jam 09.00 sampai 21.00. Kadang BBM terlambat datang atau habis sore hari.',
    'BBM yang lebih mahal membuat tarikan lebih kuat dan lebih irit.',
    'Kehabisan bensin di jalan? Telepon penjual BBM, nanti diantar ke tempatmu.',
    'Indomart dan Alfamini buka jam 07.00 sampai 22.00. Supermarket baru buka jam 08.00.',
    'Toko tutup sebentar menjelang Magrib, jadi belanjalah lebih awal.',
    'Harga sayur dan buah di Pasar Inpres lebih murah daripada di toko.',
    'Hallo Kopi buka jam 10.00 sampai 23.00, dan paling ramai Sabtu malam.',
    'Sarapan di Tectona gratis untuk tamu yang menginap, jam 07.00 sampai 10.00.',
    'Taman Al Buruuj mulai ramai jam 16.00. Banyak wahana yang bisa dicoba.',
    'Habis Ashar, anak-anak bermain futsal dan bulu tangkis di Lapangan Pattimura. Ray boleh ikut.',
    'Penjual pentol berkeliling jam 06.00 sampai 21.00. Cari di dekat pelabuhan, sekolah, dan minimarket.',
    'KM Cantika Lestari berangkat ke Ambon setiap malam jam 20.30 dari Pelabuhan Laut Namlea.',
    'Jadwal kapal PELNI ada di papan dekat dermaga Pelabuhan Laut Namlea.',
    'KMP Danau Rana berangkat dari Pelabuhan Merah Putih jam 08.00 dan 14.00.',
    'Ganti baju renang dulu sebelum berenang. Bajunya ada di lemari campervan.',
    'Baju renang bisa dibawa di tas punggung, lalu dipakai di toilet minimarket atau supermarket.',
    'Saat menyelam, perhatikan napas Ray. Naik ke permukaan sebelum habis.',
    'Ketuk peta kecil untuk membuka peta Namlea, lalu pilih tujuan. Ikuti garis ungu untuk ke sana.',
    'Tanda bendera kuning di peta menunjukkan misi berikutnya.',
    'Parkir di pinggir jalan boleh, asal semua roda sudah keluar dari aspal.',
    'Nyalakan lampu sein sebelum berbelok. Pengendara lain juga memakainya.',
    'Jangan berdiri di tengah jalan. Kendaraan akan mengklakson, lalu menyalip Ray.',
    'Tombol lari menguras tenaga. Berhenti sebentar kalau Ray mulai terengah-engah.',
    'Sapa warga yang lewat. Mereka ramah dan senang mengobrol.',
    'Isi tangki air campervan sebelum habis dipakai mandi. Kerannya ada di beberapa tempat parkir.',
    'Duduk di kursi pantai untuk mempercepat waktu satu jam.',
    'Pakaian yang dibeli di supermarket tersimpan di laci campervan dan bisa dipakai kapan saja.',
    'Indikator lapar, haus, dan kesehatan bisa dinyalakan di Pengaturan kalau ingin lebih menantang.',
    'Susunan tombol, setir, dan pedal bisa digeser sesuka hati di Pengaturan, bagian kontroler.',
    'Permainan terasa berat? Turunkan kualitas gambar di Pengaturan, bagian video.',
    'Kalau malam tiba, tidur di campervan atau di Tectona supaya cepat pagi.'
  ]
  let urut = [], putaran = 0
  const berikut = () => { if (!urut.length) { urut = TIPS.map((t, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]) } return TIPS[urut.pop()] }
  const ganti = () => { const p = $('tips'); p.classList.add('ganti'); setTimeout(() => { p.lastElementChild.textContent = berikut(); p.classList.remove('ganti') }, 360) }
  const mulaiTips = () => { clearInterval(putaran); putaran = setInterval(ganti, 7000) }
  $('tips').lastElementChild.textContent = berikut(); mulaiTips(); tombol(); putar()
  fetch('intro.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) { data = b; putar() } }).catch(() => { })
  return { TIPS, henti, lanjut, ingat: v => { if (v != bisu) simpan(v) }, get bisu() { return bisu }, get jalan() { return jalan() }, get C() { return C } }
})()
