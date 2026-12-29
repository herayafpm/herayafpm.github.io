# herayafpm.github.io

Situs portofolio pribadi **Hera** — dibangun dengan HTML, CSS, dan JavaScript murni, tanpa framework, tanpa proses build, dan tanpa dependensi eksternal (font ikut di-hosting sendiri). Dipublikasikan lewat **GitHub Pages** di <https://herayafpm.github.io/>.

Tema **hijau sage yang lembut dengan latar terang** (selalu terang, tanpa mode gelap) dan tanpa gradien mencolok. Proyek yang ditampilkan saat ini hanya dua, keduanya baru open source: **HeePOS** dan **HeemalScan**.

## Fitur

- **Tema hijau terang** — satu tema terang yang konsisten untuk semua pengunjung (tidak mengikuti mode gelap perangkat, tidak ada tombol ganti tema).
- **Responsif** — diuji dari lebar 320 px sampai 1920 px, termasuk menu navigasi seluler.
- **Data GitHub langsung** — jumlah repositori, followers, bintang, dan komposisi bahasa diambil dari GitHub REST API publik saat halaman dibuka (di-cache 10 menit per sesi; bila API gagal, halaman tetap tampil dengan data bawaan).
- **Animasi halus** — reveal saat digulir, angka berjalan, terminal di hero, pita teknologi berjalan; semuanya menghormati `prefers-reduced-motion`.
- **Sosial media** — GitHub ([@herayafpm](https://github.com/herayafpm)), YouTube ([@herayafitra](https://www.youtube.com/@herayafitra)), dan Instagram ([@herayafpm](https://www.instagram.com/herayafpm/)) tampil di header, bagian kontak, footer, dan data terstruktur JSON-LD.
- **SEO & berbagi sosial** — meta Open Graph/Twitter, gambar `assets/img/og-image.png` (1200×630), JSON-LD, `sitemap.xml`, `robots.txt`, serta halaman `404.html`.
- **Aksesibilitas** — tautan "lewati ke konten", atribut ARIA pada navigasi dan tombol, fokus keyboard yang jelas, dan kontras warna yang terjaga.

## Struktur

```text
herayafpm.github.io/
├── index.html                  # Seluruh konten halaman
├── 404.html                    # Halaman 404 kustom (otomatis dipakai GitHub Pages)
├── robots.txt
├── sitemap.xml
├── .nojekyll                   # Menonaktifkan pemrosesan Jekyll
└── assets/
    ├── css/style.css           # Gaya, token warna, animasi, responsif
    ├── js/main.js              # Menu, reveal, count-up, integrasi GitHub API
    ├── fonts/                  # Plus Jakarta Sans & JetBrains Mono (subset latin, OFL)
    └── img/
        ├── avatar.jpg          # Foto profil (dipakai di hero, kartu GitHub, dan dasar ikon web)
        ├── favicon.png         # Ikon web 64×64 dari foto profil
        ├── apple-touch-icon.png
        ├── og-image.png
        ├── tech/               # Logo teknologi berwarna (Devicon) untuk chip keahlian, tech-list, dan pita
        └── projects/           # Tangkapan layar HeePOS & HeemalScan
```

## Menjalankan di komputer

Karena tidak ada proses build, cukup buka `index.html`, atau jalankan server statis agar perilakunya sama persis dengan GitHub Pages:

```powershell
# Dari folder repositori ini
python -m http.server 8000
# lalu buka http://localhost:8000
```

## Mengubah konten

| Ingin mengubah | Berkas / lokasi |
| --- | --- |
| Nama, tagline, deskripsi hero, statistik | `index.html` → bagian `<section class="hero">` |
| Proyek unggulan (judul, deskripsi, fitur, tautan, gambar) | `index.html` → `<section class="section" id="proyek">` |
| Keahlian & prinsip kerja | `index.html` → `<section class="section section--alt" id="keahlian">` |
| Teks kontak | `index.html` → `<section class="section section--contact" id="kontak">` |
| Link YouTube / Instagram / GitHub | cari `youtube.com/@herayafitra`, `instagram.com/herayafpm`, atau `github.com/herayafpm` di `index.html` (header, kontak, footer, JSON-LD) |
| Warna, font, jarak, animasi | `assets/css/style.css` → blok `:root` |
| Warna bahasa pemrograman | `assets/js/main.js` → `LANG_COLORS` |
| Username GitHub | `assets/js/main.js` → `var USER = 'herayafpm'` |

Setelah mengubah `index.html`, perbarui juga `og:image` / `og:url` bila domain atau gambar pratinjau berganti.

## Deployment (GitHub Pages)

Repositori ini adalah **user site** (`<username>.github.io`), sehingga GitHub Pages menyajikannya langsung dari branch `main`, folder root:

1. Push perubahan ke branch `main`.
2. Di repositori GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save** (cukup sekali).
3. Situs tersedia di <https://herayafpm.github.io/> beberapa saat setelah push.

Tanpa langkah build apa pun — apa yang ada di repositori itulah yang tampil.

## Lisensi & kredit

- Kode halaman ini bebas digunakan kembali sebagai referensi.
- Font: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) dan [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), keduanya berlisensi SIL Open Font License 1.1.
- Logo teknologi berwarna di `assets/img/tech/` berasal dari [Devicon](https://devicon.dev) (lisensi MIT); ikon garis untuk WPF dan REST API dibuat sendiri. Merek dagang masing-masing teknologi tetap milik pemiliknya.
- Tangkapan layar HeePOS (MIT) dan HeemalScan (Apache 2.0) berasal dari repositori publik masing-masing.
