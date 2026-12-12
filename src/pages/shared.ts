import { cikoSvg } from '../ciko/mascot';

export type Page = {
  title: string;
  markup: () => string;
  // Dipanggil setelah markup dipasang. Boleh mengembalikan fungsi pembersih.
  init: () => void | (() => void);
};

// Kepala halaman: judul dua baris (baris kedua beraksen teal), subjudul, dan maskot dengan balon ucapan.
// Pola ini mengikuti situs referensi yang dikirim pengguna, dengan warna dan maskot JEDA.
export const pageHero = (o: { title: string; accent: string; sub: string; bubble: string; badge?: string }): string => `
<section class="page-hero">
  <div class="page-hero-text">
    <h1>${o.title}<br /><span class="accent">${o.accent}</span></h1>
    <p>${o.sub}</p>
  </div>
  <div class="page-hero-art" aria-hidden="true">
    <span class="blob b1"></span><span class="blob b2"></span>
    <span class="speech">${o.bubble}</span>
    ${cikoSvg(300, 'hero-ciko')}
    ${o.badge ? `<span class="art-badge">${o.badge}</span>` : ''}
  </div>
</section>`;

// Kartu utama dengan penanda "siap" kecil di kanan atas, seperti kartu formulir pada referensi.
export const cardHead = (icon: string, title: string, sub: string, chip = ''): string => `
<div class="pcard-head">
  <span class="pcard-ico">${icon}</span>
  <div><h2>${title}</h2><p>${sub}</p></div>
  ${chip ? `<span class="ready-chip"><i></i>${chip}</span>` : ''}
</div>`;
