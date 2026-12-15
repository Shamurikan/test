// End-to-end check of the production build in real Chromium.
// Usage: npm run build && npm run test:e2e   (screenshots -> test-results/screenshots)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { zipSync, strToU8 } from 'fflate';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const PORT = 7790;
const BASE = `http://localhost:${PORT}`;
const OUT = 'test-results';
mkdirSync(`${OUT}/screenshots`, { recursive: true });

let failures = 0;
let browser;
const results = [];
async function check(name, fn) {
  try { await fn(); results.push(`PASS ${name}`); }
  catch (e) {
    failures++; results.push(`FAIL ${name}: ${e.message.split('\n')[0]}`);
    for (const pg of browser?.contexts().flatMap((c) => c.pages()) ?? []) await pg.screenshot({ path: `${OUT}/fail-${results.length}.png` }).catch(() => {});
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

// Fixture: a ZIP with nested folders, an image and 25 SBA items.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const qs = Array.from({ length: 25 }, (_, i) => ({
  id: `e${i + 1}`,
  stem: `A ${20 + i}-year-old patient presents with finding number ${i + 1}. The history is a long vignette.\n\nWhich of the following is the most appropriate answer?`,
  options: ['First option', 'Second option', 'Third option', 'Fourth option', 'Fifth option'].map((t) => `${t} ${i + 1}`),
  answer: 'ABCDE'[i % 5],
  topic: i % 2 ? 'Cardiology' : 'Neurology',
  explanation: `Rationale ${i + 1}`,
  ...(i === 0 ? { image: 'img/fig1.png' } : {}),
}));
const zipPath = `${OUT}/fixture.zip`;
writeFileSync(zipPath, zipSync({ 'Course/Block A/E2E.json': strToU8(JSON.stringify({ bank: { title: 'E2E Bank' }, questions: qs })), 'Course/Block A/img/fig1.png': new Uint8Array(PNG), '../evil.json': strToU8('[]') }));

