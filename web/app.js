{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const AWAL = {gaji: 0, kwsp: 11, potong: 0, komit: 0, belanja: 0, dana: 0, hutang: false}, JAWAB = {tempoh: null, jatuh: null, dana: null, alami: null, stabil: null};
const hariIni = (d = new Date()) => { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const KOSONG = () => ({id: 0, kod: '', nama: '', unit: 0, kos: 0, mula: true, ev: [{t: '', h: 0, d: 0}, {t: hariIni(), h: 0, d: 0}]});
const CONTOH = () => ({id: 0, kod: '', nama: 'Syarikat A', contoh: true, unit: 1000, kos: 0, mula: true, ev: [{t: '2025-03-10', h: 1, d: 30}, {t: '2025-11-28', h: 1.3, d: 20}, {t: '2026-05-29', h: 1.55, d: 25}, {t: '2026-12-24', h: 1.8, d: 0}]});
const DNA = () => ({bl: 0, th: 0, g: 0, y: 0, s: 0, prs: 0, kd: -1, ej: 0, eb: 0});     // kalkulator dana
const LAL = () => ({pel: {}, akaun: [false, false, false, false], maya: false, kod: '', mk: '', sah: {}, lulus: '', buka: -1}), STR = () => ({modal: 0, had: 20, gaya: 'tumbuh', n: 6, risiko: 2, kod: '', pasar: 20, src: 'p'});
const MULA = () => ({en: 0, mahir: 0, jawab: {...JAWAB}, siap: false, pilih: null, b: {...AWAL}, kod: '2089', amaun: 1000, tahun: 5, mu: null, banding: [], pantau: [], kira: KOSONG(), pegang: [], tutup: '', sorok: false, setuju: false, laluan: LAL(), maya: MAYA(), str: STR(), dana: DNA()});
const S = MULA();
const sah = k => k && Array.isArray(k.ev) && k.ev.length > 1 && k.ev.every(e => e && typeof e === 'object');
const muat = d => { if (d && typeof d === 'object') for (const k of Object.keys(S)) if (k in d && (typeof d[k] === typeof S[k] && d[k] !== null || k === 'mu' || k === 'pilih')) S[k] = d[k]; if (!KOD[S.kod]) S.kod = KOD['2089'] ? '2089' : KO[0].kod; if (!sah(S.kira)) S.kira = KOSONG(); S.pegang = Array.isArray(S.pegang) ? S.pegang.filter(sah) : []; };
try { muat(JSON.parse(localStorage.getItem('labur-syariah') || 'null')); } catch (e) {}
muat(window.claude?.hot?.data);
window.claude?.hot?.snapshot?.(() => S);
{ // data lama atau rosak: lengkapkan medan yang tiada dan buang yang tidak sah
  const campur = (asal, d) => Object.fromEntries(Object.entries(asal).map(([k, v]) => [k, d && typeof d[k] === typeof v && d[k] !== null && Array.isArray(d[k]) === Array.isArray(v) ? d[k] : v]));
  const lamaStr = S.str;
  S.laluan = campur(LAL(), S.laluan); S.maya = campur(MAYA(), S.maya); S.str = campur(STR(), S.str); S.dana = campur(DNA(), S.dana);
  // versi 1.5 ke bawah menyimpan angka contoh: kosongkan jika pengguna belum mengubahnya
  const sama = (x, y) => Object.keys(y).every(k => x[k] === y[k]);
  if (sama(S.b, {gaji: 3500, kwsp: 11, potong: 60, komit: 900, belanja: 1200, dana: 6500, hutang: false})) S.b = {...AWAL};
  if (!S.siap && sama(S.jawab, {tempoh: 1, jatuh: 1, dana: 1, alami: 0, stabil: 1})) S.jawab = {...JAWAB};
  if (sama(S.dana, {bl: 200, th: 15, g: 6, y: 1.8, s: 5, prs: 3000, kd: 11, ej: 570, eb: 540})) S.dana = DNA();
  if (lamaStr?.asal === true) S.str.modal = 0;
  if (S.kira.contoh) S.kira = KOSONG();
  for (const k of Object.keys(JAWAB)) if (![0, 1, 2].includes(S.jawab[k])) S.jawab[k] = null;
  S.siap = Object.values(S.jawab).every(v => v !== null);
  for (const k of Object.keys(S.maya.beli)) if (!KOD[k] || !(S.maya.beli[k]?.u > 0)) delete S.maya.beli[k];
  if (!GAYA.includes(S.str.gaya)) S.str.gaya = 'tumbuh'; if (!KOD[S.laluan.lulus]) S.laluan.lulus = ''; if (S.mahir && !S.setuju) S.mahir = 0;
}
const simpan = () => { try { localStorage.setItem('labur-syariah', JSON.stringify(S)); } catch (e) {} };

// L(ms, en) memilih bahasa; P memilih daripada pasangan [ms, en]
const L = (m, e) => S.en ? e : m, P = a => Array.isArray(a) ? a[S.en ? 1 : 0] : a;
const rm = (v, d = 0) => (v < 0 ? '−' : '') + 'RM' + Math.abs(v).toLocaleString('en-MY', {minimumFractionDigits: d, maximumFractionDigits: d});
const pc = (v, d = 1) => v === null ? '–' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%', tp = v => (v > 0 ? '+' : '') + pc(v);
const nb = (v, d = 2) => v === null ? '–' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
const besar = m => Math.abs(m) >= 1000 ? rm(m / 1000, 1) + L(' bilion', ' bn') : rm(m) + L(' juta', ' m');
const BLN = [['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']];
const tkh = t => { const [y, m, d] = String(t).split('-'); return d ? `${+d} ${BLN[S.en ? 1 : 0][m - 1]} ${y}` : '–'; };
const bln = t => { const [y, m] = t.split('-'); return `${BLN[S.en ? 1 : 0][m - 1]} ${y}`; };
const WR = ['var(--blue)', 'var(--mid)', 'var(--red)'], WT = ['var(--blue)', 'var(--mut)', 'var(--red)'];
const IK = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const pilihan = (a, v) => a.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(P(t))}</option>`).join('');
const ASET = [['Simpanan & sukuk', 'Savings & sukuk'], ['ETF / unit trust syariah', 'Shariah ETF / unit trust'], ['Saham individu', 'Individual shares']];

// ---------- profil risiko
const KUIZ = [
  ['tempoh', ['Bila anda perlukan wang ini?', 'When will you need this money?'], [['Kurang 3 tahun', 'Within 3 years'], ['3 hingga 7 tahun', '3 to 7 years'], ['Lebih 7 tahun', 'After 7 years']]],
  ['jatuh', ['Pelaburan RM1,000 jatuh kepada RM800 dalam sebulan. Anda akan…', 'Your RM1,000 falls to RM800 in a month. You would…'], [['Jual semua', 'Sell everything'], ['Tunggu', 'Wait'], ['Tambah jika syarikat masih sihat', 'Add more if the company is still healthy']]],
  ['dana', ['Dana kecemasan anda cukup untuk…', 'Your emergency fund covers…'], [['Kurang sebulan', 'Less than a month'], ['1 hingga 5 bulan', '1 to 5 months'], ['6 bulan atau lebih', '6 months or more']]],
  ['alami', ['Pengalaman anda dengan saham?', 'Your experience with shares?'], [['Belum pernah', 'None yet'], ['Pernah cuba', 'Tried it'], ['Biasa membaca laporan kewangan', 'I read financial reports']]],
  ['stabil', ['Pendapatan anda…', 'Your income is…'], [['Tidak tetap', 'Irregular'], ['Tetap', 'Steady'], ['Tetap, dengan lebihan setiap bulan', 'Steady, with money left over each month']]]];
const asalB = () => !(S.b.gaji > 0);                              // bajet belum diisi
function risiko() {
  if (S.pilih !== null) return S.pilih;
  if (!S.siap) return 0;                                         // belum dijawab: guna profil paling berhati-hati
  const j = S.jawab, t = Object.values(j).reduce((a, b) => a + b, 0);
  return j.tempoh === 0 || j.dana === 0 ? 0 : t <= 4 ? 0 : t <= 7 ? 1 : 2;
}
function lProfil() {
  $('kuiz').innerHTML = KUIZ.map(([k, s, o]) => `<fieldset><legend>${P(s)}</legend><div class="row">${o.map((x, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${S.jawab[k] === i}">${P(x)}</button>`).join('')}</div></fieldset>`).join('');
  const r = risiko(), p = PROFIL[r], ada = S.siap || S.pilih !== null, baki = Object.values(S.jawab).filter(v => v === null).length, kunci = S.pilih === null && S.siap && (S.jawab.tempoh === 0 || S.jawab.dana === 0);
  $('hasil').innerHTML = (ada ? `<div class="kv st" style="gap:8px"><span class="k">${S.pilih === null ? L('Profil anda ikut jawapan', 'Your profile, from your answers') : L('Profil pilihan sendiri', 'Profile you chose')}</span><div class="big" style="font-size:clamp(26px,2.3vw,34px)">${P(p.nama)}</div><p>${P(p.ket)}</p></div>` : `<div class="kv st" style="gap:8px"><span class="k">${L('Profil anda', 'Your profile')}</span><div class="big" style="font-size:clamp(26px,2.3vw,34px)">${L(`${baki} soalan lagi`, `${baki} ${baki === 1 ? 'question' : 'questions'} to go`)}</div><p>${L('Jawab semua soalan untuk mengetahui profil anda. Buat masa ini, Mimbar menggunakan profil Konservatif.', 'Answer every question to find your profile. Until then, Mimbar uses the Conservative profile.')}</p></div>`) + `${kunci ? `<p class="r">${L('Dihadkan kepada Konservatif kerana wang diperlukan dalam masa terdekat atau dana kecemasan belum ada.', 'Limited to Conservative because you need the money soon or have no emergency fund yet.')}</p>` : ''}<h3>${L('Campuran wang pelaburan', 'How to split your investment money')}</h3>${ASET.map((n, i) => `<div><div class="row" style="justify-content:space-between"><span>${P(n)}</span><b>${p.campur[i]}%</b></div><div class="bar"><i style="width:${p.campur[i]}%"></i></div></div>`).join('')}
  <h3>${L('Tukar profil sendiri', 'Choose a profile yourself')}</h3><div class="row">${PROFIL.map((x, i) => `<button data-p="${i}" aria-pressed="${ada && r === i}">${P(x.nama)}</button>`).join('')}${S.pilih !== null ? `<button data-p="">${L('Ikut kuiz', 'Use the quiz')}</button>` : ''}</div><a class="btn pri" href="#bajet">${L('Seterusnya: kira bajet gaji', 'Next: work out your budget')}</a><a class="btn" href="#dana">${L('Lihat ETF dan dana', 'See ETFs and funds')}</a>`;
}
$('v-profil').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) { S.jawab[b.dataset.k] = +b.dataset.v; S.pilih = null; S.siap = Object.values(S.jawab).every(v => v !== null); } else S.pilih = b.dataset.p === '' ? null : +b.dataset.p;
  const f = b.dataset.k ? `[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]` : `[data-p="${b.dataset.p}"]`;
  lProfil(); lUtama(); lBajet(); simpan(); document.querySelector('#v-profil ' + f)?.focus();
});

// ---------- bajet
const MEDAN = [['gaji', ['Gaji kasar sebulan (RM)', 'Gross monthly salary (RM)']], ['kwsp', ['Caruman KWSP anda (%)', 'Your EPF contribution (%)']], ['potong', ['PERKESO, SIP, PCB, zakat (RM)', 'SOCSO, EIS, PCB tax, zakat (RM)']], ['komit', ['Komitmen: rumah, kereta, PTPTN (RM)', 'Commitments: home, car, PTPTN (RM)']], ['belanja', ['Belanja hidup sebulan (RM)', 'Monthly living costs (RM)']], ['dana', ['Dana kecemasan terkumpul (RM)', 'Emergency fund so far (RM)']]];
$('borang').innerHTML = MEDAN.map(([k, l]) => `<label><span id="bl-${k}"></span><input id="b-${k}" type="number" inputmode="decimal" min="0" ${k === 'kwsp' ? 'max="100"' : ''} step="any" placeholder="0"></label>`).join('');
const isi = () => { for (const [k] of MEDAN) $('b-' + k).value = S.b[k] || ''; $('b-hutang').checked = S.b.hutang; };
function lBajet() {
  for (const [k, l] of MEDAN) $('bl-' + k).textContent = P(l);
  const r = risiko(), h = bajet(S.b, r), u = h.bersih > 0 ? h.bersih : 1;
  const bhg = [[L('Komitmen', 'Commitments'), S.b.komit, 'var(--ink)'], [L('Belanja hidup', 'Living costs'), S.b.belanja, 'var(--mid)'], [L('Pelaburan', 'Investment'), h.labur, 'var(--red)'], [L('Dana kecemasan & simpanan', 'Emergency fund & savings'), h.simpan, 'var(--blue)'], [L('Baki bebas', 'Free to spend'), h.bebas, 'var(--line)']];
  lBaki();
  if (asalB()) { $('bajetH').innerHTML = `<div class="kv st" style="gap:6px"><span class="k">${L('Cadangan pelaburan', 'Suggested investment')}</span><div class="big">–</div><p>${L('Isi gaji, komitmen, belanja dan dana kecemasan anda. Kiraannya akan muncul di sini.', 'Enter your salary, commitments, spending and emergency fund. The result will appear here.')}</p></div>`; return; }
  $('bajetH').innerHTML = `<div class="kv st" style="gap:6px"><span class="k">${L('Cadangan pelaburan, profil', 'Suggested investment, profile:')} ${P(PROFIL[r].nama)}</span><div class="big">${pc(h.pct, h.pct < 10 ? 1 : 0)}</div><p>${L(`daripada gaji bersih, iaitu <b>${rm(h.labur)}</b> sebulan.`, `of take-home pay, or <b>${rm(h.labur)}</b> a month.`)}</p></div>
  <p>${P(h.sebab)}</p>${h.lebih < 0 ? `<p class="r">${L(`Kekurangan ${rm(-h.lebih)} sebulan.`, `You are short by ${rm(-h.lebih)} a month.`)}</p>` : ''}
  <div class="st" style="gap:6px"><div class="sb" role="img" aria-label="${L('Pembahagian gaji bersih', 'How take-home pay is split')}">${bhg.map(x => `<i style="flex:${Math.max(0, x[1])};background:${x[2]}"></i>`).join('')}</div>
  <div class="leg">${bhg.map(x => `<div><i style="background:${x[2]}"></i><span>${x[0]}</span><b>${rm(x[1])}</b><span>${pc(x[1] / u * 100, 0)}</span></div>`).join('')}<div><i></i><b>${L('Gaji bersih', 'Take-home pay')}</b><b>${rm(h.bersih)}</b><span></span></div></div>
  <p class="k">${L(`Selepas KWSP ${rm(h.kwsp)} dan potongan lain ${rm(S.b.potong)}.`, `After EPF of ${rm(h.kwsp)} and other deductions of ${rm(S.b.potong)}.`)}</p></div>
  <div><h3>${L(`Dana kecemasan: ${h.bulan.toFixed(1)} daripada 6 bulan`, `Emergency fund: ${h.bulan.toFixed(1)} of 6 months`)}</h3><div class="bar" style="margin:8px 0"><i style="width:${Math.min(100, h.bulan / 6 * 100)}%"></i></div>${h.capai ? `<p class="k">${L(`Dengan ${rm(h.simpan)} sebulan, sasaran 6 bulan (${rm(h.perlu * 6)}) dicapai dalam kira-kira ${h.capai} bulan.`, `At ${rm(h.simpan)} a month, you reach the 6-month target (${rm(h.perlu * 6)}) in about ${h.capai} months.`)}</p>` : ''}</div>
  ${h.labur > 0 ? `<div><h3>${L(`Bahagikan ${rm(h.labur)} itu`, `Splitting that ${rm(h.labur)}`)}</h3><div class="leg">${ASET.map((n, i) => `<div><i style="background:var(--blue);opacity:${1 - i * .3}"></i><span>${P(n)}</span><b>${rm(h.labur * PROFIL[r].campur[i] / 100)}</b><span>${PROFIL[r].campur[i]}%</span></div>`).join('')}</div><p class="k" style="margin-top:8px">${L('Jumlah kecil untuk saham boleh dikumpul beberapa bulan dahulu supaya kos brokeraj minimum tidak memakan pulangan.', 'Save up small amounts for shares over a few months so minimum brokerage does not eat into returns.')}</p></div>` : ''}
  <div class="row"><a class="btn pri" href="#analisis" data-padan>${L('Lihat syarikat yang sepadan', 'See matching companies')}</a><a class="btn" href="#dana">${L('Lihat ETF dan dana', 'See ETFs and funds')}</a><a class="btn" href="#profil">${L('Tukar profil', 'Change profile')}</a></div>`;
}
$('borang').addEventListener('input', e => { const k = e.target.id.slice(2); S.b[k] = Math.max(0, Math.min(k === 'kwsp' ? 100 : 1e7, +e.target.value || 0)); lBajet(); simpan(); });
$('b-hutang').addEventListener('change', e => { S.b.hutang = e.target.checked; lBajet(); simpan(); });
$('b-semula').addEventListener('click', () => { S.b = {...AWAL}; isi(); lBajet(); simpan(); });

// ---------- pengumuman penting
// Pegangan bermasalah: kodnya kini tidak patuh dalam senarai SC, atau peristiwa terakhir yang diisi ialah kehilangan status.
const masalah = () => S.pegang.filter(k => !k.jual && (k.kod && status(k.kod) ? !status(k.kod).patuh : !(k.ev.length % 2 === 0 ? k.mula : !k.mula)));
function lAmaran() {
  const m = masalah(), a = $('amaran'), nm = [...new Set(m.map(k => k.nama))];
  a.hidden = !m.length && (!BARU_GUGUR.length || S.tutup === TSC);
  a.innerHTML = `<div class="in${m.length ? ' gawat' : ''}"><span class="lc">${IK('loceng')}</span>` + (m.length ? `<p><b>${L('Jual secepat mungkin:', 'Sell as soon as possible:')} ${nm.map(esc).join(', ')}.</b> ${L('Pegangan anda sudah tidak patuh syariah. Dividen dan kenaikan harga selepas tarikh gugur perlu didermakan.', 'Your holding is no longer Shariah-compliant. Dividends and price gains after the date it lost its status must be donated.')}</p><a class="btn pri" href="#penyucian" data-buka="${m[0].id}">${L('Kira bahagian derma', 'Work out the donation')}</a>`
    : `<p><b>${L('Pengumuman penting: ' + BARU_GUGUR.length + ' kaunter hilang status patuh syariah pada ' + tkh(TSC) + '.', 'Important notice: ' + BARU_GUGUR.length + ' counters lost Shariah-compliant status on ' + tkh(TSC) + '.')}</b> ${L('Jika anda memegangnya, jual secepat mungkin dan dermakan keuntungan selepas tarikh itu.', 'If you hold one, sell as soon as possible and donate any gains made after that date.')}</p><a class="btn pri" href="#penyucian">${L('Semak saham saya', 'Check my shares')}</a><button data-tutup>${L('Tutup', 'Dismiss')}</button>`) + '</div>';
}
$('amaran').addEventListener('click', e => {
  if (e.target.closest('[data-tutup]')) { S.tutup = TSC; lAmaran(); simpan(); }
  const b = e.target.closest('[data-buka]'); if (b) buka(b.dataset.buka);
});

// ---------- penyucian (tathir)
const KIRAAN = [...new Set([...Object.keys(SCMAP), ...Object.keys(NAMA_TP)])].map(k => [k, namaKod(k)]).sort((a, b) => a[1].localeCompare(b[1]));
const cariKod = v => { const q = v.trim().toLowerCase(); if (!q) return null; const m = q.match(/\((\d{4,5})\)$/) || q.match(/^(\d{4,5})$/); if (m) return KIRAAN.find(x => x[0] === m[1]) || null; return KIRAAN.find(x => x[1].toLowerCase() === q || KOD[x[0]]?.tk.toLowerCase() === q) || null; };
const patuhPada = (k, i) => i % 2 === 0 ? k.mula : !k.mula;      // status bermula pada peristiwa i
const tajukEv = (k, i) => i === 0 ? L('Beli', 'Buy') : i === k.ev.length - 1 ? L('Jual, atau harga hari ini', 'Sell, or today’s price') : patuhPada(k, i) ? L('Kembali patuh syariah', 'Compliant again') : L('Hilang status patuh syariah', 'Loses Shariah status');
function ikutSejarah(k) {                                        // isi tarikh pertukaran status daripada senarai SC
  const r = RIWAYAT[k.kod] || [], beli = k.ev[0].t || '0', j = k.ev[k.ev.length - 1], ev = [k.ev[0]];
  const i0 = r.findIndex(x => !x.patuh); if (i0 < 0) { k.mula = true; k.ev = [k.ev[0], j]; return; }
  const rr = r.slice(i0), dulu = rr.filter(x => x.t <= beli); k.mula = dulu.length ? dulu[dulu.length - 1].patuh : true;
  let kini = k.mula; for (const x of rr) if (x.t > beli && x.patuh !== kini && (!j.t || x.t <= j.t)) { ev.push({t: x.t, h: 0, d: 0}); kini = x.patuh; }
  k.ev = [...ev, j];
}
function lBorangT() {
  const k = S.kira, st = k.kod ? status(k.kod) : null, n = k.ev.length;
  $('tBorang').innerHTML = `<label><span>${L('Kaunter: taip nama atau kod', 'Counter: type a name or code')}</span><input id="t-nama" autocomplete="off" autocorrect="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="t-l" value="${esc(k.contoh ? L('Syarikat A', 'Company A') : k.kod ? `${k.nama} (${k.kod})` : k.nama)}"></label><div class="cad" id="t-l"></div>
  ${k.contoh ? `<p class="k">${L('Contoh rekaan: Syarikat A hilang status, kemudian kembali patuh. Gantikan dengan saham anda.', 'Made-up example: Company A loses its status, then regains it. Replace it with your own shares.')}</p>` : st ? `<p><b class="${st.patuh ? 'bl' : 'r'}">${st.patuh ? L('Kini patuh syariah', 'Currently Shariah-compliant') : L('Kini tidak patuh syariah', 'Currently non-compliant')}</b>${st.sejak ? L(' sejak ', ' since ') + tkh(st.sejak) : ''}. <span class="k">${n > 2 ? L('Tarikh pertukaran status diisi daripada senarai SC. Masukkan harga pasaran pada setiap tarikh.', 'Status-change dates come from the SC lists. Enter the market price on each date.') : ''}</span></p>` : k.nama ? `<p class="k">${L('Kaunter ini tidak dikenali dalam senarai yang dimuatkan. Isi tarikh pertukaran status sendiri.', 'This counter is not in the lists loaded here. Enter the status-change dates yourself.')}</p>` : ''}
  <div class="f"><label><span>${L('Bilangan unit', 'Number of units')}</span><input id="t-unit" type="number" inputmode="numeric" min="1" step="1" value="${k.unit || ''}"></label><label><span>${L('Kos brokeraj dan yuran (RM)', 'Brokerage and fees (RM)')}</span><input id="t-kos" type="number" inputmode="decimal" min="0" step="any" value="${k.kos || ''}" placeholder="0"></label></div>
  <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="t-silap"${k.mula ? '' : ' checked'}><span>${L('Kaunter ini sudah tidak patuh semasa saya membelinya', 'The counter was already non-compliant when I bought it')}</span></label>
  ${k.ev.map((e, i) => `<div class="ev ${i === n - 1 ? (patuhPada(k, i - 1) ? '' : 'x') : patuhPada(k, i) ? '' : 'x'}"><h3>${i + 1}. ${tajukEv(k, i)}</h3><div class="g3"><label><span>${L('Tarikh', 'Date')}</span><input id="t-t${i}" data-i="${i}" data-f="t" type="date" value="${esc(e.t || '')}"></label><label><span>${L('Harga seunit (RM)', 'Price per unit (RM)')}</span><input id="t-h${i}" data-i="${i}" data-f="h" type="number" inputmode="decimal" min="0" step="any" value="${e.h || ''}"></label>${i < n - 1 ? `<label><span>${L('Dividen sehingga langkah seterusnya (RM)', 'Dividends until the next step (RM)')}</span><input id="t-d${i}" data-i="${i}" data-f="d" type="number" inputmode="decimal" min="0" step="any" value="${e.d || ''}" placeholder="0"></label>` : ''}</div></div>`).join('')}
  <div class="row"><button data-a="tambah"${n > 8 ? ' disabled' : ''}>${L('Tambah pertukaran status', 'Add a status change')}</button>${n > 2 ? `<button data-a="buang">${L('Buang pertukaran terakhir', 'Remove the last change')}</button>` : ''}<button data-a="kosong">${L('Kosongkan', 'Clear')}</button><button data-a="contoh">${L('Contoh', 'Example')}</button></div>
  <p class="k">${L('Beli beberapa kali? Kira setiap belian secara berasingan.', 'Bought more than once? Calculate each purchase separately.')}</p>`;
}
const KES = {
  patuh: ['Patuh: semua boleh disimpan', 'Compliant: keep all of it'], atas: ['Tidak patuh: dividen dan kenaikan harga didermakan', 'Non-compliant: donate dividends and price gains'],
  bawah: ['Tidak patuh, harga gugur di bawah kos: derma hanya lebihan atas kos', 'Non-compliant, price was below cost: donate only what exceeds cost'], silap: ['Terbeli semasa tidak patuh: semua keuntungan didermakan', 'Bought while non-compliant: donate all gains']};
