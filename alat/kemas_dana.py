"""Kemas kini harga ETF dan REIT patuh syariah dalam data/dana.json.

Nama, yuran, senarai unit trust dan PRS disunting oleh manusia daripada senarai SC. Skrip ini hanya mengubah harga, trend, turun naik dan agihan.
Sumber: Yahoo Finance melalui yfinance. Bukan sumber rasmi; untuk kegunaan peribadi dan pendidikan.
"""
import datetime as dt, json, math, statistics, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kemas_harga import DATA, TEMPOH, LOMPAT, laras_bonus


def sejarah(kod, mula):
    """[(tarikh, tinggi, rendah, tutup, volum, pecahan, agihan)]"""
    import yfinance as yf
    ralat = 'tiada data'
    for cuba in range(3):
        try:
            h = yf.Ticker(kod + '.KL').history(start=mula.isoformat(), interval='1d', auto_adjust=False, actions=True, raise_errors=True)
            if len(h):
                return [(i.date(), float(r['High']), float(r['Low']), float(r['Close']), float(r['Volume']), float(r.get('Stock Splits', 0) or 0), float(r.get('Dividends', 0) or 0)) for i, r in h.iterrows()]
        except Exception as e:
            ralat = f'{type(e).__name__}: {str(e)[:80]}'
        time.sleep(2 * 3 ** cuba)
    raise ValueError(ralat)


def bersih(ok):
    """Buang harga tersasar: satu titik yang berbeza lebih 20% daripada median jirannya (5 sebelum dan 5 selepas)."""
    keluar = []
    for i, x in enumerate(ok):
        jiran = [y[3] for y in ok[max(0, i - 5):i] + ok[i + 1:i + 6]]
        if len(jiran) < 5 or abs(x[3] / statistics.median(jiran) - 1) <= 0.20:
            keluar.append(x)
    return keluar


def kira(k, sej, hari_ini):
    ok = [x[:6] for x in sej if math.isfinite(x[3]) and x[3] > 0]
    if not ok:
        raise ValueError('tiada harga')
    if (hari_ini - ok[-1][0]).days > 21:
        raise ValueError(f'harga terakhir pada {ok[-1][0]}')
    ok, _ = laras_bonus(ok, sej, hari_ini)
    akhir, asal = ok[-1], len(ok)
    ok = bersih(ok)
    if ok[-1] != akhir:
        raise ValueError(f'harga terakhir {akhir[3]} jauh daripada harga sebelumnya')
    # Lompatan besar yang tinggal bermaksud sejarah sebelum tarikh itu tidak boleh dibandingkan dengan harga sekarang.
    had = LOMPAT if k['aras'] == 5 else 0.20
    lompat = [i for i in range(1, len(ok)) if abs(ok[i][3] / ok[i - 1][3] - 1) > had]
    guna = ok[lompat[-1]:] if lompat else ok
    if len(ok) < 5 or (lompat and len(ok) - lompat[-1] < 3):
        raise ValueError(f'harga belum boleh dipercayai: {len(ok)} hari data, terakhir {akhir[3]:.3f} pada {akhir[0]}')
    p = []
    for n in TEMPOH:                                          # tempoh yang tidak diliputi sepenuhnya dibiarkan kosong, bukan dianggar
        dulu = [x for x in guna if x[0] <= akhir[0] - dt.timedelta(days=n)]
        p.append(round((akhir[3] / dulu[-1][3] - 1) * 100, 2) if dulu and (akhir[0] - dulu[-1][0]).days <= n + 21 else None)
    # Turun naik daripada harga mingguan, kerana ETF yang jarang diurus niaga melantun antara harga beli dan jual setiap hari.
    minggu = [x[3] for x in guna[::-1][:251:5]][::-1]
    r = [math.log(b / a) for a, b in zip(minggu, minggu[1:])]
    setahun = akhir[0] - dt.timedelta(days=365)
    agih = sum(x[6] for x in sej if x[0] > setahun and math.isfinite(x[6]))
    urus = [x[0] for x in ok if x[4] > 0]                     # hari terakhir yang benar-benar ada urus niaga
    if asal - len(ok) or lompat or None in p:
        print(f"::notice title={k['kod']}::{k['nama']}: {asal} hari sejak {sej[0][0]}, {asal - len(ok)} harga tersasar dibuang, lompatan " +
              (', '.join(f'{ok[i][0]} {ok[i - 1][3]:.3f}>{ok[i][3]:.3f}' for i in lompat[-6:]) or 'tiada') + f', trend {p}')
    return dict(harga=round(akhir[3], 4), p=p if any(v is not None for v in p) else None, sig=round(statistics.stdev(r) * math.sqrt(49) * 100, 1) if len(r) >= 26 else None,
                dy=round(agih / akhir[3] * 100, 2) if agih > 0 else None, t=(urus[-1] if urus else akhir[0]).isoformat())


def tulis(d, fail):
    senarai = lambda l: '[\n' + ',\n'.join('  ' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in l) + '\n ]'
    kepala = {k: v for k, v in d.items() if k not in ('kaunter', 'prs', 'ut')}
    teks = '{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in kepala.items()) + ''.join(f',\n "{k}": {senarai(d[k])}' for k in ('kaunter', 'prs', 'ut')) + '\n}\n'
    json.loads(teks)
    fail.write_text(teks, encoding='utf-8')


def utama(ambil=sejarah, hari_ini=None, jeda=0.4, fail=None):
    fail = fail or DATA / 'dana.json'
    hari_ini = hari_ini or (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=8)).date()
    d, gagal, ubah = json.loads(fail.read_text(encoding='utf-8')), [], False
    for k in d['kaunter']:
        try:
            baharu = kira(k, ambil(k['kod'], hari_ini - dt.timedelta(days=1826 + 20)), hari_ini)
            ubah = ubah or 'sen' in k or any(k.get(x) != v for x, v in baharu.items())
            k.update(baharu)
            k.pop('sen', None)
        except Exception as e:                                    # harga lama dikekalkan bersama tarikh asalnya
            gagal.append(f"{k['kod']} {k['nama']}: {e}")
        time.sleep(jeda)
    print(f"ETF dan REIT: {len(d['kaunter']) - len(gagal)} daripada {len(d['kaunter'])} dikemas kini")
    for g in gagal:
        print('::warning title=Tidak dikemas kini::' + g)
    if ubah:
        d['tarikh'] = max([d['senarai']['tarikh']] + [k['t'] for k in d['kaunter'] if k['t']])
        d['dikemas'] = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        tulis(d, fail)
    return 1 if len(gagal) > len(d['kaunter']) / 2 else 0


if __name__ == '__main__':
    sys.exit(utama())
