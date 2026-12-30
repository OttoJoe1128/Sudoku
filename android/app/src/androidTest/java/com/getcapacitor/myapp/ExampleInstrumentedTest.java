package com.getcapacitor.myapp;

import static org.junit.Assert.*;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import com.ottojoe.sudokumap.MainActivity;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class ExampleInstrumentedTest {
    @Test
    public void releaseIdentityAndPrivacyDefaults() throws Exception {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("com.ottojoe.sudokumap", app.getPackageName());
        var metadata = app.getPackageManager()
                .getApplicationInfo(app.getPackageName(), PackageManager.GET_META_DATA).metaData;
        for (String key : new String[] {"firebase_analytics_collection_enabled",
                "firebase_crashlytics_collection_enabled", "google_analytics_adid_collection_enabled"}) {
            assertTrue(key, metadata.containsKey(key));
            assertFalse(key, metadata.getBoolean(key, true));
        }
    }

    @Test
    public void offlineFirstLaunchRendersMenuAndRegistersPlugins() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            scenario.onActivity(a -> {
                for (String plugin : new String[] {"GameMetrics","PushNotifications","LocalNotifications","AdMob"}) {
                    assertNotNull(plugin, a.getBridge().getPlugin(plugin));
                }
            });
            String result = "";
            long deadline = SystemClock.elapsedRealtime() + 60000;
            while (SystemClock.elapsedRealtime() < deadline) {
                var answer = new ArrayBlockingQueue<String>(1);
                scenario.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(
                    "document.readyState==='complete' && !!document.getElementById('view-menu')" +
                    " && !!document.getElementById('username-modal') && !!document.querySelector('a[href=\"/privacy.html\"]')" +
                    " && [...document.querySelectorAll('#view-menu,#username-modal')].some(e=>e.getBoundingClientRect().height>0)",
                    answer::offer));
                result = answer.poll(2, TimeUnit.SECONDS);
                if ("true".equals(result)) return;
                SystemClock.sleep(400);
            }
            fail("First screen did not render, last result: " + result);
        }
    }
    private static String js(ActivityScenario<MainActivity> scenario, String expression) throws Exception {
        var result = new ArrayBlockingQueue<String>(1);
        scenario.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(expression, result::offer));
        return result.poll(3, TimeUnit.SECONDS);
    }

    private static void awaitDom(ActivityScenario<MainActivity> scenario, String condition) throws Exception {
        long limit = SystemClock.elapsedRealtime() + 30000;
        do {
            if ("true".equals(js(scenario, condition))) return;
            SystemClock.sleep(200);
        } while (SystemClock.elapsedRealtime() < limit);
        fail("WebView condition failed: " + condition);
    }

    @Test
    public void offlineAccountKeyboardKeepsFocusAndAcceptsText() throws Exception {
        var instrumentation = InstrumentationRegistry.getInstrumentation();
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            for (String id : new String[] {"username-input", "auth-email-input", "auth-password-input"}) {
                String field = "document.getElementById('" + id + "')";
                awaitDom(scenario, field + "?.offsetHeight > 0");
                // WebView relayout continues on the renderer after the Android queue goes idle.
                // Only dispatch a real tap once the unobscured field has stopped moving.
                js(scenario, field + ".scrollIntoView({block:'center'})");
                String point = null;
                int stable = 0;
                long settle = SystemClock.elapsedRealtime() + 8000;
                while (stable < 3 && SystemClock.elapsedRealtime() < settle) {
                    SystemClock.sleep(125);
                    String next = js(scenario, "(()=>{let e=" + field + ", b=e.getBoundingClientRect();" +
                        "let x=b.x+b.width/2,y=b.y+b.height/2;" +
                        "if(document.elementFromPoint(x,y)!==e)return null;" +
                        "return [Math.round(x*devicePixelRatio),Math.round(y*devicePixelRatio),innerHeight]})()");
                    stable = next != null && next.startsWith("[") && next.equals(point) ? stable+1 : 0;
                    point = next;
                }
                assertEquals("Field covered or moving: " + id + " " + point, 3, stable);
                var xy = new org.json.JSONArray(point);
                int x = xy.getInt(0), y = xy.getInt(1);
                scenario.onActivity(a -> {
                    var web = a.getBridge().getWebView();
                    long now = SystemClock.uptimeMillis();
                    for (int action : new int[] {android.view.MotionEvent.ACTION_DOWN, android.view.MotionEvent.ACTION_UP}) {
                        var ev = android.view.MotionEvent.obtain(now, SystemClock.uptimeMillis(), action, x, y, 0);
                        web.dispatchTouchEvent(ev);
                        ev.recycle();
                    }
                });
                awaitDom(scenario, "document.activeElement===" + field);
                long limit = SystemClock.elapsedRealtime() + 8000;
                var visible = new java.util.concurrent.atomic.AtomicBoolean();
                do {
                    SystemClock.sleep(180);
                    scenario.onActivity(a -> {
                        var insets = androidx.core.view.ViewCompat.getRootWindowInsets(a.getWindow().getDecorView());
                        visible.set(insets != null && insets.isVisible(androidx.core.view.WindowInsetsCompat.Type.ime()));
                    });
                } while (!visible.get() && SystemClock.elapsedRealtime() < limit);
                assertTrue("IME did not open for " + id, visible.get());
                instrumentation.sendStringSync("abcd42");
                awaitDom(scenario, "(()=>{let e="+field+", b=e.getBoundingClientRect();return e===document.activeElement && e.value==='abcd42' && b.top>=0 && b.bottom<=innerHeight && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e})()");
                // The user taps password directly while the email keyboard is open.
                if (id.equals("username-input")) {
                    js(scenario, field + ".blur()");
                    awaitDom(scenario, "!document.querySelector('#username-modal.editing-account')");
                    js(scenario, "document.getElementById('btn-welcome-open-auth').click()");
                }
            }
        }
    }
}
