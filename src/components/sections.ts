import { FAQS, FEATURES, NAV, STATS, STATUSES, STEPS } from '../data';
import { duo, icons } from '../icons';

const logoMark = `
<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <rect width="48" height="48" rx="13" fill="#0F5C63"/>
  <circle cx="24" cy="24" r="15" fill="none" stroke="#8FD3CF" stroke-width="2" stroke-dasharray="3 4"/>
  <rect x="17.5" y="14" width="5" height="20" rx="2.5" fill="#fff"/>
  <rect x="25.5" y="14" width="5" height="20" rx="2.5" fill="#fff"/>
</svg>`;

export const header = (): string => `
<header class="nav-wrap">
  <nav class="nav" aria-label="Navigasi utama">
    <a class="brand" href="#beranda" aria-label="JEDA, ke beranda">
      ${logoMark}
      <span class="brand-text">JE<span>DA</span></span>
    </a>
    <ul class="nav-links" id="nav-links">
      ${NAV.map((n) => `<li><a href="${n.href}" data-nav="${n.id}">${n.label}</a></li>`).join('')}
    </ul>
    <div class="nav-actions">
      <button class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="nav-links">
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="nav-progress" aria-hidden="true"><i id="nav-progress"></i></div>
  </nav>
</header>`;

export const hero = (): string => `
<section class="hero section-anchor" id="beranda" aria-labelledby="hero-title">
  <div class="hero-bgword" aria-hidden="true">JEDA</div>
  <div class="hero-grid">
    <div class="hero-left">
      <h1 id="hero-title">Tenang dulu,<br /><span class="accent">baru transfer.</span></h1>
      <p class="hero-sub">
        Dapat telepon mendesak dengan suara mirip anak atau atasan?
        <strong>Berhenti sejenak.</strong> Cek pesannya, tanyakan Sandi Keluarga,
        dan pastikan lewat jalur lain.
      </p>
    </div>

    <div class="hero-visual" aria-hidden="true">
      <div class="halo"></div>
      <div class="phone">
        <div class="phone-notch"></div>
        <div class="phone-screen">
          <span class="phone-tag">Mode Tenang</span>
          <div class="breath">
            <span class="breath-ring r1"></span>
            <span class="breath-ring r2"></span>
            <span class="breath-core"><b id="phone-count">60</b><small>detik</small></span>
          </div>
          <p class="phone-line">Tenang. Belum perlu transfer apa pun.</p>
          <div class="phone-steps">
            <span class="dot on"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </div>
      </div>
    </div>

    <aside class="hero-right">
      <span class="chip">${icons.sparkle(16)} LANGKAH LEBIH TENANG</span>
      <h2>Kenali tandanya.<br /><span class="accent">Pahami alasannya.</span></h2>
      <p>Temukan tanda bahaya pada pesan dan baca alasannya dengan bahasa sederhana, tanpa vonis.</p>
    </aside>
  </div>

  <form class="checker" id="checker" novalidate>
    <label class="checker-label" for="msg">Pesan atau transkrip yang mencurigakan <span class="req" aria-hidden="true">*</span></label>
    <div class="checker-bar">
      <span class="checker-ico">${icons.message(22)}</span>
      <textarea id="msg" name="msg" rows="1" placeholder="Tempel pesan yang bikin ragu…" aria-describedby="checker-note" required></textarea>
      <button class="btn btn-ghost" type="button" id="sample-btn">Coba contoh</button>
      <button class="btn-round" type="submit" aria-label="Periksa pesan">${icons.arrowRight(22)}</button>
    </div>
    <p class="checker-note" id="checker-note">Demo ini berjalan di peramban dan tidak mengirim pesanmu ke server.</p>
    <p class="checker-note"><strong>Hasilnya penjelasan tanda bahaya, bukan vonis.</strong> Keputusan tetap di tanganmu.</p>
    <div class="result" id="result" aria-live="polite"></div>
  </form>
</section>`;

