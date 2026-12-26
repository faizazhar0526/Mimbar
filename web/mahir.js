// Enjin mod Mahir dan latihan wang maya. Semua fungsi di sini tulen: tiada paparan, tiada storan.
const KOR = 0.5, BURUK = 1.645;                                  // korelasi antara saham; "tahun buruk" = 1 dalam 20 tahun
const hadkan = (v, a, b) => Math.max(a, Math.min(b, v));
const kosBeli = v => v > 0 ? Math.max(8, v * .0008) + v * .0003 + Math.ceil(v / 1000) : 0;
const jatuhBuruk = sig => (1 - Math.exp(-((sig / 100) ** 2) / 2 - BURUK * sig / 100)) * 100;   // % kejatuhan, tanpa mengandaikan pulangan
const sigPortfolio = l => { const T = l.reduce((a, x) => a + x.w, 0); if (!T) return 0; const s = l.reduce((a, x) => a + x.w / T * x.c.sig, 0), d = l.reduce((a, x) => a + (x.w / T * x.c.sig) ** 2, 0); return Math.sqrt(KOR * s * s + (1 - KOR) * d); };

// ---------- pandangan: Kuat (1), Neutral (0), Lemah (-1)
function pandangan(c) {
  const f = {}, tumb = c.s.sekali ? c.revG : c.epsG === null ? c.revG : c.revG === null ? c.epsG : c.revG < 0 ? Math.min(5, (c.revG + Math.min(c.epsG, 40)) / 2) : (c.revG + Math.min(c.epsG, 40)) / 2;   // lantunan keuntungan tanpa hasil tidak dikira penuh
  f.mutu = c.skor >= 75 ? 2 : c.skor >= 60 ? 1 : c.skor >= 45 ? 0 : c.skor >= 35 ? -1 : -2;
  const wajar = 15 + hadkan(tumb ?? 0, 0, 25) * .6, nisbah = c.pe !== null && !c.s.sekali ? c.pe / wajar : null;   // P/E wajar 15 hingga 30 ikut pertumbuhan
  f.nilai = c.ni < 0 ? -2 : nisbah === null ? 0 : nisbah <= .6 ? 2 : nisbah <= .85 ? 1 : nisbah >= 2 ? -2 : nisbah >= 1.3 ? -1 : 0;
  const e = c.s.sekali ? null : c.epsG, r = c.revG;
  f.tumbuh = r === null ? 0 : r >= 15 && (e ?? -1) >= 15 ? 2 : r >= 10 && (e ?? 0) >= 0 || (e ?? -1) >= 10 && r >= 0 ? 1 : r < 0 && (e ?? 0) < -20 ? -2 : r < 0 && (e ?? 0) < 0 || (e ?? 0) < -20 ? -1 : 0;
  f.trend = c.sen[2] || c.sen[3] ? 0 : c.p[2] > 5 && c.p[3] > 5 ? 1 : c.p[2] < -10 && c.p[3] < -10 ? -1 : 0;
  const am = [c.s.sekali, c.s.bukan, c.s.berat, !c.bank && c.fcf !== null && c.fcf < 0, !c.bank && c.cr !== null && c.cr < 1, !c.bank && c.de > 1.5].filter(Boolean).length;
  f.amaran = -am;
  const jumlah = f.mutu + f.nilai + f.tumbuh + f.trend + f.amaran;
  const label = c.ni < 0 || c.skor < 35 || jumlah <= -2 ? -1 : jumlah >= 4 && c.skor >= 60 && am <= 1 ? 1 : 0;
  const tiada = [c.pe, c.epsG, c.revG, c.roe, c.bank ? 0 : c.fcf].filter(v => v === null).length;
  const yakin = tiada >= 2 || c.s.sekali || c.s.bukan || c.sen[3] || c.julat < 1.5 ? 0 : !tiada && (label === 1 && jumlah >= 5 || label === -1 && jumlah <= -3 || label === 0 && (jumlah === 1 || jumlah === 2)) ? 2 : 1;
  return {label, jumlah, f, yakin, wajar, nisbah, hargaMahal: nisbah ? c.harga * 1.3 / nisbah : null, hargaMenarik: nisbah ? c.harga * .85 / nisbah : null};
}

// ---------- had rugi yang mampu ditanggung: profil risiko, kemudian dikurangkan jika asas kewangan belum kukuh
function hadMampu(b, r) {
  const h = bajet(b, r), asas = [10, 20, 35][r];
  if (b.hutang || h.lebih < 0) return {pc: Math.min(asas, 5), sebab: 'hutang'};
  if (h.bulan < 1) return {pc: Math.min(asas, 5), sebab: 'dana1'};
  if (h.bulan < 3) return {pc: Math.min(asas, 10), sebab: 'dana3'};
  return {pc: asas, sebab: 'profil'};
}

