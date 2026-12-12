import { STATUSES } from '../data';
import { loadMembers, loadSandi } from '../family';
import { icons } from '../icons';
import { esc } from '../util';
import { getSpeakingTag, isVoiceOn, setPageGuideProvider, speak, stopVoice } from '../voice';
import { cardHead, pageHero, type Page } from './shared';

type SandiResult = 'cocok' | 'tidak' | 'lewati';
type ChallengeResult = 'saya' | 'bukan' | 'belum';
type Status = 0 | 1 | 2; // indeks di STATUSES: Terverifikasi, Belum bisa dipastikan, Tidak terverifikasi

const LABELS = ['Pilih orang', 'Sandi Keluarga', 'Kanal lain'];

const markup = (): string => `
<div class="page container">
  ${pageHero({
    title: 'Pastikan orangnya,',
    accent: 'bukan suaranya.',
    sub: 'Verifikasi lewat Sandi Keluarga dan kanal lain. Tidak perlu menilai suara, dan tidak ada panggilan yang direkam.',
    bubble: 'Cek lewat<br />jalur lain.',
    badge: 'Tanpa menilai suara',
  })}

  <section class="pcard stepper-card" aria-label="Alur verifikasi">
    <ol class="stepper" id="vf-steps"></ol>
    <div class="vf-body" id="vf-body" aria-live="polite"></div>
  </section>

  <div class="grid-3">
    ${STATUSES.map((s) => `
    <div class="status tone-${s.tone}">
      <span class="status-ico">${icons[s.icon](20)}</span>
      <div><b>${s.title}</b><p>${s.text}</p></div>
    </div>`).join('')}
  </div>

  <section class="pcard wide" aria-labelledby="vf-balik">
    ${cardHead(icons.phoneOff(26), 'Panggil balik tepercaya', 'Cara lain bila Sandi Keluarga belum disepakati.')}
    <ul class="modal-list">
      <li><i>${icons.check(16)}</i><span>Tutup panggilan, lalu telepon balik ke nomor yang sudah tersimpan di kontakmu, bukan nomor yang diberikan penelepon.</span></li>
      <li><i>${icons.check(16)}</i><span>Jika nomornya baru, hubungi anggota keluarga lain dan tanyakan apakah benar ada nomor baru.</span></li>
      <li><i>${icons.check(16)}</i><span>Jangan transfer sebelum ada konfirmasi dari jalur yang kamu pilih sendiri.</span></li>
    </ul>
  </section>
</div>`;

