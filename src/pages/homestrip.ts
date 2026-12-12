import './homestrip.css';
import { DAILY_TIPS } from '../data';
import { loadMembers } from '../family';
import { icons } from '../icons';
import { esc } from '../util';

// Dua blok kecil Beranda sesuai Tabel 4 proposal: status keluarga (siapa saja yang terhubung) dan satu tips harian.
// Status "Terhubung" adalah simulasi pada prototipe web. Data anggota berasal dari halaman Keluarga.
export const homeStrip = (): string => {
  const members = loadMembers();
  const day = Math.floor(Date.now() / 86_400_000);
  const tip = DAILY_TIPS[day % DAILY_TIPS.length];
  return `
<section class="hs2 container" aria-label="Status keluarga dan tips harian">
  <div class="hs2-card">
    <div class="hs2-head"><span class="hs2-ico">${icons.users(20)}</span><h2>Keluarga terhubung</h2><a class="hs2-link" href="#/keluarga">Atur ${icons.arrowRight(14)}</a></div>
    ${members.length
      ? `<ul class="hs2-members">${members.map((m) => `<li><span class="avatar" aria-hidden="true">${esc(m.name.charAt(0).toUpperCase())}</span><span><b>${esc(m.name)}</b><small><i class="hs2-dot"></i>Terhubung · ${esc(m.role)}</small></span></li>`).join('')}</ul>`
      : '<p class="hs2-empty">Belum ada anggota. Tambahkan keluarga agar jalur verifikasi aktif.</p>'}
  </div>
  <div class="hs2-card hs2-tip">
    <div class="hs2-head"><span class="hs2-ico amber">${icons.sparkle(20)}</span><h2>Tips harian</h2></div>
    <p>${esc(tip)}</p>
  </div>
</section>`;
};
