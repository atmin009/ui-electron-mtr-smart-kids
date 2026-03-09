/**
 * ฝังไอคอนลงไฟล์ .exe หลัง build (ใช้เมื่อ signAndEditExecutable: false)
 */
const path = require('path');
const fs = require('fs');

async function main() {
  const iconPath = path.join(__dirname, '../build/icon.ico');
  const releaseDir = path.join(__dirname, '../release');
  const exePath = path.join(releaseDir, 'win-unpacked', 'Media Smart Kids.exe');

  if (!fs.existsSync(iconPath)) {
    console.warn('build/icon.ico not found, skipping icon fix');
    return;
  }
  if (!fs.existsSync(exePath)) {
    console.warn('win-unpacked exe not found');
    return;
  }

  try {
    const { rcedit } = await import('rcedit');
    await rcedit(exePath, { icon: iconPath });
    console.log('Icon applied to Media Smart Kids.exe');

    const portablePath = path.join(releaseDir, 'Media Smart Kids 1.0.0.exe');
    if (fs.existsSync(portablePath)) {
      await rcedit(portablePath, { icon: iconPath });
      console.log('Icon applied to portable exe');
    }
  } catch (e) {
    console.warn('rcedit failed:', e.message);
  }
}

main();
