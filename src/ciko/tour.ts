import { icons } from '../icons';
import { toast } from '../ui';
import { getSpeakingTag, isVoiceOn, speak, stopVoice } from '../voice';
import { cikoSvg, NAME } from './mascot';

type TourStep = {
  title: string;
  text: string;
  // Selektor target, dicoba berurutan. Yang pertama terlihat di layar dipakai.
  targets: string[];
};

const STEPS: TourStep[] = [
  {
    title: 'Menu utama',
    text: 'Beranda, Keluarga, Verifikasi, Cek Pesan, dan Bantuan. Posisinya selalu sama di setiap halaman, dan garis di bawahnya menunjukkan sejauh mana kamu membaca.',
    targets: ['.nav-links', '.nav'],
  },
  {
    title: 'Periksa pesan',
    text: 'Tempel pesan yang bikin ragu, atau pilih “Coba contoh”. Hasilnya penjelasan tanda bahaya, bukan vonis, dan pesanmu tidak dikirim ke server.',
    targets: ['.checker-bar'],
  },
  {
    title: 'Enam bantuan JEDA',
    text: 'Tombol JEDA, Sandi Keluarga, Verifikasi Silang, Cek Pesan, Lapor Satu Ketukan, dan Mode Lansia. Tiap kartu punya tombol untuk mencoba.',
    targets: ['#fitur .feature-grid'],
  },
  {
    title: 'Tombol JEDA',
    text: 'Saat panik, tekan tombol ini. Layar berubah tenang dengan napas visual dan hitung mundur 60 detik. Tombolnya selalu ada di kiri bawah.',
    targets: ['.fab'],
  },
  {
    title: 'Tiga langkah, tiga status',
    text: 'Tutup telepon, tanyakan Sandi Keluarga, hubungi lewat kanal lain. Hasilnya selalu satu dari tiga: Terverifikasi, Belum bisa dipastikan, atau Tidak terverifikasi.',
    targets: ['#cara-kerja .steps'],
  },
  {
    title: `Tanya ${NAME} kapan saja`,
    text: `Masih bingung? Ketuk ${NAME} untuk mengulang panduan ini atau bertanya langsung lewat chat.`,
    targets: ['.ciko-fab'],
  },
];

const PAD = 8; // jarak lingkaran sorot dari target
const GAP = 14; // jarak kotak penjelasan dari lingkaran sorot
const EDGE = 12; // jarak minimum dari tepi layar

export const tourMarkup = (): string => `
<div class="tour" id="tour" hidden>
  <div class="tour-shield"></div>
  <div class="tour-spot" id="tour-spot"></div>
  <div class="tour-pop" id="tour-pop" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" tabindex="-1">
    <span class="tour-arrow" aria-hidden="true"></span>
    <div class="tour-body">
      <div class="tour-avatar">${cikoSvg(76)}</div>
      <div class="tour-copy" aria-live="polite">
        <p class="tour-count" id="tour-count"></p>
        <h2 id="tour-title"></h2>
        <p class="tour-text" id="tour-text"></p>
      </div>
    </div>
    <div class="tour-actions">
      <button type="button" class="btn btn-ghost tour-prev" id="tour-prev">Kembali</button>
      <button type="button" class="btn btn-primary tour-next" id="tour-next"></button>
      <button type="button" class="tour-skip" id="tour-skip">${icons.x(18)}<span>Lewati tur</span></button>
    </div>
    <div class="tour-dots" id="tour-dots" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</div>
  </div>
</div>`;

let index = 0;
let active = false;
let raf = 0;
let moveTimer: number | undefined;
let first = true;

const $ = <T extends HTMLElement>(sel: string): T => document.querySelector<T>(sel)!;

const isVisible = (el: Element): boolean => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};

const inFixed = (el: Element): boolean => {
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
    if (getComputedStyle(n).position === 'fixed') return true;
  }
  return false;
};

function resolveTarget(step: TourStep): HTMLElement | null {
  for (const sel of step.targets) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el && isVisible(el)) return el;
  }
  return null;
}