// ---------- portfolio: seagresif mungkin selagi kerugian "tahun buruk" tidak melebihi had
const HAD_KAUNTER = .2, HAD_SEKTOR = .35, GAYA = ['tumbuh', 'mutu', 'dividen'];
function binaPortfolio({modal, had, gaya, n, r}) {
  const nilaiG = c => { const v = pandangan(c), t = hadkan(Math.max(c.revG ?? 0, c.epsG ?? 0), 0, 40); return 20 + Math.max(0, v.jumlah) * 8 + (gaya === 'tumbuh' ? c.skor * .4 + t : gaya === 'dividen' ? c.skor * .3 + Math.min(c.dy, 8) * 9 : c.skor * .9); };
  const kolam = KO.filter(c => pandangan(c).label >= 0 && c.skor >= 50 && !c.s.sekali && !c.s.bukan && c.tahap <= r && (gaya !== 'dividen' || c.dy >= 2.5));
  const muatL = kolam.filter(c => c.harga * 100 <= modal * HAD_KAUNTER), sek = {}, pilih = [];
  for (const c of muatL.map(c => ({c, g: nilaiG(c)})).sort((a, b) => b.g - a.g || b.c.mc - a.c.mc)) if (pilih.length < n && (sek[c.c.sektor] || 0) < 2) { sek[c.c.sektor] = (sek[c.c.sektor] || 0) + 1; pilih.push(c); }
  const kosong = {l: [], modal, had, dilabur: 0, kos: 0, tunai: modal, sig: 0, jatuh: 0, rugi: 0, sektor: {}, mahal: kolam.length - muatL.length, bahagian: 0};
  if (pilih.length < 3) return kosong;
  // wajaran ikut keyakinan, dengan had setiap kaunter dan sektor
  let w = pilih.map(x => x.g ** 1.5), T = w.reduce((a, b) => a + b, 0); w = w.map(x => x / T);
  for (let k = 0; k < 40; k++) {
    w = w.map(x => Math.min(x, HAD_KAUNTER));
    for (const s of Object.keys(sek)) { const i = pilih.map((x, j) => x.c.sektor === s ? j : -1).filter(j => j >= 0), t = i.reduce((a, j) => a + w[j], 0); if (t > HAD_SEKTOR) i.forEach(j => w[j] *= HAD_SEKTOR / t); }
    const t = w.reduce((a, b) => a + b, 0), lebih = 1 - t; if (lebih < 1e-6) break;
    const bebas = w.map((x, j) => x < HAD_KAUNTER - 1e-9 && pilih.reduce((a, y, q) => a + (y.c.sektor === pilih[j].c.sektor ? w[q] : 0), 0) < HAD_SEKTOR - 1e-9), tb = w.reduce((a, x, j) => a + (bebas[j] ? x : 0), 0); if (!tb) break;
    w = w.map((x, j) => bebas[j] ? x + lebih * x / tb : x);
  }
  let l = pilih.map((x, j) => ({c: x.c, w: w[j]}));
  const penuh = l.reduce((a, x) => a + x.w, 0), dp = jatuhBuruk(sigPortfolio(l)), e = Math.min(penuh, had / dp), sasar = l.map(x => modal * e * x.w / penuh);
  l = l.map((x, i) => ({...x, sasar: sasar[i], lot: Math.floor(sasar[i] / (x.c.harga * 100))}));
  const val = x => x.lot * x.c.harga * 100, jum = () => l.reduce((a, x) => a + val(x), 0), kosJ = () => l.reduce((a, x) => a + kosBeli(val(x)), 0), sekN = s => l.reduce((a, x) => a + (x.c.sektor === s ? val(x) : 0), 0);
  const ukur = () => { const a = l.filter(x => x.lot).map(x => ({c: x.c, w: val(x)})), s = sigPortfolio(a), j = jatuhBuruk(s); return {s, j, rugi: jum() * j / 100}; };
  const muatkah = x => { const q = x.c.harga * 100; return val(x) + q <= modal * HAD_KAUNTER && sekN(x.c.sektor) + q <= modal * HAD_SEKTOR && jum() + q <= modal * e + 1e-6; };
  for (let k = 0; k < 5000; k++) {                               // baki pembundaran: tambah lot pada yang paling jauh dari sasaran
    const x = l.filter(muatkah).sort((a, b) => (b.sasar - val(b)) - (a.sasar - val(a)))[0]; if (!x) break;
    x.lot++; if (ukur().rugi > modal * had / 100) { x.lot--; break; }
  }
  while (jum() + kosJ() > modal || ukur().rugi > modal * had / 100 + 1e-6) { const x = l.filter(x => x.lot).sort((a, b) => val(b) * b.c.sig - val(a) * a.c.sig)[0]; if (!x) break; x.lot--; }
  l = l.filter(x => x.lot).map(x => ({...x, nilai: val(x), pc: val(x) / modal * 100})).sort((a, b) => b.nilai - a.nilai);
  if (!l.length) return kosong;
  const u = ukur(), sektor = {}; for (const x of l) sektor[x.c.sektor] = (sektor[x.c.sektor] || 0) + x.pc;
  const dilabur = jum(), kos = kosJ();
  return {l, modal, had, dilabur, kos, tunai: modal - dilabur - kos, sig: u.s, jatuh: u.j, rugi: u.rugi, sektor, mahal: kosong.mahal, bahagian: dilabur / modal * 100};
}

