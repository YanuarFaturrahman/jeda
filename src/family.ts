import { uid } from './util';
import { isVoiceOn, setVoiceOn } from './voice';

// Data keluarga untuk demo. Disimpan di peramban ini saja (localStorage), tidak dikirim ke server.
// Versi aplikasi menyimpan Sandi Keluarga terenkripsi di perangkat (lihat proposal, Bab III).
export type Member = { id: string; name: string; role: string; phone?: string; emergency?: boolean };
export type Sandi = { id: string; q: string; a: string; at: number };

export const ROLES = ['Pengguna utama', 'Pendamping', 'Tepercaya'] as const;

const K_MEMBERS = 'jeda.members.v1';
const K_SANDI = 'jeda.sandi.v1';
const K_ROTASI = 'jeda.rotasi.v1';
const K_LANSIA = 'jeda.lansia.v1';
const K_TIPS = 'jeda.tips.v1';

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* penyimpanan tidak tersedia, data hanya hidup selama halaman terbuka */
  }
}

// Disimpan di memori supaya tetap konsisten walau localStorage tidak bisa dipakai.
let members: Member[] | null = null;
let sandi: Sandi[] | null = null;

const DEFAULT_MEMBERS: Member[] = [
  { id: 'm1', name: 'Dimas', role: 'Pendamping', emergency: true },
  { id: 'm2', name: 'Sari', role: 'Tepercaya' },
];
const DEFAULT_SANDI = (): Sandi[] => [{ id: 's1', q: 'Nama kucing pertama kita', a: 'Mochi', at: Date.now() }];

export const loadMembers = (): Member[] => (members ??= read<Member[]>(K_MEMBERS, DEFAULT_MEMBERS));
export const saveMembers = (m: Member[]): void => { members = m; write(K_MEMBERS, m); };
export const addMember = (m: Omit<Member, 'id'>): void => saveMembers([...loadMembers(), { ...m, id: uid() }]);
export const removeMember = (id: string): void => saveMembers(loadMembers().filter((m) => m.id !== id));

export const loadSandi = (): Sandi[] => (sandi ??= read<Sandi[]>(K_SANDI, DEFAULT_SANDI()));
export const saveSandi = (s: Sandi[]): void => { sandi = s; write(K_SANDI, s); };
export const addSandi = (q: string, a: string): void => saveSandi([...loadSandi(), { id: uid(), q, a, at: Date.now() }]);
export const removeSandi = (id: string): void => saveSandi(loadSandi().filter((s) => s.id !== id));

export const loadRotasi = (): number => read<number>(K_ROTASI, 12);
export const saveRotasi = (n: number): void => write(K_ROTASI, n);

export const addMonths = (t: number, n: number): number => {
  const d = new Date(t);
  d.setMonth(d.getMonth() + n);
  return d.getTime();
};

// Mode Lansia: teks dan tombol lebih besar di seluruh situs.
export const applyLansia = (): void => {
  document.documentElement.classList.toggle('lansia', read<boolean>(K_LANSIA, false));
};
export const toggleLansia = (): boolean => {
  const on = !read<boolean>(K_LANSIA, false);
  write(K_LANSIA, on);
  applyLansia();
  if (on && !isVoiceOn()) setVoiceOn(true);
  return on;
};
export const isLansia = (): boolean => read<boolean>(K_LANSIA, false);

// Kebiasaan sandi yang sudah ditandai keluarga (indeks langkah pada panel "Cara memilih sandi yang kuat").
export const loadTipsDone = (): number[] => read<number[]>(K_TIPS, []);
export const saveTipsDone = (d: number[]): void => write(K_TIPS, d);
