/*
 * Capacitor's terminal helper calls os.userInfo() during startup. Some isolated
 * Windows runners do not expose that OS call even though COMSPEC is available.
 * Preserve normal behavior, but provide the documented Windows-shell fallback
 * when the operating system declines the lookup.
 */
const os = require("node:os");
const originalUserInfo = os.userInfo;

os.userInfo = (...args) => {
  try {
    return originalUserInfo(...args);
  } catch (error) {
    if (process.platform !== "win32") throw error;
    return { username: "capacitor", homedir: process.cwd(), shell: process.env.COMSPEC || "cmd.exe" };
  }
};

require("@capacitor/cli/bin/capacitor");
