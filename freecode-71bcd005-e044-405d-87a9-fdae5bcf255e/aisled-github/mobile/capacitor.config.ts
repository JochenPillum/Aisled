import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Capacitor wraps the built web app (mobile/www, copied from ../dist) into the
 * native Android project in android/. No server is involved:
 * index.html, scripts, fonts and the saved list all live inside the app, and
 * localStorage stays on the device.
 */
const config: CapacitorConfig = {
  appId: "app.aisled.mobile",
  appName: "Aisled",
  webDir: "www",
  // The web build is the same single page; it needs no server URL and no
  // network access at all.
  android: {
    // Serve the bundle from https://localhost inside the WebView so localStorage,
    // the clipboard and the Web Share sheet behave like on a secure website.
    allowMixedContent: false,
    backgroundColor: "#f7f4eb",
  },
};

export default config;
