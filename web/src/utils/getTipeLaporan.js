export function getTipeLaporan(l) {
  if (l.flag_laporan_ib) return 'Inseminasi Buatan (IB)';
  if (l.flag_laporan_kebuntingan) return 'Pemeriksaan Kebuntingan';
  // While the calf is expected both flags are on: the officer files one of the two
  if (l.flag_laporan_keguguran && l.flag_laporan_kelahiran) return 'Kelahiran / Keguguran';
  if (l.flag_laporan_keguguran) return 'Laporan Keguguran';
  if (l.flag_laporan_kelahiran) return 'Laporan Kelahiran';
  return 'Laporan';
}