// Panel pratinjau kecil di tiap kartu fitur. Hanya ilustrasi, bukan komponen fungsional.
const FEATURE_PREVIEW: Record<string, string> = {
  'Tombol JEDA': `
    <div class="fb-panel">
      <div class="fb-panel-top"><span class="fb-tag">${icons.pause(14)} Mode Tenang</span><b class="fb-num">60<small>detik</small></b></div>
      <div class="fb-bar"><i></i></div>
      <div class="fb-pills"><span>Napas visual</span><span>Hitung mundur</span><span>Satu aksi</span></div>
    </div>`,
  'Sandi Keluarga': `
    <div class="fb-panel">
      <small class="fb-cap">Tanyakan kepada penelepon</small>
      <p class="fb-q">Nama kucing pertama kita</p>
      <span class="fb-mask">••••••</span>
    </div>`,
  'Cek Pesan': `
    <div class="fb-panel">
      <small class="fb-cap">Tanda bahaya ditemukan</small>
      <div class="fb-pills"><span>${icons.pause(14)} Tekanan waktu</span><span>${icons.swap(14)} Rekening baru</span><span>${icons.phoneOff(14)} Larangan</span></div>
    </div>`,
  'Lapor Satu Ketukan': `
    <div class="fb-panel fb-rows">
      <div><small>Waktu</small><b>Otomatis</b></div>
      <div><small>Nomor</small><b>08••••90</b></div>
      <div><small>Permintaan</small><b>Transfer Rp5 juta</b></div>
    </div>`,
  'Mode Lansia dan Pendamping': `
    <div class="fb-panel">
      <div class="fb-sizes" aria-hidden="true">
        <span style="font-size:1rem">A</span><span style="font-size:1.5rem">A</span><span style="font-size:2.2rem">A</span>
        <small>Teks dan tombol ekstra besar</small>
      </div>
      <div class="fb-pills"><span>${icons.heart(14)} Suara pemandu</span><span>${icons.users(14)} Pendamping</span></div>
    </div>`,
};

// Urutan tampil: kartu besar, kartu lebar, lalu kartu kecil berpasangan (baris penuh 5+7, 6+6, 6+6).
const ORDERED = [FEATURES[0], FEATURES[2], FEATURES[1], FEATURES[3], FEATURES[4], FEATURES[5]];

const SILANG_STEPS = ['Pilih orang yang mengaku', 'Tanyakan Sandi Keluarga', 'Kirim tantangan ke kanal lain'];

export const features = (): string => `
<section class="section section-anchor" id="fitur" aria-labelledby="fitur-title">
  <div class="container">
    <h2 class="section-title" id="fitur-title">Berhenti sejenak, periksa lewat jalur lain.</h2>
    <p class="section-sub">Dari telepon yang bikin panik sampai laporan satu ketukan. Pilih bantuan yang kamu butuhkan.</p>
    <div class="feature-grid bento">
      ${ORDERED.map((f, i) => {
        const link = `<a class="fb-link" href="${f.target.startsWith('#') ? f.target : '#'}" ${f.target.startsWith('#') ? '' : `data-open="${f.target}"`}>${f.cta} ${icons.arrowUpRight(16)}</a>`;
        const head = `<span class="fb-ico">${duo[f.icon](28)}</span><h3>${f.title}</h3><p>${f.text}</p>`;
        const deco = `<span class="fb-deco" aria-hidden="true">${duo[f.icon](120)}</span>`;
        if (f.title === 'Verifikasi Silang') {
          return `
      <article class="fb fb-wide tone-${f.tone}">
        <div class="fb-col">${head}${link}</div>
        <ol class="fb-steps" aria-label="Tiga langkah verifikasi">
          ${SILANG_STEPS.map((t, k) => `<li class="${k === 0 ? 'on' : ''}"><span>${k + 1}</span>${t}</li>`).join('')}
        </ol>
        ${deco}
      </article>`;
        }
        return `
      <article class="fb ${i === 0 ? 'fb-lead' : 'fb-small'} tone-${f.tone}">
        ${head}
        ${FEATURE_PREVIEW[f.title] ?? ''}
        ${link}
        ${deco}
      </article>`;
      }).join('')}
    </div>
  </div>
</section>`;

