# Jelajah Rimba

Game 3D di browser: menjelajah hutan dengan campervan ekspedisi 6x4, berkemah, memancing, mendayung, berenang, dan memasak.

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
| `truck.js`, `truck.json` | Campervan |
| `cabin.js` | Isi campervan |
| `hero.js` | Tokoh dan gerakannya |
| `kebun.js` | Panen, ikan, dan masakan |
| `danau.js` | Perahu dan dunia bawah air |
| `layar.js` | Tombol layar penuh |
| `manifest.webmanifest`, `ikon-*.png` | Ikon dan tampilan saat dipasang di layar utama |

Waktu sholat dan arah kiblat di dalam game hanya perkiraan, jangan dipakai sebagai rujukan.
