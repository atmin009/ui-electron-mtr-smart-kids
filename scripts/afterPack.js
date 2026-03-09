/**
 * ฝังไอคอนลง .exe ก่อนสร้าง installer (ใช้เมื่อ signAndEditExecutable: false)
 * รันใน afterPack = หลัง pack เข้า win-unpacked แต่ก่อนสร้าง portable/nsis
 */
const path = require('path');
const fs = require('fs');

module.exports = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;

  const iconPath = path.join(__dirname, '../build/icon.ico');
  const appOutDir = context.appOutDir;
  const exePath = path.join(appOutDir, 'Media Smart Kids.exe');

  if (!fs.existsSync(iconPath)) {
    console.warn('build/icon.ico not found, skipping icon fix');
    return;
  }
  if (!fs.existsSync(exePath)) {
    console.warn('Media Smart Kids.exe not found in', appOutDir);
    return;
  }

  try {
    const { rcedit } = await import('rcedit');
    await rcedit(exePath, { icon: iconPath });
    console.log('Icon applied to Media Smart Kids.exe (before installer build)');
  } catch (e) {
    console.warn('rcedit failed:', e.message);
  }
};
