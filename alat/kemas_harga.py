"""Kemas kini harga harian Mimbar.

Baca   : data/kewangan.csv (angka laporan kewangan, disunting oleh manusia setiap suku) dan data/saham.json (keadaan semasa)
Tulis  : data/saham.json
Sumber : Yahoo Finance melalui yfinance. Bukan sumber rasmi Bursa Malaysia; untuk kegunaan peribadi dan pendidikan.

P/E, hasil dividen dan modal pasaran dikira semula daripada harga baharu berbanding harga pada tarikh_asas.
Data yang meragukan tidak digunakan: harga lama syarikat itu dikekalkan bersama tarikh asalnya.
"""
import csv, datetime as dt, json, math, os, sys, time
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
DATA = AKAR / 'data'
TEMPOH = [30, 91, 182, 365, 1826]          # 1, 3, 6 bulan, 1 dan 5 tahun, dalam hari
MIN_JAYA = 0.7                              # sekurang-kurangnya 70% syarikat mesti berjaya
LOMPAT = 0.40                               # perubahan sehari melebihi 40% ditahan sehingga hari berikutnya
BEZA_ASAS = 0.05                            # harga Yahoo pada tarikh asas mesti dalam 5% daripada harga dalam kewangan.csv


def nombor(v):
    v = (v or '').strip()
    return None if v in ('', '-') else float(v)


def baca_kewangan():
    with open(DATA / 'kewangan.csv', encoding='utf-8-sig', newline='') as f:
        baris = list(csv.DictReader(f))
    for b in baris:
        b['kod'] = b['kod'].strip().zfill(4)          # Excel suka membuang sifar di hadapan
    if len({b['kod'] for b in baris}) != len(baris):
        sys.exit('kewangan.csv: ada kod yang berulang')
    return baris


def sejarah_yahoo(kod, mula):
    """Pulangkan [(tarikh, tinggi, rendah, tutup, volum, pecahan)], terlaras untuk pecahan saham tetapi tidak untuk dividen."""
    import yfinance as yf
    ralat = None
    for cuba in range(3):
        try:
            h = yf.Ticker(kod + '.KL').history(start=mula.isoformat(), interval='1d', auto_adjust=False, actions=True, raise_errors=True)
            if len(h):
                return [(i.date(), float(r['High']), float(r['Low']), float(r['Close']), float(r['Volume']), float(r.get('Stock Splits', 0) or 0)) for i, r in h.iterrows()]
            ralat = 'tiada data'
        except Exception as e:                        # rangkaian, had kadar atau simbol tidak dijumpai
            ralat = f'{type(e).__name__}: {str(e)[:80]}'
        time.sleep(2 * 3 ** cuba)
    raise ValueError(ralat)


