import './bantuan.css';
import { cikoSvg } from '../ciko/mascot';
import { FAQS, LAPOR_STEPS, QUIZ } from '../data';
import { icons } from '../icons';
import { toast } from '../ui';
import { cardHead, pageHero, type Page } from './shared';

const IASC = 'https://iasc.ojk.go.id';
const STORE_KEY = 'jeda-terlanjur-v1';

// Contoh isi permintaan. Satu ketukan mengisi kolom, pengguna tinggal menyunting.
const SKENARIO = [
  { k: 'Mengaku keluarga', t: 'Mengaku anak saya, minta transfer uang ke rekening baru karena darurat.' },
  { k: 'Hadiah atau undian', t: 'Mengaku pemberi hadiah atau undian, meminta biaya admin sebelum hadiah dikirim.' },
  { k: 'Mengaku pihak bank', t: 'Mengaku petugas bank, meminta kode OTP atau PIN untuk “mengamankan” rekening.' },
  { k: 'Tautan atau APK', t: 'Mengirim tautan atau berkas APK dan meminta saya memasangnya.' },
];

// Langkah setelah terlanjur transfer. Urutan mengikuti panduan "sudah terlanjur transfer" pada proposal.
type Aksi = 'skrip-bank' | 'ke-formulir' | 'buka-iasc' | 'pesan-keluarga' | '';
const TERLANJUR: { t: string; d: string; aksi: Aksi; label: string }[] = [
  { t: 'Hubungi bank atau e-wallet sekarang', d: 'Pakai nomor resmi di kartu atau aplikasi, bukan nomor dari penelepon. Minta transaksi ditahan atau rekening tujuan diblokir.', aksi: 'skrip-bank', label: 'Salin kalimat untuk petugas' },
  { t: 'Simpan semua bukti', d: 'Bukti transfer, tangkapan layar chat, nomor penelepon, nama dan nomor rekening tujuan, serta waktu kejadian.', aksi: 'ke-formulir', label: 'Susun tiket bukti' },
  { t: 'Lapor ke kanal resmi secepatnya', d: 'Semakin cepat laporan masuk, semakin besar peluang dana diamankan. Gunakan ringkasan dari Lapor Satu Ketukan.', aksi: 'buka-iasc', label: 'Buka Anti-Scam Centre' },
  { t: 'Beri tahu keluarga atau Pendamping', d: 'Supaya anggota lain waspada dan tidak ikut jadi sasaran dengan cerita yang sama.', aksi: 'pesan-keluarga', label: 'Salin pesan peringatan' },
  { t: 'Jangan kirim uang lagi', d: 'Jangan membayar “biaya pengembalian” atau “biaya admin” kepada siapa pun yang menghubungimu setelah kejadian.', aksi: '', label: '' },
];

// Peta alur: tiap titik punya label pendek, teks dari LAPOR_STEPS, dan satu aksi "coba sekarang".
const RUTE = [
  { l: 'Verifikasi', ico: icons.shield(22), go: 'verifikasi', cta: 'Buka Verifikasi' },
  { l: 'Susun bukti', ico: icons.message(22), go: 'form', cta: 'Isi tiket bukti' },
  { l: 'Tinjau', ico: icons.check(22), go: 'form', cta: 'Lihat tiket' },
  { l: 'Kirim', ico: icons.send(22), go: 'iasc', cta: 'Buka Anti-Scam Centre' },
  { l: 'Jika terlanjur', ico: icons.alert(22), go: 'jam', cta: 'Ke Jam Emas' },
];

// Cuplikan "layar" mungil untuk setiap titik alur, dibuat dengan HTML dan CSS agar ringan.
const SCENE = [
  `<div class="sc sc-1"><span class="sc-pill red">Tidak terverifikasi</span><span class="sc-btn">${icons.flag(14)} Lapor Satu Ketukan</span></div>`,
  `<div class="sc sc-2"><b>Waktu</b><i></i><b>Nomor</b><i></i><b>Isi permintaan</b><i class="long"></i></div>`,
  `<div class="sc sc-3"><div class="sc-tk"><span></span><span></span><span></span><em>SIAP</em></div><span class="sc-tick">${icons.check(18)}</span></div>`,
  `<div class="sc sc-4"><div class="sc-tk sm"><span></span><span></span></div><span class="sc-arrow">${icons.arrowRight(22)}</span><span class="sc-site">iasc.ojk.go.id</span></div>`,
  `<div class="sc sc-5"><span class="sc-phone">${icons.phoneOff(20)}</span><span class="sc-pill amber">Rekening diblokir</span></div>`,
];

