import { icons } from './icons';
import type { Route } from './router';

// Suara Pemandu JEDA: memanfaatkan Web Speech API (id-ID) dengan kecepatan tenang untuk membantu
// lansia dan pengguna yang sedang panik memahami panduan di setiap halaman.
const K_VOICE = 'jeda.voice.v1';

const PAGE_GUIDES: Record<Route, string> = {
  home: 'Beranda JEDA. Jika ada telepon atau pesan mendesak, jangan langsung transfer. Kamu bisa memeriksa pesan di kolom periksa, atau tekan tombol JEDA di kiri bawah untuk menenangkan diri.',
  keluarga: 'Halaman Keluarga. Atur anggota keluarga tepercaya, buat Sandi Keluarga, serta nyalakan Mode Lansia dan suara pemandu.',
  verifikasi: 'Halaman Verifikasi. Ikuti tiga langkah: pilih nama yang disebut penelepon, tanyakan Sandi Keluarga, lalu pastikan lewat kanal lain.',
  'cek-pesan': 'Halaman Cek Pesan. Tempel pesan yang membuatmu ragu, centang izin pemeriksaan, lalu tekan Periksa pesan untuk melihat tanda bahayanya.',
  bantuan: 'Halaman Bantuan. Kamu bisa menyusun ringkasan bukti untuk melapor, mengikuti langkah jika sudah terlanjur transfer, atau mencoba latihan singkat.',
};

type Listener = () => void;
const listeners = new Set<Listener>();
let notify: ((msg: string) => void) | undefined;
let route: Route = 'home';
let guideProvider: (() => string) | null = null;
let speaking = false;
let currentTag = '';
let speakToken = 0;

function readEnabled(): boolean {
  try {
    return JSON.parse(localStorage.getItem(K_VOICE) ?? 'false') === true;
  } catch {
    return false;
  }
}

function writeEnabled(on: boolean): void {
  try {
    localStorage.setItem(K_VOICE, JSON.stringify(on));
  } catch {
    /* abaikan jika penyimpanan tidak tersedia */
  }
}

let enabled = readEnabled();

export const isVoiceSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const isVoiceOn = (): boolean => enabled;
export const isSpeaking = (): boolean => speaking;
export const getSpeakingTag = (): string => (speaking ? currentTag : '');

function emit(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeVoice(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (!isVoiceSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('id')) ??
    voices.find((v) => /indonesia/i.test(v.name)) ??
    null
  );
}

export function stopVoice(): void {
  speakToken += 1;
  if (isVoiceSupported()) window.speechSynthesis.cancel();
  if (speaking || currentTag) {
    speaking = false;
    currentTag = '';
    emit();
  }
}

export function speak(
  text: string,
  opts: { force?: boolean; tag?: string; rate?: number } = {},
): boolean {
  const clean = text.trim();
  if (!clean) return false;
  if (!isVoiceSupported()) {
    if (opts.force) notify?.('Peramban ini belum mendukung suara pemandu.');
    return false;
  }
  if (!opts.force && !enabled) return false;

  const synth = window.speechSynthesis;
  const token = ++speakToken;
  synth.cancel();

  const u = new SpeechSynthesisUtterance(clean);
  const voice = pickIndonesianVoice();
  if (voice) u.voice = voice;
  u.lang = 'id-ID';
  u.rate = opts.rate ?? 0.9;
  u.pitch = 1;

  const finish = (): void => {
    if (token !== speakToken) return;
    speaking = false;
    currentTag = '';
    emit();
  };
  u.onend = finish;
  u.onerror = finish;

  speaking = true;
  currentTag = opts.tag ?? '';
  emit();
  synth.speak(u);
  return true;
}

export function setVoiceOn(on: boolean, announce = false): void {
  if (on && !isVoiceSupported()) {
    notify?.('Peramban ini belum mendukung suara pemandu.');
    return;
  }
  enabled = on;
  writeEnabled(on);
  if (!on) {
    stopVoice();
  } else if (announce) {
    speak('Suara pemandu aktif.', { force: true, tag: 'dock' });
  }
  emit();
}

export function toggleVoice(): boolean {
  const next = !enabled;
  setVoiceOn(next);
  return enabled;
}

export function setPageGuideProvider(fn: (() => string) | null): void {
  guideProvider = fn;
}

export function getCurrentGuideText(): string {
  return guideProvider?.() || PAGE_GUIDES[route];
}

export function speakCurrentGuide(): void {
  if (speaking) {
    stopVoice();
    return;
  }
  if (!isVoiceSupported()) {
    notify?.('Peramban ini belum mendukung suara pemandu.');
    return;
  }
  if (!enabled) {
    enabled = true;
    writeEnabled(true);
    emit();
  }
  speak(getCurrentGuideText(), { force: true, tag: 'dock' });
}

export function onRouteChange(next: Route, announce: boolean): void {
  route = next;
  guideProvider = null;
  stopVoice();
  if (announce && enabled) {
    speak(PAGE_GUIDES[next], { tag: 'dock' });
  }
}

export function initVoice(notifier?: (msg: string) => void): void {
  notify = notifier;
  const dock = document.querySelector<HTMLElement>('#voice-dock');
  if (!dock) return;

  // Beberapa peramban memuat daftar suara secara asinkron.
  if (isVoiceSupported()) window.speechSynthesis.getVoices();

  const renderDock = (): void => {
    if (speaking) {
      dock.innerHTML = `
        <button type="button" class="voice-fab speaking" data-voice-action="stop" aria-label="Hentikan suara pemandu">
          ${icons.stop(18)}<span>Hentikan</span><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </button>`;
    } else if (enabled) {
      dock.innerHTML = `
        <div class="voice-pill">
          <button type="button" class="voice-fab active" data-voice-action="read" aria-label="Bacakan panduan halaman ini">
            ${icons.volume(18)}<span>Bacakan</span>
          </button>
          <button type="button" class="voice-off" data-voice-action="off" aria-label="Matikan suara pemandu" title="Matikan suara pemandu">
            ${icons.x(15)}
          </button>
        </div>`;
    } else {
      dock.innerHTML = `
        <button type="button" class="voice-fab" data-voice-action="start" aria-label="Aktifkan dan dengarkan suara pemandu">
          ${icons.volume(18)}<span>Suara</span>
        </button>`;
    }
  };

  dock.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-voice-action]');
    const action = btn?.dataset.voiceAction;
    if (!action) return;
    if (action === 'stop') {
      stopVoice();
    } else if (action === 'off') {
      setVoiceOn(false);
      notify?.('Suara pemandu dimatikan.');
    } else if (action === 'read' || action === 'start') {
      if (action === 'start') notify?.('Suara pemandu aktif.');
      speakCurrentGuide();
    }
  });

  window.addEventListener('pagehide', stopVoice);
  subscribeVoice(renderDock);
  renderDock();
}
