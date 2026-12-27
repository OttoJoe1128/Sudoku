import { Capacitor, registerPlugin } from '@capacitor/core';
import { getAnalytics, isSupported, logEvent, setAnalyticsCollectionEnabled, type Analytics } from 'firebase/analytics';
import { app } from '../api/firebase';
import { isTestRuntime } from '../store/userTypes';

type Fields = Record<string, string | number | boolean>;
type Event = {name: string; params: Fields};
interface MetricsPlugin {
  configure(options: {enabled: boolean; diagnostics: boolean}): Promise<void>;
  event(event: Event): Promise<void>;
  experiment(): Promise<{interval: number}>;
  recordException(options: {name: string; message: string; stack?: string}): Promise<void>;
}
const native = registerPlugin<MetricsPlugin>('GameMetrics');
const android = () => Capacitor.getPlatform() === 'android';

const reportedErrors = new Set<string>();
const MAX_SESSION_ERRORS = 10;

export function recordJsError(error: unknown, context = 'window'): void {
  if (!preference('diagnostics')) return;
  if (reportedErrors.size >= MAX_SESSION_ERRORS) return;

  // Keep only known error classes and bundle positions. Never send free-form
  // messages, rejected objects, URLs, account identifiers or request headers.
  const known = ['Error','TypeError','ReferenceError','RangeError','SyntaxError','FirebaseError','NetworkError'];
  const name = error instanceof Error && known.includes(error.name) ? error.name : 'Error';
  const origin = ['window','onerror','unhandledrejection'].includes(context) ? context : 'window';
  const stack = error instanceof Error && typeof error.stack === 'string'
    ? error.stack.split('\n').slice(1, 10).flatMap(line => {
        const frame = line.match(/\/(?:assets\/)?([a-zA-Z0-9_.-]{1,80}\.js:\d+:\d+)\)?$/);
        return frame ? [frame[1]] : [];
      }).slice(0,5).join('\n') : '';
  const message = stack.split('\n')[0] || 'WebView error';
  const key = origin+':'+name+':'+message;
  if (reportedErrors.has(key)) return;
  reportedErrors.add(key);
  if (android()) {
    void native.recordException({name:origin+':'+name,message,stack}).catch(()=>{});
  }
}

let errorTracking = false;
export function initErrorTracking(): void {
  if (typeof window === 'undefined' || errorTracking) return;
  errorTracking = true;
  window.addEventListener('error', event => recordJsError(event.error, 'onerror'));
  window.addEventListener('unhandledrejection', event => recordJsError(event.reason, 'unhandledrejection'));
}
const fields = new Set(('mode level variant difficulty time_sec errors hints_used reward_gold ' +
  'placement total_completed stage gold crystals ability_id new_level is_bot result day milestone ' +
  'screen previous active_ms reason source currency delta technique lesson auto timer_sec ' +
  'attempt_id format status interval relic_id count choice action metric micros precision value_ms local_hour').split(' '));
const names = new Set(('level_start level_resume level_complete level_fail level_leave duel_complete ' +
  'ftue_duel_cta_shown ftue_duel_cta_clicked ftue_oracle_used ftue_oracle_hint_shown ' +
  'ability_upgrade daily_chest_claim streak_milestone_claim ad_rewarded_complete ad_interstitial_shown ' +
  'surface_open surface_time hint_view lesson_open lesson_practice lesson_ack prep_confirm prep_ability ' +
  'currency_change ad_request ad_result ad_visible experiment_exposure ux_feedback app_timing placement_value arena_queue ' +
  'arena_result clan_action practice_result notification_choice').split(' '));

export function sanitizeEvent(name: string, input: Fields = {}): Event | null {
  if (!names.has(name)) return null;
  const params: Fields = {schema_rev: 1, local_hour: new Date().getHours()};
  for (const [key, value] of Object.entries(input)) {
    if (!fields.has(key) || Object.keys(params).length >= 25) continue;
    if (key === 'local_hour') continue;
    if (typeof value === 'string' && /^[a-z0-9 _-]{1,64}$/i.test(value)) params[key] = value;
    if (typeof value === 'number' && Number.isFinite(value)) params[key] = value;
    if (typeof value === 'boolean') params[key] = Number(value);
  }
  return {name, params};
}

let web: Analytics | null = null;
let enabled = false, ready = false, generation = 0;
let pending: Event[] = [];
let attempt: Fields | undefined;
let interval = 2;
export const adInterval = () => interval;
export function preference(key: 'metrics' | 'diagnostics') {
  try { return localStorage.getItem('sudoku_' + key + '_v1') === '1'; } catch { return false; }
}
function deliver(event: Event) {
  try {
    if (android()) void native.event(event).catch(() => {});
    else if (web) logEvent(web, event.name, event.params);
  } catch { /* Measurement cannot block a move. */ }
}
export const AnalyticsService = {
  async init(): Promise<boolean> {
    const revision = ++generation;
    ready = false;
    enabled = preference('metrics') && !isTestRuntime();
    if (!enabled) clearState();
    if (isTestRuntime()) return false;
    try {
      if (android()) {
        await native.configure({enabled, diagnostics: preference('diagnostics')});
      } else {
        if (enabled && await isSupported() && revision === generation && enabled) web = getAnalytics(app);
        if (web && revision === generation) setAnalyticsCollectionEnabled(web, enabled);
      }
      if (revision !== generation || !enabled || (!android() && !web)) return false;
      ready = true;
      pending.splice(0).forEach(deliver);
      if (android()) void native.experiment().then(config => {
        if (revision !== generation || !enabled) return;
        interval = config.interval === 3 ? 3 : 2;
        this.trackEvent('experiment_exposure', {interval});
      }).catch(() => {});
      return true;
    } catch { return false; }
  },
  trackEvent(name: string, params: Fields = {}) {
    if (!enabled) return;
    if (name === 'level_start' || name === 'level_resume') {
      if (attempt) this.trackEvent('level_leave',{reason:'restart'});
      attempt = {...params, attempt_id: Date.now().toString(36) + Math.random().toString(36).slice(2,10)};
    }
    const event = sanitizeEvent(name, {...attempt, interval, ...params});
    if (['level_complete','duel_complete','level_fail','level_leave'].includes(name)) attempt = undefined;
    if (!event) return;
    if (ready) deliver(event);
    else {
      if (pending.length === 64) pending.shift();
      pending.push(event);
    }
  },
  leaveGame() { if (attempt) this.trackEvent('level_leave'); },
  recordError: recordJsError,
  getAnalyticsInstance: () => web,
  resetForTests: clearState
};

function clearState() {
    pending = [];
    ready = enabled = false;
    attempt = undefined;
    interval = 2;
    reportedErrors.clear();
    try { if (web) setAnalyticsCollectionEnabled(web, false); } catch { /* already offline */ }
    web = null;
  }
