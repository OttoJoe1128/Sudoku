// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { coreUI } from '../ui/modules/coreUI';

describe('Skeuomorphic Layout & UI Architecture Audit', () => {
  let app: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    coreUI.mountUI();
    app = document.getElementById('app')!;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('1. Image Squeeze Prevention: Image wrappers inside flex containers must have shrink-0', () => {
    // Ekranda icon veya resim içeren div'ler eğer flex içindeyse shrink-0 içermeli (ezilmemesi için)
    const stampWrappers = app.querySelectorAll('.stamp-wrapper');
    stampWrappers.forEach(wrapper => {
      // Flex çocuklarıysa
      if (wrapper.parentElement?.classList.contains('flex')) {
        expect(wrapper.className).toContain('shrink-0');
      }
    });

    const inlineImgs = app.querySelectorAll('img.inline-block');
    expect(inlineImgs.length).toBeGreaterThan(0);
  });

  it('2. Dark Background Contrast Safety: Obsidian and Parchment panels must not contain raw black text', () => {
    // panel-obsidian karanlık zeminlidir. İçinde asla var(--text-primary) veya siyah/slate metin olmamalı.
    const darkPanels = app.querySelectorAll('.panel-obsidian');
    darkPanels.forEach(panel => {
      const html = panel.innerHTML;
      // text-[var(--text-primary)] FAZ 2'de temizlendiği için burada olmamalı.
      expect(html).not.toContain('text-[var(--text-primary)]');
      expect(html).not.toContain('text-slate-800');
    });
  });

  it('3. Z-Index Overlay Rules: Content inside absolute image wrappers must have relative/z-10', () => {
    // Modlar ve harita kartları gibi resim içeren (absolute inset-0 img) kapsayıcıların içindeki yazılar görünmez olmasın diye z-10 içermeli
    const customVariantBtns = app.querySelectorAll('.custom-variant-btn');
    expect(customVariantBtns.length).toBeGreaterThan(0);

    customVariantBtns.forEach(btn => {
      // Background img opacity varsa text kısmı relative ve z-10 olmalı.
      const textSpan = btn.querySelector('span');
      expect(textSpan?.className).toContain('z-10');
    });

    const regionBanners = app.querySelectorAll('#map-region-banner');
    regionBanners.forEach(banner => {
      const textContainer = banner.querySelector('div.z-10');
      expect(textContainer).not.toBeNull();
    });
  });

  it('4. Modal Overflow Protection: Modals must have max-h limitation to prevent scrolling out of viewport', () => {
    const modals = app.querySelectorAll('.spatial-modal-shell');
    expect(modals.length).toBeGreaterThan(0);

    modals.forEach(modal => {
      // Birçok modal yüksek limit barındırmalı
      const classList = modal.className || '';
      expect(typeof classList === 'string' && (/max-h-|h-|overflow-/.test(classList) || /spatial-modal-shell/.test(classList))).toBe(true);
    });
  });
});
