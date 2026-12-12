// Ikon garis sederhana (24x24). Semua dekoratif kecuali dibungkus label oleh pemanggil.
const svg = (body: string, size = 24): string =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const icons = {
  pause: (s = 24) => svg('<rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/>', s),
  key: (s = 24) => svg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9-9"/><path d="m16 7 3 3"/><path d="m13.5 9.5 2 2"/>', s),
  swap: (s = 24) => svg('<path d="M7 7h13"/><path d="m16 3 4 4-4 4"/><path d="M17 17H4"/><path d="m8 13-4 4 4 4"/>', s),
  message: (s = 24) => svg('<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/>', s),
  flag: (s = 24) => svg('<path d="M5 22V4"/><path d="M5 4h12l-2 4 2 4H5"/>', s),
  heart: (s = 24) => svg('<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.8l8.8-8.8a5.2 5.2 0 0 0 0-7.4z"/>', s),
  phoneOff: (s = 24) => svg('<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.9-1.9a2 2 0 0 1 2.1-.4c.8.3 1.6.5 2.4.6a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.8.3 1.6.6 2.4a2 2 0 0 1-.4 2.1z"/><path d="m22 2-20 20"/>', s),
  users: (s = 24) => svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>', s),
  book: (s = 24) => svg('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>', s),
  check: (s = 24) => svg('<path d="M20 6 9 17l-5-5"/>', s),
  alert: (s = 24) => svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>', s),
  x: (s = 24) => svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', s),
  arrowRight: (s = 24) => svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', s),
  arrowUpRight: (s = 16) => svg('<path d="M7 17 17 7"/><path d="M7 7h10v10"/>', s),
  plus: (s = 24) => svg('<path d="M12 5v14"/><path d="M5 12h14"/>', s),
  sparkle: (s = 24) => svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>', s),
  chat: (s = 24) => svg('<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.7-.8L3 21l1.9-5.1A8.4 8.4 0 1 1 21 11.5z"/>', s),
  send: (s = 24) => svg('<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/>', s),
  chevron: (s = 24) => svg('<path d="m9 18 6-6-6-6"/>', s),
  shield: (s = 24) => svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', s),
  lock: (s = 24) => svg('<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', s),
  bell: (s = 24) => svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', s),
  bellOff: (s = 24) => svg('<path d="M6 8a6 6 0 0 1 9.3-5"/><path d="M18 8c0 3 .6 5.2 1.4 6.8"/><path d="M3 17s3-2 3-9"/><path d="M3 17h13"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/><path d="m3 3 18 18"/>', s),
  volume: (s = 24) => svg('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>', s),
  stop: (s = 24) => svg('<rect x="6" y="6" width="12" height="12" rx="2.5"/>', s),
  refresh: (s = 24) => svg('<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>', s),
  arrowLeft: (s = 24) => svg('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>', s),
  play: (s = 24) => svg('<path d="m7 4 13 8-13 8z"/>', s),
};

// Ikon duotone untuk kartu fitur: garis berwarna + isian tipis senada (gaya ilustratif).
const duoSvg = (body: string, size = 24): string =>
  `<svg class="icon icon-duo" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
const f = 'fill="currentColor" fill-opacity=".16"';

export const duo = {
  pause: (s = 24) => duoSvg(`<rect x="3" y="3" width="18" height="18" rx="6" ${f}/><rect x="8" y="7.5" width="2.6" height="9" rx="1.2"/><rect x="13.4" y="7.5" width="2.6" height="9" rx="1.2"/>`, s),
  key: (s = 24) => duoSvg(`<circle cx="8" cy="15" r="5" ${f}/><circle cx="8" cy="15" r="1.6"/><path d="m11.6 11.4 8.4-8.4"/><path d="m16.5 6.5 2.5 2.5"/><path d="m14 9 1.8 1.8"/>`, s),
  swap: (s = 24) => duoSvg(`<rect x="2.5" y="4" width="19" height="16" rx="5" ${f} stroke="none"/><path d="M6 9h12"/><path d="m15 6 3 3-3 3"/><path d="M18 15H6"/><path d="m9 12-3 3 3 3"/>`, s),
  message: (s = 24) => duoSvg(`<path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H8.5L4 20.5V6a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 6z" ${f}/><path d="M8 8.5h8"/><path d="M8 12.5h5"/>`, s),
  flag: (s = 24) => duoSvg(`<path d="M5.5 4.5h12l-2.2 4 2.2 4h-12z" ${f}/><path d="M5.5 21.5v-17"/><circle cx="5.5" cy="21.5" r=".6"/>`, s),
  heart: (s = 24) => duoSvg(`<path d="M20.4 5.9a5 5 0 0 0-7.1 0L12 7.2l-1.3-1.3a5 5 0 0 0-7.1 7.1l8.4 8.4 8.4-8.4a5 5 0 0 0 0-7.1z" ${f}/><path d="M8 11h2l1-2 2 4 1-2h2"/>`, s),
};
