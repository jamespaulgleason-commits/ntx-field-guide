/**
 * Builds the existing guide into Capacitor's local web bundle.
 *
 * This is intentionally separate from build.py: the public site remains a PWA,
 * while the packaged app has no manifest or service worker. Capacitor serves the
 * bundle locally, so its complete guide remains usable without a network signal.
 */
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectDir = path.resolve(mobileDir, "..");
const outputDir = path.join(mobileDir, "www");
const blocks = ["cases", "statutes", "arrest", "doctrines", "billofrights", "ordinances", "training", "embeddings"];
const assetRoot = process.env.FIELD_GUIDE_ASSET_ROOT
  ? path.resolve(process.env.FIELD_GUIDE_ASSET_ROOT)
  : projectDir;

async function exists(directory) {
  try {
    await readdir(directory);
    return true;
  } catch {
    return false;
  }
}

let html = await readFile(path.join(projectDir, "app-shell.html"), "utf8");
const fingerprint = createHash("sha256");

for (const name of blocks) {
  const marker = `/*__DATA_BLOCK:${name}__*/`;
  if (html.split(marker).length !== 2) {
    throw new Error(`Expected exactly one ${marker} marker in app-shell.html.`);
  }
  const data = await readFile(path.join(projectDir, `data-${name}.js`), "utf8");
  fingerprint.update(data);
  html = html.replace(marker, data);
}

fingerprint.update(await readFile(path.join(projectDir, "app-shell.html")));
const bundleHash = fingerprint.digest("hex");
html = html.replace("__BUILD_ID__", `native bundle · data ${bundleHash.slice(0, 8)}`);

// Service workers are web/PWA infrastructure. Native WebViews receive their
// bundled files directly from Capacitor, which is both offline and store-native.
html = html.replace(
  /\/\* ================= SERVICE WORKER[\s\S]*?\n<\/script>/,
  "/* Native bundle: Capacitor provides offline local assets; no service worker. */\n</script>"
);

// This script is intentionally injected only into the native bundle. It keeps
// mobile interaction conventions out of the website's source and PWA build.
html = html.replace("</body>", [
  '<link rel="stylesheet" href="./native.css">',
  '<script src="./native-bridge.js"></script>',
  "</body>"
].join("\n"));

if (html.includes("__DATA_BLOCK:") || html.includes("__BUILD_ID__") || html.includes("serviceWorker.register")) {
  throw new Error("Native bundle is incomplete: data markers, build stamp, or service worker registration remain.");
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, "index.html"), html);
await cp(path.join(mobileDir, "native-bridge.js"), path.join(outputDir, "native-bridge.js"));
await cp(path.join(mobileDir, "native.css"), path.join(outputDir, "native.css"));
await cp(path.join(projectDir, "sem-worker.js"), path.join(outputDir, "sem-worker.js"));

const requiredAssets = ["fonts", "models", "vendor"];
for (const asset of requiredAssets) {
  const source = path.join(assetRoot, asset);
  if (!(await exists(source))) {
    throw new Error(
      `Missing ${asset}/ in ${assetRoot}. Set FIELD_GUIDE_ASSET_ROOT to the directory containing the existing offline assets.`
    );
  }
  await cp(source, path.join(outputDir, asset), { recursive: true });
}

await writeFile(path.join(outputDir, "native-asset-manifest.json"), JSON.stringify({
  guideData: bundleHash,
  builtAt: new Date().toISOString()
}, null, 2));

console.log(`Built native guide bundle at ${outputDir}`);
