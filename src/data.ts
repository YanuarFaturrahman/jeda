export type NavItem = { id: string; label: string; href: string };

// Menu mengikuti Tabel 4 pada proposal (Menu Utama JEDA). "Pusat Bantuan" dipendekkan menjadi "Bantuan".
// Beranda tetap berupa landing page; empat menu lainnya adalah halaman sendiri (#/nama).
export const NAV: NavItem[] = [
  { id: 'beranda', label: 'Beranda', href: '#beranda' },
  { id: 'keluarga', label: 'Keluarga', href: '#/keluarga' },
  { id: 'verifikasi', label: 'Verifikasi', href: '#/verifikasi' },
  { id: 'cek-pesan', label: 'Cek Pesan', href: '#/cek-pesan' },
  { id: 'bantuan', label: 'Bantuan', href: '#/bantuan' },
];

export type Feature = {
  title: string;
  text: string;
  tone: 'teal' | 'amber' | 'green' | 'slate' | 'red' | 'sand';
  icon: 'pause' | 'key' | 'swap' | 'message' | 'flag' | 'heart';
  cta: string;
  target: string;
};

export const FEATURES: Feature[] = [
  {
    title: 'Tombol JEDA',
    text: 'Satu tombol besar yang membuka Mode Tenang: napas visual, hitung mundur 60 detik, dan satu aksi per layar.',
    tone: 'teal', icon: 'pause', cta: 'Coba Mode Tenang', target: 'calm',
  },
  {
    title: 'Sandi Keluarga',
    text: 'Pertanyaan rahasia yang hanya diketahui keluarga, bisa dirotasi berkala. Penelepon harus mampu menjawabnya.',
    tone: 'amber', icon: 'key', cta: 'Atur Sandi Keluarga', target: '#/keluarga',
  },
  {
    title: 'Verifikasi Silang',
    text: 'Tantangan dikirim ke ponsel anggota keluarga yang asli lewat kanal lain, bukan lewat panggilan yang sedang berjalan.',
    tone: 'green', icon: 'swap', cta: 'Coba verifikasi', target: '#/verifikasi',
  },
  {
    title: 'Cek Pesan',
    text: 'Tempel pesan mencurigakan, lalu baca tanda bahayanya per poin dengan bahasa awam. Penjelasan, bukan vonis.',
    tone: 'slate', icon: 'message', cta: 'Buka Cek Pesan', target: '#/cek-pesan',
  },
  {
    title: 'Lapor Satu Ketukan',
    text: 'Ringkasan bukti tersusun otomatis (waktu, nomor, isi permintaan) lalu diarahkan ke kanal pelaporan resmi.',
    tone: 'red', icon: 'flag', cta: 'Buka Pusat Bantuan', target: '#/bantuan',
  },
  {
    title: 'Mode Lansia dan Pendamping',
    text: 'Teks dan tombol ekstra besar, suara pemandu, dan Pendamping yang bisa membantu mengatur dari jauh.',
    tone: 'sand', icon: 'heart', cta: 'Atur di Keluarga', target: '#/keluarga',
  },
];

export const STEPS = [
  { n: '01', title: 'Tutup atau tahan telepon', text: 'Tidak perlu menjawab desakan. Tekan JEDA, tarik napas, dan biarkan hitung mundur 60 detik berjalan.', icon: 'phoneOff' as const },
  { n: '02', title: 'Tanyakan Sandi Keluarga', text: 'Ajukan pertanyaan rahasia yang disepakati bersama. Penelepon yang asli akan tahu jawabannya.', icon: 'key' as const },
  { n: '03', title: 'Hubungi lewat kanal lain', text: 'JEDA mengirim tantangan ke ponsel anggota keluarga yang asli. Jawabannya muncul sebagai satu dari tiga status.', icon: 'swap' as const },
];

