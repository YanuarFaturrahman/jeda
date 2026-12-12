import { analyze } from '../analyzer';
import { icons } from '../icons';
import { go } from '../router';
import { runAction } from '../ui';
import { FALLBACK, findTopic, GREETING, GREETING_RE, type Topic } from './knowledge';
import { cikoSvg, NAME } from './mascot';
import { startTour } from './tour';

export const chatMarkup = (): string => `
<section class="chat" id="chat" role="dialog" aria-labelledby="chat-title" hidden>
  <header class="chat-head">
    <span class="chat-head-av">${cikoSvg(46)}</span>
    <div class="chat-head-text">
      <h2 id="chat-title">Tanya ${NAME}</h2>
      <p>Pemandu tenang JEDA</p>
    </div>
    <button type="button" class="chat-close" id="chat-close" aria-label="Tutup chat">${icons.x(22)}</button>
  </header>
  <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Percakapan dengan ${NAME}" tabindex="0"></div>
  <form class="chat-form" id="chat-form" autocomplete="off">
    <label class="sr-only" for="chat-input">Tulis pertanyaan</label>
    <textarea id="chat-input" rows="1" maxlength="600" placeholder="Tulis pertanyaan…"></textarea>
    <button type="submit" class="chat-send" id="chat-send" disabled>${icons.send(20)}<span>Kirim</span></button>
  </form>
  <p class="chat-note">Jawaban berasal dari panduan bawaan dan diproses di peramban. ${NAME} menjelaskan, tidak memvonis, dan tidak mengirim pesanmu ke server.</p>
</section>`;

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Teks jawaban: baris baru dipertahankan, selain itu sudah aman karena berasal dari basis jawaban.
const paragraph = (s: string): string => `<p>${escapeHtml(s).replace(/\n/g, '<br />')}</p>`;

let panel: HTMLElement;
let log: HTMLElement;
let input: HTMLTextAreaElement;
let send: HTMLButtonElement;
let started = false;
let busy = false;

const scrollDown = (): void => {
  log.scrollTop = log.scrollHeight;
};

// Jawaban panjang: tampilkan awal jawabannya, bukan ujung bawahnya.
const scrollToLatestAnswer = (): void => {
  const msgs = log.querySelectorAll<HTMLElement>('.msg.bot');
  const last = msgs[msgs.length - 1];
  if (!last) return scrollDown();
  log.scrollTop = Math.min(last.offsetTop - 8, log.scrollHeight - log.clientHeight);
};

function clearChips(): void {
  log.querySelectorAll('.chat-chips').forEach((el) => el.remove());
}

