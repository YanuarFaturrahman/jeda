import './games.css';
import { cikoSvg } from './ciko/mascot';
import { QUIZ, SANDI_GAME, SANDI_TIP_STEPS } from './data';
import { icons } from './icons';

// Dua dialog interaktif: "Uji Kewaspadaan" (kuis skenario) dan "Panduan Sandi Keluarga" (saran + permainan).
// Keduanya memakai dialog #modal yang sama dengan bagian lain situs.

const LETTERS = ['A', 'B', 'C', 'D'];
const PRAISE = ['Tepat!', 'Betul sekali!', 'Insting yang bagus!', 'Kamu waspada!'];
const MISS = ['Belum tepat, tapi sekarang kamu tahu.', 'Hampir! Lihat alasannya.', 'Tidak apa-apa, ini latihan.'];

const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let ctl: AbortController | null = null;
function fresh(modal: HTMLDialogElement, kind: string): AbortSignal {
  ctl?.abort();
  const mine = new AbortController();
  ctl = mine;
  modal.dataset.kind = kind;
  // Tutup lama yang baru terkirim setelah dialog dibuka lagi tidak boleh mematikan sesi baru.
  modal.addEventListener('close', () => { if (!modal.open) mine.abort(); }, { once: true, signal: mine.signal });
  return mine.signal;
}

