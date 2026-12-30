// @vitest-environment happy-dom
import {describe,expect,it,vi,beforeEach} from 'vitest';
const fake = vi.hoisted(() => ({
  event:vi.fn(async (_event:unknown)=>{}),
  configure:vi.fn(async (_opts:unknown)=>{}),
  experiment:vi.fn(async()=>({interval:3})),
  recordException:vi.fn(async (_opts:unknown)=>{}),
  requestConsentInfo:vi.fn(),
  initialize:vi.fn(), prepareRewardVideoAd:vi.fn(), showConsentForm:vi.fn(), addListener:vi.fn()
}));
vi.mock('../api/firebase',()=>({app:{}, auth:{currentUser:{uid:'test_user_ssv_123'}}}));
vi.mock('../store/userTypes',()=>({isTestRuntime:()=>false}));
vi.mock('@capacitor/core',()=>({Capacitor:{getPlatform:()=> 'android',isNativePlatform:()=>true},registerPlugin:()=>fake}));
vi.mock('@capacitor-community/admob',()=>({AdMob:fake,RewardAdPluginEvents:{},InterstitialAdPluginEvents:{}}));
import {AnalyticsService as service, sanitizeEvent, adInterval, recordJsError} from '../services/analyticsService';
import {ActiveClock} from '../services/usage';
import {AdService,recordAdValue,getAdSsvOptions} from '../services/adService';