export const STATUSES = [
  { tone: 'green', icon: 'check', title: 'Terverifikasi', text: 'Orang ini sudah dipastikan lewat jalur lain. Tetap periksa nominal dan rekening.' },
  { tone: 'amber', icon: 'alert', title: 'Belum bisa dipastikan', text: 'Jangan transfer dulu. Ulangi verifikasi atau hubungi anggota keluarga lain.' },
  { tone: 'red', icon: 'x', title: 'Tidak terverifikasi', text: 'Orang ini tidak lolos pemeriksaan. Jangan transfer, lalu lapor dengan satu ketukan.' },
] as const;

export const STATS = [
  { value: '637.055', label: 'laporan penipuan masuk ke Indonesia Anti-Scam Centre, November 2024 hingga Juni 2026' },
  { value: 'Rp9,1 triliun', label: 'kerugian yang dilaporkan hingga 14 Januari 2026' },
  { value: '47.269', label: 'laporan bermodus fake call, yaitu pelaku yang mengaku sebagai pihak tertentu' },
];

export const FAQS = [
  { q: 'Apakah JEDA bisa mendeteksi suara atau video deepfake?', a: 'Tidak, dan JEDA memang tidak menjanjikannya. Verifikasi utama memakai Sandi Keluarga dan kanal lain, bukan analisis suara. Karena itu cara ini tetap bekerja walaupun tiruan suara makin meyakinkan.' },
  { q: 'Apakah AI akan menyatakan pesan saya penipuan?', a: 'Tidak. AI hanya menjelaskan tanda bahaya per poin beserta alasan dan cara memeriksanya. Jika bukti kurang, hasilnya “Belum bisa dipastikan, jangan transfer dulu”. Keputusan akhir selalu di tanganmu.' },
  { q: 'Apakah JEDA merekam atau menyadap panggilan?', a: 'Tidak. Rancangan JEDA tidak merekam maupun menyadap percakapan telepon. Aplikasi hanya memandu langkahmu.' },
  { q: 'Bagaimana dengan data pesan yang saya tempel?', a: 'Dalam rancangan, pesan baru dianalisis setelah kamu memberi izin eksplisit, data sensitif seperti nomor rekening dan kode OTP disamarkan, dan data diproses seminimal mungkin. Pada demo di halaman ini, pesanmu hanya diproses di peramban dan tidak dikirim ke server.' },
  { q: 'Apa itu Sandi Keluarga?', a: 'Pertanyaan atau kata rahasia yang disepakati keluarga, misalnya “nama kucing pertama kita”. Sebaiknya diganti berkala, misalnya setiap 6 sampai 12 bulan, dan jangan dibagikan lewat pesan.' },
  { q: 'Untuk siapa Mode Lansia dan Pendamping?', a: 'Mode Lansia memakai teks dan tombol ekstra besar dengan suara pemandu untuk orang tua. Pendamping adalah anak atau cucu yang membantu mengatur dari jauh dan hanya menerima status, bukan isi pesan atau panggilan.' },
  { q: 'Apakah JEDA sudah bisa diunduh?', a: 'Belum. JEDA saat ini adalah rancangan prototipe untuk National UI/UX Design Competition IGNITE 2026. Halaman ini adalah landing page awalnya.' },
];

export const SANDI_TIPS = [
  'Pilih hal yang hanya diketahui keluarga, bukan yang ada di media sosial. Contoh: “nama kucing pertama kita”.',
  'Sepakati langsung saat berkumpul, jangan lewat chat atau grup yang bisa dibaca orang lain.',
  'Ganti secara berkala, misalnya setiap 6 sampai 12 bulan, atau segera setelah ada yang curiga bocor.',
  'Siapkan lebih dari satu pertanyaan, supaya tidak mudah ditebak jika satu pertanyaan sudah dipakai.',
  'Jangan menyebutkan jawabannya sendiri di telepon. Biarkan penelepon yang menjawab.',
];

export const LAPOR_STEPS = [
  'Jika hasil verifikasi “Tidak terverifikasi”, tombol Lapor Satu Ketukan muncul.',
  'JEDA menyusun ringkasan bukti: waktu, nomor penelepon, dan isi permintaan.',
  'Kamu meninjau ringkasan tersebut sebelum mengirim.',
  'Laporan diarahkan ke kanal resmi, misalnya Indonesia Anti-Scam Centre (iasc.ojk.go.id).',
  'Jika sudah terlanjur transfer, panduan khusus mengarahkanmu untuk segera menghubungi bank dan menyimpan bukti.',
];

