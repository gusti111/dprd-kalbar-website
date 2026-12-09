# DPRD Kalbar — Konsep Website Profil

Prototipe website profil independen untuk eksplorasi desain dan pengembangan. Proyek ini **bukan situs resmi DPRD Provinsi Kalimantan Barat** dan tidak menyatakan mewakili lembaga.

## Teknologi

- HTML5 semantik
- CSS responsif (tanpa framework)
- JavaScript native untuk slider, pencarian lokal, menu mobile, dan scroll reveal
- Tanpa paket npm, build step, akun, atau backend

Pilihan static-first dibuat agar prototipe dapat dibuka dan di-host langsung dari repository. Bila proyek kelak disetujui untuk menjadi sistem resmi, arsitektur CMS, pengelolaan konten, hosting, dan proses keamanan perlu disepakati bersama pemilik sistem.

## Menjalankan secara lokal

Cara paling sederhana: buka `index.html` di browser. Untuk pengujian melalui local server, jalankan:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Halaman

- `index.html` — beranda dan ringkasan informasi
- `profil.html` — kedudukan, fungsi, dan dasar hukum
- `pimpinan.html` — susunan pimpinan berdasarkan publikasi bertanggal
- `berita.html` — daftar pilihan berita publik
- `informasi-publik.html` — direktori kanal informasi publik

## Interaksi UI/UX

- Lambang daerah AKCAYA pada identitas header, footer, dan sorotan beranda (aset masukan pengguna; gunakan secara resmi hanya setelah otorisasi).
- Galeri tiga foto arsip dengan tanggal/konteks dan tautan langsung ke penerbit; foto tidak dipasangkan ke berita 2026 yang tidak memiliki foto terverifikasi.
- Scroll reveal berulang ketika elemen kembali masuk viewport, plus indikator progres halaman yang ringan.
- Hero carousel otomatis setiap 7,2 detik
- Kontrol next/previous, pagination, pause/resume, dan swipe pada layar sentuh
- Autoplay dijeda saat pointer hover pada perangkat yang mendukung hover, fokus keyboard berada pada konten hero di luar kontrol slider, tab browser tersembunyi, atau reduced-motion aktif. Kontrol slider tetap dapat digunakan untuk menghentikan dan melanjutkan autoplay.
- Pencarian lokal untuk navigasi, berita, dan kanal informasi
- Menu mobile, skip link, focus state, dan scroll reveal
- Motion mengikuti `prefers-reduced-motion`; animasi latar, orbit dekoratif, dan teks hero masuk bertahap dengan gerakan ringan. Elemen konten juga menggunakan scroll reveal bertahap.

## Arah identitas visual

Palet utama diturunkan sebagai interpretasi desain dari unsur warna Lambang Daerah Kalimantan Barat yang ditetapkan dalam Perda Nomor 4 Tahun 1964: hijau, putih, kuning emas, merah, dan hitam. Hijau digunakan sebagai warna utama; emas sebagai aksen; merah digunakan sangat terbatas; putih gading dan hijau gelap mengatur kontras dan keterbacaan.

Palet bukan pedoman branding resmi DPRD. Logo kelembagaan tidak direka ulang; mark huruf “K” di website ini hanya penanda prototipe.

## Data dan sumber

Konten faktual yang dicantumkan pada prototipe harus selalu disertai sumber dan tanggal:

- Situs Sekretariat DPRD Provinsi Kalimantan Barat: https://dprd.kalbarprov.go.id/
- Publikasi pimpinan DPRD masa jabatan 2024–2029 (26 November 2024): https://dprd.kalbarprov.go.id/berita/pimpinan-dprd-prov-kalbar-masa-jabatan-2024-2029-resmi-terbentuk/
- Publikasi HUT ke-41 IKADIN (tercantum 14 November 2026; kegiatan 10 November): https://dprd.kalbarprov.go.id/berita/pimpinan-dprd-kalbar-hadiri-hut-ke-41-kadin/\n- Berita optimalisasi PAD (13 November 2026): https://dprd.kalbarprov.go.id/berita/bahas-optimalisasi-pad-dprd-kalbar-gelar-pertemuan-bersama-wagub-kalbar/
- Audiensi APDESI Merah Putih (publikasi 9 November 2026; kegiatan 6 November): https://dprd.kalbarprov.go.id/berita/ketua-dprd-kalbar-terima-audiensi-dprd-apdesi-merah-putih-kalbar/
- Kunjungan Prolegma MPM POLNEP (publikasi 6 November 2026; kegiatan 4 November): https://dprd.kalbarprov.go.id/berita/kunjungan-prolegma-mpm/
- Berita penerimaan aspirasi Kalbar Revolusi (publikasi 9 November 2026): https://dprd.kalbarprov.go.id/berita/pimpinan-komisi-komisi-dprd-kalbar-terima-aksi-kalbar-revolusi/
- Rapat koordinasi bersama KPK RI (publikasi 7 November 2026): https://dprd.kalbarprov.go.id/berita/rapat-koordinasi-antara-kpk-ri-bersamaan-dprd-kalbar-dan-perangkat-daerah-prov-kalbar/
- UU Nomor 23 Tahun 2014, Pasal 96 (database peraturan BPK): https://peraturan.bpk.go.id/Details/38685/uu-no-23-tahun-2014
- Perda Provinsi Kalimantan Barat Nomor 4 Tahun 1964 tentang Lambang Daerah (JDIH Kalbar): https://jdih.kalbarprov.go.id/peraturan/detail-peraturan/86
- PPID Utama Kalbar: https://ppid.kalbarprov.go.id/