def kira(b, sej, hari_ini):
    """Bina satu rekod syarikat daripada baris kewangan.csv dan sejarah harga. ValueError jika data meragukan."""
    ok = [x for x in sej if x[0] <= hari_ini and all(math.isfinite(v) and v > 0 for v in x[1:4]) and x[2] <= x[1]]
    ok = [x for x in ok if x[4] > 0]                  # hari tanpa dagangan tidak dikira
    if len(ok) < 10:
        raise ValueError('sejarah harga terlalu pendek')
    akhir = ok[-1]
    if (hari_ini - akhir[0]).days > 30:
        raise ValueError(f'harga terakhir {akhir[0]}, terlalu lama')
    pecah_baru = [x for x in sej if x[5] > 0 and (akhir[0] - x[0]).days <= 5]
    if abs(akhir[3] / ok[-2][3] - 1) > LOMPAT and not pecah_baru:
        raise ValueError(f'harga berubah {akhir[3] / ok[-2][3] - 1:+.0%} dalam sehari; ditahan')

    t_asas, h_asas = dt.date.fromisoformat(b['tarikh_asas'].strip()), nombor(b['harga_asas'])
    faktor = 1.0                                      # pecahan atau saham bonus selepas tarikh asas
    for x in sej:
        if x[5] > 0 and x[0] > t_asas:
            faktor *= x[5]
    dulu = [x for x in ok if x[0] <= t_asas]
    if not dulu:
        raise ValueError('tiada harga pada tarikh asas')
    if abs(dulu[-1][3] * faktor / h_asas - 1) > BEZA_ASAS:
        raise ValueError(f'harga Yahoo pada {dulu[-1][0]} ialah {dulu[-1][3] * faktor:.3f}, tetapi kewangan.csv {h_asas:.3f}')
    r = akhir[3] * faktor / h_asas

    p, sen = [], []
    for h in TEMPOH:
        sasar = akhir[0] - dt.timedelta(days=h)
        asal = [x for x in ok if x[0] <= sasar]
        sen.append(0 if asal else 1)                  # 1 = disenaraikan selepas tarikh itu, jadi kira sejak penyenaraian
        p.append(round((akhir[3] / (asal[-1] if asal else ok[0])[3] - 1) * 100, 2))
    sebulan = [x for x in ok if x[0] > akhir[0] - dt.timedelta(days=30)] or ok[-1:]
    julat = sum((x[1] - x[2]) / x[2] for x in sebulan) / len(sebulan) * 100

    n = lambda k: nombor(b[k])
    kali = lambda v, f: None if v is None else round(v * f, 2)
    return {'tk': b['singkatan'].strip(), 'kod': b['kod'], 'harga': round(akhir[3], 3), 'mc': kali(n('modal_pasaran_bilion'), r), 'pe': kali(n('pe'), r),
            'epsG': n('tumbuh_eps'), 'dy': kali(n('hasil_dividen'), 1 / r), 'rev': n('hasil_juta'), 'revG': n('tumbuh_hasil'), 'ni': n('untung_bersih_juta'),
            'nm': n('margin_bersih'), 'roe': n('roe'), 'fcf': n('margin_tunai_bebas'), 'de': n('hutang_ekuiti'), 'cr': n('nisbah_semasa'), 'opm': n('margin_operasi'),
            'p': p, 'sen': sen, 'julat': round(julat, 2), 't': akhir[0].isoformat()}


def utama(ambil=sejarah_yahoo, hari_ini=None, jeda=0.4):
    hari_ini = hari_ini or (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=8)).date()
    lama = json.loads((DATA / 'saham.json').read_text(encoding='utf-8'))
    dulu = {c['kod']: c for c in lama['syarikat']}
    hasil, gagal = [], []
    kew = baca_kewangan()
    for b in kew:
        try:
            hasil.append(kira(b, ambil(b['kod'], hari_ini - dt.timedelta(days=1826 + 20)), hari_ini))
        except (ValueError, KeyError, TypeError) as e:
            gagal.append((b['singkatan'], b['kod'], str(e)))
            if b['kod'] in dulu:
                hasil.append({**dulu[b['kod']], 't': dulu[b['kod']].get('t', lama['tarikh'])})
        time.sleep(jeda)
    jaya = len(kew) - len(gagal)
    lapor(jaya, len(kew), gagal)
    if jaya < MIN_JAYA * len(kew):
        sys.exit(f'Hanya {jaya} daripada {len(kew)} syarikat berjaya. Data lama dikekalkan.')
    segar = [c['t'] for c in hasil if c['kod'] not in {g[1] for g in gagal}]
    tarikh = max(set(segar), key=lambda t: (segar.count(t), t))
    baharu = {'versi': 1, 'jenis': 'saham', 'tarikh': tarikh, 'dikemas': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'sumber': 'Yahoo Finance',
              'kewangan': {'sumber': 'TradingView', 'tarikh': max(b['tarikh_asas'].strip() for b in kew)}, 'syarikat': hasil}
    if tarikh < lama['tarikh']:
        sys.exit(f'Harga Yahoo ({tarikh}) lebih lama daripada data semasa ({lama["tarikh"]}). Data lama dikekalkan.')
    if baharu['syarikat'] == lama['syarikat'] and tarikh == lama['tarikh']:
        print('Tiada perubahan harga.')
        return
    sementara = DATA / 'saham.json.baharu'
    sementara.write_text(json.dumps(baharu, ensure_ascii=False, separators=(',', ':'), allow_nan=False).replace('{"tk"', '\n{"tk"') + '\n', encoding='utf-8')
    os.replace(sementara, DATA / 'saham.json')
    print(f'Harga dikemas kini kepada {tarikh}.')


def lapor(jaya, jumlah, gagal):
    t = f'## Harga harian\n\n{jaya} daripada {jumlah} syarikat berjaya.\n'
    if gagal:
        t += '\nHarga lama dikekalkan bagi:\n\n' + '\n'.join(f'- {a} ({k}): {s}' for a, k, s in gagal) + '\n'
    print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


if __name__ == '__main__':
    utama()
