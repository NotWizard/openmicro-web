const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../protocol.js');
const Pad = require('./mock.js');
const setup = async () => {
  const pad = new Pad();
  const link = new M.Link(pad, () => {}, 50);
  const version = await link.identify();
  const base = await link.read();
  const next = structuredClone(base);
  next.slots[0] = [1, 10, 33];
  next.slots[21] = [2, 0, 0x29d];
  return { pad, link, version, base, next };
};
test('only accept OpenMicro vendor collection and supported versions', async () => {
  const d = new Pad();
  assert(M.matches(d));
  for (const [key, value] of Object.entries({
    productName: 'Other',
    vendorId: 3,
    productId: 3,
    collections: [],
  })) {
    assert(!M.matches({ ...d, [key]: value }));
  }
  d.version = '0.11.1';
  const link = new M.Link(d);
  await assert.rejects(link.identify(), /固件/);
  d.version = '0.9.0';
  d.settings[16] = [1];
  await assert.rejects(link.identify(), /原生/);
  assert(d.log.every(([op]) => [1, 16].includes(op)));
});
test('read padded reports, skip events, and avoid writes on no-op', async () => {
  const { pad, link, version, base } = await setup();
  assert.equal(base.slots.length, 24);
  assert.equal(base.threshold, 1024);
  assert.deepEqual(base.slots[21], [2, 0, 205]);
  const len = pad.log.length;
  await link.save(base, base, version);
  assert.equal(pad.log.length, len);
  assert.deepEqual(
    pad.log.map((a) => a[0]),
    [1, 16, 3, 3, 3, 3, 7, 9, 11, 13],
  );
});
test('write only changed pages, preserve reserved slots, verify, SAVE once, read again', async () => {
  const { pad, link, version, base, next } = await setup();
  next.mode = 2;
  next.threshold = 1200;
  next.speed = 3;
  next.brightness = 45;
  next.lights = [1, 1, 2, 3, 0, 0, 0, 0];
  assert.deepEqual(await link.save(base, next, version), next);
  assert.equal(pad.saves, 1);
  assert.deepEqual(pad.persisted[0].slice(0, 4), [1, 10, 33, 0]);
  assert.deepEqual(pad.persisted[3], [2, 0, 157, 2, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(
    pad.log.filter(([op]) => op === 4).map((a) => a.slice(0, 3)),
    [
      [4, 0, 7],
      [4, 3, 3],
    ],
  );
  assert.deepEqual(
    pad.log.slice(-9).map((a) => a[0]),
    [5, 3, 3, 3, 3, 7, 9, 11, 13],
  );
});
test('concurrent edits abort before writing', async () => {
  const { pad, link, version, base, next } = await setup();
  pad.settings[11] = [55];
  await assert.rejects(link.save(base, next, version), /其他程序/);
  assert(!pad.log.some(([op]) => [4, 5].includes(op)));
});
test('wrong page echoes never mutate device', async () => {
  const { pad, link } = await setup();
  pad.intercept = ([op]) => {
    if (op === 3) {
      pad.emit([3, 2, 7]);
      return true;
    }
  };
  await assert.rejects(link.read(), /键位页/);
});
test('failed write rolls back temporary settings without persisting', async () => {
  const { pad, link, version, base, next } = await setup();
  pad.intercept = ([op, p]) => {
    if (op === 4 && p === 3) {
      pad.emit([4, 0]);
      return true;
    }
  };
  await assert.rejects(link.save(base, next, version), /已恢复/);
  assert.deepEqual(await link.read(), base);
  assert.equal(pad.saves, 0);
});
test('positive ACK without a matching readback prevents SAVE', async () => {
  const { pad, link, version, base, next } = await setup();
  pad.intercept = ([op]) => {
    if (op === 4) {
      pad.emit([4, 1]);
      return true;
    }
  };
  await assert.rejects(link.save(base, next, version), /临时配置/);
  assert.equal(pad.saves, 0);
});
test('SAVE NACK and post-save mismatch never report success', async () => {
  for (const mode of ['nack', 'different']) {
    const { pad, link, version, base, next } = await setup();
    pad.intercept = ([op]) => {
      if (op !== 5) return false;
      if (mode === 'nack') {
        pad.emit([5, 0]);
        return true;
      }
      pad.settings[11] = [244];
    };
    await assert.rejects(link.save(base, next, version), /未确认/);
    assert.equal(pad.log.filter(([op]) => op === 5).length, 1);
  }
});
test('timeout invalidates session, late packet cannot trigger another save', async () => {
  const { pad, link, version, base, next } = await setup();
  pad.intercept = ([op]) => op === 5;
  await assert.rejects(link.save(base, next, version), /未确认/);
  pad.emit([5, 1]);
  await assert.rejects(link.read(), /重新连接/);
  assert.equal(pad.log.filter(([op]) => op === 5).length, 1);
});
test('disconnect cancels active request', async () => {
  const { pad, link } = await setup();
  pad.intercept = () => true;
  const result = assert.rejects(link.read(), /断开/);
  await link.close();
  await result;
});
test('malformed input and edits to reserved slots rejected', async () => {
  const { pad, link, version, base, next } = await setup();
  for (const s of [[1, 0, 256], [2, 256, 3], [3, 0, 2], [0, -1, 0], [1, 1.2, 0], null]) {
    assert.throws(() => M.normalize({ ...base, slots: [s, ...base.slots.slice(1)] }));
  }
  assert.throws(() => M.importMap({ profiles: [] }));
  next.slots[23] = [1, 1, 6];
  await assert.rejects(link.save(base, next, version), /预留/);
  assert.equal(pad.saves, 0);
});
test('physical activity resolves to correct control', () => {
  assert.deepEqual(
    [
      [0, 12, 1],
      [1, 1, 0],
      [1, 0, 0],
      [2, 1, 0],
      [3, 4, 1],
      [4, 1, 0],
      [0, 3, 0],
    ].map((e) => M.eventSlot([128, ...e])),
    [12, 13, 14, 15, 20, 21, -1],
  );
});
test('official app output-only profile can be imported, desktop automations rejected', () => {
  const cfg = {
    active_profile: 0,
    led_brightness: 100,
    led_key_pattern: { mode: 'white' },
    led_ambient_pattern: { mode: 'rainbow' },
    profiles: [
      {
        mode: 'open_micro',
        analog: { joy_mode: 'keys', joy_threshold: 1024, joy_mouse_speed: 5 },
        inputs: Array.from({ length: 24 }, () => ({
          emitted: { kind: 'keyboard', mods: 3, code: 19 },
          action: { type: 'none' },
        })),
      },
    ],
  };
  assert.deepEqual(M.importMap(cfg).slots[0], [1, 3, 19]);
  cfg.profiles[0].inputs[2].action = { type: 'run', command: 'test' };
  assert.throws(() => M.importMap(cfg), /桌面/);
});
