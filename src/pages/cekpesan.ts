import { analyze, renderResult, summarizeHits } from '../analyzer';
import { RULES, SAMPLE_MESSAGE } from '../data';
import { icons } from '../icons';
import { esc, maskSensitive } from '../util';
import { initSignScroll } from '../signscroll';
import { getSpeakingTag, isVoiceOn, setPageGuideProvider, speak, stopVoice } from '../voice';
import { cardHead, pageHero, type Page } from './shared';

// Ikon, warna, dan contoh kalimat untuk tiap tanda bahaya (contoh fiktif).
const SIGN_META: Record<string, { icon: keyof typeof icons; tone: 'amber' | 'red' | 'teal' | 'slate'; ex: string }> = {
  waktu: { icon: 'pause', tone: 'amber', ex: 'Cepat ya, jangan lama-lama!' },
  rekening: { icon: 'swap', tone: 'red', ex: 'Transfer dulu ke rekening temanku ini.' },
  larangan: { icon: 'phoneOff', tone: 'slate', ex: 'Jangan bilang siapa-siapa dulu, ya.' },
  darurat: { icon: 'alert', tone: 'red', ex: 'Aku kecelakaan, butuh uang sekarang.' },
  identitas: { icon: 'users', tone: 'teal', ex: 'Ini nomor baruku, HP lama rusak.' },
  kode: { icon: 'key', tone: 'slate', ex: 'Tolong kirim kode OTP yang barusan masuk.' },
  hadiah: { icon: 'sparkle', tone: 'amber', ex: 'Kirimi pulsa 200 ribu, nanti aku ganti.' },
};

const DEFAULT_META = { icon: 'alert' as keyof typeof icons, tone: 'amber' as const, ex: '' };

