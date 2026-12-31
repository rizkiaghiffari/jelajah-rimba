/* Kalender permainan: hari ke-0 adalah Jumat, 1 Januari Tahun-1. Setahun 365 hari. */
const Tanggal = (() => {
  const HR = ['Jumat', 'Sabtu', 'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis'], BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], PJ = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  const dari = D => { D = Math.max(0, Math.floor(D)); let s = D % 365, b = 0; while (s >= PJ[b]) s -= PJ[b++]; return { hr: HR[D % 7], tg: s + 1, bl: BL[b], b, th: 1 + Math.floor(D / 365) } }
  const tulis = (D, th) => { const q = dari(D); return `${q.hr}, ${q.tg} ${q.bl}${th ? ' Tahun-' + q.th : ''}` }, ringkas = D => { const q = dari(D); return `${q.hr.slice(0, 3)} ${q.tg} ${q.bl.slice(0, 3)}` }
  return { dari, tulis, ringkas }
})()
