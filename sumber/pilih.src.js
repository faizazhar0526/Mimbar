// Memilih data: salinan dalam aplikasi, atau salinan lebih baharu yang pernah dimuat turun dan lulus semakan.
// DATA_ASAL datang daripada data.js, yang dibina daripada data/syariah.json dan data/saham.json.
const SEKTOR = {
  I: ['Produk & perkhidmatan industri', 'Industrial products & services'], C: ['Produk & perkhidmatan pengguna', 'Consumer products & services'],
  T: ['Teknologi', 'Technology'], R: ['Hartanah', 'Property'], B: ['Pembinaan', 'Construction'], P: ['Perladangan', 'Plantation'],
  E: ['Tenaga', 'Energy'], L: ['Pengangkutan & logistik', 'Transportation & logistics'], H: ['Penjagaan kesihatan', 'Healthcare'],
  M: ['Telekomunikasi & media', 'Telecommunications & media'], U: ['Utiliti', 'Utilities'], F: ['Perkhidmatan kewangan', 'Financial services']};

// ---------- semakan. Pulangkan '' jika data sah, atau sebab ia ditolak.
const SAH = {
  kod: k => typeof k === 'string' && /^\d{4,5}$/.test(k),
  nama: n => typeof n === 'string' && n.length > 0 && n.length < 90,
  tarikh: t => typeof t === 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(t) && !isNaN(Date.parse(t)) && Date.parse(t) < Date.now() + 3 * 864e5,
  masa: t => typeof t === 'string' && !isNaN(Date.parse(t)) && Date.parse(t) < Date.now() + 3 * 864e5,
  no: v => typeof v === 'number' && isFinite(v)
};
function semakSyariah(d) {
  try {
    if (d.versi !== 1 || d.jenis !== 'syariah') return 'versi';
    if (!SAH.tarikh(d.tarikh) || !SAH.masa(d.dikemas) || !Number.isInteger(d.jumlahKaunter)) return 'tarikh';
    const nampak = new Set();
    for (const [k, l] of Object.entries(d.senarai)) {
      if (!/^[MAL]\|[ICTRBPELHMUF]$/.test(k) || !Array.isArray(l)) return 'sektor ' + k;
      for (const [kod, nama] of l) { if (!SAH.kod(kod) || !SAH.nama(nama) || nampak.has(kod)) return 'kaunter ' + kod; nampak.add(kod); }
    }
    if (nampak.size < 500 || nampak.size > d.jumlahKaunter) return 'jumlah';
    if (!Array.isArray(d.sejarah) || !d.sejarah.length) return 'sejarah';
    let dulu = '';
    for (const s of d.sejarah) {
      if (!SAH.tarikh(s.t) || s.t <= dulu || !s.patuh.every(SAH.kod) || !s.baruTidakPatuh.every(SAH.kod)) return 'sejarah ' + s.t;
      if (!s.gugur.every(g => SAH.kod(g[0]) && SAH.nama(g[1]) && (g[2] === '' || SEKTOR[g[2]]))) return 'sejarah ' + s.t;
      dulu = s.t;
    }
    if (dulu !== d.tarikh || d.sejarah[d.sejarah.length - 1].gugur.some(g => nampak.has(g[0]))) return 'sejarah';
    return '';
  } catch (e) { return 'bentuk'; }
}
function semakSaham(d) {
  try {
    if (d.versi !== 1 || d.jenis !== 'saham') return 'versi';
    if (!SAH.tarikh(d.tarikh) || !SAH.masa(d.dikemas) || !SAH.tarikh(d.kewangan.tarikh) || !SAH.nama(d.sumber) || !SAH.nama(d.kewangan.sumber)) return 'tarikh';
    if (!Array.isArray(d.syarikat) || d.syarikat.length < 30) return 'jumlah';
    const nampak = new Set();
    for (const c of d.syarikat) {
      if (!SAH.kod(c.kod) || nampak.has(c.kod) || !/^[A-Z0-9&.-]{2,12}$/.test(c.tk)) return 'kaunter ' + c.kod;
      nampak.add(c.kod);
      if (![c.harga, c.mc, c.dy, c.rev, c.ni, c.nm, c.de, c.julat].every(SAH.no) || c.harga <= 0 || c.mc <= 0 || c.dy < 0 || c.julat < 0 || c.julat > 100) return 'angka ' + c.kod;
      if (![c.pe, c.epsG, c.revG, c.fcf, c.opm, c.roe, c.cr].every(v => v === null || SAH.no(v))) return 'angka ' + c.kod;
      if (c.p.length !== 5 || !c.p.every(SAH.no) || c.sen.length !== 5 || (c.t && !SAH.tarikh(c.t))) return 'harga ' + c.kod;
    }
    return '';
  } catch (e) { return 'bentuk'; }
}
function semakDana(d) {
  try {
    if (d.versi !== 1 || d.jenis !== 'dana') return 'versi';
    if (!SAH.tarikh(d.tarikh) || !SAH.masa(d.dikemas) || !SAH.nama(d.sumber) || !SAH.nama(d.senarai.sumber) || !SAH.tarikh(d.senarai.tarikh)) return 'tarikh';
    if (d.kaunter.length < 5 || d.ut.length < 150 || d.prs.length < 10) return 'jumlah';
    const nampak = new Set(), sekali = k => !nampak.has(k) && !!nampak.add(k), J = ['', 'tunai', 'sukuk', 'campuran', 'ekuiti', 'reit', 'emas'], tiada = (v, f) => v === null || f(v);
    for (const k of d.kaunter) if (!/^\d{4}(EA|SS)?$/.test(k.kod) || !sekali(k.kod) || !SAH.nama(k.nama) || !['etf', 'reit'].includes(k.j) || !k.jejak.every(SAH.nama) || k.jejak.length !== 2 || ![3, 4, 5].includes(k.aras)
      || !tiada(k.harga, v => SAH.no(v) && v > 0) || !tiada(k.yuran, v => SAH.no(v) && v >= 0 && v < 10) || !tiada(k.sig, v => SAH.no(v) && v >= 0 && v < 300) || !tiada(k.dy, v => SAH.no(v) && v >= 0) || !tiada(k.t, SAH.tarikh)
      || (k.harga !== null && !k.t) || !tiada(k.p, p => p.length === 5 && p.every(v => tiada(v, SAH.no)))) return 'kaunter ' + k.kod;
    for (const x of d.ut) if (!Number.isInteger(x[0]) || !sekali('u' + x[0]) || !SAH.nama(x[1]) || !SAH.nama(x[2]) || !J.includes(x[3])) return 'dana ' + x[0];
    for (const x of d.prs) if (!Number.isInteger(x[0]) || !sekali('p' + x[0]) || !SAH.nama(x[1]) || !SAH.nama(x[2]) || !/^[gmcl]$/.test(x[3]) || !J.includes(x[4])) return 'prs ' + x[0];
    return '';
  } catch (e) { return 'bentuk'; }
}
const SEMAK = {syariah: semakSyariah, saham: semakSaham, dana: semakDana};