// Gulir instan (tanpa animasi) supaya ukuran bisa dihitung langsung.
function bringIntoView(el: HTMLElement): void {
  if (inFixed(el)) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const wanted = r.height < vh * 0.45 ? (vh - r.height) / 2 : 96;
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollBy(0, r.top - wanted);
  root.style.scrollBehavior = prev;
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(Math.max(n, lo), Math.max(lo, hi));

function place(): void {
  const target = resolveTarget(STEPS[index]);
  if (!target) return;
  const spot = $('#tour-spot');
  const pop = $('#tour-pop');
  const r = target.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  spot.style.left = `${r.left - PAD}px`;
  spot.style.top = `${r.top - PAD}px`;
  spot.style.width = `${r.width + PAD * 2}px`;
  spot.style.height = `${r.height + PAD * 2}px`;

  const pw = pop.offsetWidth;
  const ph = pop.offsetHeight;
  const below = vh - (r.bottom + PAD) - GAP - EDGE;
  const above = r.top - PAD - GAP - EDGE;
  const side = below >= ph ? 'bottom' : above >= ph ? 'top' : 'float';

  const cx = r.left + r.width / 2;
  const left = clamp(cx - pw / 2, EDGE, vw - pw - EDGE);
  const top = side === 'bottom' ? r.bottom + PAD + GAP : side === 'top' ? r.top - PAD - GAP - ph : vh - ph - EDGE;

  pop.style.left = `${left}px`;
  pop.style.top = `${Math.max(top, EDGE)}px`;
  pop.dataset.side = side;
  pop.style.setProperty('--arrow-x', `${clamp(cx - left, 28, pw - 28)}px`);
}

const schedulePlace = (): void => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(place);
};

function render(direction = 1): void {
  const step = STEPS[index];
  const target = resolveTarget(step);
  // Target tidak ada di layar ini (mis. menu di ponsel): lewati langkahnya.
  if (!target) {
    const next = index + direction;
    if (next < 0 || next >= STEPS.length) return endTour(next >= STEPS.length);
    index = next;
    return render(direction);
  }

  bringIntoView(target);

  $('#tour-count').textContent = `Langkah ${index + 1} dari ${STEPS.length}`;
  $('#tour-title').textContent = step.title;
  $('#tour-text').textContent = step.text;
  const last = index === STEPS.length - 1;
  $('#tour-next').innerHTML = last ? `Selesai ${icons.check(18)}` : `Lanjut ${icons.arrowRight(18)}`;
  $<HTMLButtonElement>('#tour-prev').hidden = index === 0;
  document.querySelectorAll('#tour-dots i').forEach((d, k) => d.classList.toggle('on', k === index));

  const spot = $('#tour-spot');
  spot.classList.toggle('moving', !first);
  window.clearTimeout(moveTimer);
  moveTimer = window.setTimeout(() => spot.classList.remove('moving'), 350);
  first = false;

  place();
  $('#tour-next').focus({ preventScroll: true });
  if (isVoiceOn()) speak(`${step.title}. ${step.text}`, { tag: 'tour' });
}

function onKey(e: KeyboardEvent): void {
  if (!active) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    endTour(false);
  } else if (e.key === 'ArrowRight' && !(e.target as HTMLElement).closest('.tour-skip')) {
    e.preventDefault();
    go(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    go(-1);
  } else if (e.key === 'Tab') {
    // Fokus tetap berputar di dalam kotak penjelasan.
    const items = [...$('#tour-pop').querySelectorAll<HTMLElement>('button')].filter((b) => !b.hidden);
    const firstEl = items[0];
    const lastEl = items[items.length - 1];
    const cur = document.activeElement;
    if (e.shiftKey && (cur === firstEl || !items.includes(cur as HTMLElement))) {
      e.preventDefault();
      lastEl.focus();
    } else if (!e.shiftKey && cur === lastEl) {
      e.preventDefault();
      firstEl.focus();
    }
  }
}

function go(dir: 1 | -1): void {
  const next = index + dir;
  if (next < 0) return;
  if (next >= STEPS.length) return endTour(true);
  index = next;
  render(dir);
}

export function startTour(): void {
  if (active) return;
  active = true;
  index = 0;
  first = true;
  $('#tour').hidden = false;
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', schedulePlace);
  window.addEventListener('scroll', schedulePlace, { passive: true });
  render(1);
}

export function endTour(finished: boolean): void {
  if (!active) return;
  active = false;
  if (getSpeakingTag() === 'tour') stopVoice();
  $('#tour').hidden = true;
  document.removeEventListener('keydown', onKey, true);
  window.removeEventListener('resize', schedulePlace);
  window.removeEventListener('scroll', schedulePlace);
  cancelAnimationFrame(raf);
  document.querySelector<HTMLElement>('#ciko-fab')?.focus({ preventScroll: true });
  if (finished) toast(`Panduan selesai. Buka lagi kapan saja lewat ${NAME}.`);
}

export function initTour(): void {
  $('#tour-next').addEventListener('click', () => go(1));
  $('#tour-prev').addEventListener('click', () => go(-1));
  $('#tour-skip').addEventListener('click', () => endTour(false));
}
