import { icons } from '../icons';

// Nama maskot. Cukup ubah di sini untuk mengganti nama di seluruh antarmuka.
export const NAME = 'Ciko';

// Maskot Ciko: makhluk bulat berwarna teal dengan lambang jeda di perut.
// Tanpa gradien/ID, jadi aman dipakai berkali-kali dalam satu halaman.
export function cikoSvg(size = 84, cls = ''): string {
  return `
<svg class="ciko-svg ${cls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <ellipse cx="60" cy="112" rx="28" ry="4.5" fill="#0b4a50" opacity=".15"/>
  <path d="M60 21V12" stroke="#0b4a50" stroke-width="3" stroke-linecap="round"/>
  <circle class="ciko-bulb" cx="60" cy="9" r="5" fill="#f5b83d" stroke="#b45309" stroke-width="1.5"/>
  <ellipse cx="46" cy="108" rx="11" ry="5" fill="#0b4a50"/>
  <ellipse cx="74" cy="108" rx="11" ry="5" fill="#0b4a50"/>
  <ellipse cx="18" cy="72" rx="7" ry="12" transform="rotate(18 18 72)" fill="#17737b"/>
  <path d="M60 19C86 19 101 40 101 66C101 92 83 107 60 107C37 107 19 92 19 66C19 40 34 19 60 19Z" fill="#1d8790"/>
  <ellipse cx="41" cy="36" rx="9" ry="5" transform="rotate(-30 41 36)" fill="#fff" opacity=".2"/>
  <g class="ciko-arm"><ellipse cx="105" cy="58" rx="7" ry="13" transform="rotate(-28 105 58)" fill="#17737b"/></g>
  <ellipse cx="60" cy="56" rx="31" ry="20" fill="#e8f6f4"/>
  <g class="ciko-eyes">
    <circle cx="48" cy="54" r="5" fill="#1b2a2e"/><circle cx="72" cy="54" r="5" fill="#1b2a2e"/>
    <circle cx="49.8" cy="52.2" r="1.7" fill="#fff"/><circle cx="73.8" cy="52.2" r="1.7" fill="#fff"/>
  </g>
  <ellipse cx="38" cy="64" rx="5" ry="3" fill="#f4a29b" opacity=".75"/>
  <ellipse cx="82" cy="64" rx="5" ry="3" fill="#f4a29b" opacity=".75"/>
  <path d="M53 64Q60 71 67 64" stroke="#1b2a2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="91" r="12" fill="#e8f6f4"/>
  <rect x="54.5" y="84.5" width="4" height="13" rx="2" fill="#0f5c63"/>
  <rect x="61.5" y="84.5" width="4" height="13" rx="2" fill="#0f5c63"/>
</svg>`;
}

export const cikoWidget = (): string => `
<div class="ciko" id="ciko">
  <div class="ciko-menu" id="ciko-menu" role="group" aria-label="Bantuan dari ${NAME}">
    <button type="button" class="ciko-opt" data-ciko="tour">${icons.book(20)}<span>Lihat Panduan</span></button>
    <button type="button" class="ciko-opt" data-ciko="chat">${icons.chat(20)}<span>Tanya ${NAME}</span></button>
  </div>
  <div class="ciko-hint" id="ciko-hint" hidden>
    <button type="button" class="ciko-hint-go" id="ciko-hint-go">Baru di sini? <b>${NAME} tunjukkan cara pakainya.</b></button>
    <button type="button" class="ciko-hint-x" id="ciko-hint-x" aria-label="Tutup saran">${icons.x(16)}</button>
  </div>
  <button type="button" class="ciko-fab" id="ciko-fab" aria-haspopup="true" aria-expanded="false" aria-controls="ciko-menu" aria-label="${NAME}, pemandu JEDA. Buka menu bantuan">
    <span class="ciko-avatar">${cikoSvg(84)}</span>
    <span class="ciko-name" aria-hidden="true">${NAME}</span>
  </button>
</div>`;

type Handlers = { tour: () => void; chat: () => void };

export function initCiko(handlers: Handlers): void {
  const root = document.querySelector<HTMLElement>('#ciko')!;
  const fab = document.querySelector<HTMLButtonElement>('#ciko-fab')!;
  const menu = document.querySelector<HTMLElement>('#ciko-menu')!;
  const options = [...menu.querySelectorAll<HTMLButtonElement>('.ciko-opt')];

  const hint = document.querySelector<HTMLElement>('#ciko-hint')!;
  const KEY = 'jeda-ciko-hint';
  const seen = (): boolean => {
    try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; }
  };
  const hideHint = (): void => {
    hint.hidden = true;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* penyimpanan dinonaktifkan: abaikan */ }
  };
  // Saran muncul sebentar setelah halaman terbuka, hanya sekali per sesi.
  if (!seen()) window.setTimeout(() => { if (!seen()) hint.hidden = false; }, 1800);
  document.querySelector('#ciko-hint-x')!.addEventListener('click', hideHint);
  document.querySelector('#ciko-hint-go')!.addEventListener('click', () => {
    hideHint();
    handlers.tour();
  });

  const isOpen = (): boolean => root.classList.contains('open');
  const setOpen = (open: boolean, focusFirst = false): void => {
    if (open) hideHint();
    root.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) options[0]?.focus();
  };

  fab.addEventListener('click', () => setOpen(!isOpen(), true));

  menu.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-ciko]');
    if (!btn) return;
    setOpen(false);
    handlers[btn.dataset.ciko as keyof Handlers]?.();
  });

  // Klik di luar menu menutupnya.
  document.addEventListener('click', (e) => {
    if (isOpen() && !root.contains(e.target as Node)) setOpen(false);
  });

  // Esc menutup menu; panah atas/bawah berpindah antar pilihan.
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      setOpen(false);
      fab.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const i = options.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key === 'ArrowDown' ? (i + 1) % options.length : (i - 1 + options.length) % options.length;
      options[next]?.focus();
    }
  });
}
