import { initAnalyzer } from '../analyzer';
import { cta, community, faq, features, hero, steps } from '../components/sections';
import { initHScroll } from '../hscroll';
import { homeStrip } from './homestrip';
import { initPhoneCountdown } from '../nav';
import type { Page } from './shared';

// Beranda: isi landing page asli ditambah strip status keluarga dan tips harian (Tabel 4). Dibungkus sebagai halaman agar bisa dipasang router.
export const home: Page = {
  title: 'JEDA | Tenang dulu, baru transfer',
  markup: () => `${hero()}${homeStrip()}${features()}${steps()}${community()}${faq()}${cta()}`,
  init: () => {
    initAnalyzer();
    const stopCountdown = initPhoneCountdown();
    const stopHScroll = initHScroll();
    return () => {
      stopCountdown();
      stopHScroll();
    };
  },
};
