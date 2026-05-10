const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const htmlPath = process.argv[2];
const outputDir = process.argv[3] || path.dirname(htmlPath || '.');

if (!htmlPath) {
  console.error('Usage: node scripts/record.js <html-path> [output-dir]');
  console.error('  html-path:  path to the generated HTML file');
  console.error('  output-dir: where to save the video (default: same dir as HTML)');
  process.exit(1);
}

async function findBrowserChannel() {
  const channels = ['chrome', 'msedge', 'chromium'];

  for (const channel of channels) {
    try {
      const browser = await chromium.launch({ channel, headless: true, timeout: 10000 });
      await browser.close();
      return channel;
    } catch { /* try next */ }
  }

  // Fallback: bundled Chromium
  try {
    const browser = await chromium.launch({ headless: true, timeout: 10000 });
    await browser.close();
    return null;
  } catch {
    throw new Error('No browser found. Install Chrome/Edge, or run: npx playwright install chromium');
  }
}

(async () => {
  const absHtmlPath = path.resolve(htmlPath);
  const absOutputDir = path.resolve(outputDir);

  console.log(`HTML: ${absHtmlPath}`);
  console.log(`Output: ${absOutputDir}`);

  const channel = await findBrowserChannel();
  console.log(`Browser: ${channel || 'bundled Chromium'}`);

  const launchOptions = {
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
  };
  if (channel) launchOptions.channel = channel;

  const browser = await chromium.launch(launchOptions);

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2,
    recordVideo: {
      dir: absOutputDir,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();
  page.on('pageerror', (err) => console.error('Page error:', err.message));

  const fileUrl = `file:///${absHtmlPath.replace(/\\/g, '/')}`;
  await page.goto(fileUrl, { waitUntil: 'networkidle', timeout: 15000 });

  await page.waitForSelector('#video-end', { state: 'attached', timeout: 300000 });
  await page.waitForTimeout(500);

  await context.close();
  await browser.close();

  // Find generated webm
  const files = fs.readdirSync(absOutputDir);
  const webmFile = files.find((f) => f.startsWith('page@') && f.endsWith('.webm'));
  if (webmFile) {
    console.log(`WEBM: ${path.join(absOutputDir, webmFile)}`);
  } else {
    const webmFiles = files.filter((f) => f.endsWith('.webm'));
    if (webmFiles.length > 0) {
      const latest = webmFiles.reduce((a, b) => {
        const statA = fs.statSync(path.join(absOutputDir, a));
        const statB = fs.statSync(path.join(absOutputDir, b));
        return statA.mtime > statB.mtime ? a : b;
      });
      console.log(`WEBM: ${path.join(absOutputDir, latest)}`);
    } else {
      console.error('No webm file found in output directory');
    }
  }
})().catch((err) => {
  console.error('Recording failed:', err.message);
  process.exit(1);
});
