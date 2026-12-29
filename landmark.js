// Landmark di halaman peta: ikon, letak, ulasan singkat, dan titik teleportasi untuk truk.
const Landmark = (() => {
  const W = { pantai: '#2f7f8a', kapal: '#2f74c9', hotel: '#c2417c', pom: '#3b6fd8', belanja: '#2f7de0', makan: '#d9742a', masjid: '#2f8a57', kantor: '#a8432d', tugu: '#7b6cc4', taman: '#4f9a3a', kemah: '#e0702a', tutup: '#e8681c', sekolah: '#8a5fb0', sehat: '#c9405a', terbang: '#3f6f9c', kampung: '#8a7440', bukit: '#5f8a3a', listrik: '#6d7478', gapura: '#b0572f' }
  const pk = Pel.PARKIR, L = Kota.LOT, U = Utara.UJUNG, kP = id => { const p = pk.find(q => q.id == id); return [p.x, p.z] }, S = z => [World.cx(z), z]
  // [nama, ikon, warna, letak, kode teleportasi (0: titik jalan terdekat), ulasan]
  const D = [
    ['Pelabuhan Laut Namlea', 'kapal', W.kapal, [pk[0].x, pk[0].z], -701, 'Pelabuhan besar tempat kapal penumpang dan barang bersandar. Ray bisa turun, berjalan di dermaga, dan memancing ikan laut.'],
    ['Pelabuhan Ferry Namlea', 'kapal', W.kapal, [pk[1].x, pk[1].z], -702, 'Di sinilah Ray dan campervannya turun dari kapal ferry. Ada bangku mancing di tepi dermaga.'],
    ['Tectona Homestay', 'hotel', W.hotel, [pk[2].x, pk[2].z], -704, 'Penginapan bertaman hijau di tepi jalan ke pelabuhan. Pesan kamar di lobi, lalu istirahat di Kamar 1. Di resepsionis juga bisa sewa motor atau mobil untuk keliling kota.'],
    ['Gapura Kota Namlea', 'gapura', W.gapura, S(-1472), -706, 'Gerbang selamat datang di ujung boulevard Jl. Yos Sudarso, setelah tanjakan dari pelabuhan.'],
    ['SPBU Namlea', 'bensin', W.pom, [World.POM.x, World.POM.zz], -705, 'Pom bensin di jalan menuju Tatanggo. Berhenti di samping pompa untuk mengisi solar.'],
    ['Bukit Tatanggo', 'bukit', W.bukit, [World.BUKIT.x, World.BUKIT.z], -712, 'Bukit rumput dengan tangga panjang sampai ke puncak. Dari atas, kota dan laut Namlea terlihat luas.'],
    ['Ion Market', 'belanja', W.belanja, L.ion.t(0, -4), -707, 'Swalayan serba ada di Jl. A. Yani. Ambil sayur dan buah di rak, lalu bayar di kasir.'],
    ['Hallo Kopi', 'kopi', W.makan, L.ion.t(23, -2), -707, 'Kafe di sebelah Ion Market. Cocok untuk duduk santai dengan cokelat panas dan roti bakar.'],
    ['Citra Wangi', 'makan', W.makan, L.citra.t(0, -4), -708, 'Rumah makan lama yang akrab bagi warga Namlea. Andalannya nasi ikan bakar.'],
    ['Masjid Al Ikhwan', 'masjid', W.masjid, [L.masjid.x, L.masjid.z], -709, 'Masjid di Jl. Yos Sudarso. Datang di awal waktu supaya bisa sholat berjamaah.'],
    ['Simpang A. Yani', 'tugu', W.tugu, S(-1222), -1222, 'Simpang empat di ujung boulevard. Ke timur menuju Ion Market, ke utara menuju Tatanggo.'],
    ['Tugu Tani', 'tugu', W.tugu, Kota.C, -711, 'Monumen petani di tengah bundaran, penanda Pulau Buru sebagai lumbung padi.'],
    ['Masjid Agung Al Buruuj', 'masjid', W.masjid, [L.buruuj.x, L.buruuj.z], -710, 'Masjid terbesar di Kota Namlea, berkubah besar dan berhalaman luas. Sepatunya dilepas di tangga.'],
    ['Taman Al Buruuj', 'taman', W.taman, [L.taman.x, L.taman.z], -714, 'Taman bermain di sebelah masjid agung. Ada ayunan, jungkat-jungkit, perosotan, dan kuda-kudaan.'],
    ['Kantor Bupati Buru', 'kantor', W.kantor, [-1609.4, -1083], -713, 'Pusat pemerintahan Kabupaten Buru, dengan halaman lebar yang boleh dipakai parkir.'],
    ['Pendopo Bupati', 'kantor', W.kantor, [-1930, -176], 0, 'Rumah dinas bupati di Jl. Pemda, dikelilingi halaman hijau.'],
    ['Kantor DPRD', 'kantor', W.kantor, [-2166, -1557], -723, 'Gedung wakil rakyat Kabupaten Buru di Jl. Laraba.'],
    ['Stadion Namlea', 'taman', W.taman, [-1462, -1058], 0, 'Lapangan bola besar di belakang Masjid Agung Al Buruuj.'],
    ['GOR Namlea', 'taman', W.taman, [-1570, -958], 0, 'Gedung olahraga kota, dekat Jl. A. Yani.'],
    ['Simpang Lima Park', 'taman', W.taman, [Selatan.MANCUR.x, Selatan.MANCUR.z], -715, 'Pusat kota, tempat lima jalan bertemu. Air mancurnya paling enak dilihat dari dekat.'],
    ['SPBU Simpang Lima', 'bensin', W.pom, [-1331, -1962], 0, 'Pom bensin di selatan Simpang Lima. Di gim ini, solar diisi di SPBU Namlea.'],
    ['City Mart', 'belanja', W.belanja, [-1290, -1640], 0, 'Toko swalayan di tengah Jl. Jend. Ahmad Yani.'],
    ['Pasar Inpres Namlea', 'belanja', W.makan, [L.pasar.x, L.pasar.z], -716, 'Pasar rakyat di kota lama. Belanja sayur, ikan, dan telur langsung di lapak penjualnya.'],
    ['SMA Negeri 1 Buru', 'sekolah', W.sekolah, [-1830, -1385], 0, 'Sekolah menengah di timur kota, tidak jauh dari Jl. Laraba.'],
    ['SMA Negeri 2 Buru', 'sekolah', W.sekolah, [-1545, -1740], 0, 'Sekolah menengah di sekitar Jl. Pendidikan.'],
    ['SD Negeri 7 Namlea', 'sekolah', W.sekolah, [-1565, -1905], 0, 'Sekolah dasar di dekat Masjid Jabal Nur.'],
    ['SMP Negeri 1 Namlea', 'sekolah', W.sekolah, [-1415, -2425], 0, 'Sekolah menengah pertama di kota lama, dekat Lapangan Pattimura.'],
    ['Hotel Grand Sarah', 'hotel', W.hotel, [-1205, -2085], 0, 'Hotel di dekat pesisir kota lama. Bangunannya bisa dilihat dari jalan.'],
    ['Pelabuhan Merah Putih', 'kapal', W.kapal, Kota.MP.t(-3, -1), -727, 'Pelabuhan di kota lama. Bisa memancing dari dermaga, jajan pentol di dekat gerbang, dan membeli camilan serta minuman yang digelar di atas tikar.'],
    ['Pantai Merah Putih', 'pantai', W.pantai, Kota.LOT.pmp.t(9, 9), -728, 'Alun-alun tepi laut dengan tulisan NAMLEA CITY. Pesan pisang goreng, mie, atau air guraka hangat, lalu duduk memandang laut.'],
    ['Masjid Jami Namlea', 'masjid', W.masjid, [Kota.LOT.jami.x, Kota.LOT.jami.z], -729, 'Masjid berkubah emas dengan dua menara di Jl. Asoka. Datang di awal waktu untuk sholat berjamaah, atau sholat sendiri di waktu lain.'],
    ['Masjid Jabal Nur', 'masjid', W.masjid, [-1527, -1948], 0, 'Masjid di sekitar Jl. Kampus Iqra Buru.'],
    ['Lapangan Pattimura', 'taman', W.taman, [-1404, -2347], 0, 'Lapangan terbuka di tengah permukiman kota lama.'],
    ['Pantai Laraba', 'pantai', W.pantai, kP('laraba'), -724, 'Tanjung di ujung tenggara kota. Anginnya kencang dan laut lepas terlihat jelas.'],
    ['Jikubesar', 'kampung', W.kampung, [-1970, -720], -722, 'Kampung nelayan di pesisir timur, teduh oleh pohon kelapa.'],
    ['Lapangan terbang', 'terbang', W.terbang, [-1353, 325], 0, 'Bandara Namlea. Landasannya memanjang di antara padang rumput.'],
    ['PLTMG Namlea', 'listrik', W.listrik, [-1985, 710], 0, 'Pembangkit listrik tenaga mesin gas untuk kota dan desa sekitarnya.'],
    ['SPBU Lala', 'bensin', W.pom, [-1131, 893], 0, 'Pom bensin di Desa Lala. Di gim ini, solar diisi di SPBU Namlea.'],
    ['Desa Lala', 'kampung', W.kampung, [-1200, 1140], -717, 'Desa di utara kota, dilewati jalan ke Samalagi.'],
    ['Rumah Sakit', 'sehat', W.sehat, [-1470, 1240], 0, 'Rumah sakit di Desa Lala, menghadap ke arah laut.'],
    ['Pantai Lala', 'pantai', W.pantai, kP('lala'), -718, 'Pasir putih dengan air yang bening. Cocok untuk duduk di bawah payung.'],
    ['SMA Negeri 12 Buru', 'sekolah', W.sekolah, [-1060, 1712], 0, 'Sekolah menengah di jalan menuju Pantai Pal 5.'],
    ['Gardu Induk', 'listrik', W.listrik, [-833, 1917], 0, 'Tempat listrik dibagi ke seluruh kota. Lihat dari luar pagar saja.'],
    ['Terrace Timur', 'kopi', W.makan, L.pal5.t(0, -2), -726, 'Kafe tepi laut berlantai kayu. Duduk di bantal warna-warni, minum es sirup selasih, sambil memandang pantai.'],
    ['Pantai Pal 5', 'pantai', W.pantai, L.pal5.t(-20, 15), -725, 'Pasirnya landai, airnya tenang di balik pemecah ombak. Bisa berenang, menyelam, dan main ayunan di pohon cemara laut.'],
    ['Batas jalan utara', 'tutup', W.tutup, [U[0].x, U[0].z], -719, 'Jalan ke Samalagi masih dikerjakan tim developer. Sampai di sini dulu, ya.'],
    ['Gedung RSUD', 'sehat', W.sehat, [38, -14], -16, 'Gedung rumah sakit yang belum selesai, di barat laut Bukit Tatanggo. Jalur rimba dimulai di belakangnya.'],
    ['Jalan mangrove', 'pantai', W.pantai, [-160, -1130], 0, 'Jalan yang membelah hutan bakau dan tambak di barat kota.'],
    ['Desa Batuboy', 'kampung', W.kampung, [905, -880], -720, 'Desa di barat Namlea. Bukit di sekitarnya ditumbuhi kayu putih.'],
    ['Batas jalan barat', 'tutup', W.tutup, [U[1].x, U[1].z], -721, 'Jalan ke barat masih dikerjakan tim developer. Sampai di sini dulu, ya.'],
    ['Awal jalur rimba', 'kemah', W.kemah, [...S(30)], World.START, 'Pintu masuk jalur petualangan: semak, kebun batu, lereng miring, dan sungai. Jalur ini imajiner.'],
    ...World.CAMPS.map((c, i) => [c.n, 'kemah', W.kemah, [2.6, c.z], [232, 418, 671][i], ['Tempat berkemah di tepi danau. Bisa memancing, naik perahu, berenang, dan memanen kebun.', 'Tempat berkemah di hutan kayu putih, dengan meja piknik di bawah pohon.', 'Tempat berkemah paling ujung. Lembahnya terlihat sampai jauh dari bangku.'][i]]),
    ['Jalan berlubang', 'tutup', W.tutup, S(326), 292, 'Lubang-lubang dalam berisi air. Pilih celahnya, lalu lanjut ke jembatan kayu pertama.'],
    ['Batu besar', 'tutup', W.tutup, S(505), 464, 'Celah sempit di antara batu besar, lalu batang kayu melintang dan jembatan panjang.'],
    ...[[-1171, -2570], [-1354, -2322], [-1426, -1511], [-1490, -1948], [-1925, -611], [-1066, 1293], [-1994, -2396], [-2051, -1931]].map(p => ['Masjid', 'masjid', W.masjid, p, 0, 'Masjid kampung. Untuk sholat berjamaah di gim ini, datanglah ke Al Ikhwan, Al Buruuj, atau Masjid Jami.', 1])]
  // Titik teleportasi untuk yang belum punya: lajur kiri di jalan terdekat, landmarknya di sisi kiri depan.
  const semua = [...Kota.JALAN, ...Kota.JALANB].filter(j => !j.cincin && !['landasan', 'bundaran'].includes(j.k) && j.t.length > 12), aspal = semua.filter(j => j.k != 'tanah' && j.w > 1.55); let no = -740
  const dekat = (x, z, l = aspal) => { let b = 1e9, J, I; for (const j of l) j.t.forEach((q, i) => { if (i < 5 || i > j.t.length - 6) return; const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < b) { b = d; J = j; I = i } }); if (b > 8100 && l == aspal) return dekat(x, z, semua); const t = J.t, dx = t[I + 1][0] - t[I - 1][0], dz = t[I + 1][1] - t[I - 1][1], kiri = (x - t[I][0]) * dz - (z - t[I][1]) * dx > 0, r = kiri ? t : t.slice().reverse(), i = Math.max(3, (kiri ? I : t.length - 1 - I) - (x == -2051 ? 11 : 3)), w = r[i][3] || J.w, g = Kota.geser(r.slice(i - 3, i + 4), J.k == 'boulevard' ? w * .55 : Math.min(1.7, w * .45)); return [...g[3], Math.atan2(g[4][0] - g[2][0], g[4][1] - g[2][1])] }
  const DAFTAR = D.map(([n, ikon, warna, [x, z], kode, ulas, kecil]) => { if (!kode) { kode = no--; Pel.TITIK[kode] = dekat(x, z) } return { n, ikon, warna, x, z, kode, ulas, kecil } })
  return { DAFTAR }
})()
