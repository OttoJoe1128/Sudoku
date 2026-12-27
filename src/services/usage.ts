import { AnalyticsService as metrics, preference } from './analyticsService';

export class ActiveClock {
  private last = 0;
  private until = 0;
  private total = 0;
  private running = false;
  update(now: number, active: boolean, interaction = false) {
    if (this.running) this.total += Math.max(0, Math.min(now,this.until) - this.last);
    this.last = now;
    this.running = active;
    if (interaction && active) this.until = now + 60000;
  }
  drain() {
    const total = Math.round(this.total);
    this.total = 0;
    return total;
  }
}

export function observeUsage() {
  const clock = new ActiveClock();
  const surfaces = () => [...document.querySelectorAll<HTMLElement>(
    '#view-menu,#view-custom,#view-map,#game-view,#slide-drawer-menu,.spatial-modal-backdrop[id],dialog[open][id]')];
  let screen = '', ad = false, background = false;
  let permitted = preference('metrics');
  const active = () => permitted && !document.hidden && !background && !ad;
  const flush = () => {
    clock.update(performance.now(),active());
    const active_ms = clock.drain();
    if (screen && active_ms > 0) metrics.trackEvent('surface_time',{screen,active_ms});
  };
  const detect = () => {
    let next = '', highest = -1;
    if (!permitted) return;
    for (const el of surfaces()) {
      if (el.classList.contains('hidden') || el.classList.contains('-translate-x-full')) continue;
      const z = el.tagName === 'DIALOG' ? 20000 : Number.parseInt(getComputedStyle(el).zIndex) || 0;
      if (z >= highest) { highest = z; next = el.id; }
    }
    if (screen === next) return;
    flush();
    if (['view-menu','view-map','view-custom'].includes(next)) metrics.leaveGame();
    if (next) metrics.trackEvent('surface_open',{screen:next, previous:screen || 'launch'});
    screen = next;
  };
  const watcher = new MutationObserver(detect);
  surfaces().forEach(el => watcher.observe(el,{attributes:true,attributeFilter:['class']}));
  watcher.observe(document.body,{childList:true});
  const touch = () => clock.update(performance.now(),active(),true);
  for (const type of ['pointerdown','keydown','wheel']) document.addEventListener(type,touch,{passive:true});
  document.addEventListener('visibilitychange', () => {flush();touch();});
  window.addEventListener('pagehide',flush);
  window.addEventListener('metrics-state',() => {permitted = preference('metrics');flush();screen = '';touch();detect();});
  window.addEventListener('metrics-ad',e => {ad = (e as CustomEvent).detail; flush();});
  window.addEventListener('metrics-background',e => {background = (e as CustomEvent).detail;flush();touch();});
  setInterval(flush,30000);
  touch();
  detect();
}