function chipsHtml(items: string[]): string {
  return `<div class="chat-chips">
    <p class="chat-chips-label">Tanya lanjut</p>
    <div class="chat-chips-row">${items.map((q) => `<button type="button" class="chip-q" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('')}</div>
  </div>`;
}

function addUser(text: string): void {
  log.insertAdjacentHTML('beforeend', `<div class="msg user"><div class="bubble-user">${escapeHtml(text)}</div></div>`);
  scrollDown();
}

function addBot(topic: Topic, extraHtml = ''): void {
  const link = topic.link
    ? `<button type="button" class="bubble-link" data-act="${topic.link.act}"><span>${topic.link.label}</span>${icons.chevron(20)}</button>`
    : '';
  log.insertAdjacentHTML(
    'beforeend',
    `<div class="msg bot">
      <span class="msg-av">${cikoSvg(36)}</span>
      <div class="card-answer">
        <div class="bubble-text">${topic.text.map(paragraph).join('')}${extraHtml}</div>
        ${link}
      </div>
    </div>
    ${chipsHtml(topic.next)}`,
  );
  scrollToLatestAnswer();
}

// Pesan yang ditempel pengguna: tampilkan tanda bahaya per poin, bukan vonis.
function analysisTopic(text: string): { topic: Topic; extra: string } | null {
  const hits = analyze(text);
  const looksLikeQuestion = text.trim().endsWith('?');
  if (hits.length === 0 || (hits.length === 1 && text.length < 40) || (looksLikeQuestion && hits.length < 3)) return null;
  const extra = `<ul class="chat-hits">${hits
    .map(
      (h) => `<li><b>${h.label}</b><span>${escapeHtml(h.why)}</span><span class="chat-check">${icons.check(16)}${escapeHtml(h.check)}</span></li>`,
    )
    .join('')}</ul>`;
  return {
    topic: {
      id: 'analisis',
      test: /$^/,
      text: [
        `Ada ${hits.length} tanda yang patut dicurigai pada pesan itu. Ini penjelasan, bukan vonis, dan keputusan tetap di tanganmu. Jangan transfer dulu.`,
      ],
      link: { label: 'Coba Mode Tenang', act: 'calm' },
      next: ['Apa itu Sandi Keluarga?', 'Bagaimana verifikasi silang?', 'Bagaimana cara melapor?'],
    },
    extra,
  };
}

function reply(text: string): void {
  const analysis = analysisTopic(text);
  if (analysis) return addBot(analysis.topic, analysis.extra);
  if (text.length < 30 && GREETING_RE.test(text.toLowerCase())) return addBot(GREETING);
  addBot(findTopic(text) ?? FALLBACK);
}

function ask(text: string): void {
  const q = text.trim();
  if (!q || busy) return;
  busy = true;
  clearChips();
  addUser(q);
  input.value = '';
  grow();
  syncSend();

  // Indikator mengetik singkat agar jawaban tidak terasa muncul tiba-tiba.
  log.insertAdjacentHTML(
    'beforeend',
    `<div class="msg bot typing" aria-hidden="true"><span class="msg-av">${cikoSvg(36)}</span><div class="typing-dots"><i></i><i></i><i></i></div></div>`,
  );
  scrollDown();
  window.setTimeout(() => {
    log.querySelector('.typing')?.remove();
    reply(q);
    busy = false;
  }, 520);
}

function grow(): void {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
}

const syncSend = (): void => {
  send.disabled = input.value.trim().length === 0;
};

export function openChat(): void {
  if (!panel.hidden) return;
  panel.hidden = false;
  document.body.classList.add('chat-open');
  if (!started) {
    started = true;
    addBot(GREETING);
  }
  input.focus({ preventScroll: true });
}

export function closeChat(returnFocus = true): void {
  if (panel.hidden) return;
  panel.hidden = true;
  document.body.classList.remove('chat-open');
  if (returnFocus) document.querySelector<HTMLElement>('#ciko-fab')?.focus({ preventScroll: true });
}

function perform(act: string): void {
  if (act === 'tour') {
    closeChat(false);
    startTour();
  } else if (act.startsWith('#') || act.startsWith('/')) {
    // "#bagian" di Beranda atau "/halaman" (Keluarga, Verifikasi, Cek Pesan, Bantuan).
    closeChat(false);
    go(act);
  } else {
    runAction(act);
  }
}

export function initChat(): void {
  panel = document.querySelector<HTMLElement>('#chat')!;
  log = document.querySelector<HTMLElement>('#chat-log')!;
  input = document.querySelector<HTMLTextAreaElement>('#chat-input')!;
  send = document.querySelector<HTMLButtonElement>('#chat-send')!;
  const form = document.querySelector<HTMLFormElement>('#chat-form')!;

  document.querySelector('#chat-close')!.addEventListener('click', () => closeChat());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
    input.focus();
  });
  input.addEventListener('input', () => {
    grow();
    syncSend();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  log.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const chip = target.closest<HTMLElement>('.chip-q');
    if (chip) return ask(chip.dataset.q ?? '');
    const link = target.closest<HTMLElement>('.bubble-link');
    if (link) perform(link.dataset.act ?? '');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) closeChat();
  });
}
