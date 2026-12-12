import { LAPOR_STEPS, PENDAMPING_POINTS } from './data';
import { openQuizGame, openSandiGuide } from './games';
import { icons } from './icons';
import { getSpeakingTag, isVoiceOn, speak, stopVoice, subscribeVoice } from './voice';

const list = (items: string[]): string =>
  `<ul class="modal-list">${items.map((i) => `<li><i>${icons.check(16)}</i><span>${i}</span></li>`).join('')}</ul>`;

let modal: HTMLDialogElement;
let calm: HTMLDialogElement;
let toastEl: HTMLElement;
let calmTimer: number | undefined;

export function toast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function openModal(title: string, body: string): void {
  modal.dataset.kind = '';
  modal.querySelector('.modal-title')!.textContent = title;
  modal.querySelector('.modal-body')!.innerHTML = body;
  if (!modal.open) modal.showModal();
}

const openQuiz = (): void => openQuizGame(modal);

function stopCalm(): void {
  if (calmTimer !== undefined) window.clearInterval(calmTimer);
  calmTimer = undefined;
  if (getSpeakingTag() === 'calm') stopVoice();
}

const CALM_VOICE_STEPS = [
  'Tenang. Belum perlu transfer apa pun. Langkah satu: tutup atau tahan telepon.',
  'Langkah dua: tanyakan Sandi Keluarga kepada penelepon.',
  'Langkah tiga: hubungi anggota keluarga lewat kanal lain.',
];

function calmGuideText(): string {
  const steps = calm?.querySelectorAll<HTMLElement>('.calm-steps li');
  if (steps?.[2]?.classList.contains('on')) return CALM_VOICE_STEPS[2];
  if (steps?.[1]?.classList.contains('on')) return CALM_VOICE_STEPS[1];
  return CALM_VOICE_STEPS[0];
}

function openCalm(): void {
  const count = calm.querySelector<HTMLElement>('#calm-count')!;
  const line = calm.querySelector<HTMLElement>('#calm-line')!;
  const steps = calm.querySelectorAll<HTMLElement>('.calm-steps li');
  let left = 60;
  count.textContent = String(left);
  line.textContent = 'Tenang. Belum perlu transfer apa pun.';
  steps.forEach((s) => s.classList.remove('on'));
  steps[0]?.classList.add('on');
  if (!calm.open) calm.showModal();
  stopCalm();
  if (isVoiceOn()) speak(CALM_VOICE_STEPS[0], { tag: 'calm', rate: 0.85 });
  calmTimer = window.setInterval(() => {
    left -= 1;
    count.textContent = String(Math.max(left, 0));
    if (left === 40) {
      steps[0]?.classList.remove('on');
      steps[1]?.classList.add('on');
      if (isVoiceOn()) speak(CALM_VOICE_STEPS[1], { tag: 'calm', rate: 0.85 });
    }
    if (left === 20) {
      steps[1]?.classList.remove('on');
      steps[2]?.classList.add('on');
      if (isVoiceOn()) speak(CALM_VOICE_STEPS[2], { tag: 'calm', rate: 0.85 });
    }
    if (left <= 0) {
      stopCalm();
      line.textContent = 'Jeda selesai. Kamu sudah memberi dirimu waktu berpikir.';
      if (isVoiceOn()) speak('Jeda selesai. Kamu sudah memberi dirimu waktu berpikir.', { tag: 'calm', rate: 0.85 });
    }
  }, 1000);
}

const OPENERS: Record<string, () => void> = {
  sandi: () => openSandiGuide(modal),
  lapor: () => openModal('Alur Lapor Satu Ketukan', `<p>Pelaporan dirancang cepat dan rapi, karena laporan yang terlambat memperkecil peluang dana diselamatkan.</p>${list(LAPOR_STEPS)}`),
  pendamping: () => openModal('Mode Lansia dan Pendamping', list(PENDAMPING_POINTS)),
  quiz: openQuiz,
  calm: openCalm,
};

// Dipakai komponen lain (mis. Ciko) untuk membuka dialog yang sama dengan tombol di halaman.
export function runAction(name: string): boolean {
  const fn = OPENERS[name];
  if (fn) fn();
  return Boolean(fn);
}

export function initUI(): void {
  modal = document.querySelector<HTMLDialogElement>('#modal')!;
  calm = document.querySelector<HTMLDialogElement>('#calm')!;
  toastEl = document.querySelector<HTMLElement>('#toast')!;

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const opener = target.closest<HTMLElement>('[data-open]');
    if (opener) {
      e.preventDefault();
      OPENERS[opener.dataset.open ?? '']?.();
      return;
    }
    const soon = target.closest<HTMLElement>('[data-soon]');
    if (soon) {
      e.preventDefault();
      toast(`${soon.dataset.soon} akan hadir di tahap berikutnya.`);
    }
    if (target === modal) modal.close();
  });

  modal.querySelector('.modal-close')!.addEventListener('click', () => modal.close());
  calm.querySelector('.calm-close')!.addEventListener('click', () => calm.close());
  calm.addEventListener('close', stopCalm);

  const calmVoiceBtn = calm.querySelector<HTMLButtonElement>('#calm-voice');
  if (calmVoiceBtn) {
    const drawCalmVoice = (): void => {
      const on = getSpeakingTag() === 'calm';
      calmVoiceBtn.innerHTML = on
        ? `${icons.stop(16)} Hentikan suara <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`
        : `${icons.volume(18)} Dengarkan suara pemandu`;
      calmVoiceBtn.setAttribute('aria-pressed', String(on));
    };
    calmVoiceBtn.addEventListener('click', () => {
      if (getSpeakingTag() === 'calm') stopVoice();
      else speak(calmGuideText(), { force: true, tag: 'calm', rate: 0.85 });
    });
    subscribeVoice(drawCalmVoice);
    drawCalmVoice();
  }
}

export const dialogs = (): string => `
<dialog id="modal" class="modal" aria-labelledby="modal-title">
  <div class="modal-box">
    <button class="modal-close" type="button" aria-label="Tutup">${icons.x(20)}</button>
    <h2 class="modal-title" id="modal-title"></h2>
    <div class="modal-body"></div>
  </div>
</dialog>

<dialog id="calm" class="calm" aria-label="Mode Tenang">
  <div class="calm-inner">
    <span class="phone-tag">Mode Tenang</span>
    <div class="breath big">
      <span class="breath-ring r1"></span><span class="breath-ring r2"></span>
      <span class="breath-core"><b id="calm-count">60</b><small>detik</small></span>
    </div>
    <p class="calm-line" id="calm-line">Tenang. Belum perlu transfer apa pun.</p>
    <ol class="calm-steps">
      <li class="on"><b>1</b> Tutup atau tahan telepon</li>
      <li><b>2</b> Tanyakan Sandi Keluarga</li>
      <li><b>3</b> Hubungi lewat kanal lain</li>
    </ol>
    <div class="calm-actions">
      <button class="btn calm-voice" type="button" id="calm-voice"></button>
      <button class="btn btn-light calm-close" type="button">Saya sudah tenang</button>
    </div>
  </div>
</dialog>

<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
