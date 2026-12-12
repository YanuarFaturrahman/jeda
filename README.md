# JEDA Web (landing page)

Landing page JEDA, penjaga keluarga dari penipuan suara dan video palsu buatan AI.
Dibangun dengan **Vite + TypeScript** (tanpa framework).

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + vite build, hasil di dist/
npm run preview  # pratinjau hasil build
```

## Struktur

```
index.html
src/
  main.ts                  # titik masuk, memasang shell dan halaman sesuai rute
  router.ts                # router hash: #/keluarga, #/verifikasi, #/cek-pesan, #/bantuan
  family.ts                # data keluarga demo (localStorage) dan Mode Lansia
  util.ts                  # esc, maskSensitive, fmtDate
  pages/                   # home (+ homestrip: status keluarga & tips harian), keluarga, verifikasi, cekpesan, bantuan (+ bantuan.css), pages.css
  voice.ts                 # Suara Pemandu (Web Speech API, id-ID)
  style.css                # token desain JEDA + semua gaya
  data.ts                  # menu, fitur, langkah, FAQ, kuis, aturan demo
  icons.ts                 # ikon SVG
  analyzer.ts              # demo Cek Pesan (pencocokan pola kata di peramban)
  nav.ts                   # navbar: tautan aktif, progres scroll, menu mobile
  ui.ts                    # dialog: Mode Tenang, kuis, panduan; toast
  components/sections.ts   # header, hero, fitur, cara kerja, komunitas, FAQ, CTA, footer
  ciko/                    # maskot Ciko (kanan bawah)
    mascot.ts              # SVG maskot, menu Lihat Panduan / Tanya Ciko, NAME (nama maskot)
    tour.ts                # tur panduan 6 langkah (langkah ada di konstanta STEPS)
    chat.ts                # panel chat Tanya Ciko
    knowledge.ts           # basis jawaban chat (kata kunci) dan pertanyaan lanjutan
    ciko.css               # gaya maskot, menu, tur, dan chat
public/favicon.svg
public/docs/                # dokumentasi: dokumentasi.html (proposal lengkap), user-flow.html, wireframe.html, docs.css
```

## Menu (sesuai Tabel 4 proposal)

Beranda, Keluarga, Verifikasi, Cek Pesan, Bantuan (Pusat Bantuan).
Beranda tetap landing page seperti semula. Empat menu lain adalah halaman sendiri dengan pola
kepala halaman (judul dua baris, maskot Ciko, kartu formulir) mengikuti situs referensi.

- **Keluarga**: anggota keluarga, peran, kontak darurat, Sandi Keluarga dengan pengingat rotasi 6/12 bulan, Pendamping, Mode Lansia.
- **Verifikasi**: alur 3 langkah (pilih orang, Sandi Keluarga, kanal lain) dengan tiga status hasil. Simulasi, tidak ada pesan terkirim.
- **Cek Pesan**: tempel pesan, izin eksplisit, angka panjang disamarkan, tanda bahaya dijelaskan per poin.
- **Bantuan** (Pusat Bantuan): Lapor Satu Ketukan sebagai tiket bukti 3 tahap (Ceritakan, Tinjau, Kirim) dengan meteran kelengkapan, "Jam Emas" untuk langkah setelah terlanjur transfer, peta alur interaktif, Uji Kewaspadaan (5 skenario), edukasi singkat, FAQ.
- **Beranda** menampilkan Keluarga terhubung dan Tips harian (Tabel 4), selain landing page.

## Maskot Ciko

Ketuk Ciko di kanan bawah untuk membuka dua pilihan:

- **Lihat Panduan**: tur 6 langkah dengan sorotan pada bagian halaman (Esc untuk keluar, panah kiri/kanan untuk berpindah).
- **Tanya Ciko**: chat. Jawaban berasal dari basis kata kunci di `ciko/knowledge.ts` dan diproses di peramban.
  Jika pengguna menempelkan pesan yang mengandung tanda bahaya, Ciko menjelaskannya per poin memakai aturan yang sama dengan demo Cek Pesan.

Ganti nama maskot lewat `NAME` di `src/ciko/mascot.ts`. Tombol JEDA (Mode Tenang) dipindah ke kiri bawah agar tidak bertabrakan.

## Catatan

- Warna mengikuti design system pada proposal: teal `#0F5C63`, hijau `#1B7F4B`,
  kuning tua `#B45309`, merah `#B3261E`, teks `#1B2A2E`.
- Demo "Cek Pesan" hanya mencocokkan pola kata di peramban dan **tidak mengirim data ke server**.
  Versi aplikasi direncanakan memakai model bahasa, dan hasilnya tetap berupa penjelasan, bukan vonis.
- Tombol Masuk dan beberapa tautan footer masih placeholder untuk tahap berikutnya.
- Angka pada bagian Komunitas berasal dari pemberitaan data IASC (OJK) 2026; periksa sumber resmi
  sebelum dipublikasikan.

## Sinkron dengan proposal (v6)

- Warna latar `#F2F8F7` mengikuti Tabel 17. Peta struktur informasi, user flow, dan wireframe pada `public/docs/` identik dengan Gambar 10, 11, dan 12.
- Tambahan khas web (tidak ada di Figma): Suara Pemandu, maskot Ciko, dan kolom Cek Pesan di Beranda. Semuanya pelengkap dan tidak mengubah alur proposal.
- `src/sections.ts` (salinan lama yang membuat `npm run build` gagal) sudah dihapus.
