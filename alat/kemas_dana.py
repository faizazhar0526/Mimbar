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


def kira(k, sej, hari_ini):
    ok = [x[:6] for x in sej if math.isfinite(x[3]) and x[3] > 0]
    if not ok:
        raise ValueError('tiada harga')
    ok, _ = laras_bonus(ok, sej, hari_ini)
    akhir = ok[-1]
    if (hari_ini - akhir[0]).days > 14:
        raise ValueError(f'harga terakhir pada {akhir[0]}')
    if len(ok) > 1 and abs(akhir[3] / ok[-2][3] - 1) > LOMPAT:
        raise ValueError('harga berubah terlalu banyak dalam sehari')
    p, sen = [], []
    for n in TEMPOH:
        sasar = akhir[0] - dt.timedelta(days=n)
        dulu = [x for x in ok if x[0] <= sasar]
        asas = dulu[-1] if dulu else ok[0]
        p.append(round((akhir[3] / asas[3] - 1) * 100, 2))
        sen.append(0 if dulu else 1)
    c = [x[3] for x in ok[-251:]]
    r = [math.log(b / a) for a, b in zip(c, c[1:])]
    setahun = akhir[0] - dt.timedelta(days=365)
    agih = sum(x[6] for x in sej if x[0] > setahun and math.isfinite(x[6]))
    urus = [x[0] for x in ok if x[4] > 0]                     # hari terakhir yang benar-benar ada urus niaga
    return dict(harga=round(akhir[3], 4), p=p, sen=sen, sig=round(statistics.stdev(r) * math.sqrt(245) * 100, 1) if len(r) >= 60 else None,
                dy=round(agih / akhir[3] * 100, 2), t=(urus[-1] if urus else akhir[0]).isoformat())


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
            ubah = ubah or any(k[x] != v for x, v in baharu.items())
            k.update(baharu)
        except Exception as e:                                    # harga lama dikekalkan bersama tarikh asalnya
            gagal.append(f"{k['kod']} {k['nama']}: {e}")
        time.sleep(jeda)
    print(f"ETF dan REIT: {len(d['kaunter']) - len(gagal)} daripada {len(d['kaunter'])} dikemas kini")
    for g in gagal:
        print('-', g)
    if ubah:
        d['tarikh'] = max([d['senarai']['tarikh']] + [k['t'] for k in d['kaunter'] if k['t']])
        d['dikemas'] = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        tulis(d, fail)
    return 1 if len(gagal) > len(d['kaunter']) / 2 else 0


if __name__ == '__main__':
    sys.exit(utama())
