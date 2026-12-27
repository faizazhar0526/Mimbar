# Mimbar

Panduan dan pendidikan pelaburan patuh syariah (BM / English). Projek universiti. Bukan nasihat pelaburan atau fatwa.

## Cara data dikemas kini

| Data | Fail | Siapa kemas kini | Bila |
|---|---|---|---|
| Harga, trend, turun naik, P/E, hasil dividen, modal pasaran | `data/saham.json` | Automatik | Isnin hingga Jumaat, kira-kira setiap jam semasa pasaran dibuka dan 6.23 petang |
| Harga ETF dan REIT patuh syariah | `data/dana.json` (`kaunter`) | Automatik | Sama seperti saham |
| Senarai ETF, REIT, unit trust, PRS dan yuran ETF | `data/dana.json` | Anda sunting | Apabila SC menerbitkan senarai baharu |
| Senarai patuh syariah SC | `data/syariah.json` | Anda muat naik satu PDF | Mei dan November |
| Untung, hutang, aliran tunai, pertumbuhan | `data/kewangan.csv` | Anda sunting jadual | Setiap suku tahun |

### Senarai SC (dua kali setahun)
1. Muat turun PDF terbaharu dari [laman SC](https://www.sc.com.my/development/icm/shariah-compliant-securities/list-of-shariah-compliant-securities).
2. Buka folder `senarai-sc`, tekan **Add file > Upload files**, pilih PDF itu dan tekan **Commit changes**.
3. Tunggu beberapa minit, kemudian buka tab **Actions** untuk melihat laporan.

Jika ada baris yang tidak dapat dibaca atau jumlahnya tidak sama dengan Jadual 3 dalam PDF, data lama dikekalkan.

### Laporan suku tahun
Buka `data/kewangan.csv`, tekan ikon pensel dan tukar angka syarikat itu. Isi juga `harga_asas` dan `tarikh_asas`, iaitu harga tutup dan tarikh semasa anda menyalin P/E, hasil dividen dan modal pasaran.

## Mengubah apps
Kod asal ada dalam `sumber/`. Selepas mengubahnya, jalankan `python3 sumber/bina.py` untuk membina semula `web/`, kemudian commit. GitHub menerbitkan laman secara automatik.

Kunci tandatangan APK **tidak** disimpan di sini dan tidak boleh dimuat naik.

## Jika ada masalah
- **E-mel "Run failed"**: buka tab **Actions** dan baca laporannya. Apps terus menggunakan data lama yang sah.
- **Jadual harian berhenti**: GitHub boleh menghentikan jadual selepas 60 hari tanpa aktiviti. Buka tab **Actions** dan tekan **Enable workflow**.
- **Ambil data sekarang**: tab **Actions** > **Kemas kini Mimbar** > **Run workflow**.

## Had
Harga Yahoo bagi Bursa Malaysia lewat sekurang-kurangnya 15 minit, dan jadual GitHub boleh lewat lagi. Ia bukan harga semasa.

Harga datang daripada Yahoo Finance melalui yfinance, bukan suapan rasmi Bursa Malaysia, dan ditujukan untuk kegunaan peribadi dan pendidikan. Pelancaran kepada umum memerlukan sumber data berlesen dan semakan lesen dengan Suruhanjaya Sekuriti.