describe('Consent and analytics transport',()=>{
  beforeEach(()=>{localStorage.clear();service.resetForTests();vi.clearAllMocks();});
  it('drops unregistered names and sensitive or invalid fields',()=>{
    expect(sanitizeEvent('profile_name')).toBeNull();
    expect(sanitizeEvent('level_start',{username:'Ada',uid:'u',email:'x@y.z',token:'a',mode:'map',level:NaN,is_bot:false})?.params)
      .toEqual({schema_rev:1,local_hour:expect.any(Number),mode:'map',is_bot:0});
  });
  it('keeps analytics off until opted in, including when diagnostics is enabled',async()=>{
    localStorage.setItem('sudoku_diagnostics_v1','1');
    expect(await service.init()).toBe(false);
    service.trackEvent('level_start');
    expect(fake.event).not.toHaveBeenCalled();
    expect(fake.configure).toHaveBeenCalledWith({enabled:false,diagnostics:true});
  });
  it('buffers after consent and ties a start to one terminal event',async()=>{
    localStorage.setItem('sudoku_metrics_v1','1');
    const start = service.init();
    service.trackEvent('level_start',{level:8,mode:'map'});
    await start;
    service.trackEvent('level_complete');
    service.leaveGame();
    const events = fake.event.mock.calls.map(([event])=>event as {name:string;params:Record<string,unknown>}).filter(e=>e.name.startsWith('level_'));
    expect(events.map(e=>e.name)).toEqual(['level_start','level_complete']);
    expect(events[0].params.attempt_id).toBeTruthy();
    expect(events[1].params).toMatchObject({level:8,attempt_id:events[0].params.attempt_id});
    expect(adInterval()).toBe(3);
  });
  it('drops pending events if consent is withdrawn during startup',async()=>{
    localStorage.setItem('sudoku_metrics_v1','1');
    const init = service.init();
    service.trackEvent('level_start');
    localStorage.clear();
    await Promise.all([init, service.init()]);
    expect(fake.event).not.toHaveBeenCalled();
    expect(adInterval()).toBe(2);
  });
  it('does not request ads without UMP clearance',async()=>{
    fake.requestConsentInfo.mockResolvedValue({status:'REQUIRED',isConsentFormAvailable:true});
    fake.showConsentForm.mockResolvedValue({canRequestAds:false});
    await AdService.init();
    expect(fake.initialize).not.toHaveBeenCalled();
    expect(fake.prepareRewardVideoAd).not.toHaveBeenCalled();
    expect((await AdService.showRewardedReviveAd('revive')).rewarded).toBe(false);
  });
  it('keeps the paid callback in micros and does not send ad identifiers',async()=>{
    localStorage.setItem('sudoku_metrics_v1','1');
    await service.init();
    fake.event.mockClear();
    const value = {impressionId:'local',adUnitId:'unit',valueMicros:501,currencyCode:'TRY',networkName:'n',precision:1};
    recordAdValue(value,'rewarded','revive');
    recordAdValue(value,'rewarded','revive');
    expect(fake.event).toHaveBeenCalledTimes(1);
    expect(fake.event.mock.calls[0][0]).toMatchObject({name:'placement_value',params:{micros:501,currency:'TRY',placement:'revive'}});
    expect(JSON.stringify(fake.event.mock.calls)).not.toContain('impressionId');
  });
  it('excludes idle, ad and background time without double counting',()=>{
    const clock = new ActiveClock();
    clock.update(0,true,true);
    clock.update(2000,false);
    clock.update(25000,true,true);
    clock.update(95000,true);
    expect(clock.drain()).toBe(62000);
    expect(clock.drain()).toBe(0);
  });
  it('includes ssv userId and customData placement options in rewarded ad requests',async()=>{
    const ssv = getAdSsvOptions('double_reward');
    expect(ssv.userId).not.toBe('test_user_ssv_123');
    expect(ssv.userId).not.toBe(getAdSsvOptions().userId);
    expect(ssv.customData).toBe('double_reward');

    fake.requestConsentInfo.mockResolvedValue({status:'OBTAINED',canRequestAds:true});
    fake.showConsentForm.mockResolvedValue({canRequestAds:true});
    await AdService.init();
    await AdService.preloadRewardedAd();
    expect(fake.prepareRewardVideoAd).toHaveBeenCalledWith(expect.objectContaining({
      ssv: expect.objectContaining({ userId: expect.any(String), customData: expect.any(String) })
    }));
  });
  it('routes JS errors to Crashlytics only when diagnostics opt-in is enabled with sanitization and rate-limit',()=>{
    // Diagnostics kapalıyken hiçbir hata iletilmez
    recordJsError(new Error('uncaught leak'));
    expect(fake.recordException).not.toHaveBeenCalled();

    // Diagnostics açıldığında hata iletilir
    localStorage.setItem('sudoku_diagnostics_v1','1');
    const sensitiveErr = new Error('Database failed for user player@example.com with token=xyz123secret');
    sensitiveErr.stack = sensitiveErr.message+'\n at f (https://localhost/assets/game.js:20:12)';
    recordJsError(sensitiveErr, 'onerror');

    expect(fake.recordException).toHaveBeenCalledTimes(1);
    const callArg = fake.recordException.mock.calls[0][0] as { name: string; message: string; stack?: string };
    expect(callArg.name).toBe('onerror:Error');
    expect(JSON.stringify(callArg)).not.toMatch(/player@example|xyz123secret/);
    expect(callArg.message).not.toContain('player@example.com');
    expect(callArg.message).not.toContain('xyz123secret');

    // Aynı hata mükerrer gönderilmez (deduplication)
    recordJsError(sensitiveErr, 'onerror');
    expect(fake.recordException).toHaveBeenCalledTimes(1);
  });
});

describe('Rewarded requests on unreliable connections', () => {
  it('shares one pending load, rejects a second tap and never awards on failure', async () => {
    vi.clearAllMocks();
    fake.requestConsentInfo.mockResolvedValue({status:'OBTAINED',canRequestAds:true});
    let rejectLoad!: (reason: unknown) => void;
    fake.prepareRewardVideoAd.mockReturnValueOnce(new Promise((_, reject) => { rejectLoad = reject; }));
    await AdService.init();
    const tap = AdService.showRewardedReviveAd('revive');
    expect(await AdService.showRewardedReviveAd('revive')).toEqual({rewarded:false, reason:'busy'});
    rejectLoad({code:3});
    expect(await tap).toEqual({rewarded:false, reason:'sdk_3'});
    expect(fake.prepareRewardVideoAd).toHaveBeenCalledTimes(1);
  });

  it('recovers after failed startup but never loads if consent is unavailable', async () => {
    vi.clearAllMocks();
    fake.requestConsentInfo.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({canRequestAds:false});
    await AdService.init();
    await AdService.retryInit();
    expect(fake.requestConsentInfo).toHaveBeenCalledTimes(2);
    expect(fake.prepareRewardVideoAd).not.toHaveBeenCalled();
  });
});
