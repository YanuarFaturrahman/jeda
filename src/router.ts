// Router berbasis hash. "#/keluarga" membuka halaman; hash lain (mis. "#fitur") tetap
// berarti Beranda dengan bagian tersebut, sehingga isi Beranda tidak perlu diubah.
export type Route = 'home' | 'keluarga' | 'verifikasi' | 'cek-pesan' | 'bantuan';

const PATHS: Record<string, Route> = {
  '/keluarga': 'keluarga',
  '/verifikasi': 'verifikasi',
  '/cek-pesan': 'cek-pesan',
  '/bantuan': 'bantuan',
};

export function routeFromHash(hash = window.location.hash): Route {
  const m = hash.match(/^#(\/[a-z-]+)/);
  return (m && PATHS[m[1]]) || 'home';
}

type Renderer = (route: Route) => void;
let renderer: Renderer | null = null;
let current: Route | null = null;

function sync(): void {
  const next = routeFromHash();
  if (next === current) return;
  current = next;
  renderer?.(next);
}

// Pindah ke "/halaman" atau "#bagian". Render dilakukan langsung supaya pemanggil
// (mis. tur Ciko) bisa memakai elemen halaman tujuan di baris berikutnya.
export function go(target: string): void {
  const hash = target.startsWith('/') ? `#${target}` : target;
  if (window.location.hash !== hash) window.location.hash = hash;
  sync();
}

export function initRouter(render: Renderer): void {
  renderer = render;
  window.addEventListener('hashchange', sync);
  sync();
}
