import './keluarga.css';
import { MODE_LANSIA_FEATURES, MODE_LANSIA_VOICE, PENDAMPING_POINTS, SANDI_TIP_STEPS } from '../data';
import {
  ROLES, addMember, addMonths, addSandi, isLansia, loadMembers, loadRotasi, loadSandi, loadTipsDone,
  removeMember, removeSandi, saveRotasi, saveTipsDone, toggleLansia,
} from '../family';
import { icons } from '../icons';
import { toast } from '../ui';
import { esc, fmtDate } from '../util';
import { getSpeakingTag, isVoiceOn, speak, stopVoice, subscribeVoice, toggleVoice } from '../voice';
import { cardHead, pageHero, type Page } from './shared';

const EXAMPLES = ['Nama kucing pertama kita', 'Kota tempat kita liburan terakhir', 'Makanan yang selalu dimasak nenek'];

const markup = (): string => `
<div class="page container">
  ${pageHero({
    title: 'Sepakati sandi,',
    accent: 'saling menjaga.',
    sub: 'Daftar keluarga, Sandi Keluarga, dan kontak darurat dalam satu tempat. Disepakati sebelum ada kejadian.',
    bubble: 'Satu keluarga,<br />satu kesepakatan.',
  })}

  <div class="grid-2">
    <section class="pcard" aria-labelledby="kel-anggota">
      ${cardHead(icons.users(26), 'Anggota keluarga', 'Orang yang bisa kamu hubungi lewat kanal lain.', 'Contoh data')}
      <ul class="member-list" id="member-list"></ul>
      <form class="mini-form" id="member-form" novalidate>
        <div class="field"><label for="mf-name">Nama</label><input id="mf-name" name="name" type="text" maxlength="40" placeholder="Mis. Dimas" autocomplete="off" required /></div>
        <div class="field"><label for="mf-role">Peran</label>
          <select id="mf-role" name="role">${ROLES.map((r) => `<option>${r}</option>`).join('')}</select></div>
        <div class="field"><label for="mf-phone">Nomor ponsel <small>(opsional)</small></label><input id="mf-phone" name="phone" type="tel" maxlength="20" placeholder="08xx xxxx xxxx" autocomplete="off" /></div>
        <label class="check"><input type="checkbox" name="emergency" /> Jadikan kontak darurat</label>
        <button class="btn btn-primary" type="submit">${icons.plus(18)} Tambah anggota</button>
      </form>
      <p class="pnote">Demo ini menyimpan data hanya di peramban ini. Tidak ada yang dikirim ke server.</p>
    </section>

    <section class="pcard" aria-labelledby="kel-sandi">
      ${cardHead(icons.key(26), 'Sandi Keluarga', 'Pertanyaan yang hanya diketahui keluarga, dirotasi berkala.')}
      <ul class="sandi-list" id="sandi-list"></ul>
      <form class="mini-form" id="sandi-form" novalidate>
        <div class="field"><label for="sf-q">Pertanyaan</label><input id="sf-q" name="q" type="text" maxlength="90" placeholder="Mis. Nama kucing pertama kita" autocomplete="off" required /></div>
        <div class="chips" aria-label="Contoh pertanyaan">${EXAMPLES.map((e) => `<button type="button" class="chip-btn" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div>
        <div class="field"><label for="sf-a">Jawaban</label><input id="sf-a" name="a" type="text" maxlength="60" placeholder="Jawaban yang hanya keluarga tahu" autocomplete="off" required /></div>
        <button class="btn btn-primary" type="submit">${icons.key(18)} Simpan sandi</button>
      </form>
      <div class="field rotasi">
        <label for="rotasi">Ingatkan untuk mengganti</label>
        <select id="rotasi"><option value="6">Setiap 6 bulan</option><option value="12">Setiap 12 bulan</option></select>
      </div>
      <p class="pnote">Jangan memasukkan sandi aslimu di demo ini. Versi aplikasi menyimpannya terenkripsi di perangkat dan baru menampilkan jawaban setelah kamu bertanya kepada penelepon.</p>
    </section>
  </div>

  <section class="pcard wide tips-card" aria-labelledby="kel-tips">
    <div class="pcard-head">
      <span class="pcard-ico">${icons.sparkle(26)}</span>
      <div><h2 id="kel-tips">Cara memilih sandi yang kuat</h2><p>Lima kebiasaan kecil yang membuat sandi sulit ditebak. Baca satu per satu, tandai yang sudah kalian lakukan.</p></div>
      <div class="tip-ring" id="tip-ring" role="img"></div>
    </div>
    <div class="tips">
      <div class="tips-nav" id="tips-nav" role="tablist" aria-label="Lima kebiasaan sandi" aria-orientation="vertical">
        ${SANDI_TIP_STEPS.map((t, i) => `
        <button type="button" class="tip-tab" role="tab" id="tip-tab-${i}" aria-controls="tip-panel" data-tip="${i}">
          <span class="tip-num"></span>
          <span class="tip-tab-txt"><b>${t.title}</b><small>${t.short}</small></span>
        </button>`).join('')}
      </div>
      <div class="tip-panel" id="tip-panel" role="tabpanel" aria-live="polite" tabindex="-1"></div>
    </div>
  </section>

  <div class="grid-2">
    <section class="pcard tone-sand-card pend" aria-labelledby="kel-pend">
      ${cardHead(icons.heart(26), 'Pendamping', 'Anak atau cucu yang membantu dari jauh.')}
      <ol class="pend-points">${PENDAMPING_POINTS.map((t, i) => `
        <li><span class="pp-n">${i + 1}</span><span class="pp-t">${t}</span>${i === 1 ? `<button type="button" class="pp-try" data-try="silent">Coba ${icons.arrowRight(14)}</button>` : ''}${i === 2 ? `<button type="button" class="pp-try" data-try="priv">Lihat ${icons.arrowRight(14)}</button>` : ''}</li>`).join('')}
      </ol>
      <div class="pd" aria-label="Simulasi layar Pendamping">
        <div class="pd-top">
          <b>Simulasi layar Pendamping</b>
          <button type="button" class="mini-switch" id="pd-silent" role="switch" aria-checked="false"><i class="mini-knob"></i><span>Ponsel senyap</span></button>
        </div>
        <div class="phone-wrap"><div class="phone" id="pd-phone" role="group" aria-label="Tampilan ponsel Pendamping"></div></div>
        <div class="pd-ctl" id="pd-ctl" aria-live="polite"></div>
        <div class="pd-priv" id="pd-priv">
          <span class="pd-lock">${icons.lock(18)}</span>
          <div>
            <b>Tidak bisa dilihat Pendamping</b>
            <div class="pd-redact"><span>Isi pesan</span><i></i></div>
            <div class="pd-redact"><span>Isi panggilan</span><i></i></div>
          </div>
        </div>
        <button class="btn btn-primary pd-go" type="button" id="pd-go"></button>
      </div>
    </section>

    <section class="pcard tone-teal-card lansia-card" aria-labelledby="kel-lansia">
      ${cardHead(icons.shield(26), 'Mode Lansia', 'Teks dan tombol lebih besar untuk orang tua.')}
      <p class="plain-p">Saat menyala, ukuran huruf dan tombol di seluruh situs membesar. Cobalah, lalu pindah ke halaman lain.</p>
      <div class="lp" role="radiogroup" aria-label="Pilih tampilan">
        <button type="button" class="lp-opt" role="radio" data-lp="off">
          <span class="lp-tag">Biasa</span>
          <span class="lp-mock"><span class="lp-q">Ada telepon mencurigakan?</span><span class="lp-btn">Verifikasi</span></span>
        </button>
        <button type="button" class="lp-opt" role="radio" data-lp="on">
          <span class="lp-tag">Mode Lansia</span>
          <span class="lp-mock big"><span class="lp-q">Ada telepon mencurigakan?</span><span class="lp-btn">Verifikasi</span></span>
        </button>
      </div>
      <div class="lansia-switches">
        <button class="switch" type="button" id="lansia-switch" role="switch" aria-checked="false"><span class="knob"></span><b>Mode Lansia</b></button>
        <button class="switch" type="button" id="voice-switch" role="switch" aria-checked="false"><span class="knob"></span><b>Suara Pemandu</b></button>
      </div>
      <ul class="lp-feats">${MODE_LANSIA_FEATURES.map((f) => `<li>${icons.check(15)}${f}</li>`).join('')}</ul>
      <div class="voice">
        <button type="button" class="btn btn-outline voice-btn" id="voice-btn"></button>
        <p class="voice-line" id="voice-line">${MODE_LANSIA_VOICE}</p>
      </div>
    </section>
  </div>