// ---------- ujian tekanan: saham yang lebih kuat turun naiknya jatuh lebih dalam daripada pasaran
const SIG_TENGAH = (() => { const s = KO.map(c => c.sig).sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; })();
const beta = c => hadkan(c.sig / SIG_TENGAH, .5, 1.8);
function tekan(l, pasaran) {                                     // l = [{c, nilai}], pasaran = % kejatuhan
  const x = l.map(({c, nilai}) => ({c, nilai, jatuh: (1 - (1 - pasaran / 100) ** beta(c)) * 100})), N = l.reduce((a, b) => a + b.nilai, 0), rugi = x.reduce((a, b) => a + b.nilai * b.jatuh / 100, 0);
  return {x: x.sort((a, b) => b.nilai * b.jatuh - a.nilai * a.jatuh), rugi, pc: N ? rugi / N * 100 : 0, pulih: rugi < N && N ? (N / (N - rugi) - 1) * 100 : 0};
}
// ---------- saiz belian satu kaunter
const hentiAsal = c => { const v = c.harga * (1 - hadkan(2 * c.sig / Math.sqrt(12), 6, 35) / 100); return +v.toFixed(c.harga < 1 ? 3 : 2); };   // dua kali turun naik sebulan
function saizBelian({modal, risiko, harga, henti}) {
  if (!(harga > 0) || !(henti > 0) || henti >= harga || !(modal > 0)) return null;
  const rm = modal * risiko / 100, a = Math.floor(rm / ((harga - henti) * 100) + 1e-9), b = Math.floor(modal * HAD_KAUNTER / (harga * 100) + 1e-9), lot = Math.max(0, Math.min(a, b));
  return {lot, ikat: b < a ? 'kaunter' : 'rugi', nilai: lot * harga * 100, rugi: lot * (harga - henti) * 100, bolehRugi: rm, jarak: (1 - henti / harga) * 100, pc: lot * harga * 100 / modal * 100};
}

// ---------- latihan wang maya
const MAYA = () => ({tunai: 10000, beli: {}, m: {}, bulan: 0, jatuh: 0, nilai: [10000]});
const hargaMaya = (y, kod) => KOD[kod].harga * (y.m[kod] || 1);
const nilaiMaya = y => y.tunai + Object.entries(y.beli).reduce((a, [k, x]) => a + x.u * hargaMaya(y, k), 0);
function dagangMaya(y, kod, lot) {                               // lot > 0 beli, lot < 0 jual. Pulangkan '' jika berjaya
  const c = KOD[kod]; if (!c || !Number.isInteger(lot) || !lot) return 'lot';
  const v = Math.abs(lot) * 100 * hargaMaya(y, kod), k = kosBeli(v), ada = y.beli[kod];
  if (lot > 0) { if (v + k > y.tunai) return 'tunai'; y.tunai -= v + k; y.beli[kod] = {u: (ada?.u || 0) + lot * 100, k: (ada?.k || 0) + v + k}; }
  else { if (!ada || ada.u < -lot * 100) return 'unit'; y.tunai += v - k; const u = ada.u + lot * 100; if (u) y.beli[kod] = {u, k: ada.k * u / ada.u}; else delete y.beli[kod]; }
  return '';
}
function majuMaya(y, rawak = Math.random) {                      // sebulan ke hadapan: pergerakan rawak ikut turun naik setiap saham
  const z = () => Math.sqrt(-2 * Math.log(1 - rawak())) * Math.cos(2 * Math.PI * rawak()), zm = z();
  for (const c of KO) { const s = c.sig / 100 / Math.sqrt(12); y.m[c.kod] = hadkan((y.m[c.kod] || 1) * Math.exp(Math.log(1 + pulanganAsal(c.skor) / 100) / 12 - s * s / 2 + s * (Math.sqrt(KOR) * zm + Math.sqrt(1 - KOR) * z())), .02, 50); }
  y.bulan++; y.nilai = [...y.nilai, nilaiMaya(y)].slice(-61);
}
function jatuhMaya(y, pc = 20) { for (const c of KO) y.m[c.kod] = (y.m[c.kod] || 1) * (1 - pc / 100) ** beta(c); y.jatuh++; y.nilai = [...y.nilai, nilaiMaya(y)].slice(-61); }
const tugasMaya = y => { const k = Object.keys(y.beli); return [k.length >= 3 && new Set(k.map(x => KOD[x]?.sektor)).size >= 3, y.bulan >= 6, y.jatuh >= 1]; };