function lHasilT() {
  const k = S.kira, m = semakTathir(k), H = $('tHasil');
  document.querySelectorAll('#tBorang input[data-i]').forEach(x => x.setAttribute('aria-invalid', m.some(y => y[0] === +x.dataset.i && (x.dataset.f === 'h' ? y[1] === 'harga' : x.dataset.f === 't' && y[1] !== 'harga'))));
  if (!k.nama && !k.unit && !k.ev.some(e => e.h > 0)) {          // borang belum disentuh
    document.querySelectorAll('#tBorang [aria-invalid]').forEach(x => x.setAttribute('aria-invalid', false));
    H.innerHTML = `<h2>${L('Keputusan muncul di sini', 'Your result appears here')}</h2><p>${L('Mulakan dengan nama kaunter, bilangan unit dan harga belian anda. Mimbar akan mengasingkan bahagian yang perlu didermakan.', 'Start with the counter, the number of units and your buying price. Mimbar will separate the part to donate.')}</p><div class="row"><button data-a="contoh">${L('Tunjukkan contoh kiraan', 'Show an example')}</button></div>`; return;
  }
  if (m.length) {
    H.innerHTML = `<h2>${L('Lengkapkan maklumat', 'Complete the details')}</h2><ul>${m.map(([i, a]) => `<li>${a === 'unit' ? L('Isi bilangan unit.', 'Enter the number of units.') : `${i + 1}. ${tajukEv(k, i)}: ` + (a === 'harga' ? L('isi harga seunit.', 'enter the price per unit.') : a === 'tarikh' ? L('isi tarikh.', 'enter the date.') : L('tarikh mesti selepas langkah sebelumnya.', 'the date must be after the previous step.'))}</li>`).join('')}</ul>${k.kod && status(k.kod)?.patuh === false ? `<div class="tx"><p><b>${esc(k.nama)}: ${L('jual secepat mungkin.', 'sell as soon as possible.')}</b></p><p>${L('Kaunter ini tidak patuh syariah sejak ', 'This counter has been non-compliant since ')}${tkh(status(k.kod).sejak)}.</p></div>${kadAlt(k.kod)}` : ''}`; return;
  }
  const r = kiraTathir(k), T = r.tempoh, akhir = T[T.length - 1], unt = r.jumlah;
  let amar = '';
  if (!r.patuhKini) {
    const gug = akhir.dari, wajib = akhir.kes === 'atas', silap = akhir.kes === 'silap';
    const tunggu = !wajib && !silap && r.nilai + r.div < r.C;
    amar = `<div class="tx"><p><b>${tunggu ? L('Jual, selewat-lewatnya sebaik sahaja pulang modal.', 'Sell, at the latest once you break even.') : L('Jual secepat mungkin.', 'Sell as soon as possible.')}</b> ${esc(k.nama || L('Kaunter ini', 'This counter'))} ${L('tidak patuh syariah sejak ', 'has been non-compliant since ')}${tkh(gug.t)}.</p><p>${silap ? L('SC menasihatkan jualan dalam sebulan selepas anda mengetahui statusnya.', 'SC advises selling within a month of finding out its status.') : wajib ? L('Harga pada tarikh itu sama atau melebihi kos anda, jadi jualan ialah wajib. Setiap dividen dan kenaikan selepasnya bukan milik anda.', 'The price on that date was at or above your cost, so you must sell. Any dividend or price gain since then is not yours to keep.')
      : r.nilai + r.div >= r.C ? L('Dividen dan nilai pasaran sudah menyamai kos anda. Kelonggaran untuk memegang telah tamat.', 'Dividends and market value now cover your cost. The allowance to keep holding has ended.')
      : L(`Harga masih di bawah kos, jadi SC membenarkan anda menunggu sehingga pulang modal, iaitu kira-kira ${rm(r.pulangModal, 3)} seunit selepas mengambil kira dividen. Menjual lebih awal juga boleh.`, `The price is still below cost, so SC lets you wait until you break even, at about ${rm(r.pulangModal, 3)} per unit after dividends. You may also sell earlier.`)}</p></div>`;
  } else if (T.length > 1) amar = `<p><b class="bl">${L('Kaunter ini sudah patuh semula.', 'This counter is compliant again.')}</b> ${L('Anda boleh terus memegangnya, tetapi asingkan bahagian derma di bawah.', 'You may keep holding it, but set aside the donation below.')}</p>`;
  const simpanP = Math.max(0, r.simpan), tot = r.derma + simpanP;
  H.innerHTML = `${amar}<div class="dua"><div><span class="k">${L('Didermakan', 'To donate')}</span><div class="big r">${rm(r.derma, 2)}</div></div><div><span class="k">${r.simpan < 0 ? L('Rugi bersih anda', 'Your net loss') : L('Keuntungan boleh disimpan', 'Profit you keep')}</span><div class="big">${rm(Math.abs(r.simpan), 2)}</div></div></div>
  ${tot > 0 ? `<div class="sbar" role="img" aria-label="${L('Nisbah derma dan simpan', 'Share donated and kept')}"><i style="flex:${r.derma};background:var(--redb)"></i><i style="flex:${simpanP};background:var(--blueb)"></i></div>` : ''}
  <svg id="garis" role="img" aria-label="${L('Harga dan status ikut masa', 'Price and status over time')}"></svg>
  <div class="scroll"><table><thead><tr><th>${L('Tempoh', 'Period')}</th><th>${L('Harga', 'Price')}</th><th>${L('Dividen', 'Dividends')}</th><th>${L('Derma', 'Donate')}</th></tr></thead><tbody>${T.map(x => `<tr><td style="white-space:normal">${tkh(x.dari.t)} – ${tkh(x.hingga.t)}<br><span class="k${x.patuh ? '' : ' r'}">${P(KES[x.kes])}</span></td><td>${x.ubah > 0 ? '+' : ''}${rm(x.ubah, 2)}</td><td>${rm(x.div, 2)}</td><td class="${x.derma > 0 ? 'r' : ''}">${rm(x.derma, 2)}</td></tr>`).join('')}
  ${r.dipotong > .004 ? `<tr><td style="white-space:normal">${L('Pelarasan: kenaikan yang hilang semula sebelum jualan', 'Adjustment: gains lost again before the sale')}</td><td></td><td></td><td>${rm(-r.dipotong, 2)}</td></tr>` : ''}
  ${r.kos ? `<tr><td>${L('Kos brokeraj dan yuran', 'Brokerage and fees')}</td><td>${rm(-r.kos, 2)}</td><td></td><td></td></tr>` : ''}<tr><td><b>${L('Jumlah', 'Total')}</b></td><td><b>${r.nilai - r.C > 0 ? '+' : ''}${rm(r.nilai - r.C, 2)}</b></td><td><b>${rm(r.div, 2)}</b></td><td class="r"><b>${rm(r.derma, 2)}</b></td></tr></tbody></table></div>
  <p>${unt >= 0 ? L(`Jumlah keuntungan ${rm(unt, 2)} − derma ${rm(r.derma, 2)} = <b>${rm(r.simpan, 2)}</b>. Modal ${rm(r.C, 2)} kekal milik anda.`, `Total profit ${rm(unt, 2)} − donation ${rm(r.derma, 2)} = <b>${rm(r.simpan, 2)}</b>. Your capital of ${rm(r.C, 2)} stays yours.`) : L(`Keseluruhannya pelaburan ini rugi ${rm(-unt, 2)}${r.derma > 0 ? ', tetapi dividen tempoh tidak patuh masih perlu didermakan' : ', jadi tiada keuntungan untuk didermakan'}.`, `Overall this investment lost ${rm(-unt, 2)}${r.derma > 0 ? ', but dividends from the non-compliant period must still be donated' : ', so there is no profit to donate'}.`)}</p>
  ${r.derma > 0 ? `<div><h3>${L('Ke mana derma ini disalurkan', 'Where to send the donation')}</h3><p style="margin-top:6px">${L('Rumah kebajikan tempatan yang berdaftar, baitulmal negeri, atau badan kebajikan lain. Simpan resit. Derma ini membersihkan pulangan tidak patuh dan tidak menggantikan zakat anda.', 'A registered local welfare home, your state baitulmal, or another charitable body. Keep the receipt. This donation cleanses non-compliant returns and does not replace your zakat.')}</p></div>` : ''}
  ${T.length > 2 || T.length === 2 && !k.mula ? `<p class="k">${L('Kiraan bagi kaunter yang kembali patuh ialah kaedah cadangan apps ini, kerana SC tidak menyatakan caranya. Sahkan dengan penasihat syariah.', 'The calculation for a counter that regains its status is this app’s proposed method, because SC does not specify one. Confirm it with a Shariah adviser.')}</p>` : ''}
  <div class="row"><button class="pri" data-a="simpan">${S.pegang.some(x => x.id === k.id && k.id) ? L('Kemas kini pegangan', 'Update holding') : L('Simpan dalam pegangan', 'Save to my holdings')}</button><button data-a="salin">${L('Salin ringkasan', 'Copy summary')}</button></div>${!r.patuhKini && k.kod ? kadAlt(k.kod) : ''}`;
  lGaris(r);
}
function lGaris(r) {
  const s = $('garis'); if (!s) return; const W = s.clientWidth, k = S.kira, n = k.ev.length; if (!W) return;
  const H = 230, hh = k.ev.map(e => e.h), hi = Math.max(...hh), lo = Math.min(...hh), T = 40, B = 60, J = W < 400 ? 25 : 34;
  const x = i => J + i / (n - 1) * (W - J * 2), y = v => hi === lo ? (T + H - B) / 2 : T + 14 + (hi - v) / (hi - lo) * (H - T - B - 28);
  let o = '';
  r.tempoh.forEach((p, i) => {
    const w = x(i + 1) - x(i), t = p.patuh ? L('Patuh', 'Compliant') : w < L(78, 86) ? L('Tidak', 'Not') : L('Tidak patuh', 'Not compliant');
    o += `<rect x="${x(i)}" y="${T - 24}" width="${w - 2}" height="${H - T - B + 24}" fill="${p.patuh ? 'var(--tint)' : 'var(--red)'}" opacity="${p.patuh ? 1 : .13}"/><text x="${x(i) + w / 2}" y="${T - 7}" text-anchor="middle" style="font-weight:600;font-size:${w < 100 ? 13 : 14}px;fill:${p.patuh ? 'var(--blue)' : 'var(--red)'}">${w < 62 ? '' : t}</text>`;
  });
  r.tempoh.forEach((p, i) => o += `<line x1="${x(i)}" y1="${y(hh[i])}" x2="${x(i + 1)}" y2="${y(hh[i + 1])}" stroke="${p.patuh ? 'var(--blue)' : 'var(--red)'}" stroke-width="3"/>`);
  k.ev.forEach((e, i) => { const [ty, tm, td] = e.t.split('-'), ganjil = n > 5 && W < 520 && i % 2, naik = y(e.h) - 12 > T + 4; o += `<circle cx="${x(i)}" cy="${y(e.h)}" r="5" fill="var(--ink)"/><text x="${x(i)}" y="${naik ? y(e.h) - 11 : y(e.h) + 21}" text-anchor="middle">${rm(e.h, e.h < 1 ? 3 : 2)}</text>${ganjil ? '' : `<text x="${x(i)}" y="${H - 38}" text-anchor="middle">${+td} ${BLN[S.en ? 1 : 0][tm - 1]}</text><text x="${x(i)}" y="${H - 20}" text-anchor="middle" style="fill:var(--mut)">${ty}</text>`}`; });
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px'; s.innerHTML = o;
}
function lPegang() {
  lBaki();
  $('pegang').innerHTML = S.pegang.length ? S.pegang.map(k => {
    const ok = !semakTathir(k).length, r = ok ? kiraTathir(k) : null, b = masalah().includes(k);
    return `<div class="pg"><div><b>${esc(k.nama || L('Tanpa nama', 'Unnamed'))}</b><br><span class="${b ? 'r' : 'k'}">${k.jual ? L('Sudah dijual', 'Sold') : b ? L('Tidak patuh: jual secepat mungkin', 'Non-compliant: sell as soon as possible') : L('Patuh syariah', 'Shariah-compliant')} · ${(k.unit || 0).toLocaleString('en-MY')} ${L('unit', 'units')}</span></div>
    <div><span class="k">${L('Didermakan', 'To donate')}</span><br><b class="r">${r ? rm(r.derma, 2) : '–'}</b></div><div><span class="k">${r && r.simpan < 0 ? L('Rugi bersih', 'Net loss') : L('Boleh disimpan', 'You keep')}</span><br><b>${r ? rm(Math.abs(r.simpan), 2) : '–'}</b></div>
    <div class="row"><button data-buka="${k.id}">${L('Buka', 'Open')}</button><button data-jual="${k.id}" aria-pressed="${!!k.jual}">${L('Sudah jual', 'Sold')}</button><button data-padam="${k.id}">${L('Padam', 'Delete')}</button></div></div>`;
  }).join('') : `<p class="k">${L('Belum ada. Isi borang di atas dan tekan “Simpan dalam pegangan”.', 'Nothing yet. Fill in the form above and select “Save to my holdings”.')}</p>`;
}
const salin = k => JSON.parse(JSON.stringify(k));
function buka(id) { const k = S.pegang.find(x => x.id === +id); if (k) { S.kira = salin(k); lBorangT(); lHasilT(); simpan(); } }
function kiraBaru(kod) {                                         // mulakan kiraan untuk satu kaunter dengan tarikh SC
  S.kira = {id: 0, kod, nama: namaKod(kod), unit: 0, kos: 0, mula: true, ev: [{t: '', h: 0, d: 0}, {t: hariIni(), h: KOD[kod]?.harga || 0, d: 0}]};
  ikutSejarah(S.kira); lBorangT(); lHasilT(); simpan(); location.hash = 'penyucian'; scrollTo(0, 0); $('t-unit')?.focus({preventScroll: true});
}
function lCadangan(v) {                                          // cadangan kaunter semasa menaip
  const q = v.trim().toLowerCase(), l = q.length < 2 ? [] : KIRAAN.filter(x => (x[1] + ' ' + x[0] + ' ' + (KOD[x[0]]?.tk || '')).toLowerCase().includes(q)).sort((a, b) => b[1].toLowerCase().startsWith(q) - a[1].toLowerCase().startsWith(q)).slice(0, 6);
  $('t-l').innerHTML = l.map(x => `<button type="button" data-kod="${x[0]}">${esc(x[1])} (${x[0]})${status(x[0])?.patuh === false ? `<span class="r">&nbsp;· ${L('tidak patuh', 'non-compliant')}</span>` : ''}</button>`).join('');
  $('t-nama').setAttribute('aria-expanded', !!l.length);
}
// Pilih sebelum medan hilang fokus, supaya senarai tidak dilukis semula di bawah jari
$('tBorang').addEventListener('pointerdown', e => { if (e.target.closest('[data-kod]')) e.preventDefault(); });
$('tBorang').addEventListener('click', e => { const b = e.target.closest('[data-kod]'); if (b) { const n = $('t-nama'); n.value = `${namaKod(b.dataset.kod)} (${b.dataset.kod})`; n.dispatchEvent(new Event('change', {bubbles: true})); $('t-unit').focus({preventScroll: true}); } });
$('tBorang').addEventListener('input', e => {
  const k = S.kira, i = e.target.id, d = e.target.dataset;
  if (i === 't-nama') { lCadangan(e.target.value); return; }
  delete k.contoh;
  if (i === 't-unit') k.unit = Math.max(0, Math.floor(+e.target.value || 0)); else if (i === 't-kos') k.kos = Math.max(0, +e.target.value || 0);
  else if (d.f === 't') k.ev[+d.i].t = e.target.value; else if (d.f) k.ev[+d.i][d.f] = Math.max(0, +e.target.value || 0); else return;
  lHasilT(); simpan();
});
$('tBorang').addEventListener('change', e => {
  const k = S.kira;
  if (e.target.id === 't-nama') {
    const v = e.target.value.trim(), c = cariKod(v); if (!k.contoh && v === (k.kod ? `${k.nama} (${k.kod})` : k.nama)) return;
    if (k.contoh || k.kod !== (c?.[0] || '')) { k.id = 0; for (const x of k.ev) { x.h = 0; x.d = 0; } if (k.contoh) { k.ev[k.ev.length - 1].t = hariIni(); k.ev[0].t = ''; k.unit = 0; } }
    delete k.contoh; k.kod = c ? c[0] : ''; k.nama = c ? c[1] : v.slice(0, 80);
    if (c) { ikutSejarah(k); if (KOD[c[0]]) k.ev[k.ev.length - 1].h = KOD[c[0]].harga; }
  } else if (e.target.id === 't-silap') k.mula = !e.target.checked;
  else if (e.target.id === 't-t0' && k.kod && RIWAYAT[k.kod]) { const lama = k.ev.slice(1, -1); ikutSejarah(k); for (const x of k.ev.slice(1, -1)) { const y = lama.find(z => z.t === x.t); if (y) Object.assign(x, y); } }
  else return;
  lBorangT(); lHasilT(); simpan();
});
$('v-penyucian').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = S.kira, a = b.dataset.a, d = b.dataset;
  if (a === 'tambah') { delete k.contoh; k.ev.splice(-1, 0, {t: '', h: 0, d: 0}); }
  else if (a === 'buang') { delete k.contoh; k.ev.splice(-2, 1); }
  else if (a === 'contoh') S.kira = CONTOH();
  else if (a === 'kosong') S.kira = KOSONG();
  else if (a === 'simpan') { if (!k.id) k.id = Date.now(); const s = salin(k), i = S.pegang.findIndex(x => x.id === k.id); if (i < 0) S.pegang.push(s); else S.pegang[i] = {...s, jual: S.pegang[i].jual}; }
  else if (a === 'salin') {
    const r = kiraTathir(k), t = `${k.nama} · ${k.unit} ${L('unit', 'units')}\n${r.tempoh.map(x => `${tkh(x.dari.t)} – ${tkh(x.hingga.t)}: ${P(KES[x.kes])}; ${L('derma', 'donate')} ${rm(x.derma, 2)}`).join('\n')}\n${L('Didermakan', 'To donate')}: ${rm(r.derma, 2)}\n${L('Boleh disimpan', 'You keep')}: ${rm(r.simpan, 2)}`;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => b.textContent = L('Disalin', 'Copied'), () => b.textContent = L('Tidak dapat menyalin', 'Could not copy')); return;
  }
  else if (d.kira) { kiraBaru(d.kira); return; }
  else if (d.buka) { buka(d.buka); scrollTo(0, 0); return; }
  else if (d.jual) { const x = S.pegang.find(y => y.id === +d.jual); x.jual = !x.jual; }
  else if (d.padam) { S.pegang = S.pegang.filter(x => x.id !== +d.padam); if (k.id === +d.padam) k.id = 0; }
  else return;
  if (['tambah', 'buang', 'contoh', 'kosong'].includes(a)) lBorangT();
  lHasilT(); lPegang(); lAmaran(); simpan();
});
function lStatus() {
  $('gugurB').innerHTML = BARU_GUGUR.map(([k]) => `<button data-kira="${k}">${esc(namaKod(k).replace(/ Bhd$/, ''))}</button>`).join('');
  $('taT').textContent = L(`${TERAPUNG.length} kaunter terapung`, `${TERAPUNG.length} floating counters`);
  const tr = SEJARAH.map(x => x.t), st = (k, t) => { const a = RIWAYAT[k].filter(x => x.t <= t); return a.length ? (a[a.length - 1].patuh ? '' : 'x') : 'u'; };
  $('terapung').innerHTML = `<thead><tr><th>${L('Kaunter', 'Counter')}</th><th class="l">${bln(SEJARAH[0].t) + ' – ' + bln(TSC)}</th><th class="l hd">${L('Tidak patuh', 'Non-compliant')}</th><th class="l hd">${L('Patuh semula', 'Compliant again')}</th><th></th></tr></thead><tbody>${TERAPUNG.map(c => `<tr><td style="white-space:normal">${esc(c.nama)}<span class="hp k"><br>${tkh(c.gugur)} → ${tkh(c.kembali)}</span></td><td><div class="tl" role="img" aria-label="${L('Status ikut senarai', 'Status by list')}">${tr.map(t => `<i class="${st(c.kod, t)}"></i>`).join('')}</div></td><td class="l hd">${tkh(c.gugur)}</td><td class="l hd">${tkh(c.kembali)}</td><td><button data-kira="${c.kod}">${L('Kira', 'Calculate')}</button></td></tr>`).join('')}</tbody>`;
  $('tpT').textContent = L(`${TAK_PATUH.length} kaunter yang kini tidak patuh`, `${TAK_PATUH.length} counters currently non-compliant`);
  $('gugur').innerHTML = [...SEJARAH].reverse().map(({t}) => { const l = TAK_PATUH.filter(x => x.sejak === t); return l.length ? `<div class="st"><h3>${L('Sejak', 'Since')} ${tkh(t)}</h3><p>${l.map(x => `${esc(x.nama.replace(/ Bhd$/, ''))} (${x.kod})`).join(' · ')}</p></div>` : ''; }).join('');
}

