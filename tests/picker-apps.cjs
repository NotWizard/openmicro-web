// UI checks with a mock. These tests never register a service or access USB.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFileSync } = require('node:fs');
(async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  try {
    const p = await b.newPage({ viewport: { width: 1320, height: 825 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.addInitScript({ path: resolve(__dirname, 'mock.js') });
    await p.addInitScript(() => {
      const hid = new EventTarget();
      hid.getDevices = async () => {
        window.pad ??= new window.TestPad();
        if (window.saved) pad.pages = JSON.parse(window.saved);
        return [pad];
      };
      Object.defineProperty(navigator, 'hid', { value: hid });
    });
    const click = (q) => p.locator(q).click();
    const wait = (q) => p.locator(q).waitFor();
    const label = () => p.locator('#binding').innerText();
    await p.goto(process.argv[2] || pathToFileURL(resolve(__dirname, '../index.html')).href);
    await wait('.online #mode');
    await click('#key');
    const all = new Set();
    for (const group of await p.locator('#keyGroups button').all()) {
      await group.click();
      for (const c of await p
        .locator('#keyGrid button')
        .evaluateAll((bs) => bs.map((b) => b.dataset.code)))
        all.add(+c);
    }
    assert.deepEqual(
      [...all].sort((a, b) => a - b),
      [0, ...Array.from({ length: 112 }, (_, i) => i + 4).filter((n) => n !== 102)],
    );
    for (const [q, code] of [
      ['F13', 104],
      ['回车', 40],
      ['左箭头', 80],
      ['space', 44],
      ['仅修饰键', 0],
    ]) {
      await p.fill('#keySearch', q);
      assert.equal(await p.locator('#keyGrid .cursor').getAttribute('data-code'), String(code));
    }
    await p.fill('#keySearch', 'nothing');
    await wait('#keyEmpty');
    await p.keyboard.press('Escape');
    assert.equal(await label(), 'A');
    await click('#key');
    await p.fill('#keySearch', 'F13');
    await p.keyboard.press('Enter');
    assert.equal(await label(), 'F13');
    await click('#revert');
    await click('[data-slot="2"]');
    await click('#appTab');
    await p.fill('#appSearch', 'codex');
    await p.locator('#appResults button').first().click();
    assert.equal(await p.inputValue('#appPath'), '/Applications/ChatGPT.app');
    await click('#applyApp');
    assert.equal(await label(), 'Codex');
    await click('#appChoose');
    await p.fill('#appPath', '/Applications/../evil.app');
    assert(await p.locator('#applyApp').isDisabled());
    await click('#cancelApp');
    const dl = p.waitForEvent('download');
    await click('#appDownload');
    const data = readFileSync(await (await dl).path());
    assert.equal(data.readUInt32LE(0), 0x04034b50);
    assert(data.includes('/Applications/ChatGPT.app'));
    await click('#ok');
    await wait('#appChoose');
    await click('[data-slot="3"]');
    await click('#appTab');
    await p.selectOption('#appLetter', 'K');
    assert(await p.locator('#applyApp').isDisabled());
    await p.selectOption('#appLetter', 'A');
    await click('#applyApp');
    assert.equal(await label(), 'Antigravity');
    await click('#save');
    assert.equal(await p.locator('.diff').count(), 2);
    await click('#ok');
    await wait('#message.success');
    const pages = await p.evaluate(() => pad.persisted);
    assert.deepEqual(pages[0].slice(8, 16), [1, 13, 14, 0, 1, 13, 4, 0]);
    assert.deepEqual(pages[0].slice(16, 24), [1, 0, 8, 0, 1, 0, 9, 0]);
    await p.addInitScript((x) => {
      window.saved = x;
    }, JSON.stringify(pages));
    await p.reload();
    await wait('.online #mode');
    await click('[data-slot="2"]');
    assert.equal(await label(), 'Codex');
    await click('[data-slot="3"]');
    assert.equal(await label(), 'Antigravity');
    await click('#types button:first-child');
    await click('#revert');
    assert.equal(await label(), 'Antigravity');
    for (const width of [375, 1280]) {
      await p.setViewportSize({ width, height: 700 });
      await click('#appTab');
      assert(await p.locator('#appPicker').evaluate((d) => d.clientWidth === d.scrollWidth));
      await click('#cancelApp');
    }
    assert.deepEqual(errors, []);
    console.log(
      'Key grid, search, application profiles, conflict checks, workflow ZIP, flash, reload and narrow viewport passed.',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
