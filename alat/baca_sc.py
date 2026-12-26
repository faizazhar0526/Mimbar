"""Baca PDF Senarai Sekuriti Patuh Syariah SC yang dimuat naik ke folder senarai-sc/ dan kemas kini data/syariah.json.

Tiada apa-apa ditulis melainkan semua semakan lulus: penomboran setiap sektor lengkap dan jumlah kaunter sama dengan Jadual 3 dalam PDF.
"""
import datetime as dt, json, os, re, sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
FAIL = AKAR / 'data' / 'syariah.json'
BULAN = {b: i + 1 for i, b in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
SEKTOR = [('INDUSTRIAL PRODUCTS', 'I'), ('CONSUMER PRODUCTS', 'C'), ('TECHNOLOGY', 'T'), ('PROPERTY', 'R'), ('CONSTRUCTION', 'B'), ('ENERGY', 'E'), ('PLANTATION', 'P'),
          ('TRANSPORTATION', 'L'), ('HEALTHCARE', 'H'), ('TELECOMMUNICATIONS', 'M'), ('UTILITIES', 'U'), ('FINANCIAL SERVICES', 'F')]
ISI = re.compile(r'(?<!\S)(\d{1,3})\.\s*(\d{4,5})\s+(.+?)(?=\s+\d{1,3}\.\s*\d{4,5}\s|$)')
TAMAT = re.compile(r'\b(Bhd|Berhad|Ltd|Co|Trust)\b\.?\s*\*?$')


class Ralat(Exception):
    pass


def bersih(n):
    n = re.sub(r'\s+', ' ', n).strip().rstrip('*').strip()
    return re.sub(r'\s+(Bhd|Berhad)\.?$', '', n)


def baris_pdf(laluan):
    import pdfplumber
    with pdfplumber.open(laluan) as pdf:
        return [b.strip() for hal in pdf.pages for b in (hal.extract_text() or '').splitlines() if b.strip()]


def cari_tarikh(baris):
    m = re.search(r'\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(20\d\d)\b', ' '.join(baris[:40]), re.I)
    if not m:
        raise Ralat('tarikh berkuat kuasa tidak dijumpai pada muka hadapan')
    return dt.date(int(m[3]), BULAN[m[2][:3].lower()], int(m[1])).isoformat()


def jadual(baris):
    return [(int(m[1]), m[2], bersih(m[3])) for b in baris for m in ISI.finditer(b)]


def semak_nombor(isi, nama):
    n = sorted(x[0] for x in isi)
    if n != list(range(1, len(n) + 1)):
        kurang = sorted(set(range(1, (n[-1] if n else 0) + 1)) - set(n))
        raise Ralat(f'{nama}: penomboran tidak lengkap (hilang nombor {kurang[:8]})')


def urai(baris):
    """Pulangkan {tarikh, jumlah, semua, j1, j2, senarai} daripada teks PDF."""
    def kedudukan(pola, dari=0):
        for i in range(dari, len(baris)):
            if re.search(pola, baris[i], re.I):
                return i
        raise Ralat(f'bahagian "{pola}" tidak dijumpai')
    a = kedudukan(r'^Table\s*1\s*[:：]')
    b = kedudukan(r'^Table\s*2\s*[:：]', a)
    c = kedudukan(r'Shariah-compliant securities\s*[–—-]\s*[A-Z]+\s+20\d\d', b)
    ruang3 = ' \n'.join(baris[b:c])
    m = re.search(r'\bTotal\b[^\d\n]*([\d,]+)\*?\s+([\d,]+)\*?\s+(\d{1,3})', ruang3, re.I)
    if not m:
        raise Ralat('baris jumlah dalam Jadual 3 tidak dijumpai')
    patuh, semua = int(m[1].replace(',', '')), int(m[2].replace(',', ''))
    j1, j2 = jadual(baris[a:b]), jadual(baris[b:c])
    semak_nombor(j1, 'Jadual 1')
    semak_nombor(j2, 'Jadual 2')

    senarai, pasaran, kunci, akhir = {}, None, None, None
    for x in baris[c + 1:]:
        if re.search(r'ADDITIONAL LIST|ISLAMIC BUSINESS TRUST', x, re.I):
            break
        k = re.match(r'(MAIN|ACE|LEAP)\s+MARKET', x)
        if k:
            pasaran, kunci, akhir = k[1][0], None, None
            continue
        s = next((h for t, h in SEKTOR if x.startswith(t)), None)
        if s and pasaran:
            kunci, akhir = f'{pasaran}|{s}', None
            senarai.setdefault(kunci, [])
            continue
        isi = jadual([x])
        if isi:
            if not kunci:
                raise Ralat(f'kaunter tanpa sektor: {x}')
            for i in isi:
                akhir = list(i) + [bool(TAMAT.search(x))]
                senarai[kunci].append(akhir)
        elif akhir and not akhir[3] and not re.search(r'^(No\.|Bil|Stock|Kod|Name|Nama|\d+$)', x):
            akhir[2], akhir[3] = bersih(akhir[2] + ' ' + x), bool(TAMAT.search(x))      # nama yang bersambung ke baris berikutnya
    for k, l in senarai.items():
        semak_nombor(l, k)
    hasil = {k: [[x[1], x[2]] for x in l] for k, l in senarai.items() if l}
    kod = [x[0] for l in hasil.values() for x in l]
    if len(kod) != len(set(kod)):
        raise Ralat('ada kod yang berulang dalam senarai penuh')
    if len(kod) != patuh:
        raise Ralat(f'{len(kod)} kaunter dibaca, tetapi Jadual 3 menyatakan {patuh}')
    if {x[1] for x in j2} & set(kod):
        raise Ralat('kaunter Jadual 2 masih ada dalam senarai patuh')
    if {x[1] for x in j1} - set(kod):
        raise Ralat(f'kaunter Jadual 1 tiada dalam senarai penuh: {sorted({x[1] for x in j1} - set(kod))[:5]}')
    return {'tarikh': cari_tarikh(baris), 'jumlah': patuh, 'semua': semua, 'j1': j1, 'j2': j2, 'senarai': hasil}


def gabung(lama, u):
    """Pulangkan (data baharu, laporan). Data baharu = None jika tiada apa-apa untuk ditulis."""
    sekarang = {k: (n, s.split('|')[1]) for s, l in lama['senarai'].items() for k, n in l}
    baru = {k: n for l in u['senarai'].values() for k, n in l}
    if u['tarikh'] < lama['tarikh']:
        return None, [f'PDF {u["tarikh"]} lebih lama daripada data semasa ({lama["tarikh"]}). Diabaikan.']
    lapor = [f'Tarikh berkuat kuasa: {u["tarikh"]}. {u["jumlah"]} daripada {u["semua"]} kaunter patuh syariah.']
    if u['tarikh'] == lama['tarikh']:
        beza = sorted(set(baru) ^ set(sekarang))
        j2 = {x[1] for x in u['j2']}
        beza2 = sorted(j2 ^ {g[0] for g in lama['sejarah'][-1]['gugur']}) + sorted({x[1] for x in u['j1']} ^ set(lama['sejarah'][-1]['patuh']))
        if not beza and not beza2:
            return None, lapor + ['Sepadan sepenuhnya dengan data sedia ada. Tiada perubahan.']
        lapor.append(f'Pembetulan pada senarai yang sama: {len(set(beza) | set(beza2))} kaunter berbeza ({", ".join((beza + beza2)[:12])}).')
        sebelum = lama['sejarah'][:-1]
        sektor_lama = {**{g[0]: g[2] for g in lama['sejarah'][-1]['gugur']}, **{k: v[1] for k, v in sekarang.items()}}
        pernah = {k for k in sekarang if k not in lama['sejarah'][-1]['patuh']} | {g[0] for g in lama['sejarah'][-1]['gugur'] if g[0] not in lama['sejarah'][-1]['baruTidakPatuh']}
    else:
        sebelum, sektor_lama, pernah = lama['sejarah'], {k: v[1] for k, v in sekarang.items()}, set(sekarang)
        hilang = sorted(set(sekarang) - set(baru) - {x[1] for x in u['j2']})
        tambah = sorted(set(baru) - set(sekarang) - {x[1] for x in u['j1']})
        lapor.append(f'Baharu patuh: {len(u["j1"])}. Hilang status: {len([x for x in u["j2"] if x[1] in sekarang])}. Penyenaraian baharu yang tidak patuh: {len([x for x in u["j2"] if x[1] not in sekarang])}.')
        if hilang:
            lapor.append('Tiada lagi dalam senarai dan tidak disebut dalam Jadual 2, mungkin dinyahsenarai: ' + ', '.join(f'{sekarang[k][0]} ({k})' for k in hilang) + '.')
        if tambah:
            lapor.append('Dalam senarai tetapi tidak disebut dalam Jadual 1: ' + ', '.join(f'{baru[k]} ({k})' for k in tambah) + '.')
        if len(hilang) > 60:
            raise Ralat(f'{len(hilang)} kaunter hilang tanpa sebab; terlalu banyak untuk diterima')
    for s in sebelum:
        for g in s['gugur']:
            sektor_lama.setdefault(g[0], g[2])
    masuk = {'t': u['tarikh'], 'patuh': [x[1] for x in u['j1']], 'gugur': [[x[1], sekarang[x[1]][0] if x[1] in sekarang else x[2], sektor_lama.get(x[1], '')] for x in u['j2']], 'baruTidakPatuh': [x[1] for x in u['j2'] if x[1] not in pernah]}
    return {'versi': 1, 'jenis': 'syariah', 'tarikh': u['tarikh'], 'dikemas': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'jumlahKaunter': u['semua'],
            'senarai': u['senarai'], 'sejarah': sebelum + [masuk]}, lapor


def tulis(d):
    t = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    t = re.sub(r'("[MAL]\|[A-Z]":)', r'\n\1', t).replace('{"t":', '\n{"t":') + '\n'
    sementara = FAIL.with_suffix('.baharu')
    sementara.write_text(t, encoding='utf-8')
    os.replace(sementara, FAIL)


def utama():
    fail = sorted((AKAR / 'senarai-sc').glob('*.[pP][dD][fF]'))
    laporan, ralat, dibaca = ['## Senarai SC', ''], False, []
    for f in fail:
        try:
            dibaca.append((urai(baris_pdf(f)), f.name))
        except Exception as e:
            ralat = True
            laporan.append(f'- **{f.name}: GAGAL.** {e}. Data lama dikekalkan.')
    for u, nama in sorted(dibaca, key=lambda x: x[0]['tarikh']):
        try:
            d, l = gabung(json.loads(FAIL.read_text(encoding='utf-8')), u)
            if d:
                tulis(d)
            laporan.append(f'- **{nama}:** ' + ' '.join(l))
        except Ralat as e:
            ralat = True
            laporan.append(f'- **{nama}: GAGAL.** {e}. Data lama dikekalkan.')
    if not fail:
        laporan.append('Tiada PDF dalam folder senarai-sc/.')
    print('\n'.join(laporan))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as g:
            g.write('\n'.join(laporan) + '\n\n')
    sys.exit(1 if ralat else 0)


if __name__ == '__main__':
    utama()
