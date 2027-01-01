// Run with Playwright available in NODE_PATH. Only connects to the fake pad.
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  try {
    const page = await chrome.newPage({ viewport: { width: 1350, height: 900 } });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.addInitScript({ path: resolve(__dirname, 'mock.js') });
    await page.addInitScript(() => {
      const hid = new EventTarget();
      hid.requestDevice = async () => [(globalThis.pad ??= new globalThis.TestPad())];
      Object.defineProperty(navigator, 'hid', { value: hid });
    });
    const url = process.argv[2] || pathToFileURL(resolve(__dirname, '../index.html')).href;
    await page.goto(url);
    const click = (q) => page.locator(q).click();
    const get = (q) => page.locator(q).textContent();
    const wait = (q) => page.locator(q).waitFor();
    await wait('#board .cap.active');
    assert.equal(await page.locator('#board button').count(), 16);
    assert(await page.locator('#save').isDisabled());
    assert.equal(await page.locator('.model [data-part]').count(), 16);
    assert.equal(await page.locator('.model .legend:visible').count(), 9);
    await click('#mapped');
    assert.equal(await page.locator('#board .cap span:visible').count(), 13);
    await click('#physical');
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 21]) {
      await click('[data-slot="' + i + '"]');
      assert.equal(await page.locator('#board button.active').getAttribute('data-slot'), String(i));
    }
    await click('[data-slot="0"]');
    await click('#connect');
    await wait('.online #mode');
    assert.match(await get('#mode'), /0.9.0/);
    assert.equal(await get('#binding'), 'A');
    await click('#record');
    await page.keyboard.press('Control+Shift+KeyP');
    assert.equal(await get('#binding'), '左 Ctrl+左 Shift+P');
    await click('#board .dial');
    await click('#directions button:nth-child(2)');
    await click('#types button:nth-child(2)');
    await page.selectOption('#consumer', '234');
    await click('#board .stick');
    await click('#directions button:last-child');
    await click('#key');
    await page.getByRole('button', { name: '常用', exact: true }).click();
    await click('#usage-40');
    await click('#board .pad');
    await click('#types button:last-child');
    await click('#tune');
    await page.selectOption('#joyMode', { index: 1 });
    await page.locator('#brightness').fill('97');
    await click('#ok');
    await click('#save');
    assert.equal(await page.locator('.diff').count(), 6);
    assert.equal(await page.evaluate(() => pad.saves), 0);
    await click('#cancel');
    await page.locator('#dialog').waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => pad.saves), 0);
    await click('#save');
    await click('#ok');
    await wait('#message.success');
    assert.equal(await page.evaluate(() => pad.saves), 1);
    assert.deepEqual(await page.evaluate(() => pad.persisted[0].slice(0, 4)), [1, 3, 19, 0]);
    assert.deepEqual(await page.evaluate(() => pad.persisted[2].slice(0, 4)), [2, 0, 234, 0]);
    assert.deepEqual(await page.evaluate(() => pad.settings[11]), [97]);
    assert(await page.locator('#save').isDisabled());
    const downloaded = page.waitForEvent('download');
    await click('#export');
    const file = await (await downloaded).path();
    await click('[data-slot="1"]');
    await click('#mods button:first-child');
    await page.setInputFiles('#file', file);
    await click('#ok');
    await page.locator('#dialog').waitFor({ state: 'hidden' });
    await wait('#save:disabled');
    assert(await page.locator('#save').isDisabled());
    await page.setInputFiles('#file', {
      name: 'broken.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await page.waitForFunction(() =>
      document.querySelector('#message').textContent.includes('导入失败'),
    );
    await click('#record');
    await page.keyboard.press('Escape');
    assert.equal(await get('#binding'), 'B');
    await click('#connect');
    await wait('body:not(.online) #mode');
    await page.evaluate(() => {
      navigator.hid.getDevices = async () => [pad];
      navigator.hid.requestDevice = () => {
        throw Error('Unnecessary chooser');
      };
    });
    await click('#mods button:nth-child(3)');
    await click('#connect');
    await click('#ok');
    await wait('.online #mode');
    assert.equal(await get('#binding'), '左 Alt+B');
    await click('#reset');
    await click('#ok');
    await page.locator('#dialog').waitFor({ state: 'hidden' });
    await page.evaluate(() => {
      pad.emit([128, 0, 11, 1]);
      const e = new Event('disconnect');
      e.device = pad;
      navigator.hid.dispatchEvent(e);
    });
    await wait('body:not(.online) #mode');
    assert(await page.locator('#save').isDisabled());
    for (const width of [1280, 912, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 820 });
      assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + width);
    }
    assert.deepEqual(errors, []);
    console.log(
      'Chrome preview, recording, knob, stick, touch, settings, confirmation, save, export, import, disconnect, breakpoints passed.',
    );
  } finally {
    await chrome.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