const ring = (value: number, total: number): string => {
  const r = 44;
  const c = 2 * Math.PI * r;
  return `<svg class="g-ring" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="${r}" class="g-ring-bg" />
    <circle cx="50" cy="50" r="${r}" class="g-ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-to="${c * (1 - value / total)}" transform="rotate(-90 50 50)" />
  </svg>`;
};
const animateRing = (root: HTMLElement): void => {
  const fg = root.querySelector<SVGCircleElement>('.g-ring-fg');
  if (!fg) return;
  requestAnimationFrame(() => requestAnimationFrame(() => fg.setAttribute('stroke-dashoffset', fg.dataset.to ?? '0')));
};
const confetti = (): string =>
  `<div class="g-confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.08}s;--r:${(i * 53) % 360}deg;--c:${['#0f5c63', '#1b7f4b', '#e8962b', '#8fd3cf', '#b3261e'][i % 5]}"></i>`).join('')}</div>`;

/* ===================== Uji Kewaspadaan ===================== */
export function openQuizGame(modal: HTMLDialogElement): void {
  const signal = fresh(modal, 'quiz');
  const title = modal.querySelector<HTMLElement>('.modal-title')!;
  const body = modal.querySelector<HTMLElement>('.modal-body')!;
  title.textContent = 'Uji Kewaspadaan';
  if (!modal.open) modal.showModal();

  const n = QUIZ.length;
  let i = 0;
  let score = 0;
  let streak = 0;
  let results: boolean[] = [];
  let answered = false;
  let opts: { t: string; ok: boolean }[] = [];

  const progress = (): string =>
    `<div class="qz-prog" role="img" aria-label="Pertanyaan ${i + 1} dari ${n}">${QUIZ.map((_, k) => `<i class="${k < results.length ? (results[k] ? 'ok' : 'bad') : k === i ? 'now' : ''}"></i>`).join('')}</div>`;

  const show = (): void => {
    const q = QUIZ[i];
    answered = false;
    opts = shuffle(q.options.map((t, k) => ({ t, ok: k === q.answer })));
    const sc = q.scene;
    body.innerHTML = `
    <div class="qz">
      ${progress()}
      <div class="qz-meta"><span>Pertanyaan ${i + 1} dari ${n}</span>${streak >= 2 ? `<span class="qz-streak">${icons.sparkle(14)} Beruntun ${streak}</span>` : ''}</div>
      <div class="qz-scene ${sc.kind}">
        <div class="qz-scene-top">
          <span class="qz-scene-ico">${sc.kind === 'call' ? icons.phoneOff(18) : icons.message(18)}<i></i></span>
          <div><small>${sc.kind === 'call' ? 'Telepon masuk' : 'Pesan masuk'}</small><b>${sc.from}</b></div>
        </div>
        <p class="qz-line">${sc.line}</p>
      </div>
      <p class="qz-q">${q.q}</p>
      <div class="qz-opts" role="group" aria-label="Pilihan jawaban">
        ${opts.map((o, k) => `<button type="button" class="qz-opt" data-k="${k}" style="--i:${k}"><span class="qz-l">${LETTERS[k]}</span><span class="qz-t">${o.t}</span></button>`).join('')}
      </div>
      <div class="qz-fb" aria-live="polite"></div>
    </div>`;
  };

  const answer = (k: number): void => {
    if (answered || !opts[k]) return;
    answered = true;
    const ok = opts[k].ok;
    const q = QUIZ[i];
    results.push(ok);
    if (ok) { score += 1; streak += 1; } else streak = 0;
    body.querySelectorAll<HTMLButtonElement>('.qz-opt').forEach((b, idx) => {
      b.disabled = true;
      if (opts[idx].ok) b.classList.add('right');
      else if (idx === k) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    const prog = body.querySelector<HTMLElement>('.qz-prog')!;
    prog.querySelectorAll('i')[i].className = ok ? 'ok pop' : 'bad pop';
    const last = i === n - 1;
    const fb = body.querySelector<HTMLElement>('.qz-fb')!;
    fb.innerHTML = `
      <div class="qz-fb-in ${ok ? 'ok' : 'bad'}">
        <span class="qz-ciko">${cikoSvg(54)}</span>
        <div><b>${ok ? pick(PRAISE) : pick(MISS)}</b><p>${q.why}</p></div>
      </div>
      <button type="button" class="btn btn-primary" id="qz-next">${last ? 'Lihat hasil' : 'Pertanyaan berikutnya'} ${icons.arrowRight(16)}</button>`;
    const next = fb.querySelector<HTMLButtonElement>('#qz-next')!;
    next.addEventListener('click', () => { i += 1; if (i < n) show(); else result(); });
    next.focus({ preventScroll: true });
    fb.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  };

  const result = (): void => {
    const perfect = score === n;
    const rank = perfect ? 'Penjaga Keluarga' : score >= n - 1 ? 'Waspada Tingkat Tinggi' : score >= Math.ceil(n / 2) ? 'Mulai Terlatih' : 'Awal yang Baik';
    const msg = perfect
      ? 'Semua jawabanmu tepat. Kebiasaan berhenti sejenak dan memeriksa lewat jalur lain sudah melekat.'
      : score >= n - 1
        ? 'Hampir sempurna. Ulangi sekali lagi untuk memantapkan pola yang tadi terlewat.'
        : 'Tidak apa-apa. Pola penipuan memang dirancang menipu, dan latihan seperti ini yang membuatnya mudah dikenali.';
    body.innerHTML = `
    <div class="qz-res">
      ${perfect ? confetti() : ''}
      <div class="g-score">
        ${ring(score, n)}
        <div class="g-score-n"><b>${score}</b><small>dari ${n}</small></div>
      </div>
      <span class="g-rank">${rank}</span>
      <p class="g-msg">${msg}</p>
      <div class="qz-recap" aria-label="Rekap jawaban">${results.map((r, k) => `<span class="${r ? 'ok' : 'bad'}" title="Pertanyaan ${k + 1}">${r ? icons.check(14) : icons.x(14)}</span>`).join('')}</div>
      <p class="qz-gist"><b>Intinya:</b> berhenti sejenak, jangan menilai dari suara, dan selalu periksa lewat jalur lain.</p>
      <div class="g-actions">
        <button type="button" class="btn btn-primary" id="qz-again">${icons.refresh(16)} Ulangi latihan</button>
        <a class="btn btn-ghost" href="#/cekpesan" id="qz-cek">Coba Cek Pesan ${icons.arrowRight(16)}</a>
      </div>
    </div>`;
    animateRing(body);
    body.querySelector('#qz-again')!.addEventListener('click', () => { i = 0; score = 0; streak = 0; results = []; show(); });
    body.querySelector('#qz-cek')!.addEventListener('click', () => modal.close());
  };

  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.qz-opt');
    if (b) answer(Number(b.dataset.k));
  }, { signal });
  document.addEventListener('keydown', (e) => {
    if (!modal.open) return;
    const idx = ['1', '2', '3', '4'].indexOf(e.key) >= 0 ? Number(e.key) - 1 : ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
    if (idx >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey && body.querySelector('.qz-opt')) answer(idx);
  }, { signal });

  show();
}

/* ===================== Panduan Sandi Keluarga ===================== */
export function openSandiGuide(modal: HTMLDialogElement): void {
  const signal = fresh(modal, 'sandi');
  const title = modal.querySelector<HTMLElement>('.modal-title')!;
  const body = modal.querySelector<HTMLElement>('.modal-body')!;
  title.textContent = 'Panduan Sandi Keluarga';
  if (!modal.open) modal.showModal();

  let tab: 'saran' | 'game' = 'saran';
  let open = 0;

  // Permainan "kuat atau lemah"
  let order = shuffle(SANDI_GAME);
  let gi = 0;
  let gscore = 0;
  let gres: boolean[] = [];
  let gdone = false;

  body.innerHTML = `
    <p class="sg-intro">Sandi Keluarga adalah pertanyaan rahasia yang hanya diketahui keluarga. Pelajari lima kebiasaannya, lalu uji instingmu.</p>
    <div class="sg-tabs" role="tablist" aria-label="Isi panduan">
      <button type="button" role="tab" id="sgt-saran" data-t="saran" aria-controls="sg-pane">${icons.book(16)} Saran</button>
      <button type="button" role="tab" id="sgt-game" data-t="game" aria-controls="sg-pane">${icons.key(16)} Kuat atau lemah?</button>
    </div>
    <div class="sg-pane" id="sg-pane" role="tabpanel"></div>`;
  const pane = body.querySelector<HTMLElement>('#sg-pane')!;

  const drawTabs = (): void => {
    body.querySelectorAll<HTMLButtonElement>('.sg-tabs button').forEach((b) => {
      const on = b.dataset.t === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle('on', on);
    });
    pane.setAttribute('aria-labelledby', `sgt-${tab}`);
  };

  const drawSaran = (): void => {
    pane.innerHTML = `<ol class="sg-acc">${SANDI_TIP_STEPS.map((t, k) => `
      <li class="sg-item${k === open ? ' open' : ''}">
        <button type="button" class="sg-h" data-acc="${k}" aria-expanded="${k === open}" aria-controls="sg-b${k}" id="sg-h${k}">
          <span class="sg-n">${k + 1}</span>
          <span class="sg-ht"><b>${t.title}</b><small>${t.short}</small></span>
          <span class="sg-chev">${icons.chevron(18)}</span>
        </button>
        <div class="sg-b" id="sg-b${k}" role="region" aria-labelledby="sg-h${k}"><div>
          <p>${t.body}</p>
          <div class="sg-eg"><span class="good">${icons.check(14)} ${t.good}</span><span class="bad">${icons.x(14)} ${t.bad}</span></div>
        </div></div>
      </li>`).join('')}</ol>
      <p class="sg-foot">Siap menerapkannya? <a href="#/keluarga" data-close>Buka halaman Keluarga ${icons.arrowRight(14)}</a></p>`;
  };

  const drawGame = (): void => {
    if (gdone) {
      const perfect = gscore === order.length;
      pane.innerHTML = `
      <div class="qz-res sg-res">
        ${perfect ? confetti() : ''}
        <div class="g-score">${ring(gscore, order.length)}<div class="g-score-n"><b>${gscore}</b><small>dari ${order.length}</small></div></div>
        <span class="g-rank">${perfect ? 'Mata Elang Sandi' : gscore >= 3 ? 'Sudah Peka' : 'Terus Berlatih'}</span>
        <p class="g-msg">Pertanyaan yang kuat itu spesifik, personal, dan tidak bisa dicari di internet.</p>
        <div class="qz-recap">${gres.map((r) => `<span class="${r ? 'ok' : 'bad'}">${r ? icons.check(14) : icons.x(14)}</span>`).join('')}</div>
        <div class="g-actions">
          <button type="button" class="btn btn-primary" data-again>${icons.refresh(16)} Main lagi</button>
          <a class="btn btn-ghost" href="#/keluarga" data-close>Isi Sandi Keluarga ${icons.arrowRight(16)}</a>
        </div>
      </div>`;
      animateRing(pane);
      return;
    }
    const q = order[gi];
    pane.innerHTML = `
    <div class="sg-game">
      <div class="qz-prog">${order.map((_, k) => `<i class="${k < gres.length ? (gres[k] ? 'ok' : 'bad') : k === gi ? 'now' : ''}"></i>`).join('')}</div>
      <div class="qz-meta"><span>Kartu ${gi + 1} dari ${order.length}</span><span>Menurutmu, pertanyaan ini…</span></div>
      <div class="sg-card"><small>Calon pertanyaan Sandi Keluarga</small><b>${q.q}</b></div>
      <div class="sg-judge">
        <button type="button" class="sg-j weak" data-j="0">${icons.x(18)} Lemah</button>
        <button type="button" class="sg-j strong" data-j="1">${icons.shield(18)} Kuat</button>
      </div>
      <div class="qz-fb" aria-live="polite"></div>
    </div>`;
  };

  const judge = (strongGuess: boolean): void => {
    const q = order[gi];
    const ok = strongGuess === q.strong;
    if (ok) gscore += 1;
    gres.push(ok);
    pane.querySelectorAll<HTMLButtonElement>('.sg-j').forEach((b) => {
      b.disabled = true;
      const isStrong = b.dataset.j === '1';
      if (isStrong === q.strong) b.classList.add('right');
      else if (isStrong === strongGuess) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    pane.querySelector('.sg-card')!.classList.add(q.strong ? 'is-strong' : 'is-weak');
    pane.querySelectorAll('.qz-prog i')[gi].className = ok ? 'ok pop' : 'bad pop';
    const last = gi === order.length - 1;
    const fb = pane.querySelector<HTMLElement>('.qz-fb')!;
    fb.innerHTML = `
      <div class="qz-fb-in ${ok ? 'ok' : 'bad'}">
        <span class="qz-ciko">${cikoSvg(54)}</span>
        <div><b>${ok ? pick(PRAISE) : pick(MISS)} Ini ${q.strong ? 'kuat' : 'lemah'}.</b><p>${q.why}</p></div>
      </div>
      <button type="button" class="btn btn-primary" data-gnext>${last ? 'Lihat hasil' : 'Kartu berikutnya'} ${icons.arrowRight(16)}</button>`;
    fb.querySelector<HTMLButtonElement>('[data-gnext]')!.focus({ preventScroll: true });
    fb.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  };

  const render = (): void => { drawTabs(); if (tab === 'saran') drawSaran(); else drawGame(); };

  body.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const tb = t.closest<HTMLElement>('[data-t]');
    if (tb) { tab = tb.dataset.t as 'saran' | 'game'; render(); return; }
    const acc = t.closest<HTMLElement>('[data-acc]');
    if (acc) {
      const k = Number(acc.dataset.acc);
      open = open === k ? -1 : k;
      pane.querySelectorAll<HTMLElement>('.sg-item').forEach((li, idx) => {
        li.classList.toggle('open', idx === open);
        li.querySelector('.sg-h')!.setAttribute('aria-expanded', String(idx === open));
      });
      return;
    }
    const j = t.closest<HTMLElement>('[data-j]');
    if (j && !(j as HTMLButtonElement).disabled) { judge(j.dataset.j === '1'); return; }
    if (t.closest('[data-gnext]')) { gi += 1; if (gi >= order.length) gdone = true; drawGame(); return; }
    if (t.closest('[data-again]')) { order = shuffle(SANDI_GAME); gi = 0; gscore = 0; gres = []; gdone = false; drawGame(); return; }
    if (t.closest('[data-close]')) modal.close();
  }, { signal });

  render();
}
