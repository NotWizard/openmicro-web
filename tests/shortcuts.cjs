// Browser regression checks, including the actual bytes sent to a simulated
// keyboard. No calls to the computer's USB devices or OS clipboard.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1320, height: 840 } });
    const url = process.argv[2] || pathToFileURL(resolve(__dirname, '../index.html')).href;
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript({ path: resolve(__dirname, 'mock.js') });
    await page.addInitScript(() => {
      const hid = new EventTarget();
      window.requests = 0;
      hid.getDevices = async () => {
        const pad = (window.pad ??= new window.TestPad());
        if (window.saved) pad.pages = JSON.parse(window.saved);
        window.saved = null;
        return Array(window.count ?? 1).fill(pad);
      };
      hid.requestDevice = async () => {
        window.requests++;
        return [];
      };
      Object.defineProperty(navigator, 'hid', { value: hid });
    });
    const click = (q) => page.locator(q).click();
    const wait = (q) => page.locator(q).waitFor();
    const binding = () => page.locator('#binding').textContent();
    const key = (i) => click('[data-slot="' + i + '"]');
    const mask = () =>
      page
        .locator('#mods [aria-pressed="true"]')
        .evaluateAll((nodes) => nodes.reduce((m, n) => m | (1 << Number(n.dataset.bit)), 0));
    const save = async () => {
      await click('#save');
      await click('#ok');
      await wait('#message.success');
    };
    const noWrite = async () => {
      assert.equal(await page.evaluate(() => requests), 0);
      assert(
        await page.evaluate(() => pad.log.every(([op]) => [1, 3, 7, 9, 11, 13, 16].includes(op))),
      );
    };
    await page.goto(url);
    await wait('.online #mode');
    assert.equal(await binding(), 'A');
    await noWrite();
    assert.equal(await page.locator('#mods button').count(), 8);
    for (const [bit, code] of [
      'ControlLeft',
      'ShiftLeft',
      'AltLeft',
      'MetaLeft',
      'ControlRight',
      'ShiftRight',
      'AltRight',
      'MetaRight',
    ].entries()) {
      await click('#record');
      await page.keyboard.press(code);
      assert.equal(await mask(), 1 << bit, code);
      assert.equal(await page.locator('#key').getAttribute('value'), '0');
    }
    await click('#record');
    await page.keyboard.press('MetaRight+ShiftLeft+KeyK');
    assert.equal(await mask(), 130);
    assert.equal(await page.locator('#key').getAttribute('value'), '14');
    await key(1);
    await click('#record');
    await page.keyboard.press('AltRight+KeyG');
    await key(0);
    assert.equal(await binding(), '左 Shift+右 Cmd+K');
    await key(1);
    assert.equal(await binding(), '右 Alt+G');
    await click('#types button:nth-child(2)');
    await page.selectOption('#consumer', '234');
    await key(2);
    await key(1);
    assert.equal(await page.inputValue('#consumer'), '234');
    await click('#types button:first-child');
    assert.equal(await binding(), '右 Alt+G');
    await click('#types button:nth-child(2)');
    assert.equal(await page.inputValue('#consumer'), '234');
    await click('#types button:first-child');
    await key(13);
    await click('#directions button:nth-child(2)');
    await click('#key');
    await page.getByRole('button', { name: '常用', exact: true }).click();
    await click('#usage-42');
    await key(16);
    await click('#directions button:last-child');
    await click('#key');
    await page.getByRole('button', { name: '常用', exact: true }).click();
    await click('#usage-41');
    await key(13);
    assert.equal(await page.locator('#key').getAttribute('value'), '42');
    await key(16);
    assert.equal(await page.locator('#key').getAttribute('value'), '41');
    await click('#reset');
    await click('#ok');
    await wait('#save:disabled');
    await key(10);
    await click('#record');
    await page.keyboard.press('MetaRight');
    assert.equal(await binding(), '右 Cmd');
    await key(1);
    await key(10);
    assert.equal(await mask(), 128);
    await click('#record');
    await page.keyboard.down('MetaLeft');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.keyboard.up('MetaLeft');
    assert.equal(await mask(), 128);
    await noWrite();
    await save();
    assert.deepEqual(await page.evaluate(() => pad.persisted[1].slice(12, 16)), [1, 128, 0, 0]);
    assert.equal(await page.evaluate(() => pad.saves), 1);
    const saved = await page.evaluate(() => JSON.stringify(pad.persisted));
    await page.addInitScript((bytes) => {
      window.saved = bytes;
    }, saved);
    await page.reload();
    await wait('.online #mode');
    await key(10);
    assert.equal(await binding(), '右 Cmd');
    assert.equal(await mask(), 128);
    await noWrite();
    const styles = await page
      .locator('#key')
      .evaluate((n) => [getComputedStyle(n).backgroundPosition, getComputedStyle(n).paddingRight]);
    assert(styles[0].includes('12px') && styles[1] === '40px');
    await click('#connect');
    await wait('body:not(.online) #mode');
    await page.evaluate(() => {
      const e = new Event('connect');
      e.device = pad;
      navigator.hid.dispatchEvent(e);
    });
    assert.equal(await page.locator('body.online').count(), 0);
    for (const n of [0, 2]) {
      await page.addInitScript((count) => {
        window.count = count;
      }, n);
      await page.reload();
      await wait('#connect:enabled');
      assert.equal(await page.locator('body.online').count(), 0);
      assert.equal(await page.evaluate(() => requests), 0);
      assert.equal(await page.evaluate(() => pad.log.length), 0);
    }
    await page.evaluate(() => {
      window.count = 1;
      const e = new Event('connect');
      e.device = pad;
      navigator.hid.dispatchEvent(e);
    });
    await wait('.online #mode');
    await noWrite();
    assert.deepEqual(errors, []);
    console.log(
      'Eight modifiers, modifier-only output, mixed chords, per-control drafts, reload, auto-read, multi-device and arrow spacing passed.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