export const PENDAMPING_POINTS = [
  'Anak atau cucu menyiapkan JEDA di ponsel orang tua dan mengatur Sandi Keluarga dari jauh.',
  'Pendamping menerima notifikasi prioritas saat ada tantangan verifikasi, termasuk saat ponsel dalam mode senyap.',
  'Pendamping hanya menerima status. Isi pesan dan panggilan tidak dapat dibaca.',
  'Orang tua memakai Mode Lansia: teks dan tombol ekstra besar, bahasa sangat sederhana, dan suara pemandu.',
];

export type QuizScene = { kind: 'call' | 'chat'; from: string; line: string };
export type QuizQ = { q: string; scene: QuizScene; options: string[]; answer: number; why: string };
// Opsi pertama-ke-terakhir diacak saat dimainkan; `answer` menunjuk indeks jawaban benar pada urutan di sini.
export const QUIZ: QuizQ[] = [
  {
    scene: { kind: 'call', from: 'Nomor tidak dikenal', line: '“Bu, aku kecelakaan! Cepat transfer ke rekening ini, sekarang!”' },
    q: 'Telepon bersuara mirip anakmu bilang kecelakaan dan minta transfer sekarang ke rekening baru. Langkah pertama yang paling tepat?',
    options: ['Transfer dulu, tanyakan belakangan', 'Tahan atau tutup telepon, lalu verifikasi lewat jalur lain', 'Minta dia mengirim foto kejadian'],
    answer: 1,
    why: 'Desakan waktu adalah senjata penipu. Berhenti sejenak dan cek lewat kanal berbeda memberi waktumu berpikir.',
  },
  {
    scene: { kind: 'call', from: 'Anak (nomor berbeda)', line: '“Ma, ini aku, Dimas. Mama kan biasa manggil aku Mas Dim.”' },
    q: 'Suaranya persis anakmu dan ia tahu nama panggilanmu. Apakah itu cukup untuk percaya?',
    options: ['Cukup, suaranya sama', 'Tidak cukup. Suara bisa ditiru, jadi tanyakan Sandi Keluarga'],
    answer: 1,
    why: 'Suara dan nama panggilan bisa ditiru atau dicari dari media sosial. Pengetahuan bersama keluarga lebih sulit ditebak.',
  },
  {
    scene: { kind: 'chat', from: 'Nomor tidak dikenal', line: '“Jangan telepon siapa-siapa dulu, ini rahasia.”' },
    q: 'Pesan berbunyi: “Jangan telepon siapa-siapa dulu, ini rahasia.” Itu termasuk…',
    options: ['Tanda bahaya: larangan menghubungi orang lain', 'Hal biasa dalam keadaan darurat'],
    answer: 0,
    why: 'Larangan menghubungi pihak lain membuatmu tidak bisa memverifikasi. Ini salah satu pola yang sering dipakai penipu.',
  },
  {
    scene: { kind: 'chat', from: 'Layanan bank (nomor biasa)', line: '“Demi keamanan akun, sebutkan kode OTP yang baru kami kirim ke ponsel Anda.”' },
    q: 'Seseorang mengaku dari bank dan meminta kode OTP agar akunmu aman. Apa yang kamu lakukan?',
    options: ['Berikan kodenya supaya akun cepat aman', 'Jangan beri kode ke siapa pun, lalu hubungi bank lewat nomor resmi di kartu atau aplikasi', 'Berikan separuh angkanya saja'],
    answer: 1,
    why: 'Kode OTP bersifat rahasia dan tidak untuk dibagikan. Hubungi bank hanya lewat nomor resmi yang kamu cari sendiri.',
  },
  {
    scene: { kind: 'chat', from: 'Nomor baru', line: '“Pah, ini nomor baru Rani. HP lama hilang. Tolong isi pulsa 500 ribu dulu ya, nanti diganti.”' },
    q: 'Nomor baru mengaku anakmu dan minta dikirimi pulsa. Langkah yang tepat?',
    options: ['Langsung kirim, kasihan kalau menunggu', 'Hubungi nomor lama atau anggota keluarga lain untuk memastikan', 'Minta ia mengirim foto selfie'],
    answer: 1,
    why: 'Nomor baru yang minta uang adalah pola yang sangat umum. Foto pun bisa dicuri; pastikan lewat jalur yang sudah kamu kenal.',
  },
];