// Demo kecil di tiap langkah. Data fiktif, hanya ilustrasi.
const STEP_DEMO: string[] = [
  `
  <div class="hs-win">
    <div class="hs-bar"><i></i><i></i><i></i><b>Mode Tenang</b><span class="hs-chip">Contoh</span></div>
    <div class="hs-body">
      <div class="hs-call">
        <span class="hs-call-ico">${icons.phoneOff(18)}</span>
        <div><small>Panggilan masuk · 0812 •••• 7890</small><p>“Ma, aku kecelakaan. Cepat transfer sekarang!”</p></div>
      </div>
      <div class="hs-calm">
        <div class="hs-ring"><b>60</b><small>detik</small></div>
        <div>
          <p class="hs-breath">Tarik napas… tahan… hembuskan.</p>
          <p class="hs-muted">Desakan adalah tanda bahaya. Kamu boleh menutup telepon.</p>
          <div class="hs-btns"><span class="hs-btn">Tutup telepon</span><span class="hs-btn ghost">Tahan dulu</span></div>
        </div>
      </div>
    </div>
  </div>`,
  `
  <div class="hs-win">
    <div class="hs-bar"><i></i><i></i><i></i><b>Tanya Sandi Keluarga</b><span class="hs-chip">Contoh</span></div>
    <div class="hs-body hs-chat">
      <p class="hs-msg them">Ini aku, Ma. HP-ku rusak, pakai nomor teman.</p>
      <p class="hs-msg me">Kalau begitu jawab dulu: apa nama kucing pertama kita?</p>
      <p class="hs-msg them">Aduh, lupa Ma. Nanti aja, cepat transfer dulu.</p>
      <div class="hs-verdict amber">${icons.alert(18)}<div><b>Jawaban tidak cocok</b><small>Jangan transfer. Lanjutkan ke verifikasi lewat kanal lain.</small></div></div>
    </div>
  </div>`,
  `
  <div class="hs-win">
    <div class="hs-bar"><i></i><i></i><i></i><b>Verifikasi silang</b><span class="hs-chip">Contoh</span></div>
    <div class="hs-body">
      <ul class="hs-checks">
        <li>${icons.check(16)}<div><b>Tantangan dikirim ke nomor asli Dika</b><small>Lewat WhatsApp yang tersimpan di Keluarga</small></div><em>0,4 detik</em></li>
        <li>${icons.check(16)}<div><b>Dika menjawab</b><small>“Aku lagi di kampus, nggak kecelakaan.”</small></div><em>38 detik</em></li>
        <li class="hot">${icons.alert(16)}<div><b>Penelepon tidak terverifikasi</b><small>Nomor penelepon bukan milik Dika</small></div><em>Selesai</em></li>
      </ul>
      <div class="hs-status">${STATUSES.map((st) => `<span class="tone-${st.tone}">${icons[st.icon](14)} ${st.title}</span>`).join('')}</div>
      <div class="hs-btns"><span class="hs-btn red">${icons.flag(16)} Lapor Satu Ketukan</span></div>
    </div>
  </div>`,
];

export const steps = (): string => `
<section class="hs section-anchor" id="cara-kerja" aria-labelledby="cara-title">
  <div class="hs-sticky">
    <div class="container hs-head">
      <div>
        <h2 class="section-title" id="cara-title">Tiga langkah, lebih tenang.</h2>
        <p class="section-sub">Coba lihat contohnya. Semua data di bagian ini fiktif. <a class="hs-skip" href="#status-hasil">Lewati ${icons.arrowRight(16)}</a></p>
      </div>
      <div class="hs-progress" aria-hidden="true"><b class="hs-now">01</b><span><i class="hs-fill"></i></span><b>${String(STEPS.length).padStart(2, '0')}</b></div>
    </div>
    <div class="hs-viewport">
      <ol class="hs-track steps">
        ${STEPS.map(
          (s, i) => `
        <li class="hs-step" data-step="${i}">
          <article class="hs-card">
            <span class="hs-num">${s.n}</span>
            <div class="hs-text">
              <span class="hs-ico">${icons[s.icon](22)}</span>
              <h3>${s.title}</h3>
              <p>${s.text}</p>
            </div>
          </article>
          <div class="hs-demo">${STEP_DEMO[i] ?? ''}</div>
        </li>`,
        ).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="section section-anchor sx" id="status-hasil" aria-labelledby="status-title">
  <div class="container">
    <div class="sx-head">
      <h2 class="section-title" id="status-title">Hasilnya selalu satu dari tiga status.</h2>
      <p class="section-sub">Tak ada istilah rumit. Warna dan satu kata kunci langsung memberi tahu apa yang harus dilakukan.</p>
    </div>
    <div class="grid-3 sx-simple">
      ${STATUSES.map((s) => `
      <div class="status tone-${s.tone}">
        <span class="status-ico">${icons[s.icon](20)}</span>
        <div><b>${s.title}</b><p>${s.text}</p></div>
      </div>`).join('')}
    </div>
    <a class="text-link" href="#beranda">Mulai dari pemeriksaan ${icons.arrowUpRight(16)}</a>
  </div>
</section>`;

