import { cikoSvg } from './ciko/mascot';
import { RULES, SAMPLE_MESSAGE } from './data';
import { icons } from './icons';
import { getSpeakingTag, isVoiceOn, speak, stopVoice } from './voice';

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Hit = { id: string; label: string; why: string; check: string; found: string };

export function analyze(text: string): Hit[] {
  const hits: Hit[] = [];
  for (const r of RULES) {
    const m = text.match(r.pattern);
    if (m) hits.push({ id: r.id, label: r.label, why: r.why, check: r.check, found: m[0] });
  }
  return hits;
}

const RULE_ICON: Record<string, keyof typeof icons> = {
  waktu: 'pause', rekening: 'swap', larangan: 'phoneOff', darurat: 'alert', identitas: 'users', kode: 'key', hadiah: 'heart',
};

const NEXT_STEPS = [
  { icon: 'phoneOff', title: 'Tahan telepon', text: 'Tidak perlu menjawab desakan.' },
  { icon: 'key', title: 'Tanya Sandi Keluarga', text: 'Biarkan penelepon yang menjawab.' },
  { icon: 'swap', title: 'Hubungi lewat kanal lain', text: 'Pakai nomor lama atau anggota keluarga lain.' },
] as const;

const nextSteps = (): string => `
  <div class="rs-next">
    <h4>Langkah berikutnya</h4>
    <ol class="rs-steps">
      ${NEXT_STEPS.map((n, i) => `<li><span class="rs-sico">${icons[n.icon](22)}</span><div><b>${i + 1}. ${n.title}</b><p>${n.text}</p></div></li>`).join('')}
    </ol>
    <a class="btn btn-primary" href="#/verifikasi">Mulai verifikasi ${icons.arrowRight(18)}</a>
  </div>`;

export function summarizeHits(hits: Hit[]): string {
  if (!hits.length) {
    return 'Belum bisa dipastikan. Tidak ada pola kata yang jelas, tetapi jangan transfer dulu jika ada desakan. Periksa lewat jalur lain.';
  }
  const labels = hits.map((h) => h.label).join(', ');
  return `Ditemukan ${hits.length} dari ${RULES.length} tanda bahaya, yaitu: ${labels}. Ini penjelasan, bukan vonis. Jangan transfer dulu. Tahan telepon, tanyakan Sandi Keluarga, lalu hubungi lewat kanal lain.`;
}

export function renderResult(hits: Hit[]): string {
  const total = RULES.length;
  const summary = escapeHtml(summarizeHits(hits));
  const speakBtn = `<button class="btn btn-ghost rs-speak" type="button" data-speak-result="${summary}">${icons.volume(17)} Bacakan hasil</button>`;
  if (hits.length === 0) {
    return `
    <div class="rs tone-amber">
      <div class="rs-head">
        <span class="rs-ciko">${cikoSvg(72)}</span>
        <div class="rs-title">
          <span class="rs-badge">${icons.alert(16)} Belum bisa dipastikan</span>
          <h3>Tidak ada pola yang jelas, tapi itu bukan tanda aman</h3>
          <p>Demo sederhana ini hanya mencocokkan kata. Jangan transfer dulu jika ada desakan, lalu periksa lewat jalur lain.</p>
          ${speakBtn}
        </div>
      </div>
      ${nextSteps()}
    </div>`;
  }
  const high = hits.length >= 3;
  return `
  <div class="rs ${high ? 'tone-red' : 'tone-amber'}">
    <div class="rs-head">
      <span class="rs-ciko">${cikoSvg(72)}</span>
      <div class="rs-title">
        <span class="rs-badge">${icons.alert(16)} ${high ? 'Banyak tanda bahaya' : 'Ada yang patut dicurigai'}</span>
        <h3>${hits.length} dari ${total} tanda bahaya ditemukan</h3>
        <p>Ini penjelasan, bukan vonis. <b>Jangan transfer dulu.</b></p>
        ${speakBtn}
      </div>
      <div class="rs-meter" role="img" aria-label="${hits.length} dari ${total} tanda">
        <div class="rs-bars">${Array.from({ length: total }, (_, i) => `<i class="${i < hits.length ? 'on' : ''}"></i>`).join('')}</div>
        <small>${hits.length}/${total} tanda</small>
      </div>
    </div>
    <ul class="rs-list">
      ${hits
        .map(
          (h, i) => `
      <li class="rs-item" style="--i:${i}">
        <span class="rs-icon">${icons[RULE_ICON[h.id] ?? 'alert'](22)}</span>
        <div class="rs-main">
          <div class="rs-top"><h4>${h.label}</h4><mark>“${escapeHtml(h.found)}”</mark></div>
          <div class="rs-cols">
            <div class="rs-why"><small>Kenapa berbahaya</small><p>${h.why}</p></div>
            <div class="rs-do"><small>${icons.check(14)} Cek dulu</small><p>${h.check}</p></div>
          </div>
        </div>
      </li>`,
        )
        .join('')}
    </ul>
    ${nextSteps()}
    <p class="rs-foot">Versi aplikasi memakai model bahasa. Demo ini hanya mencocokkan pola kata di peramban dan tidak mengirim pesanmu ke server.</p>
  </div>`;
}

export function initAnalyzer(): void {
  const form = document.querySelector<HTMLFormElement>('#checker');
  const input = document.querySelector<HTMLTextAreaElement>('#msg');
  const out = document.querySelector<HTMLElement>('#result');
  const sample = document.querySelector<HTMLButtonElement>('#sample-btn');
  if (!form || !input || !out || !sample) return;

  const grow = (): void => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
  };
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  sample.addEventListener('click', () => {
    input.value = SAMPLE_MESSAGE;
    grow();
    form.requestSubmit();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      out.innerHTML = `<div class="result-card tone-slate"><p class="plain">Tempel pesan yang bikin ragu terlebih dahulu, atau pilih “Coba contoh”.</p></div>`;
      input.focus();
      return;
    }
    const hits = analyze(text);
    out.innerHTML = renderResult(hits);
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (isVoiceOn()) speak(summarizeHits(hits), { tag: 'result' });
  });

  out.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-speak-result]');
    if (!btn) return;
    if (getSpeakingTag() === 'result') stopVoice();
    else speak(btn.dataset.speakResult ?? '', { force: true, tag: 'result' });
  });
}