const server = spawn('node', ['server.cjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((res) => server.stdout.on('data', (d) => String(d).includes('listening') && res()));
browser = await chromium.launch();

try {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  await page.goto(BASE);

  await check('home renders', async () => {
    await page.getByRole('heading', { name: 'Welcome to Luminate' }).waitFor();
  });

  await check('import sample bank', async () => {
    await page.goto(`${BASE}/#/library`);
    await page.getByRole('button', { name: 'Load sample bank' }).click();
    await page.getByText('Import finished').waitFor();
    await page.getByText('Example Medical Sciences Bank').waitFor();
  });

  await check('import ZIP: folders, media, traversal rejected, duplicate skipped', async () => {
    await page.locator('input[type=file][accept*=zip]').first().setInputFiles(zipPath);
    await page.waitForFunction(() => /1 imported.*1 failed/.test(document.querySelector('.banner.ok')?.textContent ?? ''));
    await page.locator('.banner.ok summary').click();
    await page.getByText(/Unsafe archive path rejected/).waitFor();
    await page.getByText('Course/Block A').first().waitFor();
    await page.locator('input[type=file][accept*=zip]').first().setInputFiles(zipPath);
    await page.waitForFunction(() => /1 duplicate/.test(document.querySelector('.banner.ok')?.textContent ?? ''));
  });
  await page.screenshot({ path: `${OUT}/screenshots/library-1440.png` });

  await check('setup a Step 1-style 20-item block', async () => {
    await page.goto(`${BASE}/#/setup`);
    await page.getByLabel(/E2E Bank/).check();
    await page.getByLabel('Prefer questions I have not seen').uncheck();
    await page.getByLabel('Order').selectOption('source');
    await page.getByRole('button', { name: 'Create session' }).click();
    await page.getByRole('button', { name: 'Start block' }).waitFor();
    assert(await page.locator('.timer').count() === 0, 'timer visible before start');
    await page.getByRole('button', { name: 'Start block' }).click();
    await page.getByText('Item 1 / 20').waitFor();
    const t = await page.locator('.timer').innerText();
    assert(/^(30:00|29:5\d)$/.test(t), `timer ${t}`);
  });

  await check('select, strike, mark, keyboard navigation; no correctness shown', async () => {
    await page.locator('.option .choose').nth(0).click(); // A (correct for item 1)
    assert(await page.getByText('Item 1 / 20').isVisible(), 'selection must not navigate');
    await page.getByRole('button', { name: 'Strike out option B' }).click();
    await page.locator('.media-figure img').waitFor();
    await page.getByRole('button', { name: 'Invert' }).click();
    await page.getByRole('button', { name: /Mark/ }).click();
    await page.keyboard.press('ArrowRight');
    await page.getByText('Item 2 / 20').waitFor();
    await page.keyboard.press('c'); // item 2 key is B -> incorrect
    assert(await page.locator('.option.selected').count() === 1, 'one selected');
    assert(await page.locator('.option.correct, .option.incorrect, .feedback').count() === 0, 'correctness leaked in strict mode');
    await page.getByRole('button', { name: 'Notes' }).click();
    await page.getByLabel('Notes for item 2').fill('typing abc n p m should not navigate');
    await page.getByText('Item 2 / 20').waitFor();
  });
  await page.screenshot({ path: `${OUT}/screenshots/exam-1440.png` });

  await check('reload recovers session, answers and timer', async () => {
    await page.reload();
    await page.goto(`${BASE}/#/exam`);
    await page.getByText(/Item \d+ \/ 20/).waitFor();
    await page.getByRole('button', { name: 'Navigator' }).click();
    const cell1 = await page.getByRole('button', { name: /^Item 1, answered, marked/ }).count();
    const cell2 = await page.getByRole('button', { name: /^Item 2, answered/ }).count();
    assert(cell1 === 1 && cell2 === 1, 'navigator states after reload');
    const t = await page.locator('.timer').innerText();
    assert(/^(30:00|29:\d\d)$/.test(t), `timer after reload ${t}`);
    assert(await page.locator('.timer').innerText() !== '', 'timer present');
  });
  await page.screenshot({ path: `${OUT}/screenshots/exam-navigator-1440.png` });

  await check('block review and confirmed end; block sealed', async () => {
    await page.getByRole('button', { name: 'Review block' }).click();
    await page.getByRole('heading', { name: 'Block review' }).waitFor();
    const stats = await page.locator('.stat-row').innerText();
    assert(/2\s*Answered/.test(stats) && /18\s*Unanswered/.test(stats) && /1\s*Marked/.test(stats), stats);
    await page.screenshot({ path: `${OUT}/screenshots/block-review-1440.png` });
    await page.getByRole('button', { name: 'End block' }).click();
    await page.getByRole('dialog').getByText('cannot return').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: 'End block' }).click();
    await page.getByRole('heading', { name: 'Attempt report' }).waitFor();
  });

  await check('report reconciles counts; no scaled score', async () => {
    const txt = await page.locator('section[aria-label=Summary]').innerText();
    assert(/5\.0%/.test(txt), `percent ${txt}`);
    assert(/1\s*Correct/.test(txt) && /1\s*Incorrect/.test(txt) && /18\s*Unanswered/.test(txt) && /20\s*Auto-graded/.test(txt), txt);
    assert(/does not estimate official scaled scores/.test(txt), 'no-score disclaimer');
    await page.getByRole('button', { name: 'Review' }).first().click();
    await page.locator('.option.correct').first().waitFor();
    await page.getByText('Rationale 1').waitFor();
  });
  await page.screenshot({ path: `${OUT}/screenshots/report-1440.png`, fullPage: true });

  await check('sealed block cannot be reopened', async () => {
    await page.goto(`${BASE}/#/exam`);
    await page.getByRole('heading', { name: 'No active session' }).waitFor();
  });

  let backupFile;
  await check('backup export', async () => {
    await page.goto(`${BASE}/#/settings`);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Export full backup/ }).click()]);
    backupFile = `${OUT}/backup.zip`;
    await dl.saveAs(backupFile);
  });

  await check('restore into a fresh browser profile', async () => {
    const c2 = await browser.newContext();
    const p2 = await c2.newPage();
    await p2.goto(`${BASE}/#/settings`);
    await p2.locator('input[type=file][accept*=zip]').setInputFiles(backupFile);
    await p2.getByText(/Restored 2 banks/).waitFor();
    await p2.goto(`${BASE}/#/reports`);
    await p2.getByText('5.0%').first().waitFor();
    await c2.close();
  });

  await check('dark theme + 200% text: no horizontal overflow on exam', async () => {
    await page.goto(`${BASE}/#/settings`);
    await page.getByLabel('Theme').selectOption('dark');
    await page.evaluate(() => {}); // settings persisted via UI below
    const slider = page.getByLabel(/Text size/);
    await slider.fill('2');
    await page.goto(`${BASE}/#/setup`);
    await page.getByLabel(/E2E Bank/).check();
    await page.getByLabel('Profile').selectOption('study-tutor');
    await page.getByLabel('Number of questions').fill('5');
    await page.getByRole('button', { name: 'Create session' }).click();
    await page.getByRole('button', { name: 'Start block' }).click();
    for (const vp of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844]]) {
      await page.setViewportSize({ width: vp[0], height: vp[1] });
      await page.waitForTimeout(100);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(over <= 0, `horizontal overflow ${over}px at ${vp.join('x')}`);
      await page.screenshot({ path: `${OUT}/screenshots/study-dark-200pct-${vp[0]}x${vp[1]}.png` });
    }
  });

  await check('study mode reveals feedback after checking', async () => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator('.option .choose').nth(1).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.locator('.feedback').waitFor();
    assert(await page.locator('.option.correct').count() === 1, 'correct option highlighted');
  });

  await check('light theme phone layout: sticky footer does not cover last option', async () => {
    await page.goto(`${BASE}/#/settings`);
    await page.getByLabel('Theme').selectOption('light');
    await page.getByLabel(/Text size/).fill('1');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/#/exam`);
    await page.keyboard.press('ArrowRight');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const ok = await page.evaluate(() => {
      const opts = document.querySelectorAll('.option');
      const last = opts[opts.length - 1].getBoundingClientRect();
      const foot = document.querySelector('.exam-footer').getBoundingClientRect();
      return last.bottom <= foot.top;
    });
    assert(ok, 'footer overlaps last option');
    await page.screenshot({ path: `${OUT}/screenshots/exam-phone-390x844.png` });
  });

  await check('app shell loads offline after first visit', async () => {
    await page.goto(BASE);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await ctx.setOffline(true);
    await page.reload();
    await page.locator('.brand').first().waitFor({ timeout: 5000 });
    await ctx.setOffline(false);
  });

  await check('no console errors', async () => {
    const real = consoleErrors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
    assert(real.length === 0, real.join(' | '));
  });
  await ctx.close();

  // Timer expiry with a controlled clock.
  await check('timed-out block seals and keeps answers', async () => {
    const c3 = await browser.newContext();
    const p3 = await c3.newPage();
    await p3.clock.install();
    await p3.goto(`${BASE}/#/library`);
    await p3.locator('input[type=file][accept*=zip]').first().setInputFiles(zipPath);
    await p3.waitForFunction(() => /1 imported/.test(document.querySelector('.banner.ok')?.textContent ?? ''));
    await p3.goto(`${BASE}/#/setup`);
    await p3.getByLabel(/E2E Bank/).check();
    await p3.getByRole('button', { name: 'Create session' }).click();
    await p3.getByRole('button', { name: 'Start block' }).click();
    await p3.locator('.option .choose').nth(0).click();
    await p3.clock.fastForward('31:00');
    await p3.getByRole('heading', { name: 'Attempt report' }).waitFor({ timeout: 5000 });
    const txt = await p3.locator('section[aria-label=Summary]').innerText();
    assert(/19\s*Unanswered/.test(txt), `answers not preserved on timeout: ${txt}`);
    await c3.close();
  });
} finally {
  await browser.close();
  server.kill();
}
console.log(results.join('\n'));
console.log(`\n${results.length - failures}/${results.length} checks passed`);
process.exit(failures ? 1 : 0);