// ---------- pilih yang paling baharu
const lebihBaharu = (a, b) => a.tarikh !== b.tarikh ? a.tarikh > b.tarikh : Date.parse(a.dikemas) > Date.parse(b.dikemas);
const DATA = {...DATA_ASAL};
for (const j of ['syariah', 'saham', 'dana']) try {
  const d = JSON.parse(localStorage.getItem('mimbar-' + j) || 'null');
  if (d && !SEMAK[j](d) && lebihBaharu(d, DATA[j])) DATA[j] = d;
} catch (e) {}

// ---------- sumber data dalam internet
// '' = halaman claude.ai (tiada sambungan luar), './data/' = GitHub Pages, 'apk' = alamat GitHub pengguna
const MOD_DATA = '@@MOD@@';
const SUMBER_APK = '@@SUMBER@@';
const alamatGithub = v => {                       // terima nama pengguna GitHub atau alamat laman *.github.io
  v = String(v || '').trim().replace(/\/+$/, '');
  if (/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(v)) return `https://${v.toLowerCase()}.github.io/Mimbar/data/`;
  const m = v.match(/^(?:https:\/\/)?([a-z\d][a-z\d-]{0,38})\.github\.io(?:\/([\w.-]+))?(?:\/data)?$/i);
  return m ? `https://${m[1].toLowerCase()}.github.io/${m[2] || 'Mimbar'}/data/` : '';
};
function sumberData() {
  if (MOD_DATA !== 'apk') return MOD_DATA;
  try { return alamatGithub(localStorage.getItem('mimbar-sumber')) || alamatGithub(SUMBER_APK); } catch (e) { return alamatGithub(SUMBER_APK); }
}
async function muatTurun() {                      // {baharu: [...], ralat: '', ditolak: [...]}
  const u = sumberData(), h = {baharu: [], ditolak: [], ralat: ''};
  if (!u) return {...h, ralat: 'sumber'};
  for (const j of ['syariah', 'saham', 'dana']) try {
    const r = await fetch(u + j + '.json', {cache: 'no-cache', credentials: 'omit'});
    if (!r.ok) { h.ralat = 'http ' + r.status; continue; }
    const d = await r.json(), s = SEMAK[j](d);
    if (s) { h.ditolak.push(j + ': ' + s); continue; }
    if (lebihBaharu(d, DATA[j])) { localStorage.setItem('mimbar-' + j, JSON.stringify(d)); h.baharu.push(j); }
  } catch (e) { h.ralat = e instanceof SyntaxError ? 'json' : 'sambungan'; }
  if (!h.ralat) try { localStorage.setItem('mimbar-semak', new Date().toISOString()); } catch (e) {}
  return h;
}

// ---------- bentuk yang digunakan oleh model.js dan tathir.js
const SEJARAH = DATA.syariah.sejarah, TSC = DATA.syariah.tarikh, AKHIR = SEJARAH[SEJARAH.length - 1];
const BARU_GUGUR = AKHIR.gugur.filter(g => !AKHIR.baruTidakPatuh.includes(g[0]));
// Jumaat terakhir bulan Mei dan November
const jumaatAkhir = (y, m) => { const d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 2) % 7); return d.toISOString().slice(0, 10); };
const TSETERUSNYA = (() => { const y = +TSC.slice(0, 4); return [jumaatAkhir(y, 4), jumaatAkhir(y, 10), jumaatAkhir(y + 1, 4), jumaatAkhir(y + 1, 10)].find(t => Date.parse(t) > Date.parse(TSC) + 30 * 864e5); })();
