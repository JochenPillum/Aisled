package app.aisled.mobile;

import android.content.Intent;
import android.content.pm.PackageManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Customer-card apps behind the tickbox at the end of the layout editor.
 *
 * - installed: asks the package manager which of the supported packages are
 *   installed, so the chooser lists only apps that can really be opened.
 *   Android 11+ only reports apps declared in <queries> in AndroidManifest.xml.
 * - open: starts the launch intent of the chosen package (the loyalty-card
 *   app). Nothing is shared with it — it simply comes to the foreground.
 */
@CapacitorPlugin(name = "CardApp")
public class CardAppPlugin extends Plugin {

    @PluginMethod
    public void installed(PluginCall call) {
        JSArray packages = call.getArray("packages");
        JSArray found = new JSArray();
        if (packages != null) {
            PackageManager pm = getContext().getPackageManager();
            for (int i = 0; i < packages.length(); i++) {
                String packageName = packages.optString(i, null);
                if (packageName == null || packageName.isEmpty()) continue;
                try {
                    pm.getPackageInfo(packageName, 0);
                    found.put(packageName);
                } catch (PackageManager.NameNotFoundException ignored) {
                    // Not installed (or not visible): leave it out of the list.
                }
            }
        }
        JSObject result = new JSObject();
        result.put("packages", found);
        call.resolve(result);
    }

    @PluginMethod
    public void open(PluginCall call) {
        String packageName = call.getString("packageName");
        if (packageName == null || packageName.isEmpty()) {
            call.reject("Missing package name.", "NOT_INSTALLED");
            return;
        }
        PackageManager pm = getContext().getPackageManager();
        try {
            pm.getPackageInfo(packageName, 0);
        } catch (PackageManager.NameNotFoundException error) {
            call.reject("App is not installed.", "NOT_INSTALLED");
            return;
        }
        Intent intent = pm.getLaunchIntentForPackage(packageName);
        if (intent == null) {
            call.reject("App has no launch screen.", "NOT_INSTALLED");
            return;
        }
        try {
            getActivity().startActivity(intent);
            JSObject result = new JSObject();
            result.put("opened", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("App could not be opened.", "OPEN_FAILED", error);
        }
    }
}
