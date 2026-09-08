import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'assets/brand/leo-app-icon-justice-v1.png');
const background = '#0B1A2E';
// Preserve the approved artwork. Only size/pad it for platform resource slots.
for (const [density, size, adaptiveSize] of [
  ['mdpi', 48, 108], ['hdpi', 72, 162], ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324], ['xxxhdpi', 192, 432]
]) {
  const dir = path.join(root, 'android/app/src/main/res', `mipmap-${density}`);
  await mkdir(dir, { recursive: true });
  const icon = await sharp(source).resize(size, size).flatten({ background }).png().toBuffer();
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
    await sharp(icon).toFile(path.join(dir, name));
  }
  // Android masks the foreground differently on different launchers. Keep all
  // artwork inside the central 66/108 safe region so paws/scales aren't clipped.
  const safeSize = Math.floor(adaptiveSize * 66 / 108);
  const foreground = await sharp(source).resize(safeSize, safeSize).png().toBuffer();
  await sharp({ create: { width: adaptiveSize, height: adaptiveSize, channels: 4, background } })
    .composite([{ input: foreground, gravity: 'centre' }]).png()
    .toFile(path.join(dir, 'ic_launcher_foreground.png'));
}
await sharp(source).resize(1024, 1024).flatten({ background }).removeAlpha().png()
  .toFile(path.join(root, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
console.log('Generated Android launcher resources and opaque 1024px iOS icon.');
