// ETF, unit trust, PRS, REIT, emas dan sukuk patuh syariah. Fungsi tulen: tiada paparan dan tiada storan.
const DANA = DATA.dana, KTR = Object.fromEntries(DANA.kaunter.map(k => [k.kod, k]));
const UT = DANA.ut.map(x => ({id: 'ut' + x[0], no: x[0], nama: x[1], kel: x[2], jenis: x[3], tumpu: !!x[4], henti: !!x[5]}));
const PRS = DANA.prs.map(x => ({id: 'prs' + x[0], nama: x[1], kel: x[2], kump: x[3], jenis: x[4], tumpu: !!x[5]}));
const JENIS = {tunai: ['Pasaran wang', 'Money market'], sukuk: ['Sukuk', 'Sukuk'], campuran: ['Campuran', 'Mixed'], ekuiti: ['Ekuiti', 'Equity'], reit: ['REIT', 'REIT'], emas: ['Emas', 'Gold'], '': ['Semak jenis', 'Check type']};
const KUMP = {g: ['Pertumbuhan', 'Growth'], m: ['Sederhana', 'Moderate'], c: ['Konservatif', 'Conservative'], l: ['Lain-lain', 'Other']};
// Aras risiko 1 hingga 5, ikut jenis aset. 0 = jenis tidak dapat dipastikan daripada nama dana.
const ARAS = [['Belum pasti', 'Not certain'], ['Rendah', 'Low'], ['Rendah hingga sederhana', 'Low to medium'], ['Sederhana', 'Medium'], ['Tinggi', 'High'], ['Sangat tinggi', 'Very high']];
const arasD = d => d.aras || (d.kump && d.kump !== 'l' ? {c: 2, m: 3, g: 4}[d.kump] : {tunai: 1, sukuk: 2, campuran: 3, ekuiti: 4, reit: 4, emas: 4}[d.jenis] || 0);
// Padanan dengan profil r (0 konservatif, 1 sederhana, 2 agresif): 2 = sepadan, 1 = bahagian kecil sahaja, 0 = tidak sepadan, -1 = semak jenis dahulu
function padanDana(d, r) {
  if (d.henti) return 0; const a = arasD(d); if (!a) return -1;
  if (a === 5) return r === 2 ? 1 : 0;
  return Math.max(0, (a <= [3, 4, 4][r] ? 2 : 1) - (d.tumpu && r < 2 ? 1 : 0));
}
// Simpanan bulanan b selama n tahun, pulangan g% setahun, yuran tahunan y%, caj jualan s%. Pulangkan nilai dengan dan tanpa kos.
function kesanYuran(b, n, g, y, s) {
  const kira = (m, k) => { const i = Math.pow(1 + k, 1 / 12) - 1; let v = 0; for (let x = 0; x < n * 12; x++) v = (v + m) * (1 + i); return v; };
  const tanpa = kira(b, g / 100), dengan = kira(b * (1 - s / 100), (1 + g / 100) * (1 - y / 100) - 1); return {simpan: b * n * 12, tanpa, dengan, hilang: tanpa - dengan};
}
const HAD_PRS = 3000, TAHUN_PRS = 2030, jimatPrs = (c, kadar) => Math.min(Math.max(0, c), HAD_PRS) * kadar / 100;
const balikModal = (jual, beli) => beli > 0 ? (jual / beli - 1) * 100 : null;      // kenaikan harga yang diperlukan sebelum pulang modal