/** Dua kartu belajar bersama (Uji Kewaspadaan & Sandi Keluarga); dipakai di Beranda dan Bantuan. */
export const communityCards = (): string => `
    <div class="duo cm-grid">
      <article class="cm cm-quiz">
        <div class="cm-body">
          <span class="cm-eye">${icons.book(18)} Uji Kewaspadaan</span>
          <h3>Kenali polanya, latih instingmu.</h3>
          <p>Latihan simulasi aman lewat kuis singkat, supaya keluarga terbiasa sebelum kejadian sungguhan.</p>
          <ul class="cm-facts"><li>${icons.check(14)} 5 skenario</li><li>${icons.check(14)} Hasil langsung</li><li>${icons.check(14)} Tanpa daftar</li></ul>
          <button class="cm-cta" type="button" data-open="quiz">Mulai latihan ${icons.arrowRight(18)}</button>
        </div>
        <div class="cm-art" aria-hidden="true">
          <div class="cm-call">
            <div class="cm-call-top"><span class="cm-ring">${icons.phoneOff(16)}<i></i></span><div><small>Telepon masuk</small><b>Nomor tidak dikenal</b></div></div>
            <p>“Bu, aku kecelakaan! Cepat transfer sekarang…”</p>
            <div class="cm-picks"><span>A &nbsp;Transfer dulu</span><span class="best">${icons.check(14)} B &nbsp;Tahan dan verifikasi</span></div>
          </div>
        </div>
      </article>
      <article class="cm cm-sandi">
        <div class="cm-body">
          <span class="cm-eye">${icons.users(18)} Keluarga</span>
          <h3>Sepakati sandi, saling menjaga.</h3>
          <p>Atur Sandi Keluarga bersama dan libatkan Pendamping untuk membantu orang tua dari jauh.</p>
          <ul class="cm-facts"><li>${icons.check(14)} 5 saran singkat</li><li>${icons.check(14)} Main “kuat atau lemah?”</li></ul>
          <button class="cm-cta" type="button" data-open="sandi">Lihat panduan ${icons.arrowRight(18)}</button>
        </div>
        <div class="cm-art" aria-hidden="true">
          <div class="cm-stack">
            <div class="cm-pw weak"><span class="cm-pw-ico">${icons.x(14)}</span><div><b>Tanggal lahirmu</b><small>Mudah dicari</small></div><em>Lemah</em></div>
            <div class="cm-pw strong"><span class="cm-pw-ico">${icons.key(16)}</span><div><b>Nama kucing pertama kita</b><small>Jawaban: ••••••</small></div><em>Kuat</em></div>
          </div>
        </div>
      </article>
    </div>`;

export const community = (): string => `
<section class="section section-anchor" id="komunitas" aria-labelledby="kom-title">
  <div class="container">
    <h2 class="section-title" id="kom-title">Belajar bareng, jaga keluarga.</h2>
    <p class="section-sub">Bangun kebiasaan verifikasi bersama. Ada latihan dan kesepakatan keluarga untuk dipelajari.</p>
${communityCards()}
    <h3 class="subhead">Mengapa jeda itu penting</h3>
    <dl class="stats">
      ${STATS.map((s) => `<div><dt>${s.value}</dt><dd>${s.label}</dd></div>`).join('')}
    </dl>
    <p class="fine">Angka berasal dari pemberitaan data Indonesia Anti-Scam Centre (OJK) tahun 2026. Periksa sumber resmi untuk angka terbaru.</p>
  </div>
</section>`;

