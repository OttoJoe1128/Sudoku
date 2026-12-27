// @vitest-environment happy-dom
import {beforeEach,describe,it,expect,vi} from 'vitest';
const x = vi.hoisted(()=>({
  user:{uid:'a',isAnonymous:false,getIdTokenResult:vi.fn()},
  erase:vi.fn(), remove:vi.fn(), stop:vi.fn(), reset:vi.fn(), cancel:vi.fn(), sync:vi.fn()
}));
vi.mock('../api/firebase',()=>({auth:{currentUser:x.user},db:{}}));
vi.mock('firebase/auth',()=>({deleteUser:x.erase,createUserWithEmailAndPassword:vi.fn()}));
vi.mock('firebase/firestore',()=>({deleteDoc:x.remove,doc:(_:unknown,c:string,u:string)=>c+'/'+u}));
vi.mock('../store/userState',()=>({UserManager:{getUsername:()=>null,syncFullEconomyToCloud:x.sync}}));
vi.mock('../services/pushNotifications',()=>({stopPushNotifications:x.stop}));
vi.mock('../services/analyticsService',()=>({AnalyticsService:{init:x.reset}}));
vi.mock('../services/localNotifications',()=>({LocalNotificationService:{cancelDailyReminder:x.cancel}}));
import {deleteAccountPermanently,registerOrLinkWithEmail} from '../services/authService';

describe('Release account lifecycle',()=>{
  beforeEach(()=>{
    vi.clearAllMocks();
    x.user.isAnonymous=false;
    x.stop.mockResolvedValue(undefined);
    x.user.getIdTokenResult.mockResolvedValue({authTime:new Date().toISOString()});
    localStorage.setItem('sudoku_metrics_v1','1');
    sessionStorage.setItem('duel_reconnection_token','temporary');
  });
  it('requires fresh login before changing remote data',async()=>{
    x.user.getIdTokenResult.mockResolvedValue({authTime:new Date(0).toISOString()});
    expect((await deleteAccountPermanently()).code).toBe('auth/requires-recent-login');
    expect(x.remove).not.toHaveBeenCalled();
    expect(x.erase).not.toHaveBeenCalled();
  });
  it('preserves authentication and saves on a profile write failure',async()=>{
    x.remove.mockRejectedValueOnce(new Error('offline'));
    expect((await deleteAccountPermanently()).ok).toBe(false);
    expect(x.erase).not.toHaveBeenCalled();
    expect(localStorage.getItem('sudoku_metrics_v1')).toBe('1');
  });
  it('clears analytics and reconnection state after guest deletion',async()=>{
    x.user.isAnonymous=true;
    expect((await deleteAccountPermanently()).ok).toBe(true);
    expect(x.remove).toHaveBeenCalledWith('leaderboard/a');
    expect(x.erase).toHaveBeenCalledWith(x.user);
    expect(x.reset).toHaveBeenCalledOnce();
    expect(x.cancel).toHaveBeenCalledOnce();
    expect(localStorage.getItem('sudoku_metrics_v1')).toBeNull();
    expect(sessionStorage.getItem('duel_reconnection_token')).toBeNull();
  });
  it('does not expose the email prefix as a public nickname',async()=>{
    expect((await registerOrLinkWithEmail('private@example.org','passTest123')).ok).toBe(true);
    expect(localStorage.getItem('sudoku_username')).toMatch(/^Player_[a-f0-9]{8}$/);
  });
});