function init(): () => void {
  const steps = document.querySelector<HTMLOListElement>('#vf-steps')!;
  const body = document.querySelector<HTMLElement>('#vf-body')!;
  let step = 0;
  let memberId = loadMembers()[0]?.id ?? '';
  let sandiId = loadSandi()[0]?.id ?? '';
  let sandiRes: SandiResult | null = null;
  let chRes: ChallengeResult | null = null;
  let sent = false;
  let shown = false;
  let timer: number | undefined;

  const member = () => loadMembers().find((m) => m.id === memberId);
  const sandi = () => loadSandi().find((s) => s.id === sandiId);

  const drawSteps = (): void => {
    steps.innerHTML = LABELS.map((l, i) => `
      <li class="${i === step ? 'on' : i < step ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''}>
        <span class="step-dot">${i < step ? icons.check(16) : String(i + 1).padStart(2, '0')}</span><span class="step-lbl">${l}</span>
      </li>`).join('');
  };

  const status = (): Status => {
    if (sandiRes === 'tidak' || chRes === 'bukan') return 2;
    if (sandiRes === 'cocok' && chRes === 'saya') return 0;
    return 1;
  };

  const reset = (): void => {
    step = 0; sandiRes = null; chRes = null; sent = false; shown = false;
    window.clearTimeout(timer);
    draw();
  };

  const stepOne = (): string => {
    const list = loadMembers();
    if (!list.length) {
      return `${cardHead(icons.users(26), 'Pilih orang yang mengaku', 'Belum ada anggota keluarga.')}
      <p class="plain-p">Tambahkan dulu anggota keluarga dan Sandi Keluarga.</p>
      <a class="btn btn-primary" href="#/keluarga">Buka halaman Keluarga ${icons.arrowRight(18)}</a>`;
    }
    if (!sandi()) {
      return `${cardHead(icons.key(26), 'Belum ada Sandi Keluarga', 'Sandi dibutuhkan untuk langkah berikutnya.')}
      <p class="plain-p">Tanpa Sandi Keluarga kamu tetap bisa memakai kanal lain, tetapi sandi sangat disarankan.</p>
      <a class="btn btn-primary" href="#/keluarga">Atur Sandi Keluarga ${icons.arrowRight(18)}</a>`;
    }
    return `${cardHead(icons.users(26), 'Siapa yang mengaku menelepon?', 'Pilih nama yang disebut penelepon.', 'Simulasi aman')}
    <div class="field"><label for="vf-member">Orang yang mengaku</label>
      <select id="vf-member">${list.map((m) => `<option value="${m.id}" ${m.id === memberId ? 'selected' : ''}>${esc(m.name)} (${esc(m.role)})</option>`).join('')}</select></div>
    <div class="calm-hint"><i>${icons.pause(18)}</i><p><b>Belum perlu transfer apa pun.</b> Tahan atau tutup telepon, lalu lanjutkan langkah ini.</p></div>
    <div class="vf-actions"><button class="btn btn-primary btn-lg" type="button" data-next>Mulai verifikasi ${icons.arrowRight(18)}</button></div>`;
  };

  const stepTwo = (): string => {
    const list = loadSandi();
    const s = sandi()!;
    return `${cardHead(icons.key(26), 'Tanyakan Sandi Keluarga', 'Ajukan pertanyaan ini kepada penelepon.')}
    <div class="field"><label for="vf-sandi">Pertanyaan</label>
      <select id="vf-sandi">${list.map((x) => `<option value="${x.id}" ${x.id === sandiId ? 'selected' : ''}>${esc(x.q)}</option>`).join('')}</select></div>
    <div class="ask-box"><small>Tanyakan kepada penelepon</small><p>“${esc(s.q)}”</p></div>
    <div class="reveal">
      <button class="btn btn-ghost" type="button" data-reveal>${shown ? 'Sembunyikan jawaban' : 'Tampilkan jawaban yang benar'}</button>
      <span class="reveal-ans">${shown ? esc(s.a) : 'Tampilkan hanya setelah penelepon menjawab.'}</span>
    </div>
    <p class="plain-p">Jangan menyebutkan jawabannya sendiri. Apakah jawaban penelepon cocok?</p>
    <div class="choice-row" role="group" aria-label="Hasil Sandi Keluarga">
      <button class="choice good" type="button" data-sandi="cocok">${icons.check(18)} Jawabannya cocok</button>
      <button class="choice bad" type="button" data-sandi="tidak">${icons.x(18)} Tidak cocok atau tidak tahu</button>
      <button class="choice" type="button" data-sandi="lewati">Belum bisa ditanyakan</button>
    </div>
    <div class="vf-actions"><button class="btn btn-ghost" type="button" data-back>Kembali</button></div>`;
  };

  const stepThree = (): string => {
    const m = member()!;
    const name = esc(m.name);
    if (!sent) {
      return `${cardHead(icons.swap(26), 'Hubungi lewat kanal lain', `Tantangan dikirim ke ponsel ${name}, bukan lewat panggilan ini.`)}
      <div class="channel">
        <span class="avatar" aria-hidden="true">${esc(m.name.charAt(0).toUpperCase())}</span>
        <div><b>${name}</b><small>Notifikasi prioritas, tetap terlihat saat ponsel senyap</small></div>
      </div>
      <p class="plain-p">Kamu akan diminta konfirmasi sebelum tantangan dikirim. Ini simulasi, tidak ada pesan sungguhan yang terkirim.</p>
      <div class="vf-actions">
        <button class="btn btn-ghost" type="button" data-back>Kembali</button>
        <button class="btn btn-primary btn-lg" type="button" data-send>${icons.send(18)} Kirim tantangan ke ${name}</button>
      </div>`;
    }
    if (chRes === null) {
      return `${cardHead(icons.swap(26), `Menunggu jawaban ${name}`, 'Status: menunggu.')}
      <div class="waiting" role="status"><span class="pulse-dot"></span><p>Tantangan terkirim. Jangan transfer apa pun selama menunggu.</p></div>
      <p class="plain-p">Pilih jawaban ${name} untuk melihat bagaimana hasilnya muncul (simulasi):</p>
      <div class="choice-row" role="group" aria-label="Simulasi jawaban">
        <button class="choice good" type="button" data-ch="saya">${icons.check(18)} “Itu saya”</button>
        <button class="choice bad" type="button" data-ch="bukan">${icons.x(18)} “Bukan saya”</button>
        <button class="choice" type="button" data-ch="belum">Belum menjawab</button>
      </div>`;
    }
    return result();
  };

  const result = (): string => {
    const st = STATUSES[status()];
    const m = member()!;
    const sTxt = { cocok: 'Jawaban Sandi Keluarga cocok', tidak: 'Jawaban Sandi Keluarga tidak cocok', lewati: 'Sandi Keluarga belum ditanyakan' }[sandiRes!];
    const cTxt = { saya: `${esc(m.name)} menjawab “itu saya”`, bukan: `${esc(m.name)} menjawab “bukan saya”`, belum: `${esc(m.name)} belum menjawab` }[chRes!];
    const action = status() === 2
      ? `<a class="btn btn-primary btn-lg" href="#/bantuan">${icons.flag(18)} Lapor Satu Ketukan</a>`
      : status() === 1
        ? `<button class="btn btn-primary btn-lg" type="button" data-restart>${icons.swap(18)} Ulangi verifikasi</button>`
        : `<button class="btn btn-primary btn-lg" type="button" data-restart>Selesai</button>`;
    return `<div class="status big tone-${st.tone}">
      <span class="status-ico">${icons[st.icon](26)}</span>
      <div><b>${st.title}</b><p>${st.text}</p></div>
    </div>
    <ul class="modal-list sum"><li><i>${icons.check(16)}</i><span>${sTxt}</span></li><li><i>${icons.check(16)}</i><span>${cTxt}</span></li></ul>
    <div class="vf-actions">${action}${status() === 2 ? '<button class="btn btn-ghost" type="button" data-restart>Ulangi dari awal</button>' : status() === 1 ? '<a class="btn btn-ghost" href="#/keluarga">Hubungi anggota lain</a>' : ''}</div>`;
  };

  const stepSummary = (): string => {
    if (step === 0) {
      if (!loadMembers().length) return 'Belum ada anggota keluarga. Tambahkan anggota dan Sandi Keluarga di halaman Keluarga.';
      if (!sandi()) return 'Belum ada Sandi Keluarga. Kamu tetap bisa memakai kanal lain, atau atur sandi di halaman Keluarga.';
      return 'Langkah satu: pilih nama orang yang mengaku menelepon. Belum perlu transfer apa pun. Tahan atau tutup telepon, lalu tekan Mulai verifikasi.';
    }
    if (step === 1) {
      const s = sandi();
      return `Langkah dua: tanyakan Sandi Keluarga kepada penelepon. Pertanyaannya: ${s?.q ?? ''}. Jangan menyebutkan jawabannya sendiri. Pilih apakah jawaban penelepon cocok atau tidak.`;
    }
    const m = member();
    const name = m?.name ?? 'anggota keluarga';
    if (!sent) {
      return `Langkah tiga: hubungi ${name} lewat kanal lain. Tekan Kirim tantangan ke ${name}.`;
    }
    if (chRes === null) {
      return `Menunggu jawaban ${name}. Jangan transfer apa pun selama menunggu.`;
    }
    const st = STATUSES[status()];
    return `Hasil verifikasi: ${st.title}. ${st.text}`;
  };

  const speakBtnHtml = (): string =>
    `<button class="btn btn-ghost vf-speak" type="button" data-speak-step>${icons.volume(17)} Bacakan langkah</button>`;

  function draw(announce = false): void {
    drawSteps();
    body.innerHTML = (step === 0 ? stepOne() : step === 1 ? stepTwo() : stepThree()) + `<div class="vf-voice-bar">${speakBtnHtml()}</div>`;
    if (announce && isVoiceOn()) speak(stepSummary(), { tag: 'verifikasi' });
  }

  setPageGuideProvider(stepSummary);

  body.addEventListener('change', (e) => {
    const t = e.target as HTMLSelectElement;
    if (t.id === 'vf-member') memberId = t.value;
    if (t.id === 'vf-sandi') { sandiId = t.value; shown = false; draw(true); }
  });
  body.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-speak-step]')) {
      if (getSpeakingTag() === 'verifikasi') stopVoice();
      else speak(stepSummary(), { force: true, tag: 'verifikasi' });
      return;
    }
    if (t.closest('[data-next]')) { step = 1; draw(true); }
    else if (t.closest('[data-back]')) { step = Math.max(0, step - 1); draw(true); }
    else if (t.closest('[data-reveal]')) { shown = !shown; draw(); }
    else if (t.closest('[data-send]')) { sent = true; draw(true); }
    else if (t.closest('[data-restart]')) { reset(); if (isVoiceOn()) speak(stepSummary(), { tag: 'verifikasi' }); }
    else {
      const s = t.closest<HTMLElement>('[data-sandi]');
      if (s) { sandiRes = s.dataset.sandi as SandiResult; shown = false; step = 2; draw(true); return; }
      const c = t.closest<HTMLElement>('[data-ch]');
      if (c) { chRes = c.dataset.ch as ChallengeResult; draw(true); body.querySelector('.status')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
  });

  draw();
  return () => {
    window.clearTimeout(timer);
    setPageGuideProvider(null);
  };
}

export const verifikasi: Page = { title: 'Verifikasi | JEDA', markup, init };
