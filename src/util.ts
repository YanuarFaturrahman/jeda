// Fungsi kecil yang dipakai beberapa halaman.
export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const uid = (): string => Math.random().toString(36).slice(2, 9);

// Samarkan deretan angka panjang (nomor rekening, telepon, kode) sebelum ditampilkan ulang.
export const maskSensitive = (s: string): string =>
  s.replace(/\d[\d.\- ]{4,}\d/g, (m) => `••••${m.replace(/\D/g, '').slice(-2)}`);

export const fmtDate = (t: number): string =>
  new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