Pimpinan yang dicantumkan merupakan susunan dalam publikasi 26 November 2024. Halaman tidak menyatakan bahwa tidak ada perubahan setelah tanggal tersebut. Periksa kembali keputusan dan publikasi resmi terbaru sebelum memakai data sebagai susunan aktif.

Berita yang ditampilkan merupakan pilihan, bukan arsip lengkap. Satu item 14 November yang judul berandanya menyebut KADIN tetapi isi artikel menyebut IKADIN tidak dipakai sampai perbedaan itu dikonfirmasi penerbit. Item pertama hanya memakai judul dan tanggal yang tercantum pada beranda sumber ketika diperiksa. Untuk berita Optimalisasi PAD, Kalbar Revolusi, dan koordinasi KPK, tanggal publikasi dipisahkan dari tanggal kegiatan sesuai isi artikel. Buka sumber untuk konteks lengkap.

## Kredit foto

Foto gedung DPRD Kalimantan Barat:

- Pencipta: SingkawangTELADAN
- Sumber: https://commons.wikimedia.org/wiki/File:Gedung_DPRD_Kalimantan_Barat.jpg
- Lisensi: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
- Lisensi: https://creativecommons.org/licenses/by-sa/4.0/

Foto digunakan dari sumber Commons; atribusi dan tautan lisensi disertakan pada tampilan. Pastikan persyaratan lisensi tetap dipenuhi jika aset dipindahkan atau diolah untuk distribusi lain.

### Foto arsip galeri

- Penyampaian laporan kegiatan reses: [Sekretariat DPRD Kalbar](https://dprd.kalbarprov.go.id/berita/paripurna-penyampaian-laporan-kegiatan-reses/) (publikasi 2 Mei 2025).
- Pidato perdana Gubernur Kalimantan Barat periode 2025–2030: [Sekretariat DPRD Kalbar](https://dprd.kalbarprov.go.id/berita/pidato-perdana-gubernur-kalimantan-barat-periode-2025-2030/) (arsip 2025).
- Pelantikan anggota DPRD periode 2024–2029: [Diskominfo Kalbar](https://diskominfo.kalbarprov.go.id/berita/65-anggota-dprd-kalbar-periode-2024-2029-resmi-dilantik/) (30 September 2024).

Foto arsip di atas ditautkan ke publikasi penerbit untuk menjaga konteks. Pada halaman yang diperiksa tidak ditemukan lisensi penggunaan ulang terbuka; pencantuman sumber bukan pengganti izin. Konfirmasi hak pakai kepada penerbit sebelum situs dipublikasikan sebagai produk resmi atau aset digunakan ulang di luar prototipe.

Lambang daerah AKCAYA pada assets/images/lambang-akcaya.webp berasal dari file yang diberikan pengguna. Pastikan kewenangan dan persetujuan penggunaan lambang telah dikonfirmasi sebelum prototipe dipakai sebagai kanal resmi.

## Guardrail publikasi

1. Jangan mengisi pimpinan, anggota, komisi, fraksi, agenda, angka statistik, kontak, atau dokumen tanpa sumber publik yang dapat diperiksa.
2. Jangan menampilkan jadwal lama sebagai agenda mendatang.
3. Jangan mengklaim status jabatan masih aktif hanya dari publikasi lama.
4. Jangan memakai foto pihak ketiga sebagai aset produksi tanpa memastikan hak pakainya.
5. Jangan menghapus penanda prototipe sebelum ada persetujuan dan otorisasi kelembagaan.
6. DPRD dan Sekretariat DPRD adalah entitas yang berbeda; struktur Sekretariat tidak boleh disamakan dengan struktur politik/alat kelengkapan DPRD.

## Tes responsivitas dan interaksi

Persyaratan tes lokal: Node.js 22 atau lebih baru, npm, dan Chromium Playwright.

```bash
npm install
npx playwright install chromium
npm test
```

Suite browser memeriksa lima halaman pada lebar 320, 360, 375, 390, 430, 540, 620, 768, 820, 861, 1024, 1280, 1440, 1920, dan 2560 piksel. Tes juga memeriksa navigasi mobile, pencarian Prolegma, kontrol slider, dan preferensi reduced-motion. Tes menghasilkan screenshot full-page beranda, profil, pimpinan, berita, dan informasi publik pada viewport 390px serta 1440px di direktori output Playwright lokal. GitHub Actions menjalankan pemeriksaan browser; unggahan artifact dinonaktifkan karena kuota penyimpanan Actions pada repository sedang penuh.

Tes lebar viewport bukan pengganti pemeriksaan pada perangkat fisik. Periksa juga sentuhan, zoom sistem, orientasi, dan performa jaringan pada perangkat yang tersedia.

## Deployment

Proyek ini dapat di-host sebagai situs statis. Jika menggunakan GitHub Pages, arahkan Pages ke root repository dan branch yang disetujui. Domain, logo resmi, dan klaim kelembagaan hanya digunakan setelah ada persetujuan pihak berwenang.

## Status pemeriksaan

Pemeriksaan statis pada 8 Desember 2026: sintaks JavaScript dapat diparse; kurung kurawal CSS seimbang; lima halaman memiliki `lang` dan viewport; tidak ditemukan ID HTML duplikat atau gambar tanpa alt text; serta aturan responsive dan reduced-motion tersedia. Pemeriksaan visual langsung di browser desktop dan perangkat mobile masih diperlukan sebelum prototipe dipromosikan menjadi situs produksi.