export type SandiGameQ = { q: string; strong: boolean; why: string };
export const SANDI_GAME: SandiGameQ[] = [
  { q: 'Nama kucing pertama kita', strong: true, why: 'Hanya keluarga yang tahu dan tidak lazim terpampang di media sosial.' },
  { q: 'Tanggal lahirmu', strong: false, why: 'Mudah dicari dari profil, dokumen, atau unggahan ucapan ulang tahun.' },
  { q: 'Makanan yang selalu dimasak nenek', strong: true, why: 'Kenangan pribadi keluarga yang jarang dibahas di tempat umum.' },
  { q: 'Nama anak sulung', strong: false, why: 'Sering tertulis di profil, foto, atau unggahan keluarga.' },
  { q: 'Julukan konyol Ayah yang tak pernah kami unggah', strong: true, why: 'Spesifik, hanya diketahui keluarga, dan tidak bisa dicari di internet.' },
];

export type Rule = { id: string; label: string; pattern: RegExp; why: string; check: string };
// Aturan pola kata untuk demo di peramban. Versi aplikasi memakai model bahasa.
export const RULES: Rule[] = [
  { id: 'waktu', label: 'Tekanan waktu', pattern: /\b(sekarang|segera|cepat|buruan|detik ini|secepatnya|jangan lama|urgent|mendesak|hari ini juga)\b/i,
    why: 'Penipu sengaja menciptakan urgensi agar kamu tidak sempat berpikir.', check: 'Berhenti sejenak. Tidak ada keadaan darurat sungguhan yang tidak bisa menunggu beberapa menit untuk diperiksa.' },
  { id: 'rekening', label: 'Permintaan transfer atau rekening baru', pattern: /\b(transfer|kirim(kan)? uang|rekening|no\.? ?rek|nomor rekening|e-?wallet|dana|ovo|gopay|shopeepay)\b/i,
    why: 'Permintaan uang ke rekening yang belum pernah kamu kenal adalah pola yang sangat umum.', check: 'Pastikan nama pemilik rekening dan hubungannya, lewat jalur lain yang kamu percaya.' },
  { id: 'larangan', label: 'Larangan menghubungi orang lain', pattern: /\b(jangan (telepon|telpon|hubungi|bilang|kasih tahu|cerita)|rahasia(kan)?|diam[- ]diam)\b/i,
    why: 'Larangan ini membuatmu tidak bisa memverifikasi lewat orang lain.', check: 'Justru hubungi anggota keluarga lain atau orang yang bersangkutan lewat kanal berbeda.' },
  { id: 'darurat', label: 'Klaim keadaan darurat', pattern: /\b(kecelakaan|rumah sakit|ditangkap|polisi|darurat|diculik|penculik|operasi|ditahan|tabrakan|sakit parah)\b/i,
    why: 'Cerita genting dipakai untuk memicu panik dan menekan rasionalitas.', check: 'Hubungi pihak berwenang atau rumah sakit yang disebut lewat nomor resmi, bukan nomor yang diberikan penelepon.' },
  { id: 'identitas', label: 'Nomor atau identitas baru', pattern: /\b(nomor baru|ganti nomor|hp (rusak|hilang)|ponsel (rusak|hilang)|nomor lama|ini (nomor|wa) (aku|saya) yang baru)\b/i,
    why: 'Penipu sering mengaku memakai nomor baru agar kamu tidak membandingkan dengan nomor yang tersimpan.', check: 'Hubungi nomor lama yang tersimpan di kontakmu atau tanyakan Sandi Keluarga.' },
  { id: 'kode', label: 'Permintaan kode atau data pribadi', pattern: /\b(otp|kode (verifikasi|rahasia)|pin|password|kata sandi|cvv|nik|ktp)\b/i,
    why: 'Kode OTP, PIN, dan kata sandi tidak boleh dibagikan kepada siapa pun.', check: 'Jangan berikan. Pihak resmi tidak akan meminta kode tersebut lewat telepon atau pesan.' },
  { id: 'hadiah', label: 'Pulsa, voucher, atau hadiah', pattern: /\b(pulsa|voucher|gift ?card|hadiah|undian|menang|top ?up)\b/i,
    why: 'Pulsa dan voucher sulit dilacak, sehingga sering diminta penipu.', check: 'Tanyakan alasannya lewat jalur lain sebelum mengirim apa pun.' },
];

