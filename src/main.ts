import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import './pages/pages.css';
import './ciko/ciko.css';
import './community.css';
import { chatMarkup, initChat, openChat } from './ciko/chat';
import { cikoWidget, initCiko } from './ciko/mascot';
import { initTour, startTour, tourMarkup } from './ciko/tour';
import { footer, header } from './components/sections';
import { applyLansia } from './family';
import { initNav, setActiveNav } from './nav';
import { bantuan } from './pages/bantuan';
import { cekPesan } from './pages/cekpesan';
import { home } from './pages/home';
import { keluarga } from './pages/keluarga';
import type { Page } from './pages/shared';
import { verifikasi } from './pages/verifikasi';
import { go, initRouter, routeFromHash, type Route } from './router';
import { dialogs, initUI, toast } from './ui';
import { initVoice, onRouteChange } from './voice';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Elemen #app tidak ditemukan');

const PAGES: Record<Route, Page> = {
  home,
  keluarga,
  verifikasi,
  'cek-pesan': cekPesan,
  bantuan,
};

app.innerHTML = `
${header()}
<main id="konten" tabindex="-1"></main>
${footer()}
${dialogs()}
${cikoWidget()}
${chatMarkup()}
${tourMarkup()}`;

const view = document.querySelector<HTMLElement>('#konten')!;
let cleanup: void | (() => void);
let rendered = false;

function render(route: Route): void {
  if (typeof cleanup === 'function') cleanup();
  const page = PAGES[route];
  view.dataset.route = route;
  view.innerHTML = page.markup();
  onRouteChange(route, rendered);
  cleanup = page.init();
  document.title = page.title;
  setActiveNav(route);

  // Halaman baru mulai dari atas. Di Beranda, hash seperti "#fitur" menggulir ke bagiannya.
  const anchor = route === 'home' ? window.location.hash.slice(1) : '';
  const el = anchor ? document.getElementById(anchor) : null;
  if (el) el.scrollIntoView({ block: 'start' });
  else if (rendered) window.scrollTo(0, 0);
  rendered = true;
}

applyLansia();
initNav();
initUI();
initVoice(toast);
initTour();
initChat();
initCiko({
  // Tur menyorot isi Beranda, jadi pindah ke Beranda lebih dulu bila perlu.
  tour: () => {
    if (routeFromHash() !== 'home') go('#beranda');
    startTour();
  },
  chat: openChat,
});
initRouter(render);
