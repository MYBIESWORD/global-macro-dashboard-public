# Dasbor Riset Publik

Folder ini merupakan **halaman publikasi saja**. Isinya disalin ke repository publik terpisah bernama \`global-macro-dashboard-public\` dan dihosting sebagai situs statis melalui GitHub Pages.

## Status saat ini

- Antarmuka: HTML, CSS, dan JavaScript biasa; tanpa proses build atau dependensi runtime pihak ketiga.
- Snapshot: sengaja masih kosong dan berstatus \`UNPUBLISHED\`.
- Deployment: tidak diaktifkan dari repository inti yang bersifat privat.
- Data publik: hanya boleh ditambahkan melalui snapshot rilis yang disetujui pemilik.

## Mengapa folder ini dipisahkan

Repository sumber berisi riset internal, artefak pipeline, bukti historis, dan konfigurasi workflow. **Jangan** arahkan situs publik ke folder \`data/\`, \`.github/workflows/\`, skrip, atau arsip riset di repository sumber. Jangan menyalin seluruh repository privat ke repository publik.

## Prosedur publikasi

1. Buat repository publik terpisah bernama \`global-macro-dashboard-public\`.
2. Salin hanya isi folder \`public-dashboard/\` ke root repository tersebut.
3. Pastikan snapshot telah disetujui dan memiliki URL sumber, timestamp observasi, satuan, serta label kebaruan data.
4. Jalankan \`python scripts/validate_snapshot.py\` sebelum publikasi.
5. Di repository publik, aktifkan GitHub Pages dari branch \`main\` dan folder root.
6. Buka situs di desktop dan ponsel; periksa setiap nilai dan tautan sumber.
7. Catat commit rilis publik dan URL-nya di repository inti privat.

## Ketentuan snapshot

Lihat contoh skema di \`data/public_snapshot.json\`. Nilai null berarti tidak tersedia/belum diterbitkan, bukan nol. Hanya kolom yang secara eksplisit didefinisikan dalam skema ini yang boleh diekspor. Jangan pernah memasukkan rahasia, pengenal akun, URL privat, analisis yang belum diterbitkan, kredensial broker, atau informasi pribadi.

## Pratinjau lokal

Jalankan server web statis dari folder ini, misalnya:

\`\`\`sh
python -m http.server 8000
\`\`\`

Kemudian buka \`http://localhost:8000\`. Pemuatan berbasis fetch mungkin tidak berfungsi jika HTML dibuka langsung sebagai URL file.
