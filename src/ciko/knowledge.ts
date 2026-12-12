import { NAME } from './mascot';

// Basis jawaban untuk chat Ciko. Isinya diambil dari konsep JEDA pada proposal
// dan konten halaman ini. Pencocokan memakai kata kunci di peramban (tanpa server).
export type Topic = {
  id: string;
  test: RegExp;
  text: string[];
  // Tombol di bawah jawaban. act: nama dialog (sandi, lapor, pendamping, quiz, calm),
  // "#id" untuk menggulir ke bagian Beranda, "/halaman" untuk membuka halaman, atau "tour" untuk memulai panduan.
  link?: { label: string; act: string };
  next: string[];
};

export const STARTERS = [
  'Apa itu JEDA?',
  'Ada telepon mendesak, apa yang harus saya lakukan?',
  'Apa itu Sandi Keluarga?',
  'Sudah terlanjur transfer, bagaimana?',
];

export const FALLBACK: Topic = {
  id: 'fallback',
  test: /$^/,
  text: [
    `Maaf, ${NAME} belum paham pertanyaan itu. ${NAME} paling bisa membantu soal Mode Tenang, Sandi Keluarga, verifikasi silang, cek pesan, dan cara melapor.`,
    'Kamu juga bisa menempelkan pesan yang bikin ragu, nanti kutunjukkan tanda bahayanya.',
  ],
  next: ['Apa itu JEDA?', 'Apa itu Sandi Keluarga?', 'Bagaimana cara melapor?'],
};

export const GREETING: Topic = {
  id: 'greeting',
  test: /$^/,
  text: [
    `Halo, aku ${NAME}, pemandu JEDA. Aku bisa menjelaskan cara berhenti sejenak sebelum transfer dan memeriksa lewat jalur lain.`,
    'Tanyakan apa saja, atau tempel pesan yang bikin ragu.',
  ],
  next: STARTERS,
};