</div>`;

function init(): () => void {
  const root = document.querySelector<HTMLElement>('.page')!;
  const memberList = root.querySelector<HTMLUListElement>('#member-list')!;
  const sandiList = root.querySelector<HTMLUListElement>('#sandi-list')!;
  const rotasi = root.querySelector<HTMLSelectElement>('#rotasi')!;
  const sw = root.querySelector<HTMLButtonElement>('#lansia-switch')!;
  const voiceSw = root.querySelector<HTMLButtonElement>('#voice-switch')!;
  const revealed = new Set<string>();
  const timers: number[] = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Beri tanda singkat pada bagian yang sedang dibicarakan, supaya mata langsung tahu ke mana harus melihat.
  const flash = (el: HTMLElement | null, focus = false): void => {
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (focus) (el as HTMLElement).focus({ preventScroll: true });
    const box = el.closest<HTMLElement>('.field, .pd-priv, .mini-switch, .pcard') ?? el;
    box.classList.remove('flash');
    void box.offsetWidth;
    box.classList.add('flash');
    timers.push(window.setTimeout(() => box.classList.remove('flash'), 1500));
  };

  /* ---------- Cara memilih sandi yang kuat ---------- */
  const tipNav = root.querySelector<HTMLElement>('#tips-nav')!;
  const tipPanel = root.querySelector<HTMLElement>('#tip-panel')!;
  const tipRing = root.querySelector<HTMLElement>('#tip-ring')!;
  const tipTabs = Array.from(tipNav.querySelectorAll<HTMLButtonElement>('.tip-tab'));
  const TIP_N = SANDI_TIP_STEPS.length;
  const RING = 2 * Math.PI * 22;
  let tip = 0;
  let tipDone = new Set<number>(loadTipsDone().filter((i) => i >= 0 && i < TIP_N));

  const tipLive = (i: number): string => {
    if (i === 2) return `Pengingat kamu saat ini: setiap ${loadRotasi()} bulan.`;
    if (i === 0 || i === 3) {
      const n = loadSandi().length;
      return `Saat ini ada ${n} Sandi Keluarga di daftarmu.${i === 3 && n < 2 ? ' Tambahkan satu lagi supaya ada cadangan.' : ''}`;
    }
    return '';
  };

  const refreshLive = (): void => {
    const el = tipPanel.querySelector<HTMLElement>('.tp-live');
    if (el) el.innerHTML = `<i></i>${tipLive(tip)}`;
  };

  const drawRing = (): void => {
    const n = tipDone.size;
    const all = n === TIP_N;
    tipRing.className = `tip-ring${all ? ' all' : ''}`;
    tipRing.setAttribute('aria-label', `${n} dari ${TIP_N} kebiasaan sudah diterapkan`);
    tipRing.innerHTML = `
      <svg viewBox="0 0 52 52" width="64" height="64" aria-hidden="true">
        <circle cx="26" cy="26" r="22" class="ring-bg" /><circle cx="26" cy="26" r="22" class="ring-fg" stroke-dasharray="${RING}" stroke-dashoffset="${RING * (1 - n / TIP_N)}" transform="rotate(-90 26 26)" />
      </svg>
      <span class="ring-n">${all ? icons.check(22) : `${n}/${TIP_N}`}</span>
      <small>${all ? 'Lengkap' : 'diterapkan'}</small>`;
  };

  const drawTipNav = (): void => {
    tipTabs.forEach((b, i) => {
      const on = i === tip;
      b.classList.toggle('on', on);
      b.classList.toggle('done', tipDone.has(i));
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      b.querySelector('.tip-num')!.innerHTML = tipDone.has(i) ? icons.check(16) : String(i + 1);
    });
    tipPanel.setAttribute('aria-labelledby', `tip-tab-${tip}`);
  };

  const drawTipPanel = (): void => {
    const t = SANDI_TIP_STEPS[tip];
    const done = tipDone.has(tip);
    const live = tipLive(tip);
    const actLabel = t.action === 'rotasi' ? 'Atur pengingat' : t.action === 'sandi' ? 'Isi Sandi Keluarga' : '';
    tipPanel.innerHTML = `
      <div class="tp-in">
        <div class="tp-meta"><span class="tp-step">Langkah ${tip + 1} dari ${TIP_N}</span><span class="tp-bar"><i style="width:${((tip + 1) / TIP_N) * 100}%"></i></span></div>
        <h3>${t.title}</h3>
        <p class="tp-body">${t.body}</p>
        <div class="tp-eg">
          <div class="eg good"><span class="eg-h">${icons.check(16)} Lakukan</span><p>${t.good}</p></div>
          <div class="eg bad"><span class="eg-h">${icons.x(16)} Hindari</span><p>${t.bad}</p></div>
        </div>
        ${live ? `<p class="tp-live"><i></i>${live}</p>` : ''}
        <div class="tp-actions">
          <button type="button" class="tp-done${done ? ' on' : ''}" data-tip-done aria-pressed="${done}">
            <span class="tp-box">${icons.check(16)}</span>${done ? 'Sudah kami lakukan' : 'Tandai sudah kami lakukan'}
          </button>
          ${actLabel ? `<button type="button" class="btn btn-ghost" data-tip-act="${t.action}">${actLabel} ${icons.arrowRight(16)}</button>` : ''}
        </div>
        <div class="tp-nav">
          <button type="button" class="tp-arrow" data-tip-go="-1" aria-label="Langkah sebelumnya"${tip === 0 ? ' disabled' : ''}>${icons.arrowLeft(18)}</button>
          <span class="tp-dots" aria-hidden="true">${SANDI_TIP_STEPS.map((_, i) => `<i class="${i === tip ? 'on' : tipDone.has(i) ? 'done' : ''}"></i>`).join('')}</span>
          <button type="button" class="tp-arrow next" data-tip-go="1" aria-label="Langkah berikutnya"${tip === TIP_N - 1 ? ' disabled' : ''}>${icons.arrowRight(18)}</button>
        </div>
      </div>`;
  };

  const showTip = (i: number, focusTab = false): void => {
    tip = Math.max(0, Math.min(TIP_N - 1, i));
    drawTipNav();
    drawTipPanel();
    if (focusTab) tipTabs[tip].focus();
  };

  tipNav.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); showTip((tip + 1) % TIP_N, true); }
    else if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); showTip((tip + TIP_N - 1) % TIP_N, true); }
    else if (k === 'Home') { e.preventDefault(); showTip(0, true); }
    else if (k === 'End') { e.preventDefault(); showTip(TIP_N - 1, true); }
  });

  /* ---------- Pendamping: simulasi ---------- */
  type Pd = 'idle' | 'wait' | 'ok' | 'fail';
  let pd: Pd = 'idle';
  let silent = false;
  type View = 'lock' | 'app';
  let view: View = 'lock';
  const pdPhone = root.querySelector<HTMLElement>('#pd-phone')!;
  const pdCtl = root.querySelector<HTMLElement>('#pd-ctl')!;
  const pdGo = root.querySelector<HTMLButtonElement>('#pd-go')!;
  const pdSilent = root.querySelector<HTMLButtonElement>('#pd-silent')!;

  const NOTIF: Record<Exclude<Pd, 'idle'>, { t: string; b: string }> = {
    wait: { t: 'Tantangan verifikasi dimulai', b: 'Ibu menerima telepon dari nomor tak dikenal.' },
    ok: { t: 'Terverifikasi', b: 'Penelepon bisa menjawab Sandi Keluarga.' },
    fail: { t: 'Tidak terverifikasi', b: 'Jangan transfer. Hubungi Ibu lewat kanal lain.' },
  };

  const drawPend = (buzz = false): void => {
    const now = new Date();
    const clock = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const day = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
    pdSilent.setAttribute('aria-checked', String(silent));
    pdSilent.classList.toggle('on', silent);
    pdGo.innerHTML = pd === 'idle' ? `${icons.play(16)} Mulai simulasi` : `${icons.refresh(16)} Ulangi simulasi`;
    pdGo.classList.toggle('btn-primary', pd === 'idle');
    pdGo.classList.toggle('btn-outline', pd !== 'idle');

    const status = `
      <div class="ph-status"><span>${clock}</span><span class="ph-si">${silent ? icons.bellOff(12) : ''}<i class="sig"><b></b><b></b><b></b><b></b></i><i class="bat"></i></span></div>`;
    let screen: string;
    if (view === 'app' && pd !== 'idle') {
      const chip = pd === 'wait' ? '<span class="pa-chip wait">Menunggu</span>' : pd === 'ok' ? '<span class="pa-chip ok">Terverifikasi</span>' : '<span class="pa-chip bad">Tidak terverifikasi</span>';
      screen = `
        <div class="ph-app">
          <div class="pa-head"><span class="pa-logo">${icons.pause(14)}</span><b>JEDA Pendamping</b></div>
          <div class="pa-person"><span class="avatar">I</span><div><b>Ibu</b><small>Sedang menerima telepon</small></div>${chip}</div>
          <ol class="pa-steps">
            <li class="done"><i>${icons.check(11)}</i>Tantangan dikirim</li>
            <li class="${pd === 'wait' ? 'now' : 'done'}"><i>${pd === 'wait' ? '' : icons.check(11)}</i>${pd === 'wait' ? 'Menunggu penelepon menjawab' : 'Penelepon menjawab'}</li>
            <li class="${pd === 'wait' ? '' : pd === 'ok' ? 'done' : 'fail'}"><i>${pd === 'ok' ? icons.check(11) : pd === 'fail' ? icons.x(11) : ''}</i>Hasil</li>
          </ol>
          ${pd === 'fail' ? '<div class="pa-warn">Jangan transfer. Hubungi Ibu lewat kanal lain.</div>' : ''}
          <div class="pa-lock">${icons.lock(13)}<span>Isi pesan dan panggilan tidak dapat dibaca</span></div>
          <div class="pa-redact"><i></i><i class="s"></i></div>
        </div>`;
    } else {
      const n = pd === 'idle' ? '' : `
        <button type="button" class="ph-notif ${pd}${silent ? ' silent' : ''}" data-ph="open" aria-label="Buka notifikasi JEDA: ${NOTIF[pd].t}">
          <span class="pn-app">${icons.pause(14)}</span>
          <span class="pn-main">
            <span class="pn-h"><b>JEDA</b><em>Prioritas</em><time>sekarang</time></span>
            <strong>${NOTIF[pd].t}</strong>
            <span class="pn-b">${NOTIF[pd].b}</span>
            ${silent ? '<span class="pn-s">' + icons.bellOff(11) + ' Menembus mode senyap</span>' : ''}
          </span>
        </button>
        ${pd === 'wait' ? '<p class="ph-hint">Ketuk notifikasi untuk membuka</p>' : ''}`;
      screen = `
        <div class="ph-lock"><small>${day}</small><b>${clock}</b></div>
        <div class="ph-notifs">${n || '<p class="ph-empty">Belum ada notifikasi</p>'}</div>`;
    }
    pdPhone.innerHTML = `
      <span class="ph-btn b1"></span><span class="ph-btn b2"></span><span class="ph-btn b3"></span>
      <div class="ph-screen ${view === 'app' && pd !== 'idle' ? 'is-app' : 'is-lock'}">
        <span class="ph-island"></span>
        ${status}
        ${screen}
        <button type="button" class="ph-home" data-ph="home" aria-label="Kembali ke layar kunci"></button>
      </div>`;
    if (buzz) {
      pdPhone.classList.remove('buzz');
      void pdPhone.offsetWidth;
      pdPhone.classList.add('buzz');
    }

    pdCtl.innerHTML = pd === 'idle'
      ? '<p class="pd-cap">Tekan <b>Mulai simulasi</b>, lalu ketuk notifikasi yang muncul di layar ponsel.</p>'
      : pd === 'wait'
        ? `<div class="pd-choice"><small>Apa yang terjadi di telepon Ibu?</small><div><button type="button" class="btn btn-ghost" data-pd="ok">Menjawab dengan benar</button><button type="button" class="btn btn-ghost bad" data-pd="fail">Tidak bisa menjawab</button></div></div>`
        : pd === 'ok'
          ? `<div class="pd-result ok"><span>${icons.check(20)}</span><div><b>Terverifikasi</b><small>Penelepon bisa menjawab Sandi Keluarga.</small></div></div>`
          : `<div class="pd-result bad"><span>${icons.alert(20)}</span><div><b>Tidak terverifikasi</b><small>Jangan transfer. Hubungi Ibu lewat kanal lain.</small></div></div>`;
  };

  /* ---------- Mode Lansia & Suara Pemandu ---------- */
  const lpOpts = Array.from(root.querySelectorAll<HTMLButtonElement>('.lp-opt'));
  const voiceBtn = root.querySelector<HTMLButtonElement>('#voice-btn')!;
  const voiceLine = root.querySelector<HTMLElement>('#voice-line')!;

  const drawVoice = (): void => {
    const sampleOn = getSpeakingTag() === 'sample';
    voiceBtn.innerHTML = sampleOn
      ? `${icons.stop(16)} Hentikan suara <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`
      : `${icons.volume(18)} Dengarkan contoh suara pemandu`;
    voiceBtn.setAttribute('aria-pressed', String(sampleOn));
    voiceLine.classList.toggle('speaking', sampleOn);

    const voiceOn = isVoiceOn();
    voiceSw.setAttribute('aria-checked', String(voiceOn));
    voiceSw.classList.toggle('on', voiceOn);
  };
  const playSample = (): void => {
    if (getSpeakingTag() === 'sample') {
      stopVoice();
      return;
    }
    speak(MODE_LANSIA_VOICE, { force: true, tag: 'sample' });
  };

  const drawMembers = (): void => {
    const list = loadMembers();
    memberList.innerHTML = list.length
      ? list.map((m) => `
      <li class="member">
        <span class="avatar" aria-hidden="true">${esc(m.name.charAt(0).toUpperCase())}</span>
        <div class="member-main">
          <b>${esc(m.name)}</b>
          <span class="role-chip">${esc(m.role)}</span>${m.emergency ? '<span class="role-chip red">Kontak darurat</span>' : ''}
          ${m.phone ? `<small>${esc(m.phone)}</small>` : ''}
        </div>
        <span class="state"><i></i>Terhubung</span>
        <button class="icon-btn" type="button" data-del-member="${m.id}" aria-label="Hapus ${esc(m.name)}">${icons.x(16)}</button>
      </li>`).join('')
      : '<li class="empty">Belum ada anggota. Tambahkan orang yang bisa kamu hubungi lewat kanal lain.</li>';
  };

  const drawSandi = (): void => {
    const n = loadRotasi();
    const list = loadSandi();
    sandiList.innerHTML = list.length
      ? list.map((s) => {
        const on = revealed.has(s.id);
        return `
      <li class="sandi">
        <div class="sandi-main">
          <b>${esc(s.q)}</b>
          <span class="sandi-ans">${on ? esc(s.a) : '••••••'}</span>
          <small>Diganti ${fmtDate(s.at)}. Ganti sebelum ${fmtDate(addMonths(s.at, n))}.</small>
        </div>
        <button class="btn btn-ghost" type="button" data-show="${s.id}" aria-pressed="${on}">${on ? 'Sembunyikan' : 'Tampilkan'}</button>
        <button class="icon-btn" type="button" data-del-sandi="${s.id}" aria-label="Hapus sandi ${esc(s.q)}">${icons.x(16)}</button>
      </li>`;
      }).join('')
      : '<li class="empty">Belum ada Sandi Keluarga. Pilih satu contoh di bawah atau tulis sendiri.</li>';
    refreshLive();
  };

  const drawSwitch = (): void => {
    const on = isLansia();
    sw.setAttribute('aria-checked', String(on));
    sw.classList.toggle('on', on);
    lpOpts.forEach((o) => {
      const sel = (o.dataset.lp === 'on') === on;
      o.setAttribute('aria-checked', String(sel));
      o.tabIndex = sel ? 0 : -1;
      o.classList.toggle('sel', sel);
    });
  };

  rotasi.value = String(loadRotasi());
  rotasi.addEventListener('change', () => { saveRotasi(Number(rotasi.value)); drawSandi(); });

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const delM = t.closest<HTMLElement>('[data-del-member]');
    if (delM) { removeMember(delM.dataset.delMember!); drawMembers(); return; }
    const delS = t.closest<HTMLElement>('[data-del-sandi]');
    if (delS) { removeSandi(delS.dataset.delSandi!); drawSandi(); return; }
    const show = t.closest<HTMLElement>('[data-show]');
    if (show) {
      const id = show.dataset.show!;
      if (revealed.has(id)) revealed.delete(id); else revealed.add(id);
      drawSandi();
      return;
    }
    const tabBtn = t.closest<HTMLElement>('[data-tip]');
    if (tabBtn) { showTip(Number(tabBtn.dataset.tip)); return; }
    const go = t.closest<HTMLElement>('[data-tip-go]');
    if (go) { showTip(tip + Number(go.dataset.tipGo)); return; }
    if (t.closest('[data-tip-done]')) {
      const wasDone = tipDone.has(tip);
      if (wasDone) tipDone.delete(tip); else tipDone.add(tip);
      saveTipsDone([...tipDone]);
      drawRing(); drawTipNav(); drawTipPanel();
      root.querySelector<HTMLElement>('[data-tip-done]')?.focus({ preventScroll: true });
      if (!wasDone && tipDone.size === TIP_N) toast('Lengkap! Keluargamu sudah punya kebiasaan sandi yang kuat.');
      else if (!wasDone && tip < TIP_N - 1) timers.push(window.setTimeout(() => { if (tipDone.has(tip)) showTip(tip + 1); }, 650));
      return;
    }
    const act = t.closest<HTMLElement>('[data-tip-act]');
    if (act) { flash(root.querySelector<HTMLElement>(act.dataset.tipAct === 'rotasi' ? '#rotasi' : '#sf-q'), true); return; }
    const pdBtn = t.closest<HTMLElement>('[data-pd]');
    if (pdBtn) { pd = pdBtn.dataset.pd as Pd; drawPend(true); return; }
    const ph = t.closest<HTMLElement>('[data-ph]');
    if (ph) { view = ph.dataset.ph === 'open' ? 'app' : 'lock'; drawPend(); return; }
    const tryBtn = t.closest<HTMLElement>('[data-try]');
    if (tryBtn) { flash(root.querySelector<HTMLElement>(tryBtn.dataset.try === 'silent' ? '#pd-silent' : '#pd-priv')); return; }
    const lp = t.closest<HTMLElement>('[data-lp]');
    if (lp) {
      const want = lp.dataset.lp === 'on';
      if (isLansia() !== want) { toggleLansia(); drawSwitch(); toast(want ? 'Mode Lansia menyala.' : 'Mode Lansia mati.'); }
      return;
    }
    const ex = t.closest<HTMLElement>('[data-ex]');
    if (ex) {
      const q = root.querySelector<HTMLInputElement>('#sf-q')!;
      q.value = ex.dataset.ex!;
      root.querySelector<HTMLInputElement>('#sf-a')!.focus();
    }
  });

  root.querySelector<HTMLFormElement>('#member-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget as HTMLFormElement);
    const name = String(f.get('name') ?? '').trim();
    if (!name) { toast('Tulis nama anggota terlebih dahulu.'); root.querySelector<HTMLInputElement>('#mf-name')!.focus(); return; }
    addMember({
      name, role: String(f.get('role')), phone: String(f.get('phone') ?? '').trim() || undefined,
      emergency: f.get('emergency') === 'on',
    });
    (e.currentTarget as HTMLFormElement).reset();
    drawMembers();
    toast(`${name} ditambahkan ke keluarga.`);
  });

  root.querySelector<HTMLFormElement>('#sandi-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget as HTMLFormElement);
    const q = String(f.get('q') ?? '').trim();
    const a = String(f.get('a') ?? '').trim();
    if (!q || !a) { toast('Isi pertanyaan dan jawabannya.'); return; }
    addSandi(q, a);
    (e.currentTarget as HTMLFormElement).reset();
    drawSandi();
    toast('Sandi Keluarga disimpan.');
  });

  pdGo.addEventListener('click', () => { pd = pd === 'idle' ? 'wait' : 'idle'; view = 'lock'; drawPend(pd === 'wait'); });
  pdSilent.addEventListener('click', () => { silent = !silent; drawPend(pd !== 'idle'); });
  voiceBtn.addEventListener('click', playSample);
  voiceSw.addEventListener('click', () => {
    const on = toggleVoice();
    drawVoice();
    if (on) speak('Suara pemandu aktif. Panduan akan dibacakan di setiap halaman.', { force: true, tag: 'voice-sw' });
    toast(on ? 'Suara pemandu menyala.' : 'Suara pemandu mati.');
  });
  lpOpts.forEach((o) => o.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const other = lpOpts.find((x) => x !== o)!;
      other.click(); other.focus();
    }
  }));

  sw.addEventListener('click', () => {
    const on = toggleLansia();
    drawSwitch();
    drawVoice();
    if (on) speak('Mode Lansia dan suara pemandu menyala.', { tag: 'lansia' });
    toast(on ? 'Mode Lansia dan suara pemandu menyala.' : 'Mode Lansia mati.');
  });

  const unsubVoice = subscribeVoice(drawVoice);
  drawMembers();
  drawSandi();
  drawSwitch();
  drawRing();
  showTip(0);
  drawPend();
  drawVoice();
  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    unsubVoice();
  };
}

export const keluarga: Page = { title: 'Keluarga | JEDA', markup, init };
