# Jelajah Pulau Buru

Game 3D di browser. Misinya: membantu Ray menjadi anak mandiri di Kota Namlea, Pulau Buru.

Peta kota disederhanakan dan jaraknya dipendekkan. Bagian dalam bangunan adalah perkiraan.

## Memainkan

- Lewat GitHub Pages: buka **Settings > Pages**, pilih **Deploy from a branch**, cabang `main`, folder `/ (root)`, lalu simpan. Alamat gamenya muncul di halaman yang sama setelah beberapa menit.
- Di komputer sendiri: jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`. Membuka `index.html` langsung tidak cukup, karena model truk dimuat dari `truck.json`.

Butuh internet untuk memuat three.js r128 dan huruf dari Google Fonts.

## Kendali

Ponsel: tuas di layar dan tombol. Komputer: tombol panah atau tombol di layar.

Tombol **Layar penuh** menyembunyikan bilah browser. Di iPhone, pakai **Bagikan > Tambahkan ke Layar Utama**, lalu buka dari ikonnya.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` | Halaman dan tampilan tombol |
| `slide-*.jpg` | Gambar slideshow di layar pembuka |
| `uang.js` | Rekening Ray, harga barang, dan harga jual ikan |
| `ketel.js` | Penyulingan minyak kayu putih, pohon kayu putih, dan keranjang bambu |
| `play.js` | Alur permainan, kamera, dan kendali |
| `world.js`, `nature.js` | Medan, pohon, air, dan langit |
| `kota.js`, `aspal.js`, `namlea.js` | Jaringan jalan, aspal, dan bangunan kota |
| `pelabuhan.js`, `cerita.js` | Kedua pelabuhan, kapal ferry, dan cerita pembuka |
| `penginapan.js`, `tempat.js` | Penginapan, swalayan, tempat makan, masjid, dan bundaran |
| `timur.js`, `taman.js` | Namlea timur sampai Kantor Bupati, dan Taman Al Buruuj |
| `selatan.js` | Namlea selatan sampai Simpang Lima Park |
| `pasar.js` | Kota lama dan Pasar Inpres Namlea |
| `utara.js`, `jiplak.js` | Lala, Jikubesar, Laraba, dan Batuboy, dengan data jiplakan citra satelit |
| `ruang.js` | Dinding dan perabot ruang dalam |
| `pal5.js` | Pantai Pal 5: pasir landai, ayunan pohon, pemecah ombak, dan kafe Terrace Timur |
| `merahputih.js` | Pelabuhan Merah Putih: dermaga, terminal, bangku mancing, dan para penjual |
| `pantaimp.js` | Pantai Merah Putih: alun-alun tepi laut, tulisan NAMLEA CITY, dan warung |
| `jami.js` | Masjid Jami Namlea: serambi, kubah emas, dua menara, dan ruang sholat |
| `landmark.js` | Daftar landmark di peta: ulasan singkat dan titik teleportasi |
| `mobil.js` | Mobil parkir |
| `sewa.js` | Motor dan mobil sewaan Tectona: bentuk, cara berkendara, dan helm |
| `warga.js`, `orang.js` | Warga dan bentuk orang dewasa |
| `peta.js` | Peta kecil, peta penuh, dan rute |
| `truck.js`, `truck.json` | Campervan |
| `cabin.js` | Isi campervan |
| `hero.js`, `tubuh.js` | Ray, gerakannya, serta pembentuk kulit dan kain |
| `kebun.js` | Panen, ikan, dan masakan |
| `danau.js` | Perahu dan dunia bawah air |
| `layar.js` | Tombol layar penuh |
| `manifest.webmanifest`, `ikon-*.png` | Ikon dan tampilan saat dipasang di layar utama |

Waktu sholat dan arah kiblat di dalam game hanya perkiraan, jangan dipakai sebagai rujukan.
