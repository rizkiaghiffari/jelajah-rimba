// Layar penuh: tombol untuk menyembunyikan bilah browser, plus petunjuk untuk iPhone yang belum mengizinkannya.
(() => {
  const d = document, el = d.documentElement, $ = k => d.getElementById(k), tombol = [$('penuh0'), $('penuh')]
  const minta = el.requestFullscreen || el.webkitRequestFullscreen, keluar = d.exitFullscreen || d.webkitExitFullscreen
  const kini = () => d.fullscreenElement || d.webkitFullscreenElement
  let bingkai = true; try { bingkai = window.top !== window } catch (e) {}
  const aplikasi = navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches)
  const boleh = !!minta && (d.fullscreenEnabled || d.webkitFullscreenEnabled) !== false
  // Dibuka dari ikon layar utama: sudah tanpa bilah browser. Di dalam halaman lain yang melarang: tombol tidak berguna.
  if (aplikasi || (bingkai && !boleh)) return
  const petunjuk = v => { $('caralayar').hidden = !v; if (v) $('caratutup').focus() }
  const label = () => tombol.forEach(b => { b.textContent = kini() ? 'Keluar layar penuh' : 'Layar penuh'; b.setAttribute('aria-pressed', !!kini()) })
  const tekan = async () => {
    if (!boleh) return petunjuk(true)
    try { await (kini() ? keluar.call(d) : minta.call(el, { navigationUI: 'hide' })) } catch (e) { if (!bingkai) petunjuk(true) }
    label()
  }
  tombol.forEach(b => { b.hidden = false; b.onclick = tekan }); $('caratutup').onclick = () => petunjuk(false)
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(e, label)
  label()
})()
