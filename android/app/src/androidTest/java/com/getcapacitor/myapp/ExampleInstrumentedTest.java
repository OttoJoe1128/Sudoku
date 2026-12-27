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
}
