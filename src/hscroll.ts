// Gulir horizontal untuk bagian "Tiga langkah": pengguna menggulir ke bawah,
// tetapi isi bergeser ke kanan. Di layar kecil atau saat pengguna memilih
// "kurangi gerakan", bagian ini tampil biasa (bertumpuk ke bawah).
export function initHScroll(): () => void {
  const section = document.querySelector<HTMLElement>('#cara-kerja.hs');
  const track = section?.querySelector<HTMLElement>('.hs-track');
  const viewport = section?.querySelector<HTMLElement>('.hs-viewport');
  if (!section || !track || !viewport) return () => undefined;

  const now = section.querySelector<HTMLElement>('.hs-now');
  const fill = section.querySelector<HTMLElement>('.hs-fill');
  const stepsEls = Array.from(track.querySelectorAll<HTMLElement>('.hs-step'));
  const skip = section.querySelector<HTMLAnchorElement>('.hs-skip');
  const wide = window.matchMedia('(min-width: 900px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let distance = 0;
  let raf = 0;

  const active = (): boolean => wide.matches && !calm.matches;

  const layout = (): void => {
    if (!active()) {
      section.classList.remove('is-pinned');
      section.style.height = '';
      track.style.transform = '';
      return;
    }
    section.classList.add('is-pinned');
    distance = Math.max(0, track.scrollWidth - viewport.clientWidth);
    section.style.height = `${window.innerHeight + distance}px`;
    update();
  };

  const update = (): void => {
    raf = 0;
    if (!active()) return;
    const top = section.getBoundingClientRect().top;
    const p = distance ? Math.min(1, Math.max(0, -top / distance)) : 0;
    track.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
    const idx = Math.min(stepsEls.length - 1, Math.round(p * (stepsEls.length - 1)));
    if (now) now.textContent = String(idx + 1).padStart(2, '0');
    if (fill) fill.style.width = `${Math.max(6, p * 100)}%`;
    stepsEls.forEach((el, i) => el.classList.toggle('on', i === idx));
  };

  const onScroll = (): void => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  const onSkip = (e: Event): void => {
    e.preventDefault();
    document.getElementById('status-hasil')?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
  };

  layout();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', layout);
  wide.addEventListener('change', layout);
  calm.addEventListener('change', layout);
  skip?.addEventListener('click', onSkip);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', layout);
    wide.removeEventListener('change', layout);
    calm.removeEventListener('change', layout);
    skip?.removeEventListener('click', onSkip);
  };
}