// ---------- peta
function lPeta() {
  const s = $('peta'), W = s.clientWidth; if (!W) return; s.setAttribute('aria-label', L('Peta risiko dan skor kesihatan syarikat', 'Map of company risk and health score'));
  const H = Math.max(380, Math.min(560, W * .66)), Lk = 34, R = 10, T = 26, B = 46;
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px';
  const x = v => Lk + (Math.log(Math.max(14, Math.min(74, v))) - Math.log(13.5)) / (Math.log(76) - Math.log(13.5)) * (W - Lk - R), y = v => T + (100 - Math.max(8, v)) / 95 * (H - T - B);
  const jj = c => (W < 560 ? .62 : 1) * (3.5 + Math.sqrt(c.mc) * 1.75);
  let o = `<rect x="${Lk}" y="${T}" width="${x(25) - Lk}" height="${y(50) - T}" rx="12" fill="var(--tint)"/><rect x="${x(40)}" y="${T}" width="${W - R - x(40)}" height="${H - T - B}" rx="12" fill="var(--red)" opacity=".07"/>
  <text x="${Lk + 6}" y="${T - 8}" style="font-weight:600;fill:var(--blue)">${P(TAHAP[0])}</text>${W < 350 ? '' : `<text x="${x(25) + 6}" y="${T - 8}" style="font-weight:600;fill:var(--mut)">${P(TAHAP[1])}</text>`}<text x="${x(40) + 4}" y="${T - 8}" style="fill:var(--red);font-weight:600">${P(TAHAP[2])}</text>`;
  for (const v of [20, 40, 60, 80, 100]) o += `<line x1="${Lk}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${Lk - 6}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  for (const v of [15, 20, 30, 40, 60]) o += `<text x="${x(v)}" y="${H - B + 20}" text-anchor="middle">${v}%</text>`;
  o += `<text x="${W - R}" y="${H - 6}" text-anchor="end">${L('Turun naik harga setahun →', 'Yearly price volatility →')}</text>`;
  const kot = KO.map(c => ({x0: x(c.sig) - jj(c) * .6, x1: x(c.sig) + jj(c) * .6, y0: y(c.skor) - jj(c) * .6, y1: y(c.skor) + jj(c) * .6}));
  o += [...KO].sort((a, b) => b.mc - a.mc).map(c => `<a href="#saham-${c.kod}" data-i="${c.kod}" aria-label="${esc(c.nama)}, ${L('skor', 'score')} ${c.skor}, ${L('risiko', 'risk')}: ${P(TAHAP[c.tahap])}"><circle cx="${x(c.sig)}" cy="${y(c.skor)}" r="${jj(c)}" fill="${WR[c.tahap]}" fill-opacity=".72" stroke="var(--kad)" stroke-width="1.5"/></a>`).join('');
  for (const n of ['TENAGA', 'UTDPLT', 'NATGATE', 'MALAKOF', 'KLK', 'PCHEM', 'IHH', 'PMETAL', 'GAMUDA', 'PETGAS', 'SIMEPROP', 'BIMB', 'KPJ', 'NESTLE', 'IJM', 'MAXIS', 'SUNWAY', 'MBSB', 'AXIATA']) {
    const c = KO.find(k => k.tk === n); if (!c) continue; const w = n.length * 9.8, cx = x(c.sig), cy = y(c.skor), r = jj(c);
    for (const [dx, dy] of [[r + 12, -4], [-r - 12 - w, -4], [r + 6, -r - 12], [r + 6, r + 16], [-r - w, -r - 12], [-r - w, r + 18]]) {
      const b = {x0: cx + dx, x1: cx + dx + w, y0: cy + dy - 9, y1: cy + dy + 13};
      if (b.x0 < Lk || b.x1 > W - R || b.y0 < T || b.y1 > H - B || kot.some(k => k.x0 < b.x1 && k.x1 > b.x0 && k.y0 < b.y1 && k.y1 > b.y0)) continue;
      kot.push(b);
      o += `<line x1="${cx + Math.sign(dx) * r * .7}" y1="${cy + (Math.abs(dy) > 5 ? Math.sign(dy) * r * .7 : 0)}" x2="${dx > 0 ? b.x0 - 2 : b.x1 + 2}" y2="${cy + dy + (Math.abs(dy) > 5 ? 2 : 4)}" stroke="var(--ink)"/><text x="${b.x0}" y="${b.y1 - 4}" pointer-events="none">${esc(n)}</text>`; break;
    }
  }
  s.innerHTML = o;
}
const baca = e => { const a = e.target.closest?.('a[data-i]'); if (a) { const c = KOD[a.dataset.i]; $('baca').textContent = L(`${c.nama}: skor ${c.skor}, turun naik ${c.sig.toFixed(0)}%, kebarangkalian rugi selepas setahun ${(c.rugi1 * 100).toFixed(0)}%.`, `${c.nama}: score ${c.skor}, volatility ${c.sig.toFixed(0)}%, chance of a loss after one year ${(c.rugi1 * 100).toFixed(0)}%.`); } };
$('peta').addEventListener('pointerover', baca); $('peta').addEventListener('focusin', baca);

const titik = t => `<span class="rk rk${t}">${P(TAHAP[t])}</span>`;
const RONA = {I: 212, C: 28, T: 262, R: 340, B: 45, P: 135, E: 12, L: 190, H: 170, M: 295, U: 230, F: 200};   // warna avatar ikut sektor
const pautan = c => `<a class="pt" href="#saham-${c.kod}"><i aria-hidden="true" style="--h:${RONA[c.sektor]}">${esc((KOD[c.kod]?.tk || c.nama).slice(0, 2))}</i><span>${esc(c.nama)}</span></a>`;
function lBaki() {                                               // kad ringkasan di halaman utama
  const r = risiko(), h = bajet(S.b, r), asal = asalB(), ada = S.pegang.filter(k => !k.jual), derma = S.pegang.reduce((a, k) => a + (semakTathir(k).length ? 0 : kiraTathir(k).derma), 0), t = x => S.sorok ? 'RM ••••' : x;
  lKadMod();
  $('baki').innerHTML = `<div class="kv st" style="gap:16px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${L('Cadangan pelaburan sebulan', 'Suggested monthly investment')}</span><button class="mt" data-sorok aria-pressed="${S.sorok}" aria-label="${S.sorok ? L('Tunjukkan jumlah', 'Show amounts') : L('Sembunyikan jumlah', 'Hide amounts')}">${IK(S.sorok ? 'sorok' : 'mata')}</button></div>
  <div>${asal ? `<div class="big" style="font-size:clamp(28px,3vw,38px)">${L('Isi gaji anda', 'Enter your salary')}</div><p style="margin-top:8px">${L('Mimbar akan mengira berapa yang selamat dilabur setiap bulan.', 'Mimbar will work out how much is safe to invest each month.')}</p>` : `<div class="big">${t(rm(h.labur))}</div><p style="margin-top:8px">${pc(h.pct, h.pct < 10 ? 1 : 0)} ${L('daripada gaji bersih', 'of take-home pay')} · ${L('Profil', 'Profile:')} ${P(PROFIL[r].nama)}</p>`}</div>
  <div class="tg3"><div><span class="k">${L('Dana kecemasan', 'Emergency fund')}</span><b>${asal ? '–' : `${h.bulan.toFixed(1)} / 6 ${L('bulan', 'months')}`}</b></div><div><span class="k">${L('Pegangan saya', 'My holdings')}</span><b>${ada.length} ${L('kaunter', ada.length === 1 ? 'counter' : 'counters')}</b></div><div><span class="k">${L('Perlu didermakan', 'To donate')}</span><b>${t(rm(derma, derma ? 2 : 0))}</b></div></div>
  <div class="row"><a class="btn pri" href="#bajet">${asal ? L('Isi gaji saya', 'Enter my salary') : L('Lihat bajet', 'View budget')}</a><a class="btn" href="#penyucian">${L('Pegangan & derma', 'Holdings & donations')}</a></div></div>`;
}
$('baki').addEventListener('click', e => { if (e.target.closest('[data-sorok]')) { S.sorok = !S.sorok; lBaki(); simpan(); document.querySelector('[data-sorok]').focus(); } });
function lUtama() {
  const r = risiko(), sp = senaraiPendek(r);
  $('langkah').innerHTML = [['profil', S.siap || S.pilih !== null ? L('Profil anda: ', 'Your profile: ') + P(PROFIL[r].nama) : L('Kenal pasti profil risiko', 'Find your risk profile')], ['bajet', L('Kira peratus gaji untuk dilabur', 'Work out how much to invest')], ['analisis', L('Semak syarikat sebelum beli', 'Check a company before you buy')], ['penyucian', L('Kira bahagian derma jika status gugur', 'Work out donations if status is lost')], ['panduan', L('Baru bermula? Baca panduan', 'New to this? Read the guide')]].map(([h, t], i) => `<a class="lk" href="#${h}"><i>${i < 4 ? i + 1 : '?'}</i><span>${t}</span>${IK('lanjut')}</a>`).join('')
  + (S.pantau.length ? `<div class="pn"><h3 style="margin-top:8px">${L('Senarai pantau', 'Watchlist')}</h3>${S.pantau.filter(k => KOD[k]).map(k => pautan(KOD[k])).join('')}</div>` : '');
  $('spT').textContent = L(`Senarai pendek untuk profil ${P(PROFIL[r].nama)}`, `Shortlist for the ${P(PROFIL[r].nama)} profile`);
  $('spK').textContent = L(`Syarat: ${P(PROFIL[r].syarat)}. Hadkan saham individu kepada ${PROFIL[r].campur[2]}% daripada wang pelaburan.`, `Criteria: ${P(PROFIL[r].syarat)}. Keep individual shares to ${PROFIL[r].campur[2]}% of your investment money.`);
  $('spJ').innerHTML = jadual(sp);
}
function jadual(l) {
  const RS = L('Risiko', 'Risk'), rg = [L('Rugi 1T', 'Loss 1Y'), c => (c.rugi1 * 100).toFixed(0) + '%'], sk = [L('Skor', 'Score'), c => c.skor], rk = [RS, c => titik(c.tahap)], dv = [L('Dividen', 'Dividend'), c => pc(c.dy)];
  const k = S.mahir ? [sk, [L('Pandangan', 'View'), c => lencanaP(pandangan(c))], rk, rg, [L('Harga', 'Price'), c => rm(c.harga, c.harga < 1 ? 3 : 2)], ['P/E', c => nb(c.pe, 1)], ['ROE', c => pc(c.roe)], [L('Hutang/ekuiti', 'Debt/equity'), c => nb(c.de)], [L('Tumbuh hasil', 'Revenue growth'), c => pc(c.revG)], dv, [L('1 tahun', '1 year'), c => pc(c.p[3])]] : [sk, rk, rg, ['1 lot', c => rm(c.harga * 100)], dv];
  return `<thead><tr><th>${L('Syarikat', 'Company')}</th>${k.map(x => `<th${x[0] === RS ? ' class="hd"' : ''}>${x[0]}</th>`).join('')}</tr></thead><tbody>${l.map(c => `<tr><td>${pautan(c)}<span class="hp"><br>${titik(c.tahap)}</span></td>${k.map(x => `<td${x[0] === RS ? ' class="hd"' : ''}>${x[1](c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${k.length + 1}">${L('Tiada syarikat sepadan. Longgarkan tapisan.', 'No companies match. Loosen the filters.')}</td></tr>`}</tbody>`;
}

// ---------- kenapa sepadan, dan kaunter lain untuk dikaji
const TANDA = ok => `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;flex:none;fill:none;stroke:${ok ? 'var(--blue)' : 'var(--red)'};stroke-width:3;stroke-linecap:round;stroke-linejoin:round"><path d="${ok ? 'M4 13l5 5L20 6' : 'M6 6l12 12M18 6L6 18'}"/></svg>`;
function sebabSyarat(c, x) {
  if (x.id === 'risiko') { const a = L(`turun naik ${pc(c.sig, 0)} setahun, skor ${c.skor}`, `volatility ${pc(c.sig, 0)} a year, score ${c.skor}`), t = P(TAHAP[c.tahap]).toLowerCase();
    return x.ok ? L(`Risiko ${t} (${a}), dalam had profil anda.`, `${P(TAHAP[c.tahap])} risk (${a}), within your profile’s limit.`) : L(`Risiko ${t} (${a}). Profil anda mengehadkan risiko kepada ${P(TAHAP[x.had]).toLowerCase()}.`, `${P(TAHAP[c.tahap])} risk (${a}). Your profile stops at ${P(TAHAP[x.had]).toLowerCase()} risk.`); }
  if (x.id === 'skor') return x.ok ? L(`Skor kesihatan ${c.skor}, melepasi paras ${x.had}.`, `Health score of ${c.skor}, above the ${x.had} mark.`) : L(`Skor kesihatan ${c.skor}, di bawah paras ${x.had}.`, `Health score of ${c.skor}, below the ${x.had} mark.`);
  if (x.id === 'dividen') return x.ok ? L(`Hasil dividen ${pc(c.dy)}, melepasi ${pc(x.had)}. Ini memberi pendapatan walaupun harga tidak naik.`, `Dividend yield of ${pc(c.dy)}, above ${pc(x.had)}. It pays you even if the price stays flat.`) : L(`Hasil dividen ${pc(c.dy)}, kurang daripada ${pc(x.had)} yang dicari oleh profil ini.`, `Dividend yield of ${pc(c.dy)}, less than the ${pc(x.had)} this profile looks for.`);
  if (x.id === 'tumbuh') { const a = L(`Hasil ${tp(c.revG)}, keuntungan sesaham ${tp(c.epsG)}`, `Revenue ${tp(c.revG)}, earnings per share ${tp(c.epsG)}`); return x.ok ? L(`${a}: ada pertumbuhan ${x.had}% ke atas.`, `${a}: growth of ${x.had}% or more.`) : L(`${a}: tiada pertumbuhan ${x.had}% ke atas.`, `${a}: no growth of ${x.had}% or more.`); }
  return x.ok ? L('Tiada tanda keuntungan sekali sahaja atau keuntungan luar perniagaan teras.', 'No sign of one-off profit or profit from outside the core business.') : c.s.sekali ? L('Keuntungan melonjak luar biasa, mungkin sekali sahaja.', 'Earnings jumped unusually, probably a one-off.') : L('Kebanyakan untung bukan daripada perniagaan teras.', 'Most profit does not come from the core business.');
}
function kadPadan(c) {
  const r = risiko(), p = padanan(c, r), nm = P(PROFIL[r].nama), h = bajet(S.b, r), bh = h.labur * PROFIL[r].campur[2] / 100, lot = c.harga * 100, asal = asalB();
  const lotT = asal ? L(`1 lot berharga ${rm(lot)}. <a href="#bajet">Isi bajet gaji</a> untuk melihat sama ada ia sepadan dengan simpanan bulanan anda.`, `1 lot costs ${rm(lot)}. <a href="#bajet">Fill in your budget</a> to see how it fits your monthly savings.`)
    : bh <= 0 ? L(`Bajet anda belum ada ruang untuk saham. <a href="#bajet">Lihat sebabnya</a>.`, `Your budget has no room for shares yet. <a href="#bajet">See why</a>.`)
    : bh >= lot ? L(`1 lot berharga ${rm(lot)}, dalam bahagian saham anda sebanyak ${rm(bh)} sebulan.`, `1 lot costs ${rm(lot)}, within your share allocation of ${rm(bh)} a month.`)
    : L(`1 lot berharga ${rm(lot)}. Dengan bahagian saham ${rm(bh)} sebulan, anda perlu mengumpul kira-kira ${Math.ceil(lot / bh)} bulan.`, `1 lot costs ${rm(lot)}. At ${rm(bh)} a month for shares, you would need to save for about ${Math.ceil(lot / bh)} months.`);
  return `<div class="st"><h2>${p.semua ? L(`Sepadan dengan profil ${nm}`, `Matches the ${nm} profile`) : p.ok * 2 > p.penuh ? L(`Hampir sepadan dengan profil ${nm}`, `Close to the ${nm} profile`) : L(`Tidak sepadan dengan profil ${nm}`, `Does not match the ${nm} profile`)}</h2><p>${L(`Memenuhi <b>${p.ok} daripada ${p.penuh}</b> syarat.`, `Meets <b>${p.ok} of ${p.penuh}</b> criteria.`)}${S.siap || S.pilih !== null ? '' : ' ' + L('Profil anda belum diisi, jadi Mimbar guna Konservatif. <a href="#profil">Jawab lima soalan</a> untuk profil anda sendiri.', 'You have not set your profile yet, so Mimbar uses Conservative. <a href="#profil">Answer five questions</a> to get your own.')}</p>
  <div class="st" style="gap:10px">${p.s.map(x => `<div style="display:flex;gap:10px;align-items:start">${TANDA(x.ok)}<span>${sebabSyarat(c, x)}</span></div>`).join('')}</div>
  <p>${lotT}</p><p class="k">${L('Ini semakan syarat, bukan nasihat membeli atau menjual.', 'This checks criteria. It is not advice to buy or sell.')}</p></div>`;
}
function kadAlt(kod) {
  const r = risiko(), a = alternatif(kod, r), nm = P(PROFIL[r].nama); if (!a.senarai.length) return '';
  return `<div class="st alt"><h2>${a.sektor ? L(`Kaunter patuh lain: ${P(SEKTOR[a.sektor]).toLowerCase()}`, `Other compliant counters: ${P(SEKTOR[a.sektor]).toLowerCase()}`) : L('Kaunter patuh syariah lain', 'Other compliant counters')}</h2><p class="k">${L(`Untuk dikaji, bukan cadangan membeli. Disusun ikut syarat profil ${nm}, kemudian skor.`, `For study, not a suggestion to buy. Ordered by the ${nm} profile’s criteria, then by score.`)}</p>
  <div class="scroll"><table><thead><tr><th>${L('Syarikat', 'Company')}</th><th>${L('Syarat', 'Criteria')}</th><th>${L('Skor', 'Score')}</th><th>${L('Risiko', 'Risk')}</th></tr></thead><tbody>${a.senarai.map(x => `<tr><td style="white-space:normal">${pautan(x.c)}</td><td>${x.p.ok}/${x.p.penuh}</td><td>${x.c.skor}</td><td>${titik(x.c.tahap)}</td></tr>`).join('')}</tbody></table></div></div>`;
}

// ---------- analisis syarikat
function ulasan(c) {
  const b = [], r = [];
  if (c.s.sekali) r.push(L(`Keuntungan melonjak ${c.epsG.toFixed(0)}%, mungkin daripada keuntungan sekali sahaja. P/E ${nb(c.pe, 1)} boleh mengelirukan.`, `Earnings jumped ${c.epsG.toFixed(0)}%, probably from a one-off gain. The P/E of ${nb(c.pe, 1)} may mislead.`));
  if (c.s.bukan) r.push(L(`Margin bersih ${pc(c.nm)} jauh melebihi margin operasi ${pc(c.opm)}. Kebanyakan untung bukan daripada perniagaan teras, jadi markah keuntungan dikurangkan.`, `Net margin of ${pc(c.nm)} is far above the operating margin of ${pc(c.opm)}. Most profit does not come from the core business, so profitability marks are reduced.`));
  if (c.ni < 0) r.push(L(`Rugi bersih ${besar(-c.ni)} dalam 12 bulan terakhir.`, `Net loss of ${besar(-c.ni)} over the last 12 months.`));
  else if (!c.s.sekali && c.roe >= 15) b.push(L(`Pulangan ekuiti ${pc(c.roe)}: setiap RM100 modal menghasilkan kira-kira ${rm(c.roe)} setahun.`, `Return on equity of ${pc(c.roe)}: every RM100 of capital earns about ${rm(c.roe)} a year.`));
  else if (c.roe !== null && c.roe < 5) r.push(L(`Pulangan ekuiti hanya ${pc(c.roe)}.`, `Return on equity is only ${pc(c.roe)}.`));
  if (!c.bank) {
    if (c.de <= .3) b.push(L(`Hutang rendah, ${rm(c.de * 100)} bagi setiap RM100 ekuiti.`, `Low debt, ${rm(c.de * 100)} for every RM100 of equity.`)); else if (c.de > 1.5) r.push(L(`Hutang tinggi, ${rm(c.de * 100)} bagi setiap RM100 ekuiti.`, `High debt, ${rm(c.de * 100)} for every RM100 of equity.`));
    if (c.cr !== null && c.cr < 1) r.push(L(`Aset semasa tidak menampung liabiliti jangka pendek (nisbah ${nb(c.cr)}).`, `Current assets do not cover short-term liabilities (ratio ${nb(c.cr)}).`));
    if (c.fcf !== null && c.fcf >= 10) b.push(L(`Aliran tunai bebas kuat, ${pc(c.fcf)} daripada hasil.`, `Strong free cash flow, ${pc(c.fcf)} of revenue.`)); else if (c.fcf !== null && c.fcf < 0) r.push(L('Aliran tunai bebas negatif: lebih banyak tunai keluar daripada masuk.', 'Negative free cash flow: more cash goes out than comes in.'));
  }
  if (c.revG !== null && c.revG >= 10) b.push(L(`Hasil tumbuh ${pc(c.revG)} berbanding tahun lalu.`, `Revenue grew ${pc(c.revG)} on last year.`)); else if (c.revG !== null && c.revG < -5) r.push(L(`Hasil merosot ${pc(-c.revG)}.`, `Revenue fell ${pc(-c.revG)}.`));
  if (c.epsG !== null && c.epsG < -20) r.push(L(`Keuntungan sesaham jatuh ${pc(-c.epsG)}.`, `Earnings per share fell ${pc(-c.epsG)}.`));
  if (c.s.berat) r.push(c.s.bayar ? L(`Dividen melebihi keuntungan (${c.s.bayar.toFixed(0)}%), jadi mungkin tidak kekal.`, `Dividends exceed earnings (${c.s.bayar.toFixed(0)}%), so they may not last.`) : L('Dividen dibayar walaupun keuntungan negatif atau tiada data keuntungan sesaham.', 'It pays a dividend although earnings are negative or per-share earnings are not available.')); else if (c.dy >= 4) b.push(L(`Hasil dividen ${pc(c.dy)}.`, `Dividend yield of ${pc(c.dy)}.`));
  if (c.pe > 40) r.push(L(`P/E ${nb(c.pe, 1)} tergolong mahal.`, `A P/E of ${nb(c.pe, 1)} is expensive.`));
  if (c.julat < 1.5) r.push(L('Julat harga harian sangat kecil, mungkin kerana dagangan nipis. Risiko sebenar boleh lebih tinggi.', 'The daily price range is very small, possibly because few shares trade. The real risk may be higher.'));
  if (c.sen[3]) r.push(L('Disenaraikan kurang setahun, jadi sejarah masih pendek.', 'Listed for less than a year, so its history is short.'));
  return [b, r];
}
function lButir() {
  const c = KOD[S.kod], [b, r] = ulasan(c), pn = S.pantau.includes(c.kod), bd = S.banding.includes(c.kod), b12 = L('12 bulan', '12 months'), sk = L('Suku terkini', 'Latest quarter'), st = L(' setahun', ' on the year');
  const kad = [[L('Harga 1 lot', 'Price of 1 lot'), rm(c.harga * 100, 2), L('100 unit, sebelum kos', '100 units, before costs')], ['P/E', nb(c.pe, 1), L('Harga berbanding keuntungan setahun', 'Price against one year’s earnings')], [L('Hasil dividen', 'Dividend yield'), pc(c.dy), L('Dividen setahun ÷ harga', 'Yearly dividend ÷ price')], ['ROE', pc(c.roe), L('Untung atas modal pemegang saham', 'Profit on shareholders’ capital')],
    ...(S.mahir ? [[L('Margin bersih', 'Net margin'), pc(c.nm), L('Untung daripada setiap RM100 hasil', 'Profit from each RM100 of revenue')], [L('Hutang/ekuiti', 'Debt/equity'), nb(c.de), sk], [L('Nisbah semasa', 'Current ratio'), nb(c.cr), sk], [L('Margin tunai bebas', 'Free cash flow margin'), pc(c.fcf), b12], [L('Hasil', 'Revenue'), besar(c.rev), pc(c.revG) + st], [L('Untung bersih', 'Net profit'), besar(c.ni), 'EPS ' + pc(c.epsG) + st], [L('Modal pasaran', 'Market value'), besar(c.mc * 1000), L('Nilai semua saham', 'Value of all shares')], [L('Turun naik', 'Volatility'), pc(c.sig, 0), L('Anggaran setahun', 'Yearly estimate')]] : [])];
  const max = Math.max(...c.p.map(Math.abs), 10);
  $('butir').innerHTML = `<style>.cin{position:relative;width:124px;flex:none}.cin .big{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;color:var(--ink)}.kd{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.kd>div{background:var(--bg);border-radius:14px;padding:12px 14px}.kd b{display:block;font:700 21px/1.35 "Red Hat Display",system-ui,sans-serif}.pr{display:grid;grid-template-columns:5.2em 1fr 4.8em;gap:10px;align-items:center}.pr div{position:relative;height:20px}.pr div::before{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;border-left:1px solid var(--mid)}.pr i{position:absolute;height:100%;border-radius:5px}.pr b{text-align:right}ul{margin:0;padding-left:20px;display:grid;gap:6px}.tg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.tg>div{background:var(--bg);border-radius:14px;padding:10px 12px}.tg b{display:block;font-size:clamp(18px,2.4vw,24px)}</style>
  <div class="st" style="gap:clamp(16px,1.8vw,24px)"><div class="kv row" style="justify-content:space-between;align-items:end;gap:18px"><div class="st" style="gap:8px"><h1>${esc(c.nama)}</h1><div class="row" style="align-items:baseline"><span class="big">${rm(c.harga, c.harga < 1 ? 3 : 2)}</span><span>${tp(c.p[3])} ${c.sen[3] ? L('sejak penyenaraian', 'since listing') : L('setahun', 'in a year')}</span></div><span class="k">${esc(c.tk)} · ${c.kod} · ${P(SEKTOR[c.sektor])} · ${rm(c.harga, c.harga < 1 ? 3 : 2)} ${L('pada', 'on')} ${tkh(c.t)} · ${L('Patuh syariah (SC)', 'Shariah-compliant (SC)')}</span></div>
  <div class="row"><button id="d-p" aria-pressed="${pn}">${pn ? L('Dipantau', 'Watching') : L('Pantau', 'Watch')}</button><button id="d-b" aria-pressed="${bd}">${bd ? L('Dalam bandingan', 'In comparison') : L('Banding', 'Compare')}</button>${S.mahir ? `<button class="pri" id="d-sz">${L('Kira saiz belian', 'Size a purchase')}</button>` : `<button class="pri" id="d-sm">${L('Semak sebelum beli', 'Check before buying')}</button>`}</div></div>
  ${S.mahir ? kadPandang(c) : ''}
  ${kadPadan(c)}
  <div class="g c2"><div class="st" style="gap:18px"><h2>${L('Kesihatan kewangan', 'Financial health')}</h2><div class="row" style="gap:20px;flex-wrap:nowrap"><div class="cin"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51" fill="none" stroke="var(--midt)" stroke-width="12"/><circle cx="60" cy="60" r="51" fill="none" stroke="${WR[c.skor < 35 ? 2 : c.skor < 50 ? 1 : 0]}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${c.skor} 100" transform="rotate(-90 60 60)"/></svg><span class="big">${c.skor}</span></div><div class="st" style="gap:8px;justify-items:start"><span>${L('daripada 100', 'out of 100')}</span><span>${L('Risiko:', 'Risk:')} ${titik(c.tahap)}</span></div></div>
  ${c.s.bahagian.map(x => `<div><div class="row" style="justify-content:space-between"><span>${P(x.nama)}</span><b>${x.mata % 1 ? x.mata.toFixed(1) : x.mata} / ${x.penuh}</b></div><div class="bar"><i style="width:${x.mata / x.penuh * 100}%"></i></div></div>`).join('')}
  ${b.length ? `<h3 class="bl">${L('Kekuatan', 'Strengths')}</h3><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${r.length ? `<h3 class="r">${L('Perlu diawasi', 'Watch out for')}</h3><ul>${r.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>
  <div class="st" style="gap:18px"><h2>${L('Rugi atau tidak?', 'Could you lose money?')}</h2><div class="row" style="align-items:end;flex-wrap:nowrap"><span class="big r" id="d-r" style="flex:none"></span><span id="d-rt"></span></div>
  <svg id="kipas" role="img" aria-label="${L('Julat hasil simulasi', 'Range of simulated results')}"></svg><div class="tg" id="d-s"></div>
  <div class="f"><label><span>${L('Jumlah dilabur (RM)', 'Amount invested (RM)')}</span><input id="d-a" type="number" inputmode="decimal" min="0" value="${S.amaun}"></label><label><span>${L('Tempoh', 'Period')}: <b id="d-tl"></b></span><input id="d-t" type="range" min="1" max="10" value="${S.tahun}"></label></div>
  <label><span>${L('Andaian pulangan setahun, termasuk dividen', 'Assumed yearly return, dividends included')}: <b id="d-ml"></b></span><input id="d-m" type="range" min="-5" max="15" step="0.5" value="${S.mu ?? pulanganAsal(c.skor)}"></label>
  <p class="k">${L('Simulasi statistik, bukan ramalan pasti. Hasil sebenar boleh di luar julat ini.', 'A statistical simulation, not a firm forecast. Real results can fall outside this range.')} <a href="#kaedah">${L('Lihat kaedah', 'See the method')}</a>.</p></div></div>
  <div class="g c2"><div class="st"><h2>${L('Trend harga', 'Price trend')}</h2>${[['1 bulan', '1 month'], ['3 bulan', '3 months'], ['6 bulan', '6 months'], ['1 tahun', '1 year'], ['5 tahun', '5 years']].map((n, i) => { const v = c.p[i], w = Math.abs(v) / max * 50; return `<div class="pr"><span>${P(n)}${c.sen[i] ? '*' : ''}</span><div><i style="width:${w}%;${v < 0 ? 'right:50%;background:var(--red)' : 'left:50%;background:var(--blue)'}"></i></div><b>${tp(v)}</b></div>`; }).join('')}${c.sen.some(Boolean) ? `<p class="k">${L('* Sejak penyenaraian, kerana tempoh penyenaraian lebih pendek.', '* Since listing, because the company has been listed for a shorter time.')}</p>` : ''}<p class="k">${L('Perubahan harga sahaja, tidak termasuk dividen. Prestasi lampau tidak menjamin masa depan.', 'Price change only, without dividends. Past performance does not guarantee the future.')}</p></div>
  <div class="st"><h2>${L('Nombor utama', 'Key numbers')}</h2><div class="kd">${kad.map(x => `<div><span class="k">${x[0]}</span><b>${x[1]}</b><span class="k">${x[2]}</span></div>`).join('')}</div><p class="k">${L('Harga', 'Prices')}: ${esc(DATA.saham.sumber)}, ${tkh(c.t)}. ${L('Laporan kewangan', 'Financials')}: ${esc(DATA.saham.kewangan.sumber)}, ${L('setakat', 'as at')} ${tkh(DATA.saham.kewangan.tarikh)}. <a href="https://www.tradingview.com/symbols/MYX-${encodeURIComponent(c.tk)}/">${L('Lihat carta', 'View chart')}</a>. ${L(`Sahkan dengan laporan syarikat: cari kod ${c.kod} di`, `Confirm with the company’s reports: search code ${c.kod} at`)} <a href="https://www.bursamalaysia.com">bursamalaysia.com</a>.</p></div></div>
  ${kadAlt(c.kod)}<div id="d-bd"></div></div>`;
  lSim(); lBanding();
}
function lSim() {
  const c = KOD[S.kod], mu = S.mu ?? pulanganAsal(c.skor), h = simulasi(c.sig, mu, S.tahun), svg = $('kipas'); if (!svg) return;
  const th = L(S.tahun + ' tahun', S.tahun + (S.tahun === 1 ? ' year' : ' years'));
  $('d-r').textContent = (h.rugi * 100).toFixed(0) + '%';
  $('d-rt').textContent = L(`kebarangkalian rugi selepas ${th}, dan ${(h.rugi20 * 100).toFixed(0)}% untuk rugi lebih 20%.`, `chance of a loss after ${th}, and ${(h.rugi20 * 100).toFixed(0)}% of losing more than 20%.`);
  $('d-tl').textContent = th; $('d-ml').textContent = pc(mu);
  $('d-s').innerHTML = [[L('Buruk', 'Bad'), h.buruk], [L('Tengah', 'Middle'), h.tengah], [L('Baik', 'Good'), h.baik]].map(([n, v]) => `<div><span class="k">${n}</span><b class="${v < 1 ? 'r' : 'bl'}">${rm(S.amaun * v)}</b><span class="k">${tp((v - 1) * 100)}</span></div>`).join('');
  const W = svg.clientWidth, H = 200; if (!W) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  const t = Array.from({length: 25}, (_, i) => S.tahun * i / 24), q = t.map(v => v ? simulasi(c.sig, mu, v) : {buruk: 1, tengah: 1, baik: 1});
  const hi = Math.max(1.2, ...q.map(v => v.baik)) * 1.03, lo = Math.min(.8, ...q.map(v => v.buruk)) * .97, x = v => v / S.tahun * (W - 4) + 2, y = v => 8 + (hi - v) / (hi - lo) * (H - 34);
  const g = k => q.map((v, i) => `${x(t[i]).toFixed(1)},${y(v[k]).toFixed(1)}`);
  svg.innerHTML = `<polygon points="${g('baik').join(' ')} ${g('buruk').reverse().join(' ')}" fill="var(--blue)" opacity=".18"/><polyline points="${g('tengah').join(' ')}" fill="none" stroke="var(--blue)" stroke-width="3"/><line x1="0" x2="${W}" y1="${y(1)}" y2="${y(1)}" stroke="var(--red)" stroke-dasharray="6 4"/><text x="4" y="${H - 6}">${L('Hari ini', 'Today')}</text><text x="${W - 4}" y="${H - 6}" text-anchor="end">${th}</text><text x="4" y="${y(1) + 40 > H - 24 ? y(1) - 40 : y(1) + 40}" style="fill:var(--red)">${L('Modal asal', 'Amount put in')}</text>`;
}
function lBanding() {
  const l = S.banding.filter(k => KOD[k]).map(k => KOD[k]); if (!$('d-bd')) return;
  const b = [[L('Skor', 'Score'), c => c.skor], [L('Risiko', 'Risk'), c => titik(c.tahap)], [L('Rugi selepas 1 tahun', 'Loss after 1 year'), c => (c.rugi1 * 100).toFixed(0) + '%'], ['P/E', c => nb(c.pe, 1)], [L('Hasil dividen', 'Dividend yield'), c => pc(c.dy)], ['ROE', c => pc(c.roe)], [L('Hutang/ekuiti', 'Debt/equity'), c => nb(c.de)], [L('Tumbuh hasil', 'Revenue growth'), c => pc(c.revG)], [L('Harga setahun', 'Price, 1 year'), c => tp(c.p[3])]];
  $('d-bd').innerHTML = l.length ? `<div class="st"><h2>${L('Bandingan', 'Comparison')}</h2><div class="scroll"><table><thead><tr><th></th>${l.map(c => `<th><a href="#saham-${c.kod}">${esc(c.tk)}</a></th>`).join('')}</tr></thead><tbody>${b.map(x => `<tr><td>${x[0]}</td>${l.map(c => `<td>${x[1](c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="row"><button id="d-k">${L('Kosongkan bandingan', 'Clear comparison')}</button>${l.length < 2 ? `<span class="k">${L('Buka syarikat lain dan tekan Banding untuk menambah, sehingga 3.', 'Open another company and select Compare to add it, up to 3.')}</span>` : ''}</div></div>` : '';
}
$('butir').addEventListener('input', e => {
  const v = +e.target.value;
  if (e.target.id === 'd-a') S.amaun = Math.max(0, Math.min(1e8, v || 0)); else if (e.target.id === 'd-t') S.tahun = v; else if (e.target.id === 'd-m') S.mu = v; else return;
  lSim(); simpan();
});
let keSaiz = false;
$('butir').addEventListener('click', e => {
  const i = e.target.id, k = S.kod;
  if (i === 'd-p') S.pantau = S.pantau.includes(k) ? S.pantau.filter(x => x !== k) : [...S.pantau, k];
  else if (i === 'd-b') S.banding = S.banding.includes(k) ? S.banding.filter(x => x !== k) : [...S.banding, k].slice(-3);
  else if (i === 'd-k') S.banding = [];
  else if (i === 'd-sm') { S.laluan.kod = k; paksa = 6; simpan(); location.hash = 'laluan'; return; }
  else if (i === 'd-sz') { S.str.kod = k; simpan(); location.hash = 'strategi'; keSaiz = true; return; } else return;
  lButir(); lUtama(); simpan(); $(i)?.focus();
});
function lAnalisis() {
  const pr = risiko(), nm = P(PROFIL[pr].nama), pad = $('a-pad').value; $('a-pad').innerHTML = pilihan([['', ['Semua', 'All']], ['p', [`Sepadan dengan profil ${nm}`, `Matches the ${nm} profile`]]], pad);
  const q = $('a-cari').value.trim().toLowerCase(), s = $('a-sek').value, r = $('a-ris').value, u = $('a-sus').value, naik = ['rugi1', 'pe', 'lot'].includes(u);
  const v = c => u === 'lot' ? c.harga : c[u] ?? (naik ? 1e9 : -1e9);
  const l = KO.filter(c => (!q || (c.nama + ' ' + c.tk + ' ' + c.kod).toLowerCase().includes(q)) && (!s || c.sektor === s) && (r === '' || c.tahap === +r) && (!pad || padanan(c, pr).semua) && (!S.mahir || $('a-pan').value === '' || pandangan(c).label === +$('a-pan').value)).sort((a, b) => (naik ? v(a) - v(b) : v(b) - v(a)) || b.mc - a.mc);
  $('a-n').innerHTML = (pad ? L(`Profil anda: <b>${nm}</b>. Syarat: ${P(PROFIL[pr].syarat)}. <a href="#profil">Tukar profil</a>. `, `Your profile: <b>${nm}</b>. Criteria: ${P(PROFIL[pr].syarat)}. <a href="#profil">Change profile</a>. `) : '') + L(`${l.length} syarikat. “Rugi 1T” ialah kebarangkalian rugi selepas setahun.`, `${l.length} ${l.length === 1 ? 'company' : 'companies'}. “Loss 1Y” is the chance of a loss after one year.`); $('a-j').innerHTML = jadual(l);
}
for (const i of ['a-cari', 'a-sek', 'a-ris', 'a-pad', 'a-pan', 'a-sus']) $(i).addEventListener('input', lAnalisis);

// ---------- senarai SC
const SEMUA = Object.values(SCMAP).sort((a, b) => a.nama.localeCompare(b.nama)), PAS = {M: ['Utama', 'Main'], A: 'ACE', L: 'LEAP'}; let hal = 0;
function lPilihan() {
  const sek = [['', ['Semua sektor', 'All sectors']], ...Object.entries(SEKTOR)], g = (i, a) => { const v = $(i).value; $(i).innerHTML = pilihan(a, v || a[0][0]); };
  g('a-sek', sek); g('s-sek', sek); g('a-ris', [['', ['Semua', 'All']], ['0', TAHAP[0]], ['1', TAHAP[1]], ['2', TAHAP[2]]]);
  g('a-pan', [['', ['Semua', 'All']], ['1', PAND[1]], ['0', PAND[0]], ['-1', PAND[-1]]]);
  g('a-sus', [['skor', ['Skor tertinggi', 'Highest score']], ['rugi1', ['Kebarangkalian rugi terendah', 'Lowest chance of loss']], ['dy', ['Dividen tertinggi', 'Highest dividend']], ['pe', ['P/E terendah', 'Lowest P/E']], ['lot', ['Harga 1 lot termurah', 'Cheapest lot']], ['mc', ['Modal pasaran terbesar', 'Largest market value']]]);
  g('s-pas', [['', ['Semua', 'All']], ['M', ['Pasaran Utama', 'Main Market']], ['A', 'ACE'], ['L', 'LEAP']]);
  g('s-st', [['', ['Semua yang patuh', 'All compliant']], ['b', [`Baharu dikelaskan patuh (${SEMUA.filter(c => c.baharu).length})`, `Newly classified compliant (${SEMUA.filter(c => c.baharu).length})`]], ['a', [`Ada analisis (${KO.length})`, `With analysis (${KO.length})`]]]);
  $('a-cari').placeholder = L('Nama, kod atau singkatan', 'Name, code or ticker'); $('s-cari').placeholder = L('Nama atau kod, cth. 5347', 'Name or code, e.g. 5347');
}
function lSenarai() {
  const q = $('s-cari').value.trim().toLowerCase(), s = $('s-sek').value, p = $('s-pas').value, t = $('s-st').value;
  const l = SEMUA.filter(c => (!q || (c.nama + ' ' + c.kod + ' ' + (KOD[c.kod]?.tk || '')).toLowerCase().includes(q)) && (!s || c.sektor === s) && (!p || c.pasaran === p) && (!t || (t === 'b' ? c.baharu : KOD[c.kod])));
  const n = Math.max(1, Math.ceil(l.length / 40)); hal = Math.min(Math.max(0, hal), n - 1);
  const g = q.length > 1 ? TAK_PATUH.filter(x => (x.nama + ' ' + x.kod).toLowerCase().includes(q)) : [];
  $('s-am').innerHTML = g.map(x => `<div class="row"><p class="r"><b>${esc(x.nama)} (${x.kod})</b>: ${L('tidak patuh syariah sejak', 'non-compliant since')} ${tkh(x.sejak)}. ${L('Jika anda memegangnya, jual secepat mungkin.', 'If you hold it, sell as soon as possible.')}</p><button data-kira="${x.kod}">${L('Kira derma', 'Work out donation')}</button></div>`).join('') + (g.length === 1 ? kadAlt(g[0].kod) : '')
    + (l.length ? `<p>${L(`<b>${l.length}</b> kaunter patuh syariah sepadan.`, `<b>${l.length}</b> compliant ${l.length === 1 ? 'counter matches' : 'counters match'}.`)}</p>` : g.length ? '' : `<p>${L('Tiada dalam senarai patuh syariah. Semak ejaan atau kod. Jika betul, anggap ia tidak diluluskan sehingga disahkan dengan SC.', 'Not on the Shariah-compliant list. Check the spelling or code. If it is right, treat the counter as not approved until you confirm with SC.')}</p>`);
  $('s-j').innerHTML = l.length ? `<thead><tr><th>${L('Syarikat', 'Company')}</th><th class="l">${L('Kod', 'Code')}</th><th class="l">${L('Pasaran', 'Market')}</th></tr></thead><tbody>${l.slice(hal * 40, hal * 40 + 40).map(c => `<tr><td style="white-space:normal">${KOD[c.kod] ? pautan(c) : esc(c.nama)}${c.baharu ? ` <span class="bl">(${L('baharu', 'new')})</span>` : ''}<br><span class="k">${P(SEKTOR[c.sektor])}</span></td><td class="l">${c.kod}</td><td class="l">${P(PAS[c.pasaran])}</td></tr>`).join('')}</tbody>` : '';
  $('s-h').textContent = L(`Halaman ${hal + 1} daripada ${n}`, `Page ${hal + 1} of ${n}`); $('s-l').disabled = !hal; $('s-r').disabled = hal >= n - 1;
}
for (const i of ['s-cari', 's-sek', 's-pas', 's-st']) $(i).addEventListener('input', () => { hal = 0; lSenarai(); });
$('s-l').addEventListener('click', () => { hal--; lSenarai(); }); $('s-r').addEventListener('click', () => { hal++; lSenarai(); });
$('s-am').addEventListener('click', e => { const b = e.target.closest('[data-kira]'); if (b) kiraBaru(b.dataset.kira); });

// ---------- panduan dan bilangan sektor
function lPanduan() {
  $('kos').innerHTML = [500, 1000, 5000, 20000].map(v => { const k = Math.max(8, v * .0008) + v * .0003 + Math.ceil(v / 1000); return `<div><div class="row" style="justify-content:space-between"><span>${L('Beli', 'Buy')} ${rm(v)}</span><b>${rm(k, 2)} (${pc(k / v * 100, 2)})</b></div><div class="bar"><i style="width:${k / v * 100 / 2 * 100}%"></i></div></div>`; }).join('');
  $('istilah').innerHTML = [[['Skor kesihatan', 'Health score'], ['Gred 0–100 yang dikira apps ini daripada keuntungan, hutang, tunai, pertumbuhan dan dividen.', 'A 0–100 grade this app calculates from profit, debt, cash, growth and dividends.']], ['P/E', ['Harga dibahagi keuntungan setahun. P/E 15 bermaksud anda membayar RM15 bagi setiap RM1 keuntungan.', 'Price divided by one year’s earnings. A P/E of 15 means you pay RM15 for each RM1 of profit.']], ['ROE', ['Untung atas modal pemegang saham. Lebih tinggi biasanya lebih cekap, tetapi hutang besar boleh menaikkannya.', 'Profit on shareholders’ capital. Higher usually means more efficient, but heavy debt can inflate it.']], [['Hasil dividen', 'Dividend yield'], ['Dividen setahun dibahagi harga saham. Hasil yang terlalu tinggi kadangkala tanda harga sedang jatuh.', 'One year’s dividend divided by the price. A very high yield can be a sign of a falling price.']], [['Turun naik', 'Volatility'], ['Betapa kuat harga bergerak. 30% bermaksud pergerakan sekitar 30% setahun ialah perkara biasa.', 'How strongly the price moves. 30% means a move of around 30% in a year is normal.']], [['Penyucian (tathir)', 'Purification (tathir)'], ['Mendermakan bahagian pulangan yang tidak patuh syariah supaya selebihnya bersih.', 'Donating the non-compliant part of a return so that the rest is clean.']], ['Sukuk', ['Sijil pelaburan patuh syariah yang biasanya lebih stabil daripada saham.', 'Shariah-compliant investment certificates, usually steadier than shares.']]].map(([a, b]) => `<div><dt>${P(a)}</dt><dd>${P(b)}</dd></div>`).join('');
  const n = {}; for (const c of SEMUA) n[c.sektor] = (n[c.sektor] || 0) + 1;
  $('sekBar').innerHTML = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><div class="row" style="justify-content:space-between"><span>${P(SEKTOR[k])}</span><b>${v}</b></div><div class="bar"><i style="width:${v / Math.max(...Object.values(n)) * 100}%"></i></div></div>`).join('');
}

// ---------- mod Pemula: laluan berpandu
const pil = (n, t) => `<span class="rk rk${n}">${t}</span>`, BUTIR = (ok, t) => `<div class="bt">${ok === 1 ? `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic" style="stroke:var(--mut);stroke-width:3"><path d="M5 12h14"/></svg>` : TANDA(ok)}<span>${t}</span></div>`;
const AKAUN = [
  [['Saya sudah semak broker itu berlesen dengan Suruhanjaya Sekuriti', 'I have checked that the broker is licensed by the Securities Commission'], ['Cari namanya di laman SC. Elakkan mana-mana nama dalam Senarai Peringatan Pelabur.', 'Look it up on the SC website. Avoid any name on the Investor Alert List.']],
  [['Saya memilih akaun dagangan Islam', 'I chose an Islamic trading account'], ['Tanya broker sama ada akaun itu tidak mengenakan faedah.', 'Ask the broker whether the account is free of interest charges.']],
  [['Akaun CDS dibuka atas nama saya sendiri', 'The CDS account is in my own name'], ['CDS menyimpan rekod saham anda. Jangan guna akaun orang lain.', 'CDS holds the record of your shares. Do not use anyone else’s account.']],
  [['Saya hanya memindahkan wang ke akaun rasmi broker', 'I only transfer money to the broker’s official account'], ['Bukan ke akaun individu, ejen atau admin kumpulan sembang.', 'Never to an individual, an agent or a chat-group admin.']]];
const SAHKAN = () => [L('Saya sudah membaca laporan suku terkini syarikat ini di laman Bursa Malaysia.', 'I have read this company’s latest quarterly report on the Bursa Malaysia website.'), L('Saya membeli kerana kajian sendiri, bukan kerana tip kawan atau kumpulan sembang.', 'I am buying because of my own research, not a tip from a friend or chat group.'), L('Saya tidak memerlukan wang ini sekurang-kurangnya 3 tahun.', 'I will not need this money for at least 3 years.')];
let bukaP = '', jwb = {}, msjMaya = null, paksa = 0;
function langkahP() {
  const l = S.laluan, np = PELAJARAN.filter(p => l.pel[p.id]).length, tg = tugasMaya(S.maya);
  return [
    {t: L('Kira bajet anda', 'Work out your budget'), siap: !asalB()},
    {t: L('Kenal tahap risiko anda', 'Know your risk level'), siap: S.siap || S.pilih !== null},
    {t: L('Belajar asas', 'Learn the basics'), k: L(`${np} daripada ${PELAJARAN.length} pelajaran`, `${np} of ${PELAJARAN.length} lessons`), siap: np === PELAJARAN.length},
    {t: L('Berlatih dengan wang maya', 'Practise with virtual money'), k: l.maya ? '' : L(`${tg.filter(Boolean).length} daripada 3 tugasan`, `${tg.filter(Boolean).length} of 3 tasks`), siap: !!l.maya},
    {t: L('Buka akaun dengan selamat', 'Open an account safely'), siap: l.akaun.every(Boolean)},
    {t: L('Semak syarikat sebelum beli', 'Check a company before you buy'), k: l.lulus && KOD[l.lulus] ? L('Lulus: ', 'Passed: ') + KOD[l.lulus].nama : '', siap: !!l.lulus},
    {t: L('Belian pertama yang kecil', 'A small first purchase'), siap: S.pegang.some(k => k.kod)}];
}
const kiniP = l => { const i = l.findIndex(x => !x.siap); return i < 0 ? l.length : i; };
// syarat keselamatan sebelum wang sebenar digunakan
function pagar() {
  const h = bajet(S.b, risiko());
  return [[!asalB(), L('Bajet diisi dengan angka anda sendiri', 'Budget filled in with your own figures')], [h.lebih > 0, L('Ada lebihan gaji setiap bulan', 'Money left over each month')], [!S.b.hutang, L('Tiada hutang berkos tinggi', 'No high-cost debt')],
    [h.bulan >= 3, L(`Dana kecemasan sekurang-kurangnya 3 bulan (kini ${h.bulan.toFixed(1)})`, `Emergency fund of at least 3 months (now ${h.bulan.toFixed(1)})`)], [S.pilih !== null || S.jawab.tempoh > 0, L('Wang ini tidak diperlukan dalam masa 3 tahun', 'This money is not needed within 3 years')]];
}
function semakBeli(c) {                                          // 2 = lulus, 1 = berhati-hati, 0 = gagal
  const r = risiko(), p = padanan(c, r), h = bajet(S.b, r), bh = h.labur * PROFIL[r].campur[2] / 100, lot = c.harga * 100, bl = bh > 0 ? Math.ceil(lot / bh) : 0, g = pagar().filter(x => !x[0]);
  return [
    [2, L(`Patuh syariah dalam senarai SC ${tkh(TSC)}.`, `Shariah-compliant in the SC list of ${tkh(TSC)}.`)],
    [g.length ? 0 : 2, g.length ? L(`Asas kewangan belum lengkap: ${g.map(x => x[1].toLowerCase()).join('; ')}.`, `Your financial basics are not ready: ${g.map(x => x[1].toLowerCase()).join('; ')}.`) : L('Asas kewangan anda sudah lengkap.', 'Your financial basics are in place.')],
    [c.skor >= 60 ? 2 : c.skor >= 45 ? 1 : 0, L(`Skor kesihatan ${c.skor} daripada 100.`, `Health score of ${c.skor} out of 100.`)],
    [c.tahap <= r ? 2 : 0, L(`Risiko ${P(TAHAP[c.tahap]).toLowerCase()} untuk profil ${P(PROFIL[r].nama)}.`, `${P(TAHAP[c.tahap])} risk for a ${P(PROFIL[r].nama)} profile.`)],
    [p.semua ? 2 : 1, L(`Memenuhi ${p.ok} daripada ${p.penuh} syarat profil anda.`, `Meets ${p.ok} of ${p.penuh} criteria for your profile.`)],
    [c.s.sekali || c.s.bukan || c.ni < 0 ? 0 : 2, c.ni < 0 ? L('Syarikat sedang rugi.', 'The company is making a loss.') : c.s.sekali || c.s.bukan ? L('Keuntungan mungkin sekali sahaja atau bukan daripada perniagaan teras.', 'The profit may be a one-off or from outside the core business.') : L('Tiada tanda keuntungan sekali sahaja.', 'No sign of a one-off profit.')],
    bh <= 0 ? [0, L('Bajet anda belum ada ruang untuk saham.', 'Your budget has no room for shares yet.')] : [bl <= 12 ? 2 : 1, L(`1 lot berharga ${rm(lot)}, kira-kira ${bl} bulan bahagian saham anda.`, `1 lot costs ${rm(lot)}, about ${bl} ${bl === 1 ? 'month' : 'months'} of your share allocation.`)]];
}
const pilihK = (id, v, d) => `<select id="${id}" data-l="${d}">${[...KO].sort((a, b) => a.nama.localeCompare(b.nama)).map(c => `<option value="${c.kod}"${c.kod === v ? ' selected' : ''}>${esc(c.nama)} (${c.kod})</option>`).join('')}</select>`;
function badanP(i) {
  const l = S.laluan, r = risiko(), h = bajet(S.b, r);
  if (i === 0) return `<p>${L('Mulakan dengan gaji, komitmen dan dana kecemasan anda. Apps akan memberitahu berapa yang selamat untuk dilabur.', 'Start with your salary, commitments and emergency fund. The app works out how much is safe to invest.')}</p>${asalB() ? '' : `<p>${L(`Kini: <b>${rm(h.labur)}</b> sebulan untuk pelaburan, dan dana kecemasan ${h.bulan.toFixed(1)} bulan.`, `Now: <b>${rm(h.labur)}</b> a month to invest, and an emergency fund of ${h.bulan.toFixed(1)} months.`)}</p>`}<div class="row"><a class="btn pri" href="#bajet">${asalB() ? L('Isi bajet saya', 'Fill in my budget') : L('Kemas kini bajet', 'Update my budget')}</a></div>`;
  if (i === 1) return `<p>${L('Lima soalan menentukan berapa banyak turun naik yang sesuai untuk anda.', 'Five questions decide how much price movement suits you.')}</p>${S.siap || S.pilih !== null ? `<p>${L('Profil anda', 'Your profile')}: <b>${P(PROFIL[r].nama)}</b>. ${P(PROFIL[r].ket)}</p>` : ''}<div class="row"><a class="btn pri" href="#profil">${S.siap || S.pilih !== null ? L('Semak semula jawapan', 'Review my answers') : L('Jawab lima soalan', 'Answer five questions')}</a></div>`;
  if (i === 2) return `<p>${L('Baca setiap pelajaran dan jawab dua soalan. Boleh cuba semula seberapa banyak yang perlu.', 'Read each lesson and answer two questions. You can retry as often as you need.')}</p>${PELAJARAN.map((p, n) => {
    const b = bukaP === p.id, j = jwb[p.id] || [];
    return `<div class="pl"><button data-l="pel" data-v="${p.id}" aria-expanded="${b}"><i class="${l.pel[p.id] ? 'ok' : ''}">${l.pel[p.id] ? '✓' : n + 1}</i><span>${P(p.t)}</span>${IK('lanjut')}</button>${b ? `<div class="st" style="padding:4px 0 18px">${p.i.map(x => `<p>${P(x)}</p>`).join('')}
    ${p.s.map((s, q) => `<div class="st sl" style="gap:8px"><b>${P(s[0])}</b>${s[1].map((o, a) => `<button data-l="jwb" data-p="${p.id}" data-q="${q}" data-a="${a}" class="${j[q] === a ? (a === s[2] ? 'betul' : 'salah') : ''}" aria-pressed="${j[q] === a}">${P(o)}</button>`).join('')}${j[q] === undefined ? '' : `<p class="${j[q] === s[2] ? 'bl' : 'r'}" role="status"><b>${j[q] === s[2] ? L('Betul.', 'Correct.') : L('Belum tepat.', 'Not quite.')}</b> ${j[q] === s[2] ? P(s[3]) : L('Baca semula bahagian di atas dan cuba lagi.', 'Read the section above and try again.')}</p>`}</div>`).join('')}
    ${l.pel[p.id] && PELAJARAN[n + 1] ? `<div><button class="pri" data-l="pel" data-v="${PELAJARAN[n + 1].id}">${L('Pelajaran seterusnya', 'Next lesson')}</button></div>` : ''}</div>` : ''}</div>`; }).join('')}`;
  if (i === 3) return badanMaya();
  if (i === 4) return `<p>${L('Tandakan setiap perkara selepas anda benar-benar melakukannya.', 'Tick each item only after you have actually done it.')}</p>${AKAUN.map((a, n) => `<label class="ck"><input type="checkbox" id="ak-${n}" data-l="akaun" data-v="${n}"${l.akaun[n] ? ' checked' : ''}><span><b>${P(a[0])}</b><br><span class="k">${P(a[1])}</span></span></label>`).join('')}<div class="row"><a class="btn" href="https://www.sc.com.my/investment-checker">${L('Semak lesen di laman SC', 'Check a licence on the SC website')}</a><a class="btn" href="https://www.sc.com.my/investor-alert-list">${L('Senarai Peringatan Pelabur', 'Investor Alert List')}</a></div>`;
  if (i === 5) {
    const c = KOD[l.kod] || KOD[S.kod], b = semakBeli(c), sh = l.sah[c.kod] || [], g = b.filter(x => !x[0]).length, a = b.filter(x => x[0] === 1).length, m = [0, 1, 2].every(n => sh[n]), buruk = c.harga * 100 * jatuhBuruk(c.sig) / 100;
    const w = g ? 2 : !m || a ? 1 : 0;
    return `<label><span>${L('Syarikat yang ingin disemak', 'Company to check')}</span>${pilihK('sb-k', c.kod, 'semakK')}</label><div class="st" style="gap:10px">${b.map(x => BUTIR(x[0] === 2 ? true : x[0], x[1])).join('')}</div>
    <p>${L(`Dalam tahun yang buruk, 1 lot (${rm(c.harga * 100)}) boleh hilang kira-kira <b class="r">${rm(buruk)}</b>. Teruskan hanya jika anda sanggup melihatnya.`, `In a bad year, 1 lot (${rm(c.harga * 100)}) could lose about <b class="r">${rm(buruk)}</b>. Only go on if you could sit through that.`)}</p>
    <h3>${L('Sahkan sendiri', 'Confirm these yourself')}</h3>${SAHKAN().map((t, n) => `<label class="ck"><input type="checkbox" id="sb-${n}" data-l="sah" data-v="${n}" data-k="${c.kod}"${sh[n] ? ' checked' : ''}><span>${t}</span></label>`).join('')}
    <div class="put put${w}" role="status"><b>${g ? L('Jangan beli dahulu', 'Do not buy yet') : !m ? L('Lengkapkan pengesahan anda', 'Complete your confirmations') : a ? L('Boleh dipertimbangkan, dengan berhati-hati', 'Can be considered, with care') : L('Semua semakan lulus', 'All checks passed')}</b><span>${g ? L(`${g} semakan gagal. Selesaikan perkara bertanda merah atau pilih syarikat lain.`, `${g} ${g === 1 ? 'check' : 'checks'} failed. Fix the red items or choose another company.`) : !m ? L('Tandakan tiga perkara di atas.', 'Tick the three items above.') : a ? L(`${a} perkara perlu diberi perhatian.`, `${a} ${a === 1 ? 'item needs' : 'items need'} attention.`) : L('Ini bukan jaminan untung. Mulakan dengan jumlah kecil.', 'This does not guarantee a profit. Start small.')}</span></div>
    <div class="row"><a class="btn" href="#saham-${c.kod}">${L('Lihat analisis', 'View analysis')}</a>${g ? `<a class="btn" href="#analisis" data-padan>${L('Cari syarikat yang sepadan', 'Find matching companies')}</a>` : ''}</div>`;
  }
  const g = pagar(), ok = g.every(x => x[0]), c = KOD[l.lulus], bh = h.labur * PROFIL[r].campur[2] / 100;
  return `<p>${L('Ini kali pertama wang sebenar digunakan, jadi semua syarat keselamatan mesti dipenuhi.', 'This is the first time real money is involved, so every safety condition must be met.')}</p><div class="st" style="gap:10px">${g.map(x => BUTIR(x[0], x[1])).join('')}</div>
  ${ok ? `<p>${L(`Bahagian saham anda ialah <b>${rm(bh)}</b> sebulan. Bagi kebanyakan pelabur baharu, ETF atau unit trust patuh syariah ialah permulaan yang lebih selamat, diikuti satu lot saham.`, `Your share allocation is <b>${rm(bh)}</b> a month. For most new investors, a Shariah-compliant ETF or unit trust is the safer start, followed by one lot of shares.`)}</p>
  <ol class="cr">${[L(`Cari kaunter dengan kod${c ? ` <b>${c.kod}</b>` : ''} dalam aplikasi broker dan pastikan namanya betul.`, `Find the counter by its code${c ? ` <b>${c.kod}</b>` : ''} in your broker’s app and make sure the name is right.`), L('Pilih “Beli”, kemudian 1 lot (100 unit).', 'Choose “Buy”, then 1 lot (100 units).'), L('Guna pesanan had (limit) supaya anda tidak membayar lebih daripada harga yang ditetapkan.', 'Use a limit order so you never pay more than the price you set.'), L('Semak jumlah dan yuran sebelum mengesahkan.', 'Check the total and the fees before confirming.'), L('Selepas pesanan berjaya, rekodkan belian itu di Mimbar.', 'Once the order goes through, record the purchase in Mimbar.')].map(x => `<li><span>${x}</span></li>`).join('')}</ol>
  <div class="row"><button class="pri" data-l="rekod">${L('Rekodkan belian saya', 'Record my purchase')}</button><a class="btn" href="#dana">${L('Lihat ETF dan unit trust', 'See ETFs and unit trusts')}</a></div>
  <p class="k">${L('Selepas itu: semak status syariah setiap Mei dan November, baca laporan suku, dan tambah sedikit demi sedikit. Jangan melihat harga setiap jam.', 'After that: check Shariah status every May and November, read the quarterly reports and add a little at a time. Do not watch the price every hour.')}</p>`
    : `<div class="put put2"><b>${L('Belum masanya, dan itu tidak mengapa', 'Not yet, and that is fine')}</b><span>${h.capai ? L(`Teruskan menyimpan ${rm(h.simpan)} sebulan. Anda masih boleh berlatih dengan wang maya sementara menunggu.`, `Keep saving ${rm(h.simpan)} a month. You can still practise with virtual money in the meantime.`) : L('Selesaikan perkara bertanda merah dahulu. Anda masih boleh berlatih dengan wang maya.', 'Fix the red items first. You can still practise with virtual money.')}</span></div><div class="row"><a class="btn pri" href="#bajet">${L('Lihat bajet saya', 'View my budget')}</a></div>`}`;
}
function badanMaya() {
  const y = S.maya, v = nilaiMaya(y), u = v - 10000, tg = tugasMaya(y), k = Object.keys(y.beli), T = L(['3 syarikat daripada 3 sektor berbeza', '6 bulan simulasi', 'Satu kejatuhan pasaran'], ['3 companies from 3 different sectors', '6 simulated months', 'One market fall']);
  return `<p>${L('Anda mendapat RM10,000 wang maya. Beli beberapa saham, majukan masa, dan rasai bagaimana nilainya bergerak.', 'You get RM10,000 of virtual money. Buy some shares, move time forward and feel how their value moves.')}</p><div class="st" style="gap:10px">${T.map((t, i) => BUTIR(tg[i] ? true : 1, t)).join('')}</div>
  <div class="kv st" style="gap:6px"><span class="k">${L('Nilai latihan', 'Practice value')} · ${L(`bulan ${y.bulan}`, `month ${y.bulan}`)}</span><div class="big">${rm(v)}</div><p>${u >= 0 ? L('Untung', 'Up') : L('Rugi', 'Down')} ${rm(Math.abs(u))} (${tp(u / 100)}) · ${L('Tunai', 'Cash')} ${rm(y.tunai)}</p>${y.nilai.length > 1 ? `<svg id="mayaG" style="height:64px" role="img" aria-label="${L('Nilai latihan ikut masa', 'Practice value over time')}"></svg>` : ''}</div>
  ${msjMaya ? `<p role="status">${msjMaya()}</p>` : ''}
  <div class="mb"><label><span>${L('Syarikat', 'Company')}</span>${pilihK('mb-k', S.laluan.mk || '', 'mayaK')}</label><label><span>${L('Lot', 'Lots')}</span><input id="mb-l" type="number" inputmode="numeric" min="1" step="1" value="1"></label><button class="pri" data-l="mbeli">${L('Beli', 'Buy')}</button></div><p class="k" id="mb-h"></p>
  ${k.length ? `<div class="mrs">${k.map(q => { const x = y.beli[q], n = x.u * hargaMaya(y, q), d = n - x.k; return `<div class="mr">${pautan(KOD[q])}<div><b>${rm(n)}</b><br><span class="k">${x.u / 100} lot · <span class="${d < 0 ? 'r' : 'bl'}">${tp(d / x.k * 100)}</span></span></div><button data-l="mjual" data-v="${q}">${L('Jual', 'Sell')}</button></div>`; }).join('')}</div>` : ''}
  <div class="row"><button data-l="maju">${L('Majukan 1 bulan', 'Move 1 month ahead')}</button><button data-l="jatuh">${L('Cuba kejatuhan pasaran 20%', 'Try a 20% market fall')}</button><button data-l="msemula">${L('Mula semula', 'Start again')}</button></div>
  <p class="k">${L('Pergerakan ini rawak mengikut turun naik setiap saham. Ia latihan, bukan ramalan harga sebenar.', 'These moves are random, based on each share’s volatility. This is practice, not a forecast of real prices.')}</p>`;
}
function lLaluan() {
  const l = langkahP(), kini = kiniP(l), n = l.filter(x => x.siap).length, bk = paksa || (S.laluan.buka >= 0 ? S.laluan.buka + 1 : 0) || Math.min(kini, 6) + 1;
  $('laluanP').innerHTML = `<div class="bar" style="height:10px;background:#ffffff33"><i style="width:${n / 7 * 100}%;background:#fff"></i></div><p>${n === 7 ? L('Tahniah, kesemua 7 langkah selesai.', 'Well done, all 7 steps are complete.') : L(`${n} daripada 7 langkah selesai`, `${n} of 7 steps done`)}</p>`;
  $('laluanL').innerHTML = l.map((x, i) => {
    const kunci = i > kini && !x.siap, b = bk === i + 1, boleh = !kunci || paksa === i + 1;
    return `<div class="lg${b ? ' bk' : ''}${kunci ? ' kc' : ''}" id="lg-${i + 1}"><button data-l="langkah" data-v="${i}" aria-expanded="${b}"><i class="${x.siap ? 'ok' : ''}">${x.siap ? '✓' : kunci ? IK('kunci') : i + 1}</i><span><b>${x.t}</b><small>${x.siap ? L('Selesai', 'Done') : kunci && boleh ? L('Semakan awal', 'Early check') : kunci ? L('Dikunci', 'Locked') : i === kini ? L('Langkah anda sekarang', 'Your current step') : ''}${x.k ? ' · ' + esc(x.k) : ''}</small></span>${IK('lanjut')}</button>${b ? `<div class="st isi">${boleh ? badanP(i) + (x.siap && i < 6 && !l[i + 1].siap && paksa !== i + 1 ? `<div class="put put0"><b>${L('Langkah ini selesai', 'This step is done')}</b><div class="row" style="margin-top:6px"><button class="pri" data-l="langkah" data-v="${i + 1}">${L('Langkah seterusnya', 'Next step')}</button></div></div>` : '') : `<p>${L(`Selesaikan langkah ${kini + 1} dahulu: ${l[kini].t.toLowerCase()}.`, `Finish step ${kini + 1} first: ${l[kini].t.toLowerCase()}.`)}</p>`}</div>` : ''}</div>`;
  }).join('');
  lMayaH(); lMayaG();
}
function lMayaH() { const h = $('mb-h'); if (!h) return; const c = KOD[$('mb-k').value], v = Math.max(0, Math.floor(+$('mb-l').value || 0)) * 100 * hargaMaya(S.maya, c.kod); h.textContent = L(`${rm(v, 2)} campur kos ${rm(kosBeli(v), 2)}. Sektor: ${P(SEKTOR[c.sektor])}.`, `${rm(v, 2)} plus costs of ${rm(kosBeli(v), 2)}. Sector: ${P(SEKTOR[c.sektor])}.`); }
function lMayaG() {
  const s = $('mayaG'), n = S.maya.nilai; if (!s) return; const W = s.clientWidth; if (!W) return; const hi = Math.max(10000, ...n), lo = Math.min(10000, ...n), y = v => hi === lo ? 32 : 5 + (hi - v) / (hi - lo) * 54;
  s.setAttribute('viewBox', `0 0 ${W} 64`); s.innerHTML = `<line x1="0" x2="${W}" y1="${y(10000)}" y2="${y(10000)}" stroke="#fff" stroke-opacity=".45" stroke-dasharray="4 5"/><polyline fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" points="${n.map((v, i) => `${(i / (n.length - 1) * (W - 6) + 3).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
}
const selepasMaya = () => { if (tugasMaya(S.maya).every(Boolean)) S.laluan.maya = true; };
$('v-laluan').addEventListener('click', e => {
  const b = e.target.closest('button[data-l]'); if (!b) return; const a = b.dataset.l, v = b.dataset.v, l = S.laluan, y = S.maya; let f = '';
  if (a === 'langkah') { const i = +v, t = $('lg-' + (i + 1)).classList.contains('bk'), lm = b.classList.contains('pri'); paksa = 0; l.buka = t ? -1 : i; if (t) l.buka = i === Math.min(kiniP(langkahP()), 6) ? i : -1; f = `#lg-${i + 1}>button`; if (lm) { lLaluan(); $('lg-' + (i + 1)).scrollIntoView(); } }
  else if (a === 'pel') { bukaP = bukaP === v ? '' : v; f = `[data-l=pel][data-v="${v}"]`; }
  else if (a === 'jwb') { const p = PELAJARAN.find(x => x.id === b.dataset.p), j = jwb[p.id] ??= []; j[+b.dataset.q] = +b.dataset.a; if (p.s.every((s, q) => j[q] === s[2])) { l.pel[p.id] = true; l.buka = 2; } f = `[data-p="${p.id}"][data-q="${b.dataset.q}"][data-a="${b.dataset.a}"]`; }
  else if (a === 'mbeli') { const k = $('mb-k').value, n = Math.floor(+$('mb-l').value || 0), r = dagangMaya(y, k, n); l.mk = k; msjMaya = r === 'tunai' ? () => L('Tunai maya tidak mencukupi. Kurangkan lot.', 'Not enough virtual cash. Reduce the lots.') : r ? () => L('Masukkan bilangan lot yang betul.', 'Enter a valid number of lots.') : () => { const q = S.maya.beli[k], z = q ? q.u * hargaMaya(S.maya, k) / nilaiMaya(S.maya) * 100 : 0; return L(`${n} lot ${esc(KOD[k].nama)} dibeli.`, `Bought ${n} ${n === 1 ? 'lot' : 'lots'} of ${esc(KOD[k].nama)}.`) + (z > 30 ? ` <b class="r">${L(`Ia kini ${z.toFixed(0)}% daripada wang anda. Pelabur berhati-hati biasanya mengehadkan satu syarikat kepada 10% hingga 20%.`, `It is now ${z.toFixed(0)}% of your money. Careful investors usually keep one company to between 10% and 20%.`)}</b>` : ''); }; f = '[data-l=mbeli]'; }
  else if (a === 'mjual') { dagangMaya(y, v, -y.beli[v].u / 100); msjMaya = () => L(`${esc(KOD[v].nama)} dijual.`, `Sold ${esc(KOD[v].nama)}.`); f = '[data-l=mbeli]'; }
  else if (a === 'maju' || a === 'jatuh') { const d = nilaiMaya(y); a === 'maju' ? majuMaya(y) : jatuhMaya(y); const z = nilaiMaya(y) - d, ada = Object.keys(y.beli).length;
    msjMaya = !ada ? () => L('Anda belum memegang saham, jadi nilainya tidak berubah.', 'You hold no shares yet, so nothing changed.') : a === 'jatuh' ? () => L(`Nilai anda jatuh <b class="r">${rm(-z)}</b> dalam satu hari. Menjual sekarang mengunci kerugian itu. Tanya diri: adakah syarikat ini masih sihat, dan adakah saya memerlukan wang ini segera?`, `Your value fell by <b class="r">${rm(-z)}</b> in one day. Selling now locks in that loss. Ask yourself: is the company still healthy, and do I need this money soon?`) : () => L(`Bulan ini: <b class="${z < 0 ? 'r' : 'bl'}">${z < 0 ? '−' : '+'}${rm(Math.abs(z))}</b>.`, `This month: <b class="${z < 0 ? 'r' : 'bl'}">${z < 0 ? '−' : '+'}${rm(Math.abs(z))}</b>.`); f = `[data-l=${a}]`; }
  else if (a === 'msemula') { S.maya = MAYA(); msjMaya = null; f = '[data-l=msemula]'; }
  else if (a === 'rekod') { simpan(); kiraBaru(KOD[l.lulus] ? l.lulus : S.kod); return; } else return;
  if (['mbeli', 'mjual', 'maju', 'jatuh'].includes(a)) { l.buka = 3; selepasMaya(); }
  lLaluan(); lBaki(); simpan(); if (f) document.querySelector('#v-laluan ' + f)?.focus({preventScroll: true});
});
$('v-laluan').addEventListener('change', e => {
  const d = e.target.dataset, l = S.laluan; if (!d.l) return;
  if (d.l === 'akaun') { l.akaun[+d.v] = e.target.checked; l.buka = 4; } else if (d.l === 'semakK') { l.kod = e.target.value; if (!paksa) l.buka = 5; } else if (d.l === 'sah') { (l.sah[d.k] ??= [])[+d.v] = e.target.checked; if (!paksa) l.buka = 5; } else if (d.l === 'mayaK') { l.mk = e.target.value; lMayaH(); simpan(); return; } else return;
  const c = KOD[l.kod] || KOD[S.kod]; if (d.l !== 'akaun') { const ok = semakBeli(c).every(x => x[0]) && [0, 1, 2].every(n => l.sah[c.kod]?.[n]); if (ok) l.lulus = c.kod; else if (l.lulus === c.kod) l.lulus = ''; }
  const id = e.target.id; lLaluan(); lBaki(); simpan(); $(id)?.focus({preventScroll: true});
});
$('v-laluan').addEventListener('input', e => { if (e.target.id === 'mb-l') lMayaH(); });

// ---------- mod Mahir: pandangan
const PAND = {1: ['Kuat', 'Strong'], 0: ['Neutral', 'Neutral'], '-1': ['Lemah', 'Weak']}, YAKIN = [['rendah', 'low'], ['sederhana', 'medium'], ['tinggi', 'high']];
const lencanaP = v => pil(1 - v.label, P(PAND[v.label]));
function hujahP(c, v) {
  const [b, r] = ulasan(c), wj = nb(v.wajar, 0);
  if (v.nisbah !== null && c.ni > 0) { if (v.f.nilai > 0) b.unshift(L(`P/E ${nb(c.pe, 1)} di bawah paras wajar ${wj} untuk kadar pertumbuhannya.`, `A P/E of ${nb(c.pe, 1)} is below the fair level of ${wj} for its growth.`)); else if (v.f.nilai < 0) r.unshift(L(`P/E ${nb(c.pe, 1)} melebihi paras wajar ${wj}. Harga sudah mengambil kira banyak berita baik.`, `A P/E of ${nb(c.pe, 1)} is above the fair level of ${wj}. The price already reflects a lot of good news.`)); }
  if (v.f.trend > 0) b.push(L(`Trend menaik: ${tp(c.p[2])} dalam 6 bulan dan ${tp(c.p[3])} setahun.`, `Rising trend: ${tp(c.p[2])} in 6 months and ${tp(c.p[3])} in a year.`)); if (v.f.trend < 0) r.push(L(`Trend menurun: ${tp(c.p[2])} dalam 6 bulan dan ${tp(c.p[3])} setahun.`, `Falling trend: ${tp(c.p[2])} in 6 months and ${tp(c.p[3])} in a year.`));
  const u = [];
  if (v.label >= 0) { if (v.hargaMahal > c.harga) u.push(L(`Harga naik melebihi ${rm(v.hargaMahal, 2)} tanpa pertumbuhan keuntungan baharu.`, `The price rises above ${rm(v.hargaMahal, 2)} without new earnings growth.`)); else if (v.hargaMenarik && v.hargaMenarik < c.harga && v.f.nilai <= 0) u.push(L(`Harga turun ke ${rm(v.hargaMenarik, 2)}: penilaiannya menjadi menarik.`, `The price falls to ${rm(v.hargaMenarik, 2)}: the valuation becomes attractive.`)); }
  else if (v.hargaMenarik && v.hargaMenarik < c.harga) u.push(L(`Harga turun ke ${rm(v.hargaMenarik, 2)}, atau keuntungan naik cukup untuk menyokong harga sekarang.`, `The price falls to ${rm(v.hargaMenarik, 2)}, or earnings rise enough to support today’s price.`));
  u.push(c.ni < 0 ? L('Syarikat kembali untung dua suku berturut-turut.', 'The company returns to profit for two quarters in a row.') : v.f.tumbuh > 0 ? L('Hasil atau keuntungan sesaham berhenti tumbuh dalam laporan suku berikutnya.', 'Revenue or earnings per share stop growing in the next quarterly report.') : L('Pertumbuhan hasil melepasi 10% dengan keuntungan sesaham turut naik.', 'Revenue growth passes 10% with earnings per share rising too.'));
  if (!c.bank && c.de > 1) u.push(L(`Hutang/ekuiti berubah ketara daripada ${nb(c.de)}.`, `Debt/equity moves well away from ${nb(c.de)}.`));
  u.push(L(`Kaunter gugur daripada senarai SC (semakan seterusnya ${tkh(TSETERUSNYA)}).`, `The counter leaves the SC list (next review ${tkh(TSETERUSNYA)}).`));
  return [b, r, u];
}
function kadPandang(c) {
  const v = pandangan(c), [b, r, u] = hujahP(c, v), pr = risiko(), lepas = c.tahap <= pr, md = S.str.modal, had = Math.floor(md * HAD_KAUNTER / (c.harga * 100)), li = a => a.length ? `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="k">${L('Tiada hujah yang ketara.', 'Nothing significant.')}</p>`;
  const rs = v.label > 0 ? (v.f.nilai < 0 ? L('Perniagaannya sihat dan berkembang, walaupun harganya tidak murah. Layak dikaji dengan serius untuk portfolio agresif.', 'The business is healthy and growing, although the price is not cheap. It deserves serious study for an aggressive portfolio.') : L('Perniagaannya sihat dan harganya masih munasabah. Layak dikaji dengan serius untuk portfolio agresif.', 'The business is healthy and the price is still reasonable. It deserves serious study for an aggressive portfolio.'))
    : v.label < 0 ? L('Pada angka sekarang, risikonya melebihi ganjaran. Mimbar tidak memasukkannya ke dalam portfolio.', 'On current figures, the risk outweighs the reward. Mimbar leaves it out of the portfolio.') : L('Ada kekuatan, tetapi hujahnya belum cukup untuk wajaran besar.', 'It has strengths, but the case is not yet strong enough for a large weight.');
  return `<div class="st" id="kadPd"><div class="row"><h2>${L('Pandangan Mimbar', 'Mimbar’s view')}</h2>${lencanaP(v)}<span class="k">${L('Keyakinan', 'Confidence:')} ${P(YAKIN[v.yakin])} · ${L('markah', 'points:')} ${v.jumlah > 0 ? '+' : ''}${v.jumlah}</span></div><p style="font-size:17px">${rs}</p>
  <div class="g c2"><div class="hj"><h3 class="bl">${L('Hujah menyokong', 'The case for')}</h3>${li(b)}</div><div class="hj"><h3 class="r">${L('Hujah menentang', 'The case against')}</h3>${li(r)}</div></div>
  <div><h3>${L('Apa yang boleh mengubah pandangan ini', 'What would change this view')}</h3>${li(u)}</div>
  <div class="put put${lepas ? 0 : 2}"><b>${lepas ? L(`Dalam julat profil ${P(PROFIL[pr].nama)} anda`, `Within your ${P(PROFIL[pr].nama)} profile`) : L(`Melebihi profil ${P(PROFIL[pr].nama)} anda`, `Beyond your ${P(PROFIL[pr].nama)} profile`)}</b><span>${L(`Dalam tahun yang buruk ia boleh jatuh kira-kira ${jatuhBuruk(c.sig).toFixed(0)}%.`, `In a bad year it could fall about ${jatuhBuruk(c.sig).toFixed(0)}%.`)} ${lepas ? !md ? '' : had ? L(`Had 20% daripada modal ${rm(md)} ialah ${had} lot.`, `The 20% cap on capital of ${rm(md)} is ${had} ${had === 1 ? 'lot' : 'lots'}.`) : L(`1 lot melebihi 20% daripada modal ${rm(md)}.`, `1 lot is more than 20% of capital of ${rm(md)}.`) : L('Pandangan yang kuat tidak mengubah hakikat itu. Pilih kaunter lain atau semak semula profil anda.', 'A strong view does not change that. Choose another counter or review your profile.')}</span></div>
  <p class="k">${L('Dikira daripada peraturan tetap ke atas data yang dipaparkan, bukan nasihat pelaburan berlesen. Peraturan ini belum diuji dengan prestasi lampau.', 'Calculated from fixed rules on the data shown; it is not licensed investment advice. The rules have not been tested against past performance.')} <a href="#kaedah">${L('Lihat kaedah', 'See the method')}</a>.</p></div>`;
}

// ---------- mod Mahir: strategi
const NG = {tumbuh: ['Pertumbuhan', 'Growth'], mutu: ['Mutu', 'Quality'], dividen: ['Dividen', 'Dividend']};
const SEBABH = {profil: ['Had ini mengikut profil risiko anda.', 'This limit follows your risk profile.'], dana3: ['Dikurangkan kerana dana kecemasan anda belum mencukupi 3 bulan.', 'Reduced because your emergency fund does not cover 3 months yet.'], dana1: ['Dikurangkan kerana dana kecemasan anda kurang daripada sebulan.', 'Reduced because your emergency fund covers less than a month.'], hutang: ['Dikurangkan kerana ada hutang berkos tinggi atau bajet anda kekurangan.', 'Reduced because you have high-cost debt or a budget shortfall.']};
const hadKini = () => { const m = hadMampu(S.b, risiko()); return {...m, had: Math.min(S.str.had, m.pc), potong: S.str.had > m.pc}; };
const portKini = () => { const t = S.str; return binaPortfolio({modal: t.modal, had: hadKini().had, gaya: t.gaya, n: t.n, r: risiko()}); };
const pegangKini = () => { const o = {}; for (const k of S.pegang) if (!k.jual && KOD[k.kod]) o[k.kod] = (o[k.kod] || 0) + (k.unit || 0) * KOD[k.kod].harga; return Object.entries(o).filter(x => x[1] > 0).map(([k, nilai]) => ({c: KOD[k], nilai})); };
function lStrategi() {
  const t = S.str, r = risiko();
  $('stHad').innerHTML = `<h2>${L('1. Tetapkan had rugi anda', '1. Set your loss limit')}</h2><label><span>${L('Modal khusus untuk saham (RM)', 'Capital set aside for shares (RM)')}</span><input id="st-m" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${t.modal || ''}"></label>
  <label><span>${L('Rugi paling besar yang sanggup ditanggung dalam setahun', 'The largest loss you could accept in a year')}: <b id="st-hl"></b></span><input id="st-h" type="range" min="5" max="40" step="1" value="${t.had}"></label>
  <label><span>${L('Gaya', 'Style')}</span><select id="st-g">${GAYA.map(g => `<option value="${g}"${g === t.gaya ? ' selected' : ''}>${P(NG[g])}</option>`).join('')}</select></label>
  <label><span>${L('Bilangan syarikat', 'Number of companies')}</span><select id="st-n">${[5, 6, 8, 10].map(n => `<option${n === t.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><p class="k">${L('Jangan masukkan dana kecemasan atau wang pinjaman.', 'Do not include your emergency fund or borrowed money.')}</p>`;
  $('stSaiz').innerHTML = `<h2>${L('4. Berapa lot paling banyak?', '4. How many lots at most?')}</h2><p>${L('Pilih syarikat dan paras harga untuk menyemak semula keputusan. Apps mengira saiz belian supaya kerugian pada paras itu kekal kecil.', 'Choose a company and the price at which you would rethink. The app sizes the purchase so the loss at that price stays small.')}</p><div class="f"><label><span>${L('Syarikat', 'Company')}</span>${pilihK('sz-k', KOD[t.kod] ? t.kod : portKini().l[0]?.c.kod || S.kod, 'x')}</label><label><span>${L('Rugi maksimum bagi kaunter ini', 'Maximum loss on this counter')}</span><select id="sz-r">${[1, 2, 3, 5].map(n => `<option value="${n}"${n === t.risiko ? ' selected' : ''}>${n}% ${L('daripada modal', 'of capital')}</option>`).join('')}</select></label><label><span>${L('Harga belian (RM)', 'Buying price (RM)')}</span><input id="sz-h" type="number" inputmode="decimal" min="0" step="any"></label><label><span>${L('Paras semak semula (RM)', 'Rethink level (RM)')}</span><input id="sz-s" type="number" inputmode="decimal" min="0" step="any"></label></div><div id="szHasil" aria-live="polite"></div>`;
  isiSaiz(); lPort(); lSaiz();
  const kt = KO.map(c => ({c, v: pandangan(c)})).filter(x => x.v.label > 0).sort((a, b) => (a.c.tahap > r) - (b.c.tahap > r) || b.v.jumlah - a.v.jumlah || b.c.skor - a.c.skor);
  $('stKuat').innerHTML = `<h2>${L(`${kt.length} syarikat dengan pandangan Kuat`, `${kt.length} companies with a Strong view`)}</h2><p>${L('Yang sesuai dengan profil anda dahulu. Buka satu untuk membaca hujah penuhnya.', 'Those that fit your profile come first. Open one to read the full case.')}</p><div class="scroll"><table><thead><tr><th>${L('Syarikat', 'Company')}</th><th>${L('Markah', 'Points')}</th><th>${L('Tahun buruk', 'Bad year')}</th><th>${L('Profil anda', 'Your profile')}</th></tr></thead><tbody>${kt.map(x => `<tr><td>${pautan(x.c)}</td><td>+${x.v.jumlah}</td><td class="r">−${jatuhBuruk(x.c.sig).toFixed(0)}%</td><td>${x.c.tahap <= r ? pil(0, L('Sesuai', 'Fits')) : pil(2, L('Melebihi', 'Beyond'))}</td></tr>`).join('')}</tbody></table></div>`;
}
function isiSaiz() { const c = KOD[$('sz-k').value]; $('sz-h').value = c.harga; $('sz-s').value = hentiAsal(c); }
function lPort() {
  const t = S.str, h = hadKini(), p = portKini(), r = risiko();
  $('st-hl').textContent = `${t.had}%${t.modal ? ` (${rm(t.modal * t.had / 100)})` : ''}`;
  $('stRingkas').innerHTML = `<div class="kv st" style="gap:8px"><span class="k">${L('Had rugi yang digunakan', 'Loss limit in use')} · ${P(PROFIL[r].nama)}</span><div class="big">${t.modal ? rm(t.modal * h.had / 100) : `${h.had}%`}</div><p>${t.modal ? L(`${h.had}% daripada modal ${rm(t.modal)}.`, `${h.had}% of ${rm(t.modal)} in capital.`) : L('Isi modal anda untuk melihat jumlahnya dalam RM.', 'Enter your capital to see the amount in RM.')}</p></div>${h.potong ? `<div class="put put2"><b>${L(`Anda memilih ${t.had}%, tetapi kemampuan anda kini ${h.pc}%`, `You chose ${t.had}%, but your capacity is now ${h.pc}%`)}</b><span>${P(SEBABH[h.sebab])}</span></div>` : `<p>${L(`Kemampuan maksimum anda kini ${h.pc}%.`, `Your maximum capacity is now ${h.pc}%.`)} ${P(SEBABH[h.sebab])}</p>`}
  <div class="leg">${[[L('Profil risiko', 'Risk profile'), P(PROFIL[r].nama)], [L('Dana kecemasan', 'Emergency fund'), asalB() ? '–' : `${bajet(S.b, r).bulan.toFixed(1)} ${L('bulan', 'months')}`]].map(x => `<div style="grid-template-columns:1fr auto"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>${asalB() ? `<p class="k">${L('Bajet anda belum diisi, jadi had ini diletakkan rendah dahulu.', 'Your budget is empty, so this limit is set low for now.')}</p>` : ''}<div class="row"><a class="btn" href="#profil">${L('Ubah profil', 'Change profile')}</a><a class="btn" href="#bajet">${asalB() ? L('Isi bajet', 'Fill in budget') : L('Lihat bajet', 'View budget')}</a></div>`;
  $('stPort').innerHTML = `<h2>${L('2. Portfolio paling agresif dalam had anda', '2. The most aggressive portfolio within your limit')}</h2>` + (p.l.length ? `<p>${L(`Dalam tahun yang buruk, portfolio ini dianggar rugi kira-kira <b class="r">${rm(p.rugi)}</b>, tidak melebihi had anda ${rm(t.modal * h.had / 100)}.`, `In a bad year, this portfolio is estimated to lose about <b class="r">${rm(p.rugi)}</b>, within your limit of ${rm(t.modal * h.had / 100)}.`)}</p>
  <div class="tg4"><div><span class="k">${L('Dalam saham', 'In shares')}</span><b>${p.bahagian.toFixed(0)}%</b><span class="k">${rm(p.dilabur)}</span></div><div><span class="k">${L('Simpanan & sukuk', 'Savings & sukuk')}</span><b>${(p.tunai / p.modal * 100).toFixed(0)}%</b><span class="k">${rm(p.tunai)}</span></div><div><span class="k">${L('Kos belian', 'Buying costs')}</span><b>${rm(p.kos, 2)}</b><span class="k">${L('anggaran', 'estimate')}</span></div></div>
  <div class="scroll"><table><thead><tr><th>${L('Syarikat', 'Company')}</th><th>${L('Pandangan', 'View')}</th><th>Lot</th><th>${L('Nilai', 'Value')}</th></tr></thead><tbody>${p.l.map(x => `<tr><td>${pautan(x.c)}</td><td>${lencanaP(pandangan(x.c))}</td><td>${x.lot}</td><td>${rm(x.nilai)}<br><span class="k">${x.pc.toFixed(0)}%</span></td></tr>`).join('')}</tbody></table></div>
  <div><h3>${L('Pecahan sektor', 'Sector split')}</h3>${Object.entries(p.sektor).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><span>${P(SEKTOR[k])}</span><b>${v.toFixed(0)}%</b></div><div class="bar"><i style="width:${v / 35 * 100}%"></i></div></div>`).join('')}</div>
  <p class="k">${L('Setiap kaunter dihadkan kepada 20% dan setiap sektor kepada 35% daripada modal. Syarikat berpandangan Lemah tidak dimasukkan.', 'Each counter is capped at 20% and each sector at 35% of capital. Companies with a Weak view are left out.')}${p.mahal ? ' ' + L(`${p.mahal} syarikat ditinggalkan kerana 1 lot melebihi 20% modal anda.`, `${p.mahal} ${p.mahal === 1 ? 'company was' : 'companies were'} left out because 1 lot is more than 20% of your capital.`) : ''} ${L('Ini contoh yang dikira, bukan arahan membeli.', 'This is a calculated example, not an instruction to buy.')}</p>`
    : !t.modal ? `<p>${L('Isi modal khusus untuk saham di atas. Mimbar akan menyusun contoh portfolio yang tidak melebihi had rugi anda.', 'Enter the capital you set aside for shares above. Mimbar will build an example portfolio within your loss limit.')}</p>`
    : `<p>${L('Modal ini terlalu kecil untuk memegang sekurang-kurangnya 3 syarikat dalam had anda. ETF patuh syariah lebih sesuai buat masa ini, atau tambah modal dahulu.', 'This capital is too small to hold at least 3 companies within your limit. A Shariah-compliant ETF suits you better for now, or build up more capital first.')}</p>`);
  lTekan(p);
}
function lTekan(p = portKini()) {
  const t = S.str, pg = pegangKini(), h = t.src === 'h' && pg.length, l = h ? pg : p.l.map(x => ({c: x.c, nilai: x.nilai})), k = tekan(l, t.pasar), had = t.modal * hadKini().had / 100, j = bajet(S.b, risiko()).labur;
  $('stTekan').innerHTML = `<h2>${L('3. Ujian tekanan', '3. Stress test')}</h2><p>${L('Bagaimana jika pasaran jatuh esok?', 'What if the market fell tomorrow?')}</p>${pg.length ? `<div class="row" role="group">${[['p', L('Portfolio di atas', 'Portfolio above')], ['h', L('Pegangan saya', 'My holdings')]].map(x => `<button data-src="${x[0]}" aria-pressed="${(h ? 'h' : 'p') === x[0]}">${x[1]}</button>`).join('')}</div>` : ''}<div class="row" role="group">${[10, 20, 40].map(x => `<button data-ps="${x}" aria-pressed="${t.pasar === x}">${L('Jatuh', 'Falls')} ${x}%</button>`).join('')}</div>`
    + (l.length ? `<div class="dua"><div><span class="k">${L('Anda dianggar rugi', 'You would lose about')}</span><div class="big r">${rm(k.rugi)}</div></div><div><span class="k">${L('Kenaikan untuk pulang modal', 'Gain needed to recover')}</span><div class="big">${k.pulih.toFixed(0)}%</div></div></div>
  <p>${h || !t.modal ? '' : k.rugi > had ? `<b class="r">${L(`Ini melebihi had tahunan anda ${rm(had)}.`, `This is beyond your yearly limit of ${rm(had)}.`)}</b> ${L('Kejatuhan sebesar ini jarang berlaku, tetapi pernah berlaku. Kurangkan bahagian saham jika anda tidak sanggup.', 'A fall this large is rare, but it has happened. Hold fewer shares if you could not accept it.')} ` : L(`Ini masih dalam had anda ${rm(had)}. `, `This is still within your limit of ${rm(had)}. `)}${j > 0 && k.rugi > 0 ? L(`Pada kadar pelaburan ${rm(j)} sebulan, ia bersamaan ${Math.ceil(k.rugi / j)} bulan simpanan.`, `At ${rm(j)} invested a month, that equals ${Math.ceil(k.rugi / j)} ${Math.ceil(k.rugi / j) === 1 ? 'month' : 'months'} of saving.`) : ''}</p>
  <h3>${L('Kerugian mengikut syarikat', 'Loss by company')}</h3>${k.x.map(x => `<div><div class="row" style="justify-content:space-between"><span>${esc(x.c.nama)}</span><b class="r">−${rm(x.nilai * x.jatuh / 100)} (${x.jatuh.toFixed(0)}%)</b></div><div class="bar"><i style="background:var(--red);width:${x.nilai * x.jatuh / (k.x[0].nilai * k.x[0].jatuh) * 100}%"></i></div></div>`).join('')}<p class="k">${L('Saham yang biasanya lebih turun naik dianggap jatuh lebih dalam daripada pasaran.', 'Shares that usually swing more are assumed to fall further than the market.')}</p>` : `<p class="k">${t.modal ? L('Tiada portfolio untuk diuji.', 'There is no portfolio to test.') : L('Isi modal di bahagian 1 untuk menguji portfolio.', 'Enter your capital in part 1 to test a portfolio.')}</p>`);
}
function lSaiz() {
  const t = S.str, c = KOD[$('sz-k').value], x = saizBelian({modal: t.modal, risiko: +$('sz-r').value, harga: +$('sz-h').value, henti: +$('sz-s').value}), v = pandangan(c), r = risiko();
  $('szHasil').innerHTML = !t.modal ? `<p class="k">${L('Isi modal di bahagian 1 untuk mengira bilangan lot.', 'Enter your capital in part 1 to work out the number of lots.')}</p>` : !x ? `<p class="r">${L('Paras semak semula mesti lebih rendah daripada harga belian.', 'The rethink level must be below the buying price.')}</p>` : `<div class="tint st" style="padding:18px;border-radius:16px;gap:8px"><span class="k">${esc(c.nama)} · ${lencanaP(v)}</span><div class="big">${x.lot} lot</div><p>${x.lot ? L(`Nilai ${rm(x.nilai)}, iaitu ${x.pc.toFixed(0)}% daripada modal. Jika harga jatuh ${x.jarak.toFixed(0)}% ke paras itu, anda rugi <b class="r">${rm(x.rugi)}</b>.`, `Worth ${rm(x.nilai)}, or ${x.pc.toFixed(0)}% of capital. If the price falls ${x.jarak.toFixed(0)}% to that level, you lose <b class="r">${rm(x.rugi)}</b>.`) + ' ' + (x.ikat === 'kaunter' ? L('Bilangan ini diikat oleh had 20% bagi satu kaunter.', 'This number is set by the 20% cap on one counter.') : L('Bilangan ini diikat oleh had rugi anda.', 'This number is set by your loss limit.')) : L(`Walaupun 1 lot melebihi had anda (rugi dibenarkan ${rm(x.bolehRugi)}). Pilih kaunter yang lebih murah atau tambah modal.`, `Even 1 lot is beyond your limit (allowed loss ${rm(x.bolehRugi)}). Choose a cheaper counter or add capital.`)}</p>${v.label < 0 || c.tahap > r ? `<p class="r"><b>${v.label < 0 ? L('Pandangan Mimbar ialah Lemah. Saiz belian yang kecil tidak menjadikan syarikat ini lebih baik.', 'Mimbar’s view is Weak. A small position does not make the company any better.') : L('Risikonya melebihi profil anda.', 'Its risk is beyond your profile.')}</b></p>` : ''}</div><p class="k" style="margin-top:12px">${L('Paras asal ialah dua kali turun naik biasa sebulan di bawah harga. Harga boleh melompat melepasi paras itu, jadi kerugian sebenar boleh lebih besar.', 'The default level is two typical monthly swings below the price. Prices can jump past it, so the real loss can be larger.')}</p>`;
}
$('v-strategi').addEventListener('input', e => {
  const t = S.str, i = e.target.id, v = e.target.value;
  if (i === 'st-m') { t.modal = hadkan(+v || 0, 0, 1e8); } else if (i === 'st-h') t.had = +v; else if (i === 'st-g') t.gaya = v; else if (i === 'st-n') t.n = +v; else if (i === 'sz-r') t.risiko = +v; else if (i === 'sz-k') { t.kod = v; isiSaiz(); } else if (i !== 'sz-h' && i !== 'sz-s') return;
  if (i.startsWith('st-')) lPort(); lSaiz(); lBaki(); simpan();
});
$('v-strategi').addEventListener('click', e => { const b = e.target.closest('[data-ps],[data-src]'); if (!b) return; const d = b.dataset; if (d.ps) S.str.pasar = +d.ps; else S.str.src = d.src; lTekan(); simpan(); document.querySelector(d.ps ? `[data-ps="${d.ps}"]` : `[data-src="${d.src}"]`)?.focus({preventScroll: true}); });

// ---------- kad mod di halaman utama, dan amaran sebelum mod Mahir
function lKadMod() {
  lKadDana();
  if (S.mahir) {
    const h = hadKini(), p = portKini(), n = KO.filter(c => pandangan(c).label > 0 && c.tahap <= risiko()).length;
    $('kadMod').innerHTML = `<div class="km"><div class="st" style="gap:6px"><h2>${L('Strategi agresif, dalam had anda', 'Aggressive, within your limits')}</h2><p>${!S.str.modal ? L('Isi modal dan had rugi anda untuk melihat contoh portfolio.', 'Enter your capital and loss limit to see an example portfolio.') : L(`Had rugi ${rm(S.str.modal * h.had / 100)} (${h.had}%) daripada modal ${rm(S.str.modal)}.`, `Loss limit of ${rm(S.str.modal * h.had / 100)} (${h.had}%) on capital of ${rm(S.str.modal)}.`)} ${p.l.length ? L(`Portfolio dikira: ${p.l.length} syarikat, ${p.bahagian.toFixed(0)}% dalam saham.`, `Calculated portfolio: ${p.l.length} companies, ${p.bahagian.toFixed(0)}% in shares.`) : ''} ${L(`${n} syarikat berpandangan Kuat sesuai dengan profil anda.`, `${n} ${n === 1 ? 'company' : 'companies'} with a Strong view ${n === 1 ? 'fits' : 'fit'} your profile.`)}</p></div><a class="btn pri" href="#strategi">${L('Buka strategi', 'Open strategy')}</a></div>`;
  } else {
    const l = langkahP(), k = kiniP(l), n = l.filter(x => x.siap).length;
    $('kadMod').innerHTML = `<div class="km"><div class="st" style="gap:8px"><h2>${k > 6 ? L('Laluan anda sudah lengkap', 'You have finished your path') : L(`Laluan anda: langkah ${k + 1} daripada 7`, `Your path: step ${k + 1} of 7`)}</h2><p>${k > 6 ? L('Teruskan menyemak status syariah dan laporan suku syarikat anda.', 'Keep checking Shariah status and your companies’ quarterly reports.') : l[k].t + (l[k].k ? ` (${esc(l[k].k)})` : '') + '.'}</p><div class="bar"><i style="width:${n / 7 * 100}%"></i></div></div><a class="btn pri" href="#laluan">${n && k <= 6 ? L('Teruskan', 'Continue') : k > 6 ? L('Lihat laluan', 'View path') : L('Mula', 'Start')}</a></div>`;
  }
}
function tukarMod(m) {
  S.mahir = m; const h = location.hash; semua(); simpan();
  if (m && h === '#laluan') location.hash = 'strategi'; else if (!m && h === '#strategi') location.hash = 'laluan'; else pergi(true);
}
const D = $('amarM'), tutupD = () => { D.close ? D.close() : D.removeAttribute('open'); };
function mintaMahir() {
  if (S.setuju) { tukarMod(1); return; }
  D.innerHTML = `<div class="st" style="gap:16px"><span class="lc">${IK('loceng')}</span><h2 id="amarT">${L('Sebelum menggunakan mod Mahir', 'Before you use Expert mode')}</h2><p>${L('Mod ini menunjukkan strategi yang agresif. Baca dahulu:', 'This mode shows aggressive strategies. Please read this first:')}</p><ul><li>${L('Anda boleh rugi sebahagian besar wang yang dilabur, walaupun pandangan sesuatu syarikat ialah Kuat.', 'You can lose a large part of what you invest, even when the view on a company is Strong.')}</li><li>${L('Anggaran rugi ialah pengiraan statistik. Kerugian sebenar boleh lebih besar.', 'Loss estimates are statistical. Real losses can be larger.')}</li><li>${L('Pandangan dikira daripada peraturan tetap. Ia bukan nasihat daripada penasihat berlesen.', 'Views are calculated from fixed rules. They are not advice from a licensed adviser.')}</li><li>${L('Jangan guna dana kecemasan atau wang pinjaman.', 'Do not use your emergency fund or borrowed money.')}</li></ul><p>${L('Baru bermula? Mod Pemula lebih sesuai.', 'New to investing? Beginner mode suits you better.')}</p><div class="row"><button class="pri" id="amarY">${L('Saya faham, teruskan', 'I understand, continue')}</button><button id="amarN">${L('Kekal di mod Pemula', 'Stay in Beginner mode')}</button></div></div>`;
  D.showModal ? D.showModal() : D.setAttribute('open', '');
}
D.addEventListener('click', e => { if (e.target.id === 'amarY') { S.setuju = true; tutupD(); tukarMod(1); $('m1').focus(); } else if (e.target.id === 'amarN') { tutupD(); $('m0').focus(); } });

// ---------- ETF, unit trust, PRS, REIT, emas dan sukuk
const JD = [['etf', ['ETF', 'ETFs'], 'analisis'], ['ut', ['Unit trust', 'Unit trusts'], 'bajet'], ['prs', ['PRS', 'PRS'], 'laluan'], ['reit', ['REIT', 'REITs'], 'peta'], ['emas', ['Emas', 'Gold'], 'emas'], ['sukuk', ['Sukuk', 'Sukuk'], 'syariah']];
const PDN = {2: ['Sepadan', 'Matches'], 1: ['Bahagian kecil', 'Small share'], 0: ['Tidak sepadan', 'Does not match'], '-1': ['Semak jenis', 'Check type']}, WP = {2: 0, 1: 1, 0: 2, '-1': 1};
const lencanaD = d => { const v = padanDana(d, risiko()); return pil(WP[v], P(PDN[v])); }, pilA = a => pil(a >= 5 ? 2 : a >= 3 || !a ? 1 : 0, P(ARAS[a])), LUAR = (u, t) => `<a target="_blank" rel="noopener" href="${u}">${t}</a>`;
const FIMM = 'https://www.fimm.com.my/report/dailyprice.php', SCUT = 'https://www.sc.com.my/api/documentms/download.ashx?id=6f6277b6-a139-419d-b4bc-52b01b12b09d';
const RONAJ = {tunai: 200, sukuk: 170, campuran: 262, ekuiti: 212, reit: 28, emas: 45, '': 230}, hargaD = v => rm(v, v < 1 ? 3 : 2);
const pautD = (id, nama, h) => `<a class="pt" href="#dana-${id}"><i aria-hidden="true" style="--h:${h}">${esc(nama.replace(/^(PB|AHAM) /, '$1').slice(0, 2).toUpperCase())}</i><span>${esc(nama)}</span></a>`;
const FD = {q: '', jenis: '', kel: '', pad: '', hal: 0}, TERANG = {
  etf: [['Satu kaunter yang memegang banyak aset sekali gus. Dibeli melalui akaun broker, sama seperti saham.', 'One counter that holds many assets at once. You buy it through a broker account, just like a share.'], ['Mudah, telus dan yurannya biasanya rendah.', 'Simple, transparent and usually low in fees.'], ['Sesetengah ETF di Bursa jarang diurus niaga, jadi bandingkan harga beli dan jual dahulu.', 'Some ETFs on Bursa trade rarely, so compare the buying and selling prices first.']],
  ut: [['Wang ramai pelabur dikumpulkan dan diuruskan oleh pengurus dana profesional. Tidak perlu akaun CDS.', 'Money from many investors is pooled and run by a professional fund manager. You do not need a CDS account.'], ['Boleh bermula dengan jumlah kecil dan menyimpan setiap bulan.', 'You can start small and save every month.'], ['Caj jualan dan yuran tahunan mengurangkan pulangan. Semak kedua-duanya sebelum melabur.', 'Sales charges and yearly fees reduce your returns. Check both before you invest.']],
  prs: [['Skim persaraan sukarela, tambahan kepada KWSP. Dana di bawah semuanya versi Islamik.', 'A voluntary retirement scheme on top of EPF. All the funds below are Islamic versions.'], [`Caruman sehingga RM3,000 setahun layak untuk pelepasan cukai hingga tahun taksiran ${TAHUN_PRS}. Had ini dikongsi dengan anuiti tertunda.`, `Up to RM3,000 a year qualifies for tax relief until year of assessment ${TAHUN_PRS}. The cap is shared with deferred annuities.`], ['Wang dikunci hingga umur 55. Hanya 30% (sub-akaun B) boleh dikeluarkan lebih awal, biasanya dengan penalti cukai 8%, kecuali untuk rumah atau kesihatan.', 'Your money is locked until 55. Only 30% (sub-account B) can come out earlier, usually with an 8% tax penalty, except for housing or healthcare.']],
  reit: [['Syarikat amanah yang memiliki hartanah dan membahagikan sewanya. Dibeli seperti saham.', 'A trust that owns property and pays out the rent. You buy it like a share.'], ['Agihan pendapatan biasanya lebih kerap berbanding saham biasa.', 'Income is usually paid out more often than with ordinary shares.'], ['Satu REIT bergantung pada beberapa hartanah sahaja, dan harganya boleh jatuh apabila kadar pembiayaan naik.', 'One REIT depends on just a few properties, and its price can fall when financing rates rise.']],
  emas: [['Penyimpan nilai, bukan penjana pendapatan. Emas tidak membayar dividen atau sewa.', 'A store of value, not a source of income. Gold pays no dividends or rent.'], ['Harganya selalunya bergerak berbeza daripada saham, jadi ia membantu mempelbagaikan simpanan.', 'Its price often moves differently from shares, so it helps to diversify.'], ['Beza harga jual dan beli boleh besar. Pastikan akaun itu patuh syariah dan disokong emas fizikal.', 'The gap between selling and buying prices can be wide. Make sure the account is Shariah-compliant and backed by physical gold.']],
  sukuk: [['Sijil yang mewakili bahagian dalam aset atau projek dan membayar pulangan berkala. Ini alternatif patuh syariah kepada bon.', 'Certificates that represent a share in an asset or project and pay regular returns. They are the Shariah-compliant alternative to bonds.'], ['Biasanya lebih stabil daripada saham.', 'Usually steadier than shares.'], ['Nilainya masih boleh turun apabila kadar keuntungan naik atau penerbit gagal membayar.', 'The value can still fall when profit rates rise or the issuer fails to pay.']]};
let jd = 'etf', idD = '';
const kadTerang = j => { const t = TERANG[j]; return `<div class="band"><div class="in st"><h2>${L('Apa itu', 'What is')} ${{etf: 'ETF', ut: L('unit trust', 'a unit trust'), prs: 'PRS', reit: L('REIT', 'a REIT'), emas: L('pelaburan emas', 'gold investing'), sukuk: 'sukuk'}[j]}?</h2><p>${P(t[0])}</p>${BUTIR(true, P(t[1]))}<div class="bt"><b class="r" aria-hidden="true" style="width:22px;text-align:center;flex:none">!</b><span>${P(t[2])}</span></div></div></div>`; };
function kadCampur() {
  const r = risiko(), p = PROFIL[r], h = bajet(S.b, r), x = (i, a) => `<div class="cmp"><div class="row" style="justify-content:space-between"><b>${P(ASET[i])}</b><b class="bl">${p.campur[i]}%${h.labur > 0 ? ` · ${rm(h.labur * p.campur[i] / 100)}` : ''}</b></div><div class="bar"><i style="width:${p.campur[i]}%"></i></div><div class="row">${a.map(([u, t]) => `<a href="#${u}">${P(t)}</a>`).join('')}</div></div>`;
  return `<div class="band"><div class="in st"><h2>${L(`Campuran untuk profil ${P(p.nama)}`, `Mix for the ${P(p.nama)} profile`)}</h2>${!asalB() && h.bulan < 3 ? `<p class="r">${L('Dana kecemasan anda belum cukup 3 bulan. Utamakan simpanan dahulu; dana pasaran wang boleh menjadi tempat menyimpannya.', 'Your emergency fund covers less than 3 months. Build that first; a money market fund can hold it.')}</p>` : ''}
  <div class="g c3">${x(0, [['dana-sukuk', ['Sukuk', 'Sukuk']], ['dana-ut-tunai', ['Dana pasaran wang', 'Money market funds']]])}${x(1, [['dana-etf', ['ETF', 'ETFs']], ['dana-ut', ['Unit trust', 'Unit trusts']], ['dana-emas', ['Emas', 'Gold']]])}${x(2, [['analisis', ['Saham', 'Shares']], ['dana-reit', ['REIT', 'REITs']]])}</div>
  <p class="k">${h.labur > 0 ? L('Jumlah ialah sebulan, ikut <a href="#bajet">bajet anda</a>.', 'Amounts are per month, from <a href="#bajet">your budget</a>.') : ''} ${L('Peratus ikut <a href="#profil">profil risiko</a>. Ini panduan umum, bukan nasihat pelaburan.', 'Percentages follow your <a href="#profil">risk profile</a>. This is general guidance, not investment advice.')}</p></div></div>`;
}
function jadualK(j) {
  const l = DANA.kaunter.filter(k => k.j === j), ada = l.some(k => k.harga !== null);
  return `<div class="scroll"><table><thead><tr><th>${j === 'etf' ? 'ETF' : 'REIT'}</th>${ada ? `<th>${L('Harga', 'Price')}</th><th class="hd">${L('1 tahun', '1 year')}</th>` : ''}<th>${j === 'etf' ? L('Yuran', 'Fee') : L('Agihan', 'Yield')}</th><th class="hd">${L('Risiko', 'Risk')}</th><th class="hd">${L('Padanan', 'Match')}</th></tr></thead><tbody>${l.map(k => `<tr><td>${pautD(k.kod, k.nama, j === 'reit' ? 28 : k.aras === 5 ? 12 : 212)}<span class="hp"><br>${lencanaD(k)}</span></td>${ada ? `<td>${k.harga === null ? '–' : hargaD(k.harga)}</td><td class="hd">${k.p && k.p[3] !== null ? tp(k.p[3]) : '–'}</td>` : ''}<td>${j === 'etf' ? pc(k.yuran, 2) : k.dy === null ? '–' : pc(k.dy)}</td><td class="hd">${pilA(k.aras)}</td><td class="hd">${lencanaD(k)}</td></tr>`).join('')}</tbody></table></div>`;
}
function lUtD() {                                                  // jadual unit trust dan PRS, dengan tapisan
  const ut = jd === 'ut', asas = ut ? UT : PRS, q = FD.q.trim().toLowerCase(), r = risiko();
  const l = asas.filter(d => (!q || (d.nama + ' ' + d.kel).toLowerCase().includes(q)) && (!FD.jenis || (ut ? (FD.jenis === '?' ? !d.jenis : d.jenis === FD.jenis) : d.kump === FD.jenis)) && (!FD.kel || d.kel === FD.kel) && (!FD.pad || padanDana(d, r) === 2)), H = 20, hm = Math.max(1, Math.ceil(l.length / H)); FD.hal = Math.min(FD.hal, hm - 1);
  $('dn-n').innerHTML = L(`<b>${l.length}</b> dana sepadan.`, `<b>${l.length}</b> ${l.length === 1 ? 'fund' : 'funds'} found.`);
  $('dn-j').innerHTML = l.length ? `<div class="scroll"><table><thead><tr><th>${L('Dana', 'Fund')}</th><th>${ut ? L('Jenis', 'Type') : L('Kumpulan', 'Group')}</th><th class="hd">${L('Risiko', 'Risk')}</th><th class="hd">${L('Padanan', 'Match')}</th></tr></thead><tbody>${l.slice(FD.hal * H, FD.hal * H + H).map(d => `<tr><td>${pautD(d.id, d.nama, RONAJ[d.jenis])}<span class="hp"><br>${lencanaD(d)}</span></td><td style="white-space:normal">${P(ut ? JENIS[d.jenis] : KUMP[d.kump])}</td><td class="hd">${pilA(arasD(d))}</td><td class="hd">${lencanaD(d)}</td></tr>`).join('')}</tbody></table></div><div class="row"><button data-h="-1"${FD.hal ? '' : ' disabled'}>${L('Sebelum', 'Previous')}</button><span>${L(`Halaman ${FD.hal + 1} daripada ${hm}`, `Page ${FD.hal + 1} of ${hm}`)}</span><button data-h="1"${FD.hal < hm - 1 ? '' : ' disabled'}>${L('Seterusnya', 'Next')}</button></div>` : `<p>${L('Tiada dana sepadan. Kurangkan tapisan atau cari nama lain.', 'No fund found. Use fewer filters or try another name.')}</p>`;
}
const NOMB = (id, t, v, x = '') => `<label><span>${t}</span><input id="${id}" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${v || ''}" ${x}></label>`;
function lKiraD() {
  const d = S.dana, a = $('dk-h'); if (!a) return;
  const belum = {etf: !(d.bl > 0 && d.th > 0 && (d.y > 0 || d.s > 0)), prs: !(d.prs > 0 && d.kd >= 0), emas: !(d.ej > 0 && d.eb > 0)}[jd === 'ut' ? 'etf' : jd];
  if (belum) { a.innerHTML = `<div class="put put0"><b>${L('Keputusan muncul di sini', 'Your result appears here')}</b><span>${jd === 'prs' ? L('Isi caruman dan pilih kadar cukai anda.', 'Enter your contribution and choose your tax rate.') : jd === 'emas' ? L('Isi kedua-dua harga yang dipaparkan oleh bank.', 'Enter both prices shown by the bank.') : L('Isi simpanan sebulan, tempoh dan yuran dana.', 'Enter your monthly savings, the period and the fund’s fees.')}</span></div>`; return; }
  if (jd === 'ut' || jd === 'etf') { const k = kesanYuran(d.bl, d.th, d.g, d.y, d.s); a.innerHTML = `<div class="dua"><div><span class="k">${L('Hilang kepada kos', 'Lost to costs')}</span><b class="big r">${rm(k.hilang)}</b></div><div><span class="k">${L('Anda dapat', 'You end up with')}</span><b class="big">${rm(k.dengan)}</b></div></div><p>${L(`Anda menyimpan ${rm(k.simpan)}. Tanpa sebarang kos, nilainya ${rm(k.tanpa)}.`, `You put in ${rm(k.simpan)}. With no costs at all, it would be worth ${rm(k.tanpa)}.`)}</p>`; }
  if (jd === 'prs') a.innerHTML = `<div class="put put0"><span class="k">${L('Cukai yang boleh dijimatkan', 'Tax you could save')}</span><b style="font-size:30px">${rm(jimatPrs(d.prs, d.kd))}</b><p>${d.prs > HAD_PRS ? L(`Hanya ${rm(HAD_PRS)} pertama yang layak.`, `Only the first ${rm(HAD_PRS)} qualifies.`) : L('Untuk tahun caruman dibuat. Caruman mesti selesai sebelum 31 Disember.', 'For the year you contribute. Contributions must be in by 31 December.')}</p></div>`;
  if (jd === 'emas') { const v = balikModal(d.ej, d.eb); a.innerHTML = v === null || v < 0 ? `<p class="r">${L('Harga jual biasanya lebih tinggi daripada harga beli balik. Semak angka anda.', 'The selling price is normally above the buy-back price. Check your numbers.')}</p>` : `<div class="put${v > 6 ? ' put2' : ''}"><span class="k">${L('Harga emas perlu naik', 'Gold must rise by')}</span><b style="font-size:30px">${pc(v)}</b><p>${L('sebelum anda pulang modal, belum termasuk yuran tahunan.', 'before you break even, not counting yearly fees.')}</p></div>`; }
}
const kiraYuran = () => `<div class="band"><div class="in g c2"><div class="st"><h2>${L('Berapa yang hilang kepada yuran?', 'How much do fees cost you?')}</h2><p>${L('Isi angka daripada helaian fakta dana. Beza 1% setahun nampak kecil, tetapi bertambah setiap tahun.', 'Enter the numbers from the fund’s fact sheet. A 1% yearly difference looks small, but it grows every year.')}</p><div class="f">${NOMB('dk-bl', L('Simpanan sebulan (RM)', 'Monthly savings (RM)'), S.dana.bl)}${NOMB('dk-th', L('Tempoh (tahun)', 'Period (years)'), S.dana.th, 'max="40"')}${NOMB('dk-g', L('Andaian pulangan setahun (%)', 'Assumed yearly return (%)'), S.dana.g, 'max="15"')}${NOMB('dk-y', L('Yuran tahunan (%)', 'Yearly fee (%)'), S.dana.y, 'max="10"')}${NOMB('dk-s', L('Caj jualan (%)', 'Sales charge (%)'), S.dana.s, 'max="10"')}</div></div><div class="st" id="dk-h" aria-live="polite"></div></div></div>`;
function lDana() {
  $('dn-tab').innerHTML = JD.map(([j, t]) => `<a href="#dana-${j}"${j === jd && !idD ? ' aria-current="true"' : ''}>${P(t)}</a>`).join('');
  $('dn-tajuk').hidden = !!idD; if (idD) { lButirD(); return; }
  const sumb = `<p class="k">${L(`Senarai: Suruhanjaya Sekuriti, ${tkh(DANA.senarai.tarikh)}.`, `List: Securities Commission, ${tkh(DANA.senarai.tarikh)}.`)}`; let h = '';
  if (jd === 'etf' || jd === 'reit') { const ada = DANA.kaunter.filter(k => k.j === jd && k.t).map(k => k.t).sort().pop();
    h = `<div class="band"><div class="in st"><h2>${jd === 'etf' ? L('ETF patuh syariah di Bursa Malaysia', 'Shariah-compliant ETFs on Bursa Malaysia') : L('REIT patuh syariah di Bursa Malaysia', 'Shariah-compliant REITs on Bursa Malaysia')}</h2>${jadualK(jd)}${sumb} ${ada ? L(`Harga: ${esc(DANA.sumber)}, ${tkh(ada)}.`, `Prices: ${esc(DANA.sumber)}, ${tkh(ada)}.`) : ''} ${jd === 'etf' ? L('ETF Bitcoin disenaraikan selepas senarai itu, pada 2 Dis 2026. Yuran ialah anggaran setahun.', 'The Bitcoin ETF was listed after that list, on 2 Dec 2026. Fees are yearly estimates.') : L('Agihan ialah pendapatan 12 bulan lepas dibahagi harga.', 'Yield is the last 12 months of income divided by the price.')}</p></div></div>` + (jd === 'etf' ? kiraYuran() : ''); }
  if (jd === 'ut' || jd === 'prs') { const ut = jd === 'ut', kel = [...new Set((ut ? UT : PRS).map(d => d.kel))].sort((a, b) => a.localeCompare(b));
    h = `<div class="band"><div class="in st"><h2>${ut ? L(`${UT.length} unit trust patuh syariah`, `${UT.length} Shariah-compliant unit trusts`) : L(`${PRS.length} dana PRS Islamik`, `${PRS.length} Islamic PRS funds`)}</h2><div class="f"><label style="grid-column:1/-1"><span>${L('Cari', 'Search')}</span><input id="dn-q" type="search" value="${esc(FD.q)}" placeholder="${L('Nama dana atau syarikat', 'Fund or company name')}"></label><label><span>${ut ? L('Jenis', 'Type') : L('Kumpulan', 'Group')}</span><select id="dn-jenis">${pilihan([['', ['Semua', 'All']], ...(ut ? ['tunai', 'sukuk', 'campuran', 'ekuiti', 'reit', 'emas'].map(k => [k, JENIS[k]]).concat([['?', JENIS['']]]) : Object.entries(KUMP))], FD.jenis)}</select></label><label><span>${L('Keluarga dana', 'Fund family')}</span><select id="dn-kel">${pilihan([['', ['Semua', 'All']], ...kel.map(k => [k, k])], FD.kel)}</select></label><label><span>${L('Padanan profil', 'Profile match')}</span><select id="dn-pad">${pilihan([['', ['Semua', 'All']], ['p', [`Sepadan dengan profil ${P(PROFIL[risiko()].nama)}`, `Matches the ${P(PROFIL[risiko()].nama)} profile`]]], FD.pad)}</select></label></div><p id="dn-n" role="status"></p><div class="st" id="dn-j"></div>
    ${ut ? sumb : `<p class="k">${L('Senarai: Suruhanjaya Sekuriti, disemak 27 Dis 2026.', 'List: Securities Commission, checked on 27 Dec 2026.')}`} ${L('Jenis dianggar daripada nama dana. Sahkan dengan helaian fakta.', 'Types are inferred from fund names. Confirm them with the fact sheet.')} ${LUAR(FIMM, L('Lihat harga harian FIMM (PDF)', 'See FIMM daily prices (PDF)'))}.</p></div></div>` + (ut ? kiraYuran() : `<div class="band"><div class="in g c2"><div class="st"><h2>${L('Kira pelepasan cukai PRS', 'Work out your PRS tax relief')}</h2><div class="f">${NOMB('dk-prs', L('Caruman setahun (RM)', 'Yearly contribution (RM)'), S.dana.prs)}<label><span>${L('Kadar cukai tertinggi anda', 'Your highest tax rate')}</span><select id="dk-kd">${pilihan([[-1, ['Pilih kadar', 'Choose a rate']], ...[0, 1, 3, 6, 11, 19, 25, 26, 28, 30].map(k => [k, k + '%'])], S.dana.kd)}</select></label></div><p class="k">${L('Kadar anda bergantung pada pendapatan bercukai. Semak di laman LHDN.', 'Your rate depends on your chargeable income. Check it on the LHDN website.')}</p></div><div class="st" id="dk-h" aria-live="polite"></div></div></div>`); }
  if (jd === 'emas') h = `<div class="band"><div class="in st"><h2>${L('Cara memiliki emas patuh syariah', 'Ways to own Shariah-compliant gold')}</h2><div class="em">${[['ETF: TradePlus Shariah Gold Tracker', ['Dibeli melalui broker, disokong emas fizikal', 'Bought through a broker, backed by physical gold'], '#dana-0828EA'], ['Unit trust: AHAM Shariah Gold Tracker', ['Dibeli melalui pengurus atau pengedar dana', 'Bought from the manager or a fund distributor'], '#dana-ut35']].map(x => `<div><a href="${x[2]}"><b>${x[0]}</b></a><br><small>${P(x[1])}</small></div>`).join('')}${[['Maybank Islamic Gold Account-i', 'Maybank Islamic'], ['Muamalat Gold-i', 'Bank Muamalat'], ['KFH Gold Account-i', 'KFH'], ['BSN MyGold Account-i', 'BSN'], ['Bank Islam Gold Account-i', 'Bank Islam']].map(x => `<div><b>${x[0]}</b><br><small>${L('Akaun emas bank', 'Bank gold account')}, ${x[1]}</small></div>`).join('')}</div><p class="k">${L('Senarai ini tidak lengkap. Harga, jumlah minimum dan yuran berubah, jadi sahkan di laman setiap bank. Jangan beli emas daripada skim yang menjanjikan pulangan tetap.', 'This list is not complete. Prices, minimums and fees change, so confirm them on each bank’s website. Never buy gold from a scheme that promises a fixed return.')}</p></div></div><div class="band"><div class="in g c2"><div class="st"><h2>${L('Bila anda pulang modal?', 'When do you break even?')}</h2><p>${L('Isi dua harga yang dipaparkan oleh bank hari ini.', 'Enter the two prices the bank shows today.')}</p><div class="f">${NOMB('dk-ej', L('Bank jual kepada anda (RM/g)', 'Bank sells to you (RM/g)'), S.dana.ej)}${NOMB('dk-eb', L('Bank beli semula (RM/g)', 'Bank buys back (RM/g)'), S.dana.eb)}</div></div><div class="st" id="dk-h" aria-live="polite"></div></div></div>`;
  if (jd === 'sukuk') { const l = UT.filter(d => d.jenis === 'sukuk'); h = `<div class="band"><div class="in st"><h2>${L('Dua cara untuk orang awam', 'Two routes for the public')}</h2><div class="g c2"><div class="hj"><h3>${L('Dana sukuk', 'Sukuk funds')}</h3><p>${L(`Laluan paling mudah. Ada ${l.length} unit trust sukuk dalam senarai SC, dan setiap satu memegang banyak sukuk.`, `The easiest route. The SC list has ${l.length} sukuk unit trusts, and each one holds many sukuk.`)}</p><a class="btn pri" href="#dana-ut-sukuk">${L('Lihat dana sukuk', 'See sukuk funds')}</a></div><div class="hj"><h3>${L('Sukuk runcit di Bursa', 'Retail sukuk on Bursa')}</h3><p>${L('Pernah ditawarkan oleh DanaInfra dengan jaminan kerajaan, bermula daripada RM1,000. Kini pasarannya hampir tidak aktif. Tanya broker anda jika ada terbitan baharu.', 'DanaInfra has offered these with a government guarantee, starting from RM1,000. The market is now almost inactive. Ask your broker about any new issues.')}</p>${LUAR('https://www.danainfra.com.my/faq/faq-retail-sukuk', L('Soalan lazim DanaInfra', 'DanaInfra FAQ'))}</div></div></div></div>`; }
  $('dn-isi').innerHTML = h + kadTerang(jd) + kadCampur(); if (jd === 'ut' || jd === 'prs') lUtD(); lKiraD();
}
function lButirD() {
  const k = KTR[idD], d = k || UT.find(x => x.id === idD) || PRS.find(x => x.id === idD), r = risiko(), v = padanDana(d, r), a = arasD(d), nm = P(PROFIL[r].nama), bt = idD === '0840EA', sbb = [];
  if (d.henti) sbb.push(BUTIR(false, L('Senarai harga FIMM pada 25 Dis 2026 menandakan dana ini SUSP (digantung). Semak keadaan terkini dan sebabnya dengan pengurus dana.', 'FIMM’s price list on 25 Dec 2026 marks this fund SUSP (suspended). Check its current status and the reason with the fund manager.')));
  sbb.push(a ? BUTIR(a <= [3, 4, 4][r] ? true : a === 5 && r < 2 ? false : 1, L(`Risiko ${P(ARAS[a]).toLowerCase()}, berdasarkan jenis asetnya.`, `${P(ARAS[a])} risk, based on the type of asset.`)) : BUTIR(1, L('Jenis dana tidak jelas daripada namanya. Semak helaian fakta dahulu.', 'The type is not clear from the fund’s name. Check the fact sheet first.')));
  if (d.tumpu) sbb.push(BUTIR(r === 2 ? 1 : false, L('Tertumpu pada satu sektor, negara atau aset. Hadkan bahagiannya.', 'Focused on one sector, country or asset. Keep its share small.')));
  if (k?.fx) sbb.push(BUTIR(1, L('Asetnya di luar negara atau dinilai dalam mata wang asing, jadi kadar tukaran turut mempengaruhi nilainya.', 'Its assets are abroad or priced in foreign currency, so exchange rates also affect its value.')));
  const max = k?.p ? Math.max(...k.p.map(x => Math.abs(x || 0)), 10) : 0, kad = k ? [...(k.yuran !== null ? [[L('Yuran setahun', 'Yearly fee'), pc(k.yuran, 2), L(`Kira-kira ${rm(k.yuran * 10, 2)} bagi setiap RM1,000`, `About ${rm(k.yuran * 10, 2)} per RM1,000`)]] : []), ...(k.harga !== null ? [[L('Harga 100 unit', 'Price of 100 units'), rm(k.harga * 100, 2), L('sebelum kos broker', 'before broker costs')]] : []), ...(k.dy !== null ? [[L('Agihan', 'Yield'), pc(k.dy), L('12 bulan lepas ÷ harga', 'Last 12 months ÷ price')]] : []), ...(k.sig !== null ? [[L('Turun naik', 'Volatility'), pc(k.sig, 0), L('Setahun, daripada harga mingguan', 'Yearly, from weekly prices')]] : [])] : [];
  $('dn-isi').innerHTML = `<div class="band"><div class="in st bebas" style="gap:clamp(16px,1.8vw,24px)"><div><a class="btn" href="#dana-${k ? k.j : idD.startsWith('prs') ? 'prs' : 'ut'}">← ${L('Kembali ke senarai', 'Back to the list')}</a></div>
  <div class="kv st" style="gap:8px"><h1 id="dn-h" tabindex="-1">${esc(d.nama)}</h1>${k?.harga ? `<div class="row" style="align-items:baseline"><span class="big">${hargaD(k.harga)}</span>${k.p && k.p[3] !== null ? `<span>${tp(k.p[3])} ${L('setahun', 'in a year')}</span>` : ''}</div>` : ''}<span class="k">${k ? `${k.kod} · ${P(k.jejak)}${k.t ? ` · ${L('urus niaga terakhir', 'last traded')} ${tkh(k.t)}` : ''}` : `${esc(d.kel)} · ${P(d.kump ? KUMP[d.kump] : JENIS[d.jenis])}`}</span></div>
  ${bt ? `<div class="tx"><p><b>${L('Baca sebelum membeli', 'Read before you buy')}</b></p><p>${L('Harga Bitcoin pernah jatuh lebih separuh dalam masa setahun. Anda boleh kehilangan sebahagian besar wang anda.', 'Bitcoin has lost more than half its price within a year before. You could lose most of your money.')}</p><p>${L('Dana ini ada penasihat syariah, tetapi ulama berbeza pendapat tentang mata wang kripto. Rujuk pihak yang anda percayai.', 'This fund has a Shariah adviser, but scholars differ on cryptocurrency. Ask an authority you trust.')}</p><p>${L('Jangan guna dana kecemasan atau wang pinjaman. Jika tetap mahu, hadkan kepada 5% daripada pelaburan anda.', 'Do not use your emergency fund or borrowed money. If you still want it, keep it to 5% of your investments.')}</p></div>` : ''}
  <div class="g c2"><div class="st"><h2>${v === 2 ? L(`Sepadan dengan profil ${nm}`, `Matches the ${nm} profile`) : v === 1 ? L(`Bahagian kecil sahaja untuk profil ${nm}`, `Only a small share for the ${nm} profile`) : v === 0 ? L(`Tidak sepadan dengan profil ${nm}`, `Does not match the ${nm} profile`) : L('Semak jenis dana ini dahulu', 'Check this fund’s type first')}</h2>${sbb.join('')}<p class="k">${L('Ini semakan syarat, bukan nasihat membeli atau menjual.', 'This checks criteria. It is not advice to buy or sell.')} <a href="#profil">${S.siap || S.pilih !== null ? L('Tukar profil', 'Change profile') : L('Profil belum diisi. Jawab lima soalan', 'Profile not set. Answer five questions')}</a></p></div>
  <div class="st"><h2>${L('Semak sebelum melabur', 'Check before you invest')}</h2><ol class="cr">${(k ? [L('Status syariahnya masih sah di laman SC atau Bursa.', 'Its Shariah status is still valid on the SC or Bursa website.'), L('Beza antara harga beli dan jual tidak besar pada hari anda membeli.', 'The gap between the buying and selling prices is small on the day you buy.'), L('Anda faham aset yang dipegangnya dan sanggup menunggu sekurang-kurangnya 3 tahun.', 'You understand what it holds and can wait at least 3 years.')] : [L('Caj jualan dan yuran tahunan dalam helaian fakta.', 'The sales charge and yearly fee in the fact sheet.'), L('Pulangan 3 dan 5 tahun berbanding penanda arasnya, bukan setahun sahaja.', 'The 3-year and 5-year returns against its benchmark, not just one year.'), L('Ejen atau pengedar berdaftar dengan FIMM. Bayar kepada syarikat, bukan akaun peribadi.', 'The agent or distributor is registered with FIMM. Pay the company, never a personal account.')]).map(x => `<li><span>${x}</span></li>`).join('')}</ol>
  ${k && k.harga === null ? `<p class="k">${L(`Harga belum dipaparkan kerana datanya belum mencukupi. Cari kod ${k.kod} di laman Bursa.`, `No price is shown yet because there is not enough data. Search code ${k.kod} on the Bursa website.`)}</p>` : ''}
  <div class="row">${k ? LUAR('https://www.bursamalaysia.com', 'bursamalaysia.com') : LUAR(FIMM, L('Harga harian FIMM (PDF)', 'FIMM daily prices (PDF)')) + (d.no ? LUAR(SCUT, L('Senarai SC', 'SC list')) : '')}</div></div></div>
  ${kad.length ? `<div class="g c2">${k.p ? `<div class="st"><h2>${L('Trend harga', 'Price trend')}</h2>${[['1 bulan', '1 month'], ['3 bulan', '3 months'], ['6 bulan', '6 months'], ['1 tahun', '1 year'], ['5 tahun', '5 years']].map((n, i) => { const x = k.p[i]; if (x === null) return ''; const w = Math.abs(x) / max * 50; return `<div class="pr"><span>${P(n)}</span><div><i style="width:${w}%;${x < 0 ? 'right:50%;background:var(--red)' : 'left:50%;background:var(--blue)'}"></i></div><b>${tp(x)}</b></div>`; }).join('')}<p class="k">${k.p.includes(null) ? L('Tempoh yang datanya tidak lengkap tidak dipaparkan. ', 'Periods with incomplete data are not shown. ') : ''}${L('Perubahan harga sahaja, tidak termasuk agihan. Prestasi lampau tidak menjamin masa depan.', 'Price change only, without distributions. Past performance does not guarantee the future.')}</p></div>` : ''}<div class="st"><h2>${L('Nombor utama', 'Key numbers')}</h2><div class="kd">${kad.map(x => `<div><span class="k">${x[0]}</span><b>${x[1]}</b><span class="k">${x[2]}</span></div>`).join('')}</div><p class="k">${k.harga !== null ? L(`Harga: ${esc(DANA.sumber)}. `, `Prices: ${esc(DANA.sumber)}. `) : ''}${k.yuranT ? L(`Yuran ialah anggaran, disemak ${tkh(k.yuranT)}. Sahkan dengan prospektus.`, `The fee is an estimate, checked ${tkh(k.yuranT)}. Confirm it in the prospectus.`) : ''}</p></div></div>` : ''}</div></div>`;
}
$('v-dana').addEventListener('input', e => {
  const i = e.target.id; if (/^dn-(q|jenis|kel|pad)$/.test(i)) { FD[i.slice(3)] = e.target.value; FD.hal = 0; lUtD(); return; }
  if (i.startsWith('dk-')) { const k = i.slice(3); S.dana[k] = Math.max(k === 'kd' ? -1 : 0, Math.min({th: 40, g: 15, y: 10, s: 10, kd: 30}[k] ?? 1e6, +e.target.value || 0)); if (k === 'th') S.dana.th = Math.round(S.dana.th); lKiraD(); simpan(); }
});
$('v-dana').addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (b) { FD.hal += +b.dataset.h; lUtD(); $('dn-n').scrollIntoView(); } });
function lKadDana() {                                             // kad di halaman utama
  const n = {etf: DANA.kaunter.filter(k => k.j === 'etf').length, reit: DANA.kaunter.filter(k => k.j === 'reit').length, ut: UT.length, prs: PRS.length, sukuk: UT.filter(d => d.jenis === 'sukuk').length};
  $('kadDana').innerHTML = `<h2>${L('Bukan saham sahaja', 'More than shares')}</h2><p>${L('Pelaburan patuh syariah lain, disemak dengan profil risiko anda.', 'Other Shariah-compliant investments, checked against your risk profile.')}</p><div class="dp">${JD.map(([j, t]) => `<a href="#dana-${j}"><b>${P(t)}</b><span class="k">${j === 'emas' ? L('ETF dan akaun bank', 'ETF and bank accounts') : `${n[j]} ${j === 'etf' || j === 'reit' ? L('kaunter', 'counters') : L('dana', 'funds')}`}</span></a>`).join('')}</div>`;
}

// ---------- data dan kemas kini
const jam = t => new Date(t).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'});
const hariLepas = t => Math.floor((Date.now() - Date.parse(t)) / 864e5);
let mesejD = null, sibukD = false;
let padamD = 0;                                                  // 1 = menunggu pengesahan, 2 = sudah dipadam
$('dataP').addEventListener('click', e => {
  const i = e.target.id; if (!['d-padam', 'd-ya', 'd-tidak'].includes(i)) return;
  if (i === 'd-ya') { const {en, mahir, setuju, tutup} = S; Object.assign(S, MULA(), {en, mahir, setuju, tutup}); bukaP = ''; jwb = {}; msjMaya = null; Object.assign(FD, {q: '', jenis: '', kel: '', pad: '', hal: 0}); padamD = 2; simpan(); isi(); semua(); } else { padamD = i === 'd-padam' ? 1 : 0; lData(); }
  ($('d-tidak') || $('d-padam')).focus({preventScroll: true});
});
function lData() {
  const sc = SEMUA.length, jm = DATA.syariah.jumlahKaunter, sh = DATA.saham;
  const v = {nKo: KO.length, nSc: sc, nSemua: jm.toLocaleString('en-MY'), pSc: Math.round(sc / jm * 100), tSc: tkh(TSC), tHarga: tkh(sh.tarikh), nGugur: BARU_GUGUR.length, nBar: SEJARAH.length, sHarga: sh.sumber, sKew: sh.kewangan.sumber, tKew: tkh(sh.kewangan.tarikh), tMula: bln(SEJARAH[0].t), tSemua: SEJARAH.map(x => tkh(x.t)).join(', '), tNanti: tkh(TSETERUSNYA), tDana: tkh(DANA.senarai.tarikh)};
  document.querySelectorAll('[data-d]').forEach(e => { e.textContent = v[e.dataset.d]; });
  let sm = null; try { sm = localStorage.getItem('mimbar-semak'); } catch (e) {}
  const u = sumberData(), baris = [[L('Status syariah (SC)', 'Shariah status (SC)'), tkh(TSC), L(`Senarai seterusnya dijangka ${tkh(TSETERUSNYA)}`, `Next list expected ${tkh(TSETERUSNYA)}`)], [L('Harga dan trend', 'Prices and trends'), tkh(sh.tarikh), esc(sh.sumber) + (sh.semasa ? L(`, diambil ${jam(sh.dikemas)}, pasaran belum tutup`, `, taken at ${jam(sh.dikemas)}, before the market closed`) : '')], [L('Keuntungan, hutang, dividen', 'Profit, debt, dividends'), tkh(sh.kewangan.tarikh), esc(sh.kewangan.sumber)], [L('ETF dan REIT', 'ETFs and REITs'), DANA.kaunter.some(k => k.t) ? tkh(DANA.kaunter.map(k => k.t || '').sort().pop()) : '–', esc(DANA.sumber)], [L('Senarai unit trust', 'Unit trust list'), tkh(DANA.senarai.tarikh), L('Suruhanjaya Sekuriti', 'Securities Commission')]];
  $('dataP').innerHTML = `<h2>${MOD_DATA ? L('Data dalam telefon ini', 'Data on this device') : L('Data yang digunakan', 'Data in use')}</h2><div class="leg">${baris.map(b => `<div style="grid-template-columns:1fr auto"><span>${b[0]}<br><small>${b[2]}</small></span><b>${b[1]}</b></div>`).join('')}</div>
  ${MOD_DATA === 'apk' ? `<label><span>${L('Nama pengguna GitHub yang menyimpan data', 'GitHub username that hosts the data')}</span><input id="d-su" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc((u.match(/^https:\/\/([^.]+)/) || [])[1] || '')}"></label>` : ''}
  ${MOD_DATA ? `<div class="row"><button id="d-semak"${sibukD ? ' disabled' : ''}>${sibukD ? L('Sedang menyemak…', 'Checking…') : L('Semak data baharu', 'Check for new data')}</button>${sm ? `<span class="k">${L('Semakan terakhir', 'Last checked')}: ${tkh(hariIni(new Date(sm)))}</span>` : ''}</div><p class="k" id="d-msj" role="status">${mesejD ? mesejD() : ''}</p><p class="k">${L('Apps menyemak data baharu setiap kali dibuka, dan setiap 30 minit semasa digunakan dengan internet. Tanpa internet, ia menggunakan salinan ini.', 'The app checks for new data each time it opens, and every 30 minutes while in use with internet access. Offline, it uses this copy.')}</p>` : `<p class="k">${L('Halaman ini tidak boleh mengambil data baharu sendiri. Versi telefon Mimbar boleh.', 'This page cannot fetch new data by itself. The phone version of Mimbar can.')}</p>`}
  <div style="border-top:1px solid var(--line);padding-top:16px" class="st"><h3>${L('Data anda', 'Your data')}</h3><p>${L('Gaji, profil, pegangan dan latihan anda disimpan dalam peranti ini sahaja. Orang lain yang membuka Mimbar tidak dapat melihatnya.', 'Your salary, profile, holdings and practice are kept on this device only. Other people who open Mimbar cannot see them.')}</p><div class="row">${padamD === 1 ? `<button id="d-ya" style="background:var(--redb);border-color:var(--redb);color:#fff">${L('Ya, padam semua', 'Yes, delete everything')}</button><button id="d-tidak">${L('Batal', 'Cancel')}</button>` : `<button id="d-padam">${L('Padam semua data saya', 'Delete all my data')}</button>`}</div><p class="k" role="status">${padamD === 1 ? L('Semua yang anda isi akan hilang dan tidak boleh dikembalikan.', 'Everything you entered will be lost and cannot be restored.') : padamD === 2 ? L('Semua data anda sudah dipadam.', 'All your data has been deleted.') : ''}</p></div>`;
  const lewatSc = Date.now() > Date.parse(TSETERUSNYA) + 4 * 864e5, lamaH = hariLepas(sh.tarikh) > 7;
  $('usang').hidden = !lewatSc && !lamaH;
  $('usang').innerHTML = [lewatSc ? `<b class="r">${L(`Senarai SC baharu sepatutnya sudah keluar pada ${tkh(TSETERUSNYA)}. Semak status saham anda di laman SC dahulu.`, `A new SC list was due on ${tkh(TSETERUSNYA)}. Check your shares on the SC website first.`)}</b>` : '', lamaH ? L(`Harga di sini berusia ${hariLepas(sh.tarikh)} hari. Semak harga semasa sebelum membuat keputusan.`, `Prices here are ${hariLepas(sh.tarikh)} days old. Check current prices before deciding.`) : ''].filter(Boolean).join(' ');
}
let sentuh = false, mulaD = Date.now(), semakD = Date.now(); for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(e, () => { sentuh = true; }, {passive: true});
const semakLagi = () => { if (document.visibilityState !== 'visible' || !sumberData() || Date.now() - semakD < 18e5) return; semakD = Date.now(); semakData(false); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { sentuh = false; mulaD = Date.now(); semakLagi(); } }); setInterval(semakLagi, 6e4);
async function semakData(sendiri) {                              // sendiri = pengguna menekan butang
  if (sibukD) return; sibukD = true; if (sendiri) { mesejD = null; lData(); }
  const h = await muatTurun(); sibukD = false;
  if (h.baharu.length) {
    if (!sendiri && !sentuh && Date.now() - mulaD < 6000) { location.reload(); return; }   // belum disentuh: terus guna data baharu
    $('barD').hidden = false; $('barD').innerHTML = `<div class="in"><p>${L('Data baharu sudah dimuat turun.', 'New data has been downloaded.')}</p><button class="pri" id="d-guna">${L('Guna sekarang', 'Use it now')}</button></div>`;
  }
  mesejD = () => h.baharu.length ? L('Data baharu sudah dimuat turun.', 'New data has been downloaded.') : h.ditolak.length ? L('Data dalam internet gagal semakan, jadi ia tidak digunakan', 'The online data failed its checks, so it was not used') + ` (${esc(h.ditolak.join('; '))}).` : h.ralat === 'sumber' ? L('Isi nama pengguna GitHub dahulu.', 'Enter the GitHub username first.') : h.ralat ? L('Data tidak dapat dicapai. Semak internet atau nama pengguna GitHub, kemudian cuba lagi.', 'The data could not be reached. Check your connection or the GitHub username, then try again.') + ` (${esc(h.ralat)})` : L('Data anda sudah yang terkini.', 'Your data is up to date.');
  if (!sendiri) mesejD = null;
  lData();
}
$('barD').addEventListener('click', e => { if (e.target.id === 'd-guna') location.reload(); });
$('dataP').addEventListener('click', e => { if (e.target.id === 'd-semak') semakData(true); });
$('dataP').addEventListener('change', e => {
  if (e.target.id !== 'd-su') return; const v = e.target.value.trim(), u = alamatGithub(v);
  if (v && !u) { mesejD = () => L('Nama pengguna itu tidak sah. Contoh: faiz123', 'That username is not valid. Example: faiz123'); lData(); return; }
  try { v ? localStorage.setItem('mimbar-sumber', v) : localStorage.removeItem('mimbar-sumber'); } catch (x) {}
  if (v) semakData(true); else { mesejD = null; lData(); }
});

// ---------- navigasi, bahasa dan mod
const VIEW = ['utama', 'laluan', 'strategi', 'penyucian', 'profil', 'bajet', 'analisis', 'dana', 'senarai', 'panduan', 'kaedah'];
const helai = b => { $('helai').hidden = !b; $('lagi').setAttribute('aria-expanded', b); };
$('lagi').addEventListener('click', () => helai($('helai').hidden));
document.addEventListener('click', e => { if (!e.target.closest('#helai, #lagi') || e.target.closest('#helai a')) helai(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') helai(false); });
let skrolSenarai = 0, dariSaham = false;                        // kembali ke tempat yang sama dalam senarai selepas membuka satu syarikat
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (location.hash === '#analisis' && !$('v-analisis').hidden) skrolSenarai = scrollY;
  if (a.matches('[data-padan]')) { for (const i of ['a-cari', 'a-sek', 'a-ris', 'a-pan']) $(i).value = ''; $('a-pad').value = 'p'; skrolSenarai = 0; dariSaham = false; }
  if (a.getAttribute('href') === (location.hash || '#utama')) { e.preventDefault(); pergi(); scrollTo(0, 0); }   // sudah di halaman itu: naik ke atas
});
function pergi(awal) {
  const h = location.hash.slice(1), m = h.match(/^saham-(\d+)$/); let v = VIEW.includes(h) ? h : 'utama', saham = false;
  if (m && KOD[m[1]]) { v = 'analisis'; saham = true; if (S.kod !== m[1]) { S.kod = m[1]; S.mu = null; simpan(); } }
  const dn = h.match(/^dana-(\w+)(?:-(\w+))?$/); if (h === 'dana') idD = ''; if (dn) {
    const x = dn[1], j = JD.some(a => a[0] === x); if (j || KTR[x] || UT.some(d => d.id === x) || PRS.some(d => d.id === x)) { v = 'dana'; idD = j ? '' : x; const b = j ? x : KTR[x] ? KTR[x].j : x.startsWith('prs') ? 'prs' : 'ut'; if (b !== jd || dn[2]) Object.assign(FD, {q: '', jenis: '', kel: '', pad: '', hal: 0}); jd = b; if (dn[2] && JENIS[dn[2]]) FD.jenis = dn[2]; }
  }
  if (v === 'strategi' && !S.mahir) { v = 'laluan'; history.replaceState(null, '', '#laluan'); }
  if (v !== 'laluan') { paksa = 0; S.laluan.buka = -1; }
  for (const x of VIEW) $('v-' + x).hidden = x !== v;
  document.querySelectorAll('nav a, #helai a').forEach(a => { if (a.getAttribute('href') === '#' + v) { a.setAttribute('aria-current', 'page'); const n = a.parentElement; if (n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.offsetLeft - 40; } else a.removeAttribute('aria-current'); });
  helai(false); if (['bajet', 'profil', 'dana', 'senarai', 'panduan', 'kaedah'].includes(v)) $('lagi').setAttribute('aria-current', 'true'); else $('lagi').removeAttribute('aria-current');
  if (v === 'utama') lPeta(); if (v === 'analisis') { $('a-butir').hidden = !saham; $('a-senarai').hidden = saham; if (saham) lButir(); else lAnalisis(); } if (v === 'penyucian') lHasilT(); if (v === 'laluan') lLaluan(); if (v === 'dana') lDana(); if (v === 'strategi') lStrategi(); if (!awal) scrollTo(0, v === 'analisis' && !saham && dariSaham ? skrolSenarai : 0); dariSaham = saham;
  if (v === 'laluan' && paksa) $('lg-' + paksa).scrollIntoView(); if (v === 'strategi' && keSaiz) { keSaiz = false; $('stSaiz').scrollIntoView(); }
}
function semua() {
  document.documentElement.lang = S.en ? 'en' : 'ms'; document.documentElement.dataset.mod = S.mahir ? 1 : 0;
  for (const [i, v] of [['m0', !S.mahir], ['m1', S.mahir], ['l0', !S.en], ['l1', S.en]]) $(i).setAttribute('aria-pressed', !!v);
  lPilihan(); lProfil(); lBajet(); lUtama(); lAnalisis(); lSenarai(); lPanduan(); lStatus(); lAmaran(); lBorangT(); lPegang(); lData();
}
$('m0').addEventListener('click', () => tukarMod(0)); $('m1').addEventListener('click', mintaMahir);
for (const [i, k, v] of [['l0', 'en', 0], ['l1', 'en', 1]]) $(i).addEventListener('click', () => { S[k] = v; semua(); pergi(true); simpan(); });
addEventListener('hashchange', () => pergi());
isi(); semua(); pergi(true);
let lebar = innerWidth; addEventListener('resize', () => { if (innerWidth !== lebar) { lebar = innerWidth; lPeta(); lSim(); if (!$('v-penyucian').hidden) lHasilT(); lMayaG(); } });
document.fonts?.ready.then(() => lPeta());
if (sumberData()) semakData(false);
}
