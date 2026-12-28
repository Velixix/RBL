# GeoPrecip — Prediksi Reaksi Metatesis

Proyek RBL Kimia Dasar berupa aplikasi statis HTML, CSS, dan JavaScript.

## Alur aplikasi

1. `index.html` menyusun halaman, input pengguna, dan area hasil.
2. `styles.css` mengatur tata letak, warna, animasi, dan responsivitas.
3. `script.js` memuat data ion/senyawa, aturan kelarutan, perhitungan reaksi, lalu memperbarui tampilan, matriks, kuis, log percobaan, dan kalkulator larutan.
4. Alur prediktor utama: pilih dua larutan → klik **Campurkan** → `run()` menentukan produk dan status fasenya → `show()` memperbarui persamaan dan ilustrasi.

## GitHub Pages

Workflow di `.github/workflows/pages.yml` menerbitkan situs dari branch `main` saat ada push. Di GitHub, buka **Settings → Pages** dan pilih **GitHub Actions** sebagai sumber jika Pages belum aktif.

Situs yang diterbitkan dapat diakses publik meskipun repositorinya privat.

