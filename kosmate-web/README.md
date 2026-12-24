# KosMate — Frontend (Siap Deploy)

Struktur folder ini disusun mengikuti materi e-book *"Jago Backend & Frontend: Belajar Spring Boot dan HTML, CSS, JS dari Nol!"*:
- **Bab 10 (HTML):** Semantic HTML5 di `index.html` (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<footer>`).
- **Bab 11 (External CSS):** Semua styling dipisah di `css/style.css` (Box Model, CSS Variables palet Slate Navy, Flexbox, dan Media Queries).
- **Bab 12 (External JS):** Semua logika DOM, event handling, grafik, dan `localStorage` dipisah di `js/script.js`.
- **Bab 3.4 (Spring Boot Static):** Folder ini bisa langsung disalin ke `src/main/resources/static/` kalau nanti mau disatukan dengan backend Spring Boot.

## Struktur Folder
```text
kosmate-web/
├── index.html              # Struktur utama aplikasi & halaman login
├── css/
│   └── style.css           # External CSS (Palet Slate Navy Light & Dark Mode)
├── js/
│   ├── gmail-sync.js       # Parser email bank/QRIS + sinkron Gmail read-only
│   └── script.js           # External JS (11 modul KosMate + 3 grafik baru)
└── assets/
    ├── favicon.svg         # Ikon tab browser (Opsi 5: Atap & Pintu Kos)
    ├── logo-opsi-5.svg     # Default aktif: Atap & Pintu Kos
    ├── logo-opsi-24.svg    # Alternatif: Atap Buku Terbelah
    └── logo-opsi-9.svg     # Alternatif: Atap Kembar "M"
```

## Palet Warna (Slate Navy)
- `#111522` — Midnight (Dark background / Light main text)
- `#1E263B` — Navy (Dark surface card / Login panel)
- `#303D59` — Slate (Light primary accent / Dark borders)
- `#536684` — Steel (Muted text / Dark chart bar)
- `#98A9C4` — Ice Slate (Dark primary accent & secondary text)
- `#DCE3EF` — Pale Ice (Light subtle surface / Dark main text)
- `#B87628` / `#E0A358` — Amber lembut khusus indikator *lewat batas*

## Cara Deploy Gratis (Pilih Salah Satu)
1. **Netlify Drop (Paling Cepat, 10 detik):** Buka https://app.netlify.com/drop lalu tarik (*drag & drop*) folder `kosmate-web`.
2. **Vercel:** Upload folder ini ke repository GitHub → buka https://vercel.com → *Add New Project* → Framework Preset: `Other` → *Deploy*.
3. **GitHub Pages:** Push folder ke repo GitHub → *Settings → Pages → Branch `main` / root* → *Save*.
4. **Spring Boot (`src/main/resources/static/`):** Salin isi folder `kosmate-web` ke dalam `src/main/resources/static/`, lalu jalankan aplikasi Spring Boot.

## Sinkron Transaksi Gmail (Hanya Pembayaran / Transfer Berhasil)
Modul `js/gmail-sync.js` membaca email transaksi berhasil (Livin' by Mandiri, BCA/myBCA, BRImo, BNI, SeaBank, GoPay, DANA, OVO) dengan filter query ketat (`gmail.readonly`). Email lain tidak diambil dan teks mentah langsung dibuang setelah diparsing.

**Cara setup gratis (mode Testing ≤100 akun):**
1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan buat project baru.
2. Aktifkan **Gmail API**.
3. Di **OAuth consent screen**, pilih *Testing*, tambahkan scope `https://www.googleapis.com/auth/gmail.readonly`, lalu daftarkan email Gmail pemakai di **Test users**.
4. Buat **Credentials → OAuth Client ID → Web application**, isi **Authorized JavaScript origins** dengan URL deploy kamu (mis. `https://kosmate-kamu.vercel.app` atau `http://localhost:8000`).
5. **Tempel `Client ID` di baris `DEFAULT_GMAIL_CLIENT_ID` di paling atas `js/gmail-sync.js`** sebelum deploy. Begitu diisi, tab **Setup Dev** otomatis hilang sehingga user biasa tinggal klik **Hubungkan Gmail** tanpa setup apa pun!

> Catatan: tab **Paste teks** tetap tersedia kapan saja sebagai cadangan offline. Untuk auto-cek 24/7 walaupun tab ditutup, sambungkan ke backend Spring Boot (`@Scheduled` + OAuth refresh token).

## Akun Demo Lokal
Data disimpan otomatis di `localStorage` browser. Di halaman login, kamu bisa langsung klik **Masuk dengan Google** (demo) atau buat akun baru.