export const faq = (): string => `
<section class="section section-soft" id="faq" aria-labelledby="faq-title">
  <div class="container narrow">
    <h2 class="section-title" id="faq-title">Sebelum mulai, mungkin kamu penasaran.</h2>
    <p class="section-sub">AI membantu menjelaskan tanda bahaya. Keputusan akhir tetap di tanganmu.</p>
    <div class="faq">
      ${FAQS.map(
        (f) => `
      <details>
        <summary><span>${f.q}</span><i>${icons.plus(22)}</i></summary>
        <p>${f.a}</p>
      </details>`,
      ).join('')}
    </div>
  </div>
</section>`;

export const cta = (): string => `
<section class="section section-anchor" id="mulai" aria-labelledby="mulai-title">
  <div class="container">
    <div class="cta">
      <div>
        <h2 id="mulai-title">Mulai dari<br />rasa ragu.</h2>
        <p>Satu telepon mendesak bisa jadi awal untuk berhenti sejenak dan memeriksa.</p>
        <div class="cta-actions">
          <a class="btn btn-primary btn-lg" href="#beranda" id="cta-check">Mulai pemeriksaan ${icons.arrowUpRight(18)}</a>
          <button class="btn btn-outline btn-lg" type="button" data-open="calm">${icons.pause(18)} Coba Mode Tenang</button>
        </div>
      </div>
      <div class="cta-art" aria-hidden="true">
        <span class="breath-ring r1"></span><span class="breath-ring r2"></span>
        <span class="cta-core">${icons.pause(46)}</span>
      </div>
    </div>
  </div>
</section>`;

export const footer = (): string => `
<footer class="footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <a class="brand" href="#beranda" aria-label="JEDA, ke beranda">${logoMark}<span class="brand-text">JE<span>DA</span></span></a>
      <p class="tagline">Penjaga keluarga dari penipuan suara dan video palsu buatan AI</p>
      <p>Antarmuka yang sengaja memperlambat, memverifikasi lewat jalur lain, dan menjelaskan tanda bahaya tanpa memvonis.</p>
    </div>
    <div>
      <h4>Fitur utama</h4>
      <ul>
        <li><a href="#fitur" data-open="calm">Tombol JEDA</a></li>
        <li><a href="#/keluarga">Sandi Keluarga</a></li>
        <li><a href="#/verifikasi">Verifikasi Silang</a></li>
        <li><a href="#/cek-pesan">Cek Pesan</a></li>
      </ul>
    </div>
    <div>
      <h4>Keluarga &amp; edukasi</h4>
      <ul>
        <li><a href="#/keluarga">Mode Lansia dan Pendamping</a></li>
        <li><a href="#/bantuan" >Uji Kewaspadaan</a></li>
        <li><a href="#/bantuan">Lapor Satu Ketukan</a></li>
        <li><a href="#faq">Pertanyaan umum</a></li>
      </ul>
    </div>
    <div>
      <h4>Informasi</h4>
      <ul>
        <li><a href="#" data-soon="Halaman Tentang JEDA">Tentang JEDA</a></li>
        <li><a href="#" data-soon="Halaman Kebijakan Privasi">Kebijakan Privasi</a></li>
        <li><a href="#" data-soon="Halaman Ketentuan Penggunaan">Ketentuan Penggunaan</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-note">
    <p>JEDA adalah rancangan prototipe untuk National UI/UX Design Competition IGNITE 2026 dan belum tersedia sebagai layanan publik.</p>
    <p class="footer-docs">Dokumen desain: <a href="/docs/dokumentasi.html">Dokumentasi proposal</a> · <a href="/docs/user-flow.html">User flow</a> · <a href="/docs/wireframe.html">Wireframe</a></p>
  </div>
</footer>

<div class="fab-dock" aria-label="Akses cepat JEDA">
  <button class="fab" type="button" data-open="calm" aria-label="Buka Mode Tenang JEDA">${icons.pause(26)}<span>JEDA</span></button>
  <div id="voice-dock" class="voice-dock"></div>
</div>`;
