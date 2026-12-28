# Jelajah Rimba

Game 3D di browser: turun dari kapal ferry di Namlea, Pulau Buru, lalu berkeliling kota dan menjelajah hutan dengan campervan ekspedisi 6x4. Bisa berkemah, memancing, mendayung, berenang, memasak, belanja, makan di luar, dan sholat di masjid.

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
| `play.js` | Alur permainan, kamera, dan kendali |
| `world.js`, `nature.js` | Medan, pohon, air, dan langit |
| `kota.js`, `aspal.js`, `namlea.js` | Jaringan jalan, aspal, dan bangunan kota |
| `pelabuhan.js`, `cerita.js` | Kedua pelabuhan, kapal ferry, dan cerita pembuka |
| `penginapan.js`, `tempat.js` | Penginapan, swalayan, tempat makan, masjid, dan bundaran |
| `mobil.js`, `warga.js` | Mobil parkir dan warga |
| `peta.js` | Peta kecil, peta penuh, dan rute |
| `truck.js`, `truck.json` | Campervan |
| `cabin.js` | Isi campervan |
| `hero.js` | Tokoh dan gerakannya |
| `kebun.js` | Panen, ikan, dan masakan |
| `danau.js` | Perahu dan dunia bawah air |
| `layar.js` | Tombol layar penuh |
| `manifest.webmanifest`, `ikon-*.png` | Ikon dan tampilan saat dipasang di layar utama |

Waktu sholat dan arah kiblat di dalam game hanya perkiraan, jangan dipakai sebagai rujukan.