const markup = (): string => `
<div class="page container bt">
  ${pageHero({
    title: 'Tenang, bantuan',
    accent: 'ada di sini.',
    sub: 'Lapor dengan satu ketukan, panduan jika sudah terlanjur transfer, dan edukasi singkat untuk keluarga.',
    bubble: 'Pelan-pelan,<br />kita bereskan.',
    badge: 'Pusat Bantuan',
  })}

  <div class="grid-2 top bt-lab">
    <section class="pcard bt-card" id="bt-lapor" aria-labelledby="bt-lapor-h">
      ${cardHead(icons.flag(26), 'Lapor Satu Ketukan', 'Susun ringkasan bukti, lalu laporkan ke kanal resmi.', 'Siap digunakan')}

      <ol class="bt-stages" id="bt-stages" aria-label="Tahap lapor">
        <li><button type="button" class="on" data-stage="1"><b>1</b>Ceritakan</button></li>
        <li><button type="button" data-stage="2" disabled><b>2</b>Tinjau</button></li>
        <li><button type="button" data-stage="3" disabled><b>3</b>Kirim</button></li>
      </ol>

      <div class="bt-panel" data-panel="1">
        <p class="bt-lbl">Mulai dari cerita yang paling mirip <small>(ketuk untuk mengisi, boleh disunting)</small></p>
        <div class="bt-skenario" id="lp-skenario">
          ${SKENARIO.map((s, i) => `<button type="button" class="chip-btn" data-sk="${i}">${s.k}</button>`).join('')}
        </div>
        <form id="lapor-form" novalidate>
          <div class="field"><label for="lp-waktu">Waktu kejadian</label><input id="lp-waktu" type="datetime-local" /></div>
          <div class="field"><label for="lp-nomor">Nomor penelepon atau pengirim</label><input id="lp-nomor" type="text" inputmode="tel" maxlength="30" placeholder="Mis. 08xx xxxx xxxx" autocomplete="off" /></div>
          <div class="field"><label for="lp-isi">Isi permintaan <span class="req" aria-hidden="true">*</span></label><textarea id="lp-isi" rows="3" maxlength="500" placeholder="Mis. Mengaku anak saya, minta transfer Rp5 juta ke rekening baru."></textarea></div>
          <div class="field"><label for="lp-rek">Rekening atau e-wallet tujuan <small>(jika ada)</small></label><input id="lp-rek" type="text" maxlength="60" placeholder="Nama bank dan nomor" autocomplete="off" /></div>

          <div class="bt-meter" role="status" aria-live="polite">
            <div class="bt-meter-top"><span>Kelengkapan bukti</span><b id="mt-pct">25%</b></div>
            <div class="bt-meter-bar"><i id="mt-bar"></i></div>
            <ul class="bt-meter-chips" id="mt-chips">
              <li data-k="waktu">Waktu</li><li data-k="nomor">Nomor</li><li data-k="isi">Isi permintaan</li><li data-k="rek">Rekening</li>
            </ul>
            <p id="mt-hint"></p>
          </div>
          <button class="btn btn-primary btn-lg bt-go" type="submit">${icons.flag(18)} Susun tiket bukti</button>
        </form>
      </div>

      <div class="bt-panel" data-panel="2" hidden>
        <p class="bt-lbl">Tinjau dulu sebelum dikirim. Tidak ada yang terkirim dari sini.</p>
        <div class="ticket" id="ticket" aria-live="polite">
          <div class="tk-top">
            <span class="tk-brand">${icons.pause(16)} JEDA</span>
            <span class="tk-id" id="tk-id"></span>
          </div>
          <h3>Ringkasan laporan penipuan</h3>
          <dl id="tk-rows"></dl>
          <span class="tk-stamp" aria-hidden="true">Siap<br />dilapor</span>
          <div class="tk-cut" aria-hidden="true"><i></i></div>
          <p class="tk-foot">Disusun dengan JEDA (demo)</p>
        </div>
        <div class="vf-actions">
          <button class="btn btn-ghost" type="button" id="lp-back">${icons.arrowLeft(16)} Ubah isian</button>
          <button class="btn btn-primary" type="button" id="lp-copy">Salin dan lanjut ${icons.arrowRight(16)}</button>
        </div>
      </div>

      <div class="bt-panel" data-panel="3" hidden>
        <div class="bt-done">
          <span class="bt-done-ico">${icons.check(30)}</span>
          <div><h3>Tiket sudah disalin</h3><p>Tempel ke formulir laporan di kanal resmi. Kamu yang menekan kirim, bukan JEDA.</p></div>
        </div>
        <ul class="bt-bring">
          <li><i>${icons.check(14)}</i>Tiket bukti (sudah ada di papan klip)</li>
          <li><i>${icons.check(14)}</i>Tangkapan layar percakapan atau panggilan</li>
          <li><i>${icons.check(14)}</i>Bukti transfer, jika sudah terlanjur transfer</li>
        </ul>
        <div class="vf-actions">
          <a class="btn btn-primary" href="${IASC}" target="_blank" rel="noopener noreferrer">Buka Indonesia Anti-Scam Centre ${icons.arrowUpRight(16)}</a>
          <button class="btn btn-ghost" type="button" id="lp-again">Buat laporan lain</button>
        </div>
      </div>

      <p class="pnote">Demo ini tidak mengirim laporan. Ringkasan hanya disusun di peramban untuk kamu salin dan bawa ke kanal resmi (${IASC.replace('https://', '')}).</p>
    </section>

    <section class="pcard bt-card bt-jam" id="bt-jam" aria-labelledby="bt-terlanjur">
      ${cardHead(icons.alert(26), 'Sudah terlanjur transfer?', 'Lakukan berurutan. Waktu sangat menentukan.')}

      <div class="jam">
        <div class="jam-ring" id="jam-ring" data-tone="ok">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="52" /><circle class="val" id="jam-val" cx="60" cy="60" r="52" pathLength="100" /></svg>
          <div class="jam-mid"><small>berjalan</small><b id="jam-time">00:00</b><span id="jam-done" hidden>${icons.check(30)}</span></div>
        </div>
        <div class="jam-info">
          <p class="jam-status" id="jam-status" role="status"></p>
          <p class="jam-sub" id="tl-progress">0 dari ${TERLANJUR.length} langkah selesai</p>
          <p class="jam-src">Dihitung dari <b>waktu kejadian</b> di formulir. Lingkaran terisi seiring langkah yang kamu selesaikan.</p>
        </div>
      </div>

      <ol class="todo2" id="todo">
        ${TERLANJUR.map((s, i) => `
        <li data-i="${i}">
          <div class="td-row">
            <button type="button" class="td-check" role="checkbox" aria-checked="false" aria-label="Tandai selesai: ${s.t}">${icons.check(16)}</button>
            <button type="button" class="td-head" aria-expanded="false" aria-controls="td-b${i}"><span class="td-n">${i + 1}</span><b>${s.t}</b><i>${icons.chevron(16)}</i></button>
          </div>
          <div class="td-body" id="td-b${i}" hidden>
            <p>${s.d}</p>
            ${s.aksi ? `<button type="button" class="btn btn-ghost td-act" data-aksi="${s.aksi}">${s.label}</button>` : ''}
          </div>
        </li>`).join('')}
      </ol>

      <div class="jam-win" id="jam-win" hidden>
        ${cikoSvg(64, 'jam-ciko')}
        <p><b>Kamu sudah melakukan yang terbaik.</b> Tetap waspada beberapa hari ke depan, karena penipu sering mencoba lagi.</p>
      </div>

      <p class="pnote">Dana korban yang berhasil diamankan IASC sebesar Rp674,1 miliar, sekitar 7 persen dari total kerugian yang dilaporkan, dan semakin lambat laporan masuk semakin kecil peluangnya (Detik Finance, 2026).</p>
    </section>
  </div>

  <section class="pcard wide bt-route" aria-labelledby="bt-alur">
    ${cardHead(icons.shield(26), 'Alur Lapor Satu Ketukan', 'Lima langkah dari hasil verifikasi sampai laporan terkirim. Ketuk titiknya.')}
    <div class="rt-tools">
      <button type="button" class="btn btn-ghost" id="rt-play">${icons.play(14)} Putar alur</button>
      <span class="rt-count" id="rt-count">1 / ${RUTE.length}</span>
    </div>
    <div class="rt-track" role="tablist" aria-label="Langkah alur lapor">
      <div class="rt-line" aria-hidden="true"><i id="rt-fill"></i><span id="rt-dot"></span></div>
      ${RUTE.map((r, i) => `
      <button type="button" class="rt-node${i === 0 ? ' on' : ''}" role="tab" id="rt-t${i}" aria-selected="${i === 0}" aria-controls="rt-panel" data-i="${i}">
        <span class="rt-ico">${r.ico}</span><span class="rt-l">${r.l}</span>
      </button>`).join('')}
    </div>
    <div class="rt-panel" id="rt-panel" role="tabpanel" aria-live="polite" aria-labelledby="rt-t0">
      <div class="rt-text">
        <span class="rt-num" id="rt-num">1</span>
        <p id="rt-txt"></p>
        <button type="button" class="btn btn-primary" id="rt-cta"></button>
      </div>
      <div class="rt-scene" id="rt-scene" aria-hidden="true"></div>
    </div>
  </section>

  <h2 class="subhead">Belajar singkat bersama keluarga</h2>
  <div class="duo">
    <article class="card tone-teal big">
      <span class="eyebrow">${icons.book(18)} Uji Kewaspadaan</span>
      <h3>Kenali polanya, latih instingmu.</h3>
      <p>${QUIZ.length} skenario simulasi aman (telepon dan pesan palsu) supaya keluarga terbiasa sebelum kejadian sungguhan.</p>
      <button class="card-link as-btn" type="button" data-open="quiz">Mulai latihan ${icons.arrowUpRight(16)}</button>
    </article>
    <article class="card tone-sand big">
      <span class="eyebrow">${icons.key(18)} Sandi Keluarga</span>
      <h3>Lima tips memilih sandi.</h3>
      <p>Pilih hal yang hanya diketahui keluarga, sepakati langsung, dan ganti berkala.</p>
      <button class="card-link as-btn" type="button" data-open="sandi">Baca tipsnya ${icons.arrowUpRight(16)}</button>
    </article>
  </div>

  <h2 class="subhead">Pertanyaan yang sering muncul</h2>
  <div class="faq faq-page">
    ${FAQS.map((f) => `
    <details>
      <summary><span>${f.q}</span><i>${icons.plus(22)}</i></summary>
      <p>${f.a}</p>
    </details>`).join('')}
  </div>
</div>`;

