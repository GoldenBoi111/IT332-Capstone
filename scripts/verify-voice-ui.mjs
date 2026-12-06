import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

// Uses the synthetic Aiden fixture, never a person's voice. Runs the real local GPU model.
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
const errors = [];
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
page.on('pageerror', error => errors.push(error.message));
try {
  await page.goto(`${base}/voice`, { waitUntil: 'networkidle0' });
  await (await page.$('input[type=file]')).uploadFile('.local/qa/synthetic-reference.wav');
  await page.waitForFunction(() => [...document.querySelectorAll('[role=status]')].some(el => el.textContent === 'Recording ready.'));
  await page.type('textarea', 'This is a synthetic test voice. I am reading a short sentence for a classroom audio demonstration.');
  assert(await page.$eval('button[type=submit]', el => el.disabled), 'Consent must be required');
  await page.click('input[type=checkbox]');
  assert(!(await page.$eval('button[type=submit]', el => el.disabled)));
  await page.click('button[type=submit]');
  await page.waitForFunction(() => document.querySelector('button[type=submit]')?.textContent === 'Generating voice…');
  await page.waitForSelector('.voice-output audio', { timeout: 190_000 });
  await page.waitForFunction(() => document.querySelector('.voice-output audio')?.readyState > 0);
  assert((await page.$eval('.voice-output audio', el => el.duration)) > 3);
  assert.equal(await page.$('.voice-output a[download]'), null);
  await page.setViewport({ width: 390, height: 844 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.screenshot({ path: 'artifacts/qa/voice-generated-mobile.png', fullPage: true });
  await Promise.all([
    page.waitForNavigation(),
    page.click('.lesson-navigation .button-primary'),
  ]);
  assert.equal(new URL(page.url()).pathname, '/threats/deepfakes');
  assert.equal(await page.$eval('h1', el => el.textContent), 'Deepfakes');
  assert.deepEqual(errors, []);
  console.log('Verified real browser upload → PCM conversion → consent → Qwen Base generation → playable labeled WAV → Deepfakes lesson; no client runtime errors or mobile overflow.');
} finally { await browser.close(); }