const markup = (): string => `
<div class="page container">
  ${pageHero({
    title: 'Tempel pesan,',
    accent: 'pahami tandanya.',
    sub: 'Tanda bahaya dijelaskan per poin dengan bahasa awam. Hasilnya penjelasan, bukan vonis.',
    bubble: 'Aku bantu<br />baca tandanya.',
    badge: 'Penjelasan, bukan vonis',
  })}

  <section class="pcard" aria-labelledby="cp-title">
    ${cardHead(icons.message(26), 'Periksa pesan', 'Tempel pesan atau transkrip percakapan yang bikin ragu.', 'Diproses di peramban')}
    <form id="cp-form" novalidate>
      <div class="field">
        <label for="cp-msg">Pesan atau transkrip <span class="req" aria-hidden="true">*</span></label>
        <textarea id="cp-msg" rows="5" placeholder="Tempel pesan yang bikin ragu…" required></textarea>
        <small>Pakai pesan teks. Versi aplikasi juga menerima tangkapan layar yang dibagikan langsung.</small>
      </div>
      <label class="check consent"><input type="checkbox" id="cp-consent" /> Saya mengizinkan JEDA memeriksa pesan ini. Angka panjang seperti nomor rekening atau telepon disamarkan di hasil.</label>
      <div class="vf-actions">
        <button class="btn btn-primary btn-lg" type="submit" id="cp-go">${icons.arrowRight(18)} Periksa pesan</button>
        <button class="btn btn-ghost" type="button" id="cp-sample">Coba contoh</button>
        <button class="btn btn-ghost" type="button" id="cp-clear">Bersihkan</button>
      </div>
    </form>
    <div class="result" id="cp-result" aria-live="polite"></div>
    <p class="pnote">Demo ini hanya mencocokkan pola kata di peramban dan tidak mengirim pesanmu ke server. Versi aplikasi memakai model bahasa, dan hasilnya tetap penjelasan, bukan vonis.</p>
  </section>

  <section class="sg" id="tanda" aria-labelledby="sg-title">
    <div class="sg-stage">
      <div class="sg-head">
        <div>
          <span class="sg-eyebrow">${icons.alert(14)} Kenali polanya</span>
          <h2 id="sg-title">Tujuh tanda yang dicari</h2>
          <p>Gulir pelan-pelan. Kita bahas satu tanda dulu, baru lanjut ke tanda berikutnya.</p>
        </div>
        <div class="sg-count" aria-hidden="true"><b class="sg-now">01</b><span>/ ${String(RULES.length).padStart(2, '0')}</span></div>
      </div>
      <div class="sg-layout">
        <ol class="sg-nav" aria-label="Daftar tanda bahaya">
          ${RULES.map((r, i) => {
            const m = SIGN_META[r.id] ?? DEFAULT_META;
            return `<li><button type="button" class="sg-tab sg-${m.tone}${i === 0 ? ' on' : ''}" data-i="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${r.label}</button></li>`;
          }).join('')}
        </ol>
        <div class="sg-panels">
          ${RULES.map((r, i) => {
            const m = SIGN_META[r.id] ?? DEFAULT_META;
            return `
          <article class="sg-panel sg-${m.tone}${i === 0 ? ' on' : ''}" data-i="${i}">
            <div class="sg-text">
              <div class="sg-top"><span class="sg-ico">${icons[m.icon](24)}</span><span class="sg-n">Tanda ${String(i + 1).padStart(2, '0')} dari ${RULES.length}</span></div>
              <h3>${r.label}</h3>
              <p class="sg-why">${r.why}</p>
              <div class="sg-do"><span>${icons.check(16)}</span><div><small>Yang kamu lakukan</small><p>${r.check}</p></div></div>
            </div>
            <div class="sg-chat" aria-label="Contoh pesan">
              <div class="sg-chat-bar"><i></i><div><b>Nomor tidak dikenal</b><small>Contoh pesan · fiktif</small></div></div>
              <div class="sg-chat-body">
                <p class="sg-bubble">${m.ex}</p>
                <span class="sg-flag">${icons.alert(14)} ${r.label}</span>
              </div>
            </div>
          </article>`;
          }).join('')}
        </div>
      </div>
      <div class="sg-dots" aria-hidden="true">${RULES.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
    </div>
  </section>

  <div class="sg-cta">
    <span class="sg-cta-ico">${icons.pause(22)}</span>
    <div><h3>Ketemu salah satunya?</h3><p>Jangan langsung transfer. Tempel pesannya di atas, atau tekan tombol JEDA untuk menenangkan diri dulu.</p></div>
    <a class="sg-btn" href="#cp-form" id="sg-up">${icons.arrowRight(16)} Periksa pesan sekarang</a>
  </div>
</div>`;

function init(): () => void {
  const form = document.querySelector<HTMLFormElement>('#cp-form')!;
  const input = document.querySelector<HTMLTextAreaElement>('#cp-msg')!;
  const consent = document.querySelector<HTMLInputElement>('#cp-consent')!;
  const out = document.querySelector<HTMLElement>('#cp-result')!;
  let lastSummary = '';

  setPageGuideProvider(() => lastSummary || 'Halaman Cek Pesan. Tempel pesan yang membuatmu ragu, centang izin pemeriksaan, lalu tekan Periksa pesan.');

  const note = (msg: string): void => {
    lastSummary = msg;
    out.innerHTML = `<div class="result-card tone-slate"><p class="plain">${msg}</p></div>`;
    if (isVoiceOn()) speak(msg, { tag: 'result' });
  };

  document.querySelector('#sg-up')?.addEventListener('click', (e) => {
    e.preventDefault();
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input.focus({ preventScroll: true });
  });

  document.querySelector('#cp-sample')!.addEventListener('click', () => {
    input.value = SAMPLE_MESSAGE;
    input.focus();
  });
  document.querySelector('#cp-clear')!.addEventListener('click', () => {
    input.value = '';
    out.innerHTML = '';
    lastSummary = '';
    input.focus();
  });

  out.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-speak-result]');
    if (!btn) return;
    if (getSpeakingTag() === 'result') stopVoice();
    else speak(btn.dataset.speakResult ?? '', { force: true, tag: 'result' });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { note('Tempel pesan yang bikin ragu terlebih dahulu, atau pilih “Coba contoh”.'); input.focus(); return; }
    if (!consent.checked) { note('Centang izin di atas dulu. JEDA hanya memeriksa pesan setelah kamu mengizinkan.'); consent.focus(); return; }
    const echo = `
      <div class="echo"><small>Pesan yang diperiksa (angka panjang disamarkan)</small><p>${esc(maskSensitive(text))}</p></div>`;
    const hits = analyze(text);
    lastSummary = summarizeHits(hits);
    out.innerHTML = echo + renderResult(hits);
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (isVoiceOn()) speak(lastSummary, { tag: 'result' });
  });
  const stopScroll = initSignScroll();
  return () => {
    stopScroll();
    setPageGuideProvider(null);
  };
}

export const cekPesan: Page = { title: 'Cek Pesan | JEDA', markup, init };
