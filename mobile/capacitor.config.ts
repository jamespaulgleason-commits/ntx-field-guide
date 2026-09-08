import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.leofieldguide.app",
  appName: "LEO Field Guide",
  webDir: "www",
  bundledWebRuntime: false,
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0B1A2E",
      overlaysWebView: false
    }
  }
};

export default config;
