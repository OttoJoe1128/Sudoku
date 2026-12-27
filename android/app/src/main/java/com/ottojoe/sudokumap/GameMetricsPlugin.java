package com.ottojoe.sudokumap;

import android.os.Bundle;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.analytics.FirebaseAnalytics;
import com.google.firebase.crashlytics.FirebaseCrashlytics;
import com.google.firebase.remoteconfig.FirebaseRemoteConfig;
import java.util.Iterator;

@CapacitorPlugin(name = "GameMetrics")
public class GameMetricsPlugin extends Plugin {
    private boolean enabled;
    private boolean diagnosticsEnabled;

    @PluginMethod
    public void configure(PluginCall call) {
        enabled = call.getBoolean("enabled", false);
        FirebaseAnalytics analytics = FirebaseAnalytics.getInstance(getContext());
        analytics.setAnalyticsCollectionEnabled(enabled);
        if (!enabled && getContext().getSharedPreferences("privacy", 0).getBoolean("metrics", false)) {
            analytics.resetAnalyticsData();
        }
        getContext().getSharedPreferences("privacy", 0).edit().putBoolean("metrics", enabled).apply();
        FirebaseCrashlytics crashes = FirebaseCrashlytics.getInstance();
        // Upload only reports produced during an opted-in session.
        boolean diagnostics = call.getBoolean("diagnostics", false);
        diagnosticsEnabled = diagnostics;
        boolean previous = getContext().getSharedPreferences("privacy", 0).getBoolean("diagnostics", false);
        if (diagnostics && previous) crashes.sendUnsentReports();
        else crashes.deleteUnsentReports();
        getContext().getSharedPreferences("privacy", 0).edit().putBoolean("diagnostics", diagnostics).apply();
        call.resolve();
    }

    @PluginMethod
    public void recordException(PluginCall call) {
        boolean isDiagnosticsAllowed = diagnosticsEnabled || getContext().getSharedPreferences("privacy", 0).getBoolean("diagnostics", false);
        if (!isDiagnosticsAllowed) {
            call.resolve();
            return;
        }
        String name = call.getString("name", "Error");
        String message = call.getString("message", "JavaScript Error");
        String stack = call.getString("stack", "");

        FirebaseCrashlytics crashes = FirebaseCrashlytics.getInstance();
        crashes.setCustomKey("js_error_name", name.length() > 100 ? name.substring(0, 100) : name);
        if (!stack.isEmpty()) {
            crashes.setCustomKey("js_stack", stack.length() > 500 ? stack.substring(0, 500) : stack);
        }
        crashes.recordException(new Exception("[JS:" + name + "] " + (message.length() > 200 ? message.substring(0, 200) : message)));
        call.resolve();
    }

    @PluginMethod
    public void event(PluginCall call) {
        String name = call.getString("name");
        JSObject input = call.getObject("params");
        if (enabled && name != null && name.matches("[a-z][a-z0-9_]{0,39}") && input != null) {
            Bundle data = new Bundle();
            for (Iterator<String> it = input.keys(); it.hasNext() && data.size() < 25;) {
                String key = it.next();
                Object value = input.opt(key);
                if (value instanceof Number) data.putLong(key, ((Number) value).longValue());
                if (value instanceof String) data.putString(key, (String) value);
            }
            FirebaseAnalytics.getInstance(getContext()).logEvent(name, data);
        }
        call.resolve();
    }

    @PluginMethod
    public void experiment(PluginCall call) {
        if (!enabled) { call.resolve(); return; }
        FirebaseRemoteConfig config = FirebaseRemoteConfig.getInstance();
        config.fetchAndActivate().addOnCompleteListener(task -> {
            JSObject result = new JSObject();
            result.put("interval", config.getLong("interstitial_games_interval") == 3 ? 3 : 2);
            call.resolve(result);
        });
    }
}