const pad = (n: number): string => String(n).padStart(2, '0');
const nowLocal = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function salin(text: string, ok: string, fallback?: HTMLElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(ok);
  } catch {
    if (fallback) {
      const r = document.createRange();
      r.selectNodeContents(fallback);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(r);
    }
    toast('Salin manual: teks sudah dipilih.');
  }
}

function confetti(host: HTMLElement): void {
  if (reduced()) return;
  const colors = ['#0f5c63', '#8fd3cf', '#1b7f4b', '#e9b44c', '#e6e2fa'];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i');
    p.className = 'cf';
    p.style.setProperty('--x', `${(Math.random() - 0.5) * 340}px`);
    p.style.setProperty('--y', `${-60 - Math.random() * 150}px`);
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = `${Math.random() * 0.15}s`;
    host.appendChild(p);
    window.setTimeout(() => p.remove(), 1400);
  }
}

function init(): () => void {
  const $ = <T extends HTMLElement>(s: string): T => document.querySelector<T>(s)!;
  const timers: number[] = [];
  const cleanups: (() => void)[] = [];

  /* ---------- Lapor Satu Ketukan: formulir, tiket, kirim ---------- */
  const waktu = $<HTMLInputElement>('#lp-waktu');
  const nomor = $<HTMLInputElement>('#lp-nomor');
  const isi = $<HTMLTextAreaElement>('#lp-isi');
  const rek = $<HTMLInputElement>('#lp-rek');
  waktu.value = nowLocal();

  const panels = document.querySelectorAll<HTMLElement>('.bt-panel');
  const stageBtns = document.querySelectorAll<HTMLButtonElement>('#bt-stages button');
  let maxStage = 1;
  const goStage = (n: number): void => {
    maxStage = Math.max(maxStage, n);
    panels.forEach((p) => { p.hidden = p.dataset.panel !== String(n); });
    stageBtns.forEach((b) => {
      const s = Number(b.dataset.stage);
      b.classList.toggle('on', s === n);
      b.classList.toggle('past', s < n);
      b.disabled = s > maxStage;
    });
  };
  stageBtns.forEach((b) => b.addEventListener('click', () => goStage(Number(b.dataset.stage))));

  // Pengukur kelengkapan
  const pct = $('#mt-pct');
  const bar = $('#mt-bar');
  const hint = $('#mt-hint');
  const chips = document.querySelectorAll<HTMLElement>('#mt-chips li');
  const meter = (): void => {
    const has: Record<string, boolean> = { waktu: !!waktu.value, nomor: !!nomor.value.trim(), isi: !!isi.value.trim(), rek: !!rek.value.trim() };
    const w: Record<string, number> = { waktu: 20, nomor: 20, isi: 40, rek: 20 };
    const total = Object.keys(has).reduce((a, k) => a + (has[k] ? w[k] : 0), 0);
    chips.forEach((c) => c.classList.toggle('ok', has[c.dataset.k!]));
    pct.textContent = `${total}%`;
    bar.style.width = `${total}%`;
    bar.parentElement!.classList.toggle('full', total === 100);
    if (!has.isi) hint.textContent = 'Isi permintaan wajib. Ketuk salah satu cerita di atas untuk memulai.';
    else if (!has.nomor) hint.textContent = 'Tambahkan nomor penelepon agar petugas bisa melacaknya (+20%).';
    else if (!has.rek) hint.textContent = 'Jika ada rekening atau e-wallet tujuan, tambahkan (+20%).';
    else hint.textContent = 'Lengkap. Petugas akan lebih mudah menindaklanjuti.';
  };
  [waktu, nomor, isi, rek].forEach((el) => el.addEventListener('input', meter));
  meter();

  $('#lp-skenario').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-sk]');
    if (!b) return;
    const t = SKENARIO[Number(b.dataset.sk)].t;
    const cur = isi.value.trim();
    isi.value = !cur || SKENARIO.some((s) => s.t === cur) ? t : `${cur}\n${t}`;
    document.querySelectorAll('#lp-skenario .chip-btn').forEach((c) => c.classList.toggle('sel', c === b));
    isi.focus();
    meter();
  });

  const fmtWaktu = (): string => (waktu.value ? new Date(waktu.value).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }) : 'Tidak diisi');
  const rowsData = (): [string, string, boolean][] => [
    ['Waktu kejadian', fmtWaktu(), !!waktu.value],
    ['Nomor penelepon/pengirim', nomor.value.trim() || 'Tidak diisi', !!nomor.value.trim()],
    ['Isi permintaan', isi.value.trim(), true],
    ['Rekening/e-wallet tujuan', rek.value.trim() || 'Tidak diisi', !!rek.value.trim()],
  ];
  const plain = (): string => ['RINGKASAN LAPORAN PENIPUAN', ...rowsData().map(([k, v]) => `${k}: ${v}`), 'Disusun dengan JEDA (demo).'].join('\n');

  const ticket = $('#ticket');
  const rows = $('#tk-rows');
  $<HTMLFormElement>('#lapor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isi.value.trim()) { toast('Tulis isi permintaan terlebih dahulu.'); isi.focus(); return; }
    // Dibangun dengan DOM + textContent, jadi isi pengguna tidak pernah ditafsirkan sebagai HTML.
    rows.textContent = '';
    for (const [k, v, ok] of rowsData()) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      if (!ok) dd.className = 'empty-v';
      rows.append(dt, dd);
    }
    const d = new Date();
    $('#tk-id').textContent = `JEDA-${pad(d.getDate())}${pad(d.getMonth() + 1)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    ticket.classList.remove('stamped');
    goStage(2);
    void ticket.offsetWidth;
    ticket.classList.add('stamped');
    $('#bt-lapor').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
  });

  $('#lp-back').addEventListener('click', () => goStage(1));
  $('#lp-copy').addEventListener('click', async () => {
    await salin(plain(), 'Tiket disalin.', rows);
    goStage(3);
  });
  $('#lp-again').addEventListener('click', () => {
    isi.value = ''; nomor.value = ''; rek.value = ''; waktu.value = nowLocal();
    document.querySelectorAll('#lp-skenario .chip-btn').forEach((c) => c.classList.remove('sel'));
    maxStage = 1;
    meter();
    goStage(1);
  });

  /* ---------- Jam Emas + checklist ---------- */
  const li = [...document.querySelectorAll<HTMLElement>('#todo > li')];
  const ring = $('#jam-ring');
  const val = document.querySelector<SVGCircleElement>('#jam-val')!;
  const timeEl = $('#jam-time');
  const doneIco = $('#jam-done');
  const statusEl = $('#jam-status');
  const progress = $('#tl-progress');
  const win = $('#jam-win');

  let done: boolean[] = TERLANJUR.map(() => false);
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? 'null');
    if (Array.isArray(raw) && raw.length === TERLANJUR.length) done = raw.map(Boolean);
  } catch { /* penyimpanan tidak tersedia, abaikan */ }
  const save = (): void => { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(done)); } catch { /* abaikan */ } };

  const openItem = (i: number | null): void => {
    li.forEach((el, k) => {
      const on = k === i;
      el.classList.toggle('open', on);
      el.querySelector('.td-head')!.setAttribute('aria-expanded', String(on));
      el.querySelector<HTMLElement>('.td-body')!.hidden = !on;
    });
  };
  const firstUndone = (): number => done.findIndex((d) => !d);

  const paint = (celebrate = false): void => {
    const n = done.filter(Boolean).length;
    const now = firstUndone();
    li.forEach((el, k) => {
      el.classList.toggle('done', done[k]);
      el.classList.toggle('now', k === now);
      el.querySelector('.td-check')!.setAttribute('aria-checked', String(done[k]));
    });
    val.style.strokeDashoffset = String(100 - (n / TERLANJUR.length) * 100);
    const all = n === TERLANJUR.length;
    progress.textContent = all ? 'Semua langkah selesai.' : `${n} dari ${TERLANJUR.length} langkah selesai`;
    win.hidden = !all;
    doneIco.hidden = !all;
    ring.classList.toggle('all', all);
    if (celebrate && all) confetti(ring);
  };

  const tick = (): void => {
    const t = waktu.value ? new Date(waktu.value).getTime() : NaN;
    const sec = Number.isNaN(t) ? 0 : Math.max(0, Math.floor((Date.now() - t) / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    timeEl.textContent = h > 0 ? `${h}j ${pad(m)}m` : `${pad(m)}:${pad(sec % 60)}`;
    const tone = sec < 1800 ? 'ok' : sec < 10800 ? 'mid' : 'late';
    ring.dataset.tone = tone;
    statusEl.textContent = tone === 'ok'
      ? 'Masih sangat dini. Bergeraklah sekarang, satu langkah demi satu.'
      : tone === 'mid'
        ? 'Masih ada peluang. Hubungi bank secepatnya.'
        : 'Sudah cukup lama, tapi tetap laporkan. Laporan terlambat tetap berguna.';
  };
  tick();
  timers.push(window.setInterval(tick, 1000));
  waktu.addEventListener('input', tick);

  const skripBank = (): string => {
    const tujuan = rek.value.trim() || '(sebutkan rekening tujuan)';
    return `Selamat siang. Saya ingin melaporkan dugaan penipuan. Pada ${fmtWaktu()} saya mentransfer ke rekening ${tujuan} atas permintaan orang yang belum saya kenal. Mohon transaksi ditahan atau rekening tujuan diblokir, dan mohon catat nomor laporan saya.`;
  };
  const AKSI: Record<string, () => void> = {
    'skrip-bank': () => { void salin(skripBank(), 'Kalimat untuk petugas disalin.'); },
    'ke-formulir': () => { $('#bt-lapor').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); isi.focus({ preventScroll: true }); },
    'buka-iasc': () => { window.open(IASC, '_blank', 'noopener,noreferrer'); },
    'pesan-keluarga': () => { void salin('Waspada: ada upaya penipuan memakai nama keluarga kita. Jangan transfer apa pun sebelum menelepon balik ke nomor lama dan menanyakan sandi keluarga.', 'Pesan peringatan disalin.'); },
  };

  $('#todo').addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLElement>('li[data-i]');
    if (!item) return;
    const i = Number(item.dataset.i);
    const act = target.closest<HTMLElement>('.td-act');
    if (act) { AKSI[act.dataset.aksi!]?.(); return; }
    if (target.closest('.td-check')) {
      done[i] = !done[i];
      save();
      paint(true);
      if (done[i]) { const nx = firstUndone(); openItem(nx === -1 ? null : nx); }
      return;
    }
    if (target.closest('.td-head')) openItem(item.classList.contains('open') ? null : i);
  });
  paint();
  openItem(firstUndone() === -1 ? null : firstUndone());

  /* ---------- Peta alur interaktif ---------- */
  const nodes = [...document.querySelectorAll<HTMLButtonElement>('.rt-node')];
  const fill = $('#rt-fill');
  const dot = $('#rt-dot');
  const num = $('#rt-num');
  const txt = $('#rt-txt');
  const cta = $<HTMLButtonElement>('#rt-cta');
  const scene = $('#rt-scene');
  const panel = $('#rt-panel');
  const count = $('#rt-count');
  const play = $<HTMLButtonElement>('#rt-play');
  let cur = 0;
  let auto: number | undefined;

  const show = (i: number): void => {
    cur = i;
    nodes.forEach((n, k) => {
      n.classList.toggle('on', k === i);
      n.classList.toggle('past', k < i);
      n.setAttribute('aria-selected', String(k === i));
      n.tabIndex = k === i ? 0 : -1;
    });
    const p = (i / (RUTE.length - 1)) * 100;
    // Garis membentang dari pusat titik pertama ke pusat titik terakhir (10% sampai 90% lebar).
    fill.style.width = `${p}%`;
    dot.style.left = `${p}%`;
    panel.setAttribute('aria-labelledby', `rt-t${i}`);
    num.textContent = String(i + 1);
    txt.textContent = LAPOR_STEPS[i];
    cta.innerHTML = `${RUTE[i].cta} ${icons.arrowRight(16)}`;
    scene.innerHTML = SCENE[i];
    panel.classList.remove('swap');
    void panel.offsetWidth;
    panel.classList.add('swap');
    count.textContent = `${i + 1} / ${RUTE.length}`;
  };

  const stop = (): void => {
    if (auto !== undefined) window.clearInterval(auto);
    auto = undefined;
    play.innerHTML = `${icons.play(14)} Putar alur`;
  };
  const start = (): void => {
    stop();
    play.innerHTML = `${icons.stop(14)} Jeda`;
    auto = window.setInterval(() => {
      if (cur >= RUTE.length - 1) { stop(); return; }
      show(cur + 1);
    }, 3200);
  };
  play.addEventListener('click', () => {
    if (auto !== undefined) { stop(); return; }
    if (cur >= RUTE.length - 1) show(0);
    start();
  });
  nodes.forEach((n) => n.addEventListener('click', () => { stop(); show(Number(n.dataset.i)); }));
  $('.rt-track').addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    e.preventDefault();
    stop();
    const next = Math.min(RUTE.length - 1, Math.max(0, cur + (k === 'ArrowRight' ? 1 : -1)));
    show(next);
    nodes[next].focus();
  });
  cta.addEventListener('click', () => {
    const g = RUTE[cur].go;
    if (g === 'verifikasi') window.location.hash = '#/verifikasi';
    else if (g === 'iasc') window.open(IASC, '_blank', 'noopener,noreferrer');
    else {
      const target = g === 'jam' ? '#bt-jam' : '#bt-lapor';
      document.querySelector(target)!.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }
  });
  show(0);

  // Alur berjalan sendiri sekali saat terlihat, kecuali pengguna meminta gerak dikurangi.
  if (!reduced() && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { io.disconnect(); if (auto === undefined && cur === 0) start(); }
    }, { threshold: 0.55 });
    io.observe(document.querySelector('.bt-route')!);
    cleanups.push(() => io.disconnect());
  }

  return () => {
    timers.forEach((t) => window.clearInterval(t));
    if (auto !== undefined) window.clearInterval(auto);
    cleanups.forEach((c) => c());
  };
}

export const bantuan: Page = { title: 'Bantuan | JEDA', markup, init };
