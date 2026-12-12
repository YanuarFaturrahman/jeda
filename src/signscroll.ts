// Cek Pesan: tujuh tanda bahaya ditampilkan satu per satu sambil menggulir.
// Bagian ini "menempel" di layar; setiap gulir sekitar 60% tinggi layar berpindah ke tanda berikutnya.
// Di layar kecil atau saat "kurangi gerakan" aktif, semua tanda tampil bertumpuk biasa.
export function initSignScroll(): () => void {
  const section = document.querySelector<HTMLElement>('#tanda.sg');
  if (!section) return () => undefined;
  const panels = Array.from(section.querySelectorAll<HTMLElement>('.sg-panel'));
  const tabs = Array.from(section.querySelectorAll<HTMLButtonElement>('.sg-tab'));
  const dots = Array.from(section.querySelectorAll<HTMLElement>('.sg-dots i'));
  const now = section.querySelector<HTMLElement>('.sg-now');
  const n = panels.length;
  const wide = window.matchMedia('(min-width: 900px) and (min-height: 620px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0;
  let current = -1;
  let raf = 0;

  const active = (): boolean => wide.matches && !calm.matches;

  const show = (i: number): void => {
    if (i === current) return;
    current = i;
    panels.forEach((p, k) => {
      p.classList.toggle('on', k === i);
      p.classList.toggle('past', k < i);
    });
    tabs.forEach((t, k) => {
      t.classList.toggle('on', k === i);
      if (k === i) t.setAttribute('aria-current', 'step');
      else t.removeAttribute('aria-current');
    });
    dots.forEach((d, k) => d.classList.toggle('on', k <= i));
    if (now) now.textContent = String(i + 1).padStart(2, '0');
  };

  const update = (): void => {
    raf = 0;
    if (!active()) return;
    const scrolled = -section.getBoundingClientRect().top;
    show(Math.min(n - 1, Math.max(0, Math.floor((scrolled + step * 0.5) / step))));
  };

  const layout = (): void => {
    if (!active()) {
      section.classList.remove('is-pinned');
      section.style.height = '';
      panels.forEach((p) => p.classList.remove('past'));
      return;
    }
    section.classList.add('is-pinned');
    step = Math.round(window.innerHeight * 0.6);
    section.style.height = `${window.innerHeight + step * (n - 1)}px`;
    current = -1;
    update();
  };

  const onScroll = (): void => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  const onTab = (e: Event): void => {
    const i = Number((e.currentTarget as HTMLElement).dataset.i ?? 0);
    if (!active()) {
      panels[i]?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + i * step + 2, behavior: 'smooth' });
  };

  layout();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', layout);
  wide.addEventListener('change', layout);
  calm.addEventListener('change', layout);
  tabs.forEach((t) => t.addEventListener('click', onTab));

  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', layout);
    wide.removeEventListener('change', layout);
    calm.removeEventListener('change', layout);
    tabs.forEach((t) => t.removeEventListener('click', onTab));
  };
}
