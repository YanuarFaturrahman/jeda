import type { Route } from './router';

const ID_OF: Record<Route, string> = {
  home: 'beranda',
  keluarga: 'keluarga',
  verifikasi: 'verifikasi',
  'cek-pesan': 'cek-pesan',
  bantuan: 'bantuan',
};

// Tandai menu yang sedang dibuka. Dipanggil router setiap kali halaman berganti.
export function setActiveNav(route: Route): void {
  const id = ID_OF[route];
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === id;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const nav = document.querySelector<HTMLElement>('.nav');
  nav?.classList.remove('open');
  document.querySelector('.nav-toggle')?.setAttribute('aria-expanded', 'false');
}

export function initNav(): void {
  const bar = document.querySelector<HTMLElement>('#nav-progress');
  const toggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
  const nav = document.querySelector<HTMLElement>('.nav');

  // Garis progres scroll di bawah navbar.
  const onScroll = (): void => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (bar) bar.style.width = `${p * 100}%`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', onScroll);
  onScroll();

  // Menu mobile.
  toggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open') ?? false;
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) =>
    a.addEventListener('click', () => {
      nav?.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    }),
  );

  // Tautan lewati: pindahkan fokus ke konten tanpa mengubah halaman.
  document.querySelector('.skip-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector<HTMLElement>('#konten')?.focus();
  });
}

// Hitung mundur dekoratif pada mockup ponsel di hero. Mengembalikan fungsi pembersih.
export function initPhoneCountdown(): () => void {
  const el = document.querySelector<HTMLElement>('#phone-count');
  if (!el) return () => undefined;
  let n = 60;
  const id = window.setInterval(() => {
    if (document.hidden) return;
    n = n <= 0 ? 60 : n - 1;
    el.textContent = String(n);
  }, 1000);
  return () => window.clearInterval(id);
}