export const TOPICS: Topic[] = [
  {
    id: 'terima-kasih',
    test: /terima ?kasih|makasih|thanks|thank you/,
    text: [`Sama-sama. Kalau ada telepon atau pesan yang bikin ragu, ingat: berhenti sejenak dulu, baru putuskan.`],
    next: ['Apa itu Mode Tenang?', 'Apa itu Sandi Keluarga?'],
  },
  {
    id: 'terlanjur',
    test: /terlanjur|sudah (sempat )?(transfer|kirim|bayar)|kena tipu|tertipu|jadi korban|korban penipuan/,
    text: [
      'Tarik napas dulu. Penipu memang sengaja membuat korbannya panik, jadi ini bukan salahmu. Yang penting sekarang bergerak cepat:',
      '1. Hubungi bank atau penyedia dompet digitalmu untuk melaporkan transaksinya.\n2. Simpan bukti: tangkapan layar, nomor penelepon, waktu, dan isi permintaan.\n3. Lapor ke Indonesia Anti-Scam Centre (iasc.ojk.go.id).',
      'Makin cepat laporan masuk, makin besar peluang dana bisa diselamatkan.',
    ],
    link: { label: 'Buka halaman Bantuan', act: '/bantuan' },
    next: ['Bagaimana cara melapor?', 'Apa itu Sandi Keluarga?'],
  },
  {
    id: 'deepfake',
    test: /deepfake|deep fake|suara (palsu|tiruan|mirip|ai)|video palsu|bedakan|membedakan|mendeteksi|deteksi|asli atau (ai|palsu)/,
    text: [
      'Tidak, dan JEDA memang tidak menjanjikannya. Suara dan video tiruan makin meyakinkan, jadi menilai dari suara itu rapuh.',
      'Yang diperiksa adalah pengetahuan bersama keluarga lewat Sandi Keluarga dan jalur komunikasi lain. Cara ini tetap bekerja walaupun tiruannya makin canggih.',
    ],
    link: { label: 'Baca tanya jawab', act: '#faq' },
    next: ['Apa itu Sandi Keluarga?', 'Bagaimana verifikasi silang?'],
  },
  {
    id: 'sandi',
    test: /sandi|kata rahasia|pertanyaan rahasia|password keluarga/,
    text: [
      'Sandi Keluarga adalah pertanyaan atau kata rahasia yang hanya diketahui keluargamu, misalnya “nama kucing pertama kita”. Penelepon yang mengaku anggota keluarga harus bisa menjawabnya.',
      'Sepakati saat bertemu langsung, siapkan lebih dari satu, dan ganti berkala. Jangan sebutkan jawabannya sendiri di telepon.',
    ],
    link: { label: 'Baca panduan Sandi Keluarga', act: 'sandi' },
    next: ['Bagaimana verifikasi silang?', 'Ada telepon mendesak, apa yang harus saya lakukan?'],
  },
  {
    id: 'silang',
    test: /verifikasi silang|silang|kanal lain|jalur lain|out.?of.?band|tantangan/,
    text: [
      'Verifikasi silang berarti memastikan orangnya lewat jalur yang berbeda dari panggilan yang sedang berlangsung. JEDA mengirim tantangan ke ponsel anggota keluarga yang asli.',
      'Kalau ia menjawab “bukan saya”, berarti itu penipuan. Kamu tidak perlu menilai suara, cukup menunggu jawaban dari jalur lain.',
    ],
    link: { label: 'Coba verifikasi', act: '/verifikasi' },
    next: ['Apa itu Sandi Keluarga?', 'Apa saja tiga status hasilnya?'],
  },
  {
    id: 'tenang',
    test: /mode tenang|tombol jeda|hitung mundur|60 detik|napas|panik|tenang/,
    text: [
      'Mode Tenang dibuka dengan tombol JEDA. Layar berubah menjadi tenang: napas visual, hitung mundur 60 detik, dan satu kalimat besar “Tenang. Belum perlu transfer apa pun.”',
      'Di dalamnya ada tiga langkah: tutup atau tahan telepon, tanyakan Sandi Keluarga, lalu hubungi lewat kanal lain.',
    ],
    link: { label: 'Coba Mode Tenang', act: 'calm' },
    next: ['Apa itu Sandi Keluarga?', 'Apa saja tiga status hasilnya?'],
  },
  {
    id: 'mendesak',
    test: /(telepon|telpon|panggilan|dihubungi|pesan).*(mendesak|minta|transfer|uang|darurat)|mendesak|apa yang harus|harus (saya |aku )?(apa|bagaimana)|langkah pertama|dapat telepon|ada telepon/,
    text: [
      'Tenang. Belum perlu transfer apa pun. Desakan waktu justru ciri penipuan, jadi beri dirimu waktu:',
      '1. Tutup atau tahan telepon.\n2. Tanyakan Sandi Keluarga.\n3. Hubungi orangnya lewat kanal lain, misalnya nomor lama di kontakmu atau anggota keluarga lain.',
    ],
    link: { label: 'Coba Mode Tenang', act: 'calm' },
    next: ['Apa itu Sandi Keluarga?', 'Sudah terlanjur transfer, bagaimana?', 'Bagaimana verifikasi silang?'],
  },
  {
    id: 'cek-pesan',
    test: /cek pesan|periksa pesan|tempel|tanda bahaya|penjelas risiko|analisis pesan/,
    text: [
      'Cek Pesan menunjukkan tanda bahaya pada pesan, misalnya tekanan waktu, permintaan ke rekening baru, atau larangan menghubungi orang lain. Tiap tanda disertai alasan dan cara memeriksanya.',
      `Kamu bisa langsung menempelkan pesannya di sini, atau memakai halaman Cek Pesan. Hasilnya penjelasan, bukan vonis.`,
    ],
    link: { label: 'Buka halaman Cek Pesan', act: '/cek-pesan' },
    next: ['Apakah JEDA memakai AI?', 'Bagaimana dengan data pesan saya?'],
  },
  {
    id: 'lapor',
    test: /lapor|melapor|pelaporan|iasc|ojk/,
    text: [
      'Lapor Satu Ketukan menyusun ringkasan bukti otomatis (waktu, nomor, isi permintaan). Kamu meninjaunya dulu, lalu laporan diarahkan ke kanal resmi seperti Indonesia Anti-Scam Centre (iasc.ojk.go.id).',
      'Pelaporan yang cepat penting, karena laporan yang terlambat memperkecil peluang dana diselamatkan.',
    ],
    link: { label: 'Buka halaman Bantuan', act: '/bantuan' },
    next: ['Sudah terlanjur transfer, bagaimana?', 'Apa itu Sandi Keluarga?'],
  },
  {
    id: 'status',
    test: /status|terverifikasi|belum bisa dipastikan|hasil verifikasi/,
    text: [
      'Hasil verifikasi selalu satu dari tiga status:',
      '• Terverifikasi: orang itu sudah dipastikan lewat jalur lain, tapi tetap periksa nominal dan rekening.\n• Belum bisa dipastikan: jangan transfer dulu, ulangi verifikasi atau hubungi anggota keluarga lain.\n• Tidak terverifikasi: jangan transfer, lalu lapor dengan satu ketukan.',
    ],
    link: { label: 'Coba verifikasi', act: '/verifikasi' },
    next: ['Bagaimana verifikasi silang?', 'Bagaimana cara melapor?'],
  },
  {
    id: 'pendamping',
    test: /pendamping|lansia|orang ?tua|ortu|kakek|nenek|cucu|keluarga saya/,
    text: [
      'Mode Lansia memakai teks dan tombol ekstra besar, bahasa sangat sederhana, dan suara pemandu untuk orang tua.',
      'Pendamping adalah anak atau cucu yang membantu mengatur dari jauh, misalnya Sandi Keluarga. Pendamping hanya menerima status, bukan isi pesan atau panggilan.',
    ],
    link: { label: 'Baca Mode Lansia dan Pendamping', act: 'pendamping' },
    next: ['Apa itu Sandi Keluarga?', 'Bagaimana dengan data pesan saya?'],
  },
  {
    id: 'privasi',
    test: /privasi|data|rekam|sadap|menyadap|aman|izin|disimpan|server/,
    text: [
      'JEDA tidak merekam dan tidak menyadap panggilan telepon. Aplikasi hanya memandu langkahmu.',
      'Pada rancangan, pesan baru dianalisis setelah kamu memberi izin, data sensitif seperti nomor rekening dan OTP disamarkan. Pada demo di halaman ini, semuanya diproses di peramban dan tidak dikirim ke server.',
    ],
    link: { label: 'Baca tanya jawab', act: '#faq' },
    next: ['Apakah JEDA memakai AI?', 'Apakah JEDA sudah bisa diunduh?'],
  },
  {
    id: 'ai',
    test: /\bai\b|vonis|kecerdasan|model bahasa|akurat|penjelas/,
    text: [
      'AI di JEDA berperan sebagai penjelas, bukan hakim. Ia tidak berkata “ini pasti penipuan”, melainkan “ada tiga tanda yang patut dicurigai, ini cara memeriksanya”.',
      'Kalau bukti kurang, hasilnya “Belum bisa dipastikan, jangan transfer dulu”. Keputusan akhir selalu di tanganmu. Demo di halaman ini hanya mencocokkan pola kata, belum memakai model bahasa.',
    ],
    link: { label: 'Baca tanya jawab', act: '#faq' },
    next: ['Apakah JEDA bisa mendeteksi deepfake?', 'Bagaimana dengan data pesan saya?'],
  },
  {
    id: 'latihan',
    test: /latihan|kuis|simulasi|uji kewaspadaan|belajar/,
    text: ['Uji Kewaspadaan adalah latihan singkat berisi situasi telepon penipuan palsu, supaya keluarga terbiasa berhenti sejenak sebelum kejadian sungguhan.'],
    link: { label: 'Mulai Uji Kewaspadaan', act: 'quiz' },
    next: ['Apa itu Mode Tenang?', 'Apa itu Sandi Keluarga?'],
  },
  {
    id: 'unduh',
    test: /unduh|download|play ?store|app ?store|install|pasang|harga|gratis|berbayar|rilis/,
    text: ['Belum. JEDA saat ini adalah rancangan prototipe untuk National UI/UX Design Competition IGNITE 2026, dan halaman ini adalah landing page awalnya.'],
    link: { label: 'Baca tanya jawab', act: '#faq' },
    next: ['Apa itu JEDA?', 'Apa itu Mode Tenang?'],
  },
  {
    id: 'panduan',
    test: /panduan|\btur\b|cara pakai|cara menggunakan|cara kerja|petunjuk|bantuan/,
    text: ['Ada tur singkat 6 langkah yang menunjukkan bagian-bagian penting halaman ini. Mau lihat sekarang?'],
    link: { label: 'Mulai tur panduan', act: 'tour' },
    next: ['Apa itu JEDA?', 'Apa itu Mode Tenang?'],
  },
  {
    id: 'jeda',
    test: /jeda|apa ini|tentang|fungsi|manfaat|fitur/,
    text: [
      'JEDA membantu keluargamu berhenti sejenak saat ada telepon atau pesan mendesak yang meminta transfer, terutama yang memakai suara atau video tiruan AI.',
      'JEDA tidak menilai suara. Ia memperlambatmu lewat antarmuka yang tenang, memandumu memeriksa lewat jalur lain, dan memakai AI hanya untuk menjelaskan tanda bahaya.',
    ],
    link: { label: 'Lihat fitur JEDA', act: '#fitur' },
    next: ['Apa itu Mode Tenang?', 'Apa itu Sandi Keluarga?', 'Apakah JEDA bisa mendeteksi deepfake?'],
  },
];

export const GREETING_RE = /^(halo|hai|hi|hello|hey|selamat (pagi|siang|sore|malam)|permisi|assalamualaikum)\b/;

export function findTopic(text: string): Topic | null {
  const t = text.toLowerCase();
  return TOPICS.find((topic) => topic.test.test(t)) ?? null;
}