export const SAMPLE_MESSAGE =
  'Ma, aku kecelakaan, HP-ku rusak jadi ini nomor baru. Tolong transfer 5 juta sekarang ke rekening temanku, jangan telepon siapa-siapa dulu ya.';

// Versi ringkas dan berurutan dari SANDI_TIPS untuk panel interaktif di halaman Keluarga.
// Isi `body` sama dengan SANDI_TIPS di atas; judul dan contoh hanya membantu membaca per satu langkah.
export type SandiTip = { title: string; short: string; body: string; good: string; bad: string; action?: 'rotasi' | 'sandi' };
export const SANDI_TIP_STEPS: SandiTip[] = [
  { title: 'Hal yang hanya keluarga tahu', short: 'Bukan yang ada di media sosial', body: SANDI_TIPS[0], good: 'Nama kucing pertama kita', bad: 'Tanggal lahir atau nama anak yang terpampang di profil', action: 'sandi' },
  { title: 'Sepakati langsung', short: 'Saat berkumpul, bukan lewat chat', body: SANDI_TIPS[1], good: 'Dibisikkan saat makan malam bersama', bad: 'Dikirim lewat grup keluarga di aplikasi chat' },
  { title: 'Ganti secara berkala', short: 'Setiap 6 sampai 12 bulan', body: SANDI_TIPS[2], good: 'Diganti tiap 6 sampai 12 bulan, atau segera jika curiga bocor', bad: 'Dipakai bertahun-tahun tanpa pernah diganti', action: 'rotasi' },
  { title: 'Siapkan lebih dari satu', short: 'Cadangan jika ada yang sudah terpakai', body: SANDI_TIPS[3], good: 'Tiga pertanyaan berbeda, dipakai bergantian', bad: 'Satu pertanyaan untuk semua situasi', action: 'sandi' },
  { title: 'Biarkan penelepon yang menjawab', short: 'Jangan sebut jawabannya sendiri', body: SANDI_TIPS[4], good: '“Coba sebutkan nama kucing pertama kita.”', bad: '“Jawabannya Mochi, kan?”' },
];

export const MODE_LANSIA_FEATURES = ['Teks ekstra besar', 'Tombol lebih lebar', 'Bahasa sangat sederhana', 'Suara pemandu'];
export const MODE_LANSIA_VOICE = 'Halo. Ada telepon yang meminta uang? Tahan dulu. Tanyakan Sandi Keluarga kepada penelepon.';

// Tips harian di Beranda (Tabel 4 proposal). Satu tips ditampilkan per hari, berganti berurutan.
export const DAILY_TIPS = [
  'Penipu sering berkata “jangan telepon siapa-siapa”. Itu tanda bahaya.',
  'Suara yang mirip anakmu belum tentu anakmu. Tanyakan Sandi Keluarga.',
  'Desakan “transfer sekarang” adalah alasan untuk berhenti sejenak, bukan bergegas.',
  'Kode OTP dan PIN tidak pernah diminta pihak resmi lewat telepon atau pesan.',
  'Nomor baru yang mengaku keluarga? Hubungi nomor lama atau anggota keluarga lain.',
  'Ganti Sandi Keluarga setiap 6 sampai 12 bulan, atau segera jika ada yang curiga bocor.',
  'Sudah terlanjur transfer? Hubungi bank lewat nomor resmi, lalu lapor secepatnya.',
];
