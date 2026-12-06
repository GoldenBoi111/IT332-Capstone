import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import { caseStudies } from '../app/research.ts';

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
let paidRequests = 0;
page.on('request', request => { if (request.method() === 'POST' && request.url().includes('/api/demo')) paidRequests++; });
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const routes = ['/', '/threats', '/threats/voice-cloning', '/voice', '/threats/deepfakes', '/threats/digital-impersonation', '/cases', '/evidence', '/protect', '/call', '/lab', '/findings', '/legal', '/references', '/project', '/research-notes', '/cases/lastpass'];
async function clickText(selector, text) {
  const handles = await page.$$(selector);
  for (const handle of handles) {
    if ((await handle.evaluate(el => el.textContent)).trim() === text) { await handle.click(); return; }
  }
  throw new Error(`Missing ${selector}: ${text}`);
}
try {
  await page.setViewport({ width: 1440, height: 900 });
  for (const route of routes) {
    const response = await page.goto(base + route, { waitUntil: 'networkidle0' });
    assert.equal(response.status(), 200, route);
    assert.equal(await page.$$eval('h1', els => els.length), 1, `${route} needs one h1`);
    const hrefs = await page.$$eval('a[href]', els => els.map(el => el.getAttribute('href')));
    assert(hrefs.every(href => !href.includes('undefined')), `${route} contains invalid links`);
    console.log(`Route OK ${route}`);
  }
  await page.goto(base, { waitUntil: 'networkidle0' });
  assert.doesNotMatch(await page.$eval('main', el => el.innerText), /Pause, then choose what you would do\.|Fictional scenario \/ Family emergency/);
  assert.doesNotMatch(await page.$eval('.call-audio', el => el.innerText), /AI-generated voice with sirens and traffic/);
  assert(await page.$eval('.call-audio audio', audio => audio.paused && audio.currentTime === 0));
  await clickText('.call-audio button', 'Play call');
  await page.waitForSelector('.call-audio-waveform [data-played]');
  await clickText('.call-audio button', 'Pause call');
  assert(await page.$eval('.call-audio audio', audio => audio.paused && audio.currentTime > 0 && !audio.ended));
  await clickText('.call-audio button', 'Play call');
  await page.waitForFunction(() => document.querySelector('.call-audio button')?.textContent === 'Replay call');
  await clickText('.call-audio button', 'Replay call');
  await page.waitForFunction(() => {
    const audio = document.querySelector('.call-audio audio');
    return audio && !audio.paused && audio.currentTime > 0 && audio.currentTime < audio.duration;
  });
  assert.deepEqual(await page.$$eval('.page-navigation a', links => links.map(link => link.getAttribute('href'))),
    ['/', '/threats/voice-cloning', '/voice', '/threats/deepfakes', '/threats/digital-impersonation']);
  await page.click('.choice-button');
  assert.equal(await page.$eval('.scenario-result-title', el => el.textContent.trim()), 'You got scammed.');
  for (const [label, heading, path] of [
    ['Next: How voice cloning works', 'How voice cloning works', '/threats/voice-cloning'],
    ['Try the Voice Lab', 'Voice Lab', '/voice'],
    ['Next: Deepfakes', 'Deepfakes', '/threats/deepfakes'],
  ]) {
    await Promise.all([page.waitForNavigation(), clickText('main a.button-primary', label)]);
    assert.equal(new URL(page.url()).pathname, path);
    assert.equal(await page.$eval('h1', el => el.textContent), heading);
    assert.equal(await page.$eval('.page-navigation [aria-current="step"]', el => el.getAttribute('href')), path);
  }
  await page.waitForFunction(() => document.querySelector('.face-demo-layer')?.naturalWidth > 0);
  await page.focus('.face-demo-control input');
  await page.keyboard.press('End');
  assert.equal(await page.$eval('.face-demo-layer', el => el.style.opacity), '1');
  assert.equal(await page.$eval('.face-demo-control input', el => el.getAttribute('aria-valuetext')), 'Replacement face');
  await page.keyboard.press('Home');
  assert.equal(await page.$eval('.face-demo-layer', el => el.style.opacity), '0');
  await Promise.all([page.waitForNavigation(), clickText('.lesson-navigation a', 'Next: Digital impersonation')]);
  assert.equal(new URL(page.url()).pathname, '/threats/digital-impersonation');
  await clickText('.impersonation-actions button', 'Trust the account and share the file');
  assert.match(await page.$eval('.impersonation-result', el => el.textContent), /You shared the file with an impersonator/);
  await clickText('.impersonation-actions button', 'Call Maya using the work directory');
  assert.match(await page.$eval('.impersonation-result', el => el.textContent), /That account isn't mine/);
  await clickText('.impersonation-reset', 'Try another message');
  assert.equal(await page.$('.impersonation-result'), null);
  await clickText('.impersonation-actions button', 'Call Maya using the work directory');
  assert.match(await page.$eval('.impersonation-result', el => el.textContent), /Yes, I sent that request/);
  await page.goto(base + '/research-notes', { waitUntil: 'networkidle0' });
  for (let topic = 0; topic < 10; topic++) {
    await page.select('.note-topic select', String(topic));
    assert(await page.$('.research-notes-page .reading-section, .research-notes-page .section'));
  }
  await page.goto(base + '/cases', { waitUntil: 'networkidle0' });
  assert.equal(await page.$$eval('.case-row', els => els.length), caseStudies.length);
  await clickText('.case-filter', 'Financial fraud');
  await page.waitForFunction(() => !document.querySelector('.case-gallery')?.getAttribute('aria-busy')?.includes('true'));
  assert.equal(await page.$$eval('.case-row', els => els.length), caseStudies.filter(item => item.tags.includes('financial-fraud')).length);
  await page.$eval('.case-row summary', el => el.click());
  assert(await page.$eval('.case-row', el => el.open));
  await page.goto(base + '/cases?topic=synthetic-identities', { waitUntil: 'networkidle0' });
  assert.equal(await page.$$eval('.case-row', els => els.length), caseStudies.filter(item => item.tags.includes('synthetic-identities')).length);
  await page.goto(base + '/cases', { waitUntil: 'networkidle0' });
  await page.type('.case-search input', 'Missouri');
  await page.waitForFunction(() => document.querySelector('.result-count')?.textContent === '1 records');
  assert((await page.$eval('.case-row', el => el.textContent)).includes('hospital'));
  await page.$eval('.case-row summary', el => el.click());
  assert.equal(await page.$$eval('.case-sequence li', els => els.length), 3);
  await page.goto(base + '/call', { waitUntil: 'networkidle0' });
  const safeReplies = {
    'Family emergency': [2, 1, 0],
    'A confidential transfer': [1, 0, 2],
    'A remote hire': [1, 2, 0],
  };
  for (const [scenario, replies] of Object.entries(safeReplies)) {
    await clickText('.exercise-selector button', scenario);
    await (await page.$('.choice-button')).click();
    assert.equal(await page.$eval('.scenario-result-title', el => el.textContent.trim()), 'You got scammed.');
    assert(await page.$('.scenario-consequence'));
    assert.equal(await page.$('.choice-list'), null);
    await page.waitForFunction(() => document.activeElement?.matches('.scenario-result-title'));
    await clickText('.turn-controls button', 'Try this step again');
    assert.equal(await page.$eval('.turn-index', el => el.textContent), 'Step 1 of 3');
    assert.equal(await page.$('.choice-button[aria-pressed="true"]'), null);
    const opening = await page.$eval('.opening-quote h2', el => el.textContent);
    for (let turn = 0; turn < 3; turn++) {
      const button = (await page.$$('.choice-button'))[replies[turn]];
      const reply = await button.evaluate(el => el.textContent.trim());
      await button.click();
      await page.waitForSelector('.choice-feedback');
      assert.equal(await page.$eval('.conversation-reply blockquote', el => el.textContent), reply);
      await clickText('.turn-controls button', turn === 2 ? 'Finish scenario' : 'Next');
      if (turn === 0) {
        assert.notEqual(await page.$eval('.opening-quote h2', el => el.textContent), opening);
        let followupAudio;
        if (scenario === 'Family emergency') {
          followupAudio = await page.$('.call-audio audio');
          assert.equal(await followupAudio.evaluate(audio => audio.getAttribute('src')), '/audio/family-caller-callback.mp3');
          assert(await followupAudio.evaluate(audio => audio.paused));
          await clickText('.call-audio button', 'Play call');
          await page.waitForSelector('.call-audio-waveform [data-played]');
        } else {
          await page.waitForFunction(() => document.activeElement?.classList.contains('turn-prompt'));
        }
        await clickText('.turn-controls button', 'Previous');
        if (followupAudio) await page.waitForFunction(audio => audio.paused, {}, followupAudio);
        assert.equal(await page.$eval('.choice-button[aria-pressed="true"]', el => el.textContent.trim()), reply);
        await clickText('.turn-controls button', 'Next');
      }
    }
    assert.equal(await page.$eval('.scenario-result-title', el => el.textContent.trim()), 'Phew, that was close.');
    if (scenario === 'Family emergency') {
      assert.equal(await page.$eval('.call-complete .button-primary', el => el.getAttribute('href')), '/threats/voice-cloning');
    }
    assert.equal(await page.$$eval('.scenario-recap li', items => items.length), 3);
    await clickText('.turn-controls button', 'Review answers');
    assert(await page.$('.choice-button[aria-pressed="true"]'));
    await clickText('.turn-controls button', 'Finish scenario');
    await clickText('.turn-controls button', 'Replay');
    assert.equal(await page.$eval('.choice-button', el => el.getAttribute('aria-pressed')), 'false');
  }
  await page.goto(base + '/call', { waitUntil: 'networkidle0' });
  const branchRuns = [
    { replies: [1, 1, 2], clips: ['caller-details', 'relative-family', 'end-delete'] },
    { replies: [2, 2, 1], clips: ['caller-callback', 'caller-video', 'end-callback'] },
  ];
  for (const { replies, clips } of branchRuns) {
    for (let turn = 0; turn < clips.length; turn++) {
      await (await page.$$('.choice-button'))[replies[turn]].click();
      await clickText('.turn-controls button', turn === 2 ? 'Finish scenario' : 'Next');
      assert.equal(await page.$eval('.call-audio audio', audio => audio.getAttribute('src')), `/audio/family-${clips[turn]}.mp3`);
      assert(await page.$eval('.call-audio audio', audio => audio.paused));
      if (clips[turn] === 'caller-video') {
        await page.waitForFunction(() => document.querySelector('.video-call-frame img')?.naturalWidth > 0);
        assert(await page.$eval('.video-call-frame', element => document.activeElement === element));
      } else {
        assert.equal(await page.$('.video-call-frame'), null);
      }
    }
    await clickText('.turn-controls button', 'Replay');
  }
  await (await page.$$('.choice-button'))[2].click();
  await clickText('.turn-controls button', 'Next');
  await (await page.$$('.choice-button'))[0].click();
  assert.equal(await page.$eval('.scenario-result-title', el => el.dataset.outcome), 'scammed');
  assert.equal(await page.$eval('.call-audio audio', audio => audio.getAttribute('src')), '/audio/family-relative-payment.mp3');
  await clickText('.turn-controls button', 'Try this step again');
  await (await page.$$('.choice-button'))[2].click();
  await clickText('.turn-controls button', 'Next');
  await (await page.$$('.choice-button'))[2].click();
  assert.match(await page.$eval('.scenario-consequence', el => el.textContent), /trusted the video and sent the money/);
  await clickText('.turn-controls button', 'Try this step again');
  await clickText('.turn-controls button', 'Previous');
  await clickText('.turn-controls button', 'Previous');
  await (await page.$$('.choice-button'))[1].click();
  await clickText('.turn-controls button', 'Next');
  assert.equal(await page.$eval('.call-audio audio', audio => audio.getAttribute('src')), '/audio/family-caller-details.mp3');
  assert.equal(await page.$('.conversation-reply'), null);
  assert(await page.$eval('.turn-controls .button-primary', button => button.disabled));
  await page.setRequestInterception(true);
  const serveOfflineImageStatus = request => {
    if (request.method() === 'GET' && new URL(request.url()).pathname === '/api/demo') {
      return request.respond({ contentType: 'application/json', body: JSON.stringify({ available: false }) });
    }
    return request.continue();
  };
  page.on('request', serveOfflineImageStatus);
  await page.goto(base + '/lab', { waitUntil: 'networkidle0' });
  assert.match(await page.$eval('main [role="status"]', el => el.textContent), /Image generation is currently unavailable/);
  assert.equal(await page.$('.demo-shell'), null);
  for (let i = 0; i < 5; i++) {
    await clickText('.verification-exercise button', i === 1 ? 'Yes' : 'No');
    await page.waitForSelector('.exercise-feedback');
    assert((await page.$eval('.exercise-feedback', el => el.textContent)).startsWith('Correct.'));
    await clickText('.verification-exercise button', i === 4 ? 'Start again' : 'Next example');
  }
  await page.setRequestInterception(false);
  page.off('request', serveOfflineImageStatus);
  await page.goto(base + '/threats', { waitUntil: 'networkidle0' });
  for (const technology of ['Cloned voice', 'Altered video', 'False identity']) {
    await clickText('.learning-choices button', technology);
    assert(await page.$('.media-flow'));
  }
  await clickText('.attack-path button', 'Ask for the action');
  await clickText('.attack-detail button', 'Show how to respond');
  assert((await page.$eval('.attack-detail', el => el.textContent)).includes('payment approvals'));
  await page.goto(base + '/protect', { waitUntil: 'networkidle0' });
  for (const situation of ['A family emergency', 'A workplace transfer', 'A new hire', 'Money already sent']) {
    await clickText('.learning-choices button', situation);
    assert((await page.$eval('.plan-progress', el => el.textContent)).startsWith('0 of 3'));
    for (const step of await page.$$('.plan-step')) await step.click();
    assert((await page.$eval('.plan-progress', el => el.textContent)).startsWith('Practice complete.'));
  }
  await page.goto(base + '/legal', { waitUntil: 'networkidle0' });
  for (const issue of ['Fraud', 'New Jersey', 'AI calls', 'Intimate imagery']) {
    await clickText('.legal-index button', issue);
    assert((await page.$eval('.legal-focus h2', el => el.textContent)).length > 20);
  }
  await page.goto(base + '/references', { waitUntil: 'networkidle0' });
  await clickText('.learning-choices button', 'Government & law');
  assert((await page.$eval('.reference-results', el => el.textContent)).includes('Scammers use AI to enhance their family emergency schemes'));
  await page.type('.reference-search input', 'New Jersey');
  assert.equal(await page.$$eval('.reference-record', els => els.length), 1);
  await page.$eval('.reference-record summary', el => el.click());
  assert(await page.$eval('.reference-record', el => el.open));
  await page.goto(base + '/evidence', { waitUntil: 'networkidle0' });
  await clickText('.learning-choices button', 'Human & AI detection');
  for (const study of ['Pooled studies', 'Speech', 'Faces', 'Model advice', 'Real-world models']) {
    await clickText('.study-picker button', study);
    assert((await page.$eval('.study-result', el => el.textContent)).length > 20);
  }
  await clickText('.learning-choices button', 'AI-linked reports');
  await page.waitForSelector('.echart-complaints canvas');
  await clickText('.learning-choices button', 'Ten-year trend');
  await clickText('.chart-switch button', 'Complaints');
  await page.select('.year-explorer select', '0');
  assert((await page.$eval('.year-reading', el => el.textContent)).includes('298,728'));
  const csv = await page.$eval('a[download]', el => decodeURIComponent(el.href.split(',').slice(1).join(',')));
  assert.equal(csv.trim().split('\n').length, 11);
  await fs.mkdir('artifacts/qa', { recursive: true });
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewport({ width, height: 900 });
    for (const route of ['/', '/threats/voice-cloning', '/voice', '/threats/deepfakes', '/threats/digital-impersonation', '/cases', '/evidence', '/call', '/lab', '/project', '/threats', '/protect', '/legal', '/findings', '/references', '/cases/lastpass']) {
      await page.goto(base + route, { waitUntil: 'networkidle0' });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route} overflows at ${width}`);
      const nav = await page.$eval('.site-nav', el => el.getBoundingClientRect().height);
      assert(nav < 200, `Navigation too tall at ${width}`);
    }
  }
  await page.goto(base + '/evidence', { waitUntil: 'networkidle0' });
  await page.$eval('.decade-panel', el => el.scrollIntoView({ behavior: "instant", block: "start" }));
  await page.screenshot({ path: 'artifacts/qa/evidence-mobile.png' });
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(base + '/cases', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: 'artifacts/qa/cases-desktop.png' });
  await page.goto(base + '/threats', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: 'artifacts/qa/threats-desktop.png' });
  await page.goto(base + '/voice', { waitUntil: 'networkidle0' });
  assert(await page.$('.voice-field textarea'));
  assert(await page.$eval('.voice-actions button', el => el.disabled));
  await page.screenshot({ path: 'artifacts/qa/voice-desktop.png' });
  assert.equal(paidRequests, 0);
  assert.deepEqual(errors, []);
  console.log('Verified case filters, all scenario completions, verification quiz, technology/attack explorer, four protection checklists, legal selector, reference search, evidence/study views, chart controls, CSV, four viewport widths and zero paid calls / runtime errors.');
} finally { await browser.close(); }
