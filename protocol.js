// OpenMicro native vendor HID. The transport never sends firmware or reset commands.
'use strict';
const Micro = (() => {
  const filter = { vendorId: 0x1209, productId: 1, usagePage: 0xff60, usage: 0x61 };
  const versions = ['0.9.0', '0.10.0', '0.10.1'];
  const counts = [7, 7, 7, 3];
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const asU16 = (lo, hi) => lo + 256 * hi;
  function check(ok, message = '配置数据无效') {
    if (!ok) throw Error(message);
  }
  // Normalization also keeps unknown JSON fields out of the wire format.
  function normalize(raw) {
    check(Array.isArray(raw?.slots) && raw.slots.length === 24, '需要完整的 24 槽键位表');
    const slots = raw.slots.map((s) => {
      check(Array.isArray(s) && s.length === 3);
      const [kind, mods, code] = s;
      check(int(kind, 0, 2) && int(mods, 0, 255) && int(code, 0, kind === 1 ? 255 : 65535));
      return [kind, mods, code];
    });
    const { threshold, mode, speed, brightness, lights } = raw;
    check(int(threshold, 200, 1900) && int(mode, 0, 2) && int(speed, 1, 10), '摇杆参数无效');
    check(
      int(brightness, 0, 255) &&
        Array.isArray(lights) &&
        lights.length === 8 &&
        lights.every((x, i) => int(x, 0, i % 4 ? 255 : 1)),
      '灯光参数无效',
    );
    return { slots, threshold, mode, speed, brightness, lights: [...lights] };
  }

  function importMap(obj) {
    if (obj?.format === 'openmicro-web/1') return normalize(obj.config);
    const p = obj?.profiles?.[obj.active_openmicro_profile ?? obj.active_profile];
    check(
      p && (!p.mode || p.mode === 'open_micro') && Array.isArray(p.inputs),
      '请导入本工具的备份，或 OpenMicro 原生模式配置',
    );
    const slots = p.inputs.map(({ emitted: e, action }) => {
      check(action?.type === 'none', '包含需要桌面程序运行的动作，请改用纯设备输出的配置');
      return [['none', 'keyboard', 'consumer'].indexOf(e.kind), e.mods, e.code];
    });
    const pattern = (v) => {
      if (v?.mode === 'rainbow') return [0, 0, 0, 0];
      if (v?.mode === 'white') return [1, 255, 255, 255];
      check(v?.mode === 'solid');
      return [1, v.r, v.g, v.b];
    };
    return normalize({
      slots,
      threshold: p.analog.joy_threshold,
      mode: ['keys', 'mouse', 'grade'].indexOf(p.analog.joy_mode),
      speed: p.analog.joy_mouse_speed,
      brightness: obj.led_brightness,
      lights: [...pattern(obj.led_key_pattern), ...pattern(obj.led_ambient_pattern)],
    });
  }

  function eventSlot([, src, a, b]) {
    if (src === 0 && a < 13 && b) return a;
    if (src === 1) return a ? 13 : 14;
    if (src === 2 && a) return 15;
    if (src === 3 && a < 5 && b) return 16 + a;
    if (src === 4) return 21;
    return -1;
  }
  function matches(d) {
    return (
      d.vendorId === filter.vendorId &&
      d.productId === filter.productId &&
      d.productName?.trim() === 'OpenMicro' &&
      d.collections.some(
        (c) =>
          c.usagePage === filter.usagePage &&
          c.usage === filter.usage &&
          [c.inputReports, c.outputReports].every((rs) =>
            rs?.some(
              (r) =>
                r.reportId === 0 &&
                r.items.reduce((n, i) => n + i.reportSize * i.reportCount, 0) === 256,
            ),
          ),
      )
    );
  }

  // Only one request in flight. A lost response invalidates the session, so a
  // late ACK cannot be mistaken for a later write to the same page.
  class Link {
    constructor(device, onInput = () => {}, timeout = 1800) {
      check(matches(device), '请选择原生模式的 OpenMicro 配置接口');
      this.device = device;
      this.timeout = timeout;
      this.receive = ({ reportId, data }) => {
        if (reportId !== 0 || data.byteLength !== 32) return;
        const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
        if (bytes[0] === 128) {
          const i = eventSlot(bytes);
          if (i >= 0) onInput(i);
        } else if (bytes[0] === this.pending?.op) this.pending.finish(bytes.slice());
      };
      device.addEventListener('inputreport', this.receive);
    }
    async close() {
      this.dead = true;
      this.pending?.fail(Error('连接已断开'));
      this.device.removeEventListener('inputreport', this.receive);
      if (this.device.opened) await this.device.close().catch(() => {});
    }
    request(op, ...args) {
      check(!this.dead && this.device.opened, '请重新连接键盘');
      check(!this.pending, '上一条请求尚未完成');
      check([1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16].includes(op) && args.length < 32);
      const bytes = new Uint8Array(32);
      bytes.set([op, ...args]);
      return new Promise((resolve, reject) => {
        const clear = () => {
          clearTimeout(timer);
          this.pending = null;
        };
        const fail = (error) => {
          if (this.pending?.fail !== fail) return;
          this.dead = true;
          clear();
          reject(error);
        };
        const timer = setTimeout(() => fail(Error('键盘应答超时，请重新连接')), this.timeout);
        this.pending = {
          op,
          finish: (b) => {
            clear();
            resolve(b);
          },
          fail,
        };
        try {
          this.device.sendReport(0, bytes).catch(fail);
        } catch (e) {
          fail(e);
        }
      });
    }
    async identify() {
      const b = await this.request(1);
      const version = new TextDecoder().decode(b.slice(2, 2 + b[1]));
      check(versions.includes(version), '固件版本未验证，已停止连接。支持 ' + versions.join('、'));
      check((await this.request(16))[1] === 0, '请使用 OpenMicro 原生模式');
      return version;
    }
    async read() {
      const slots = [];
      for (const [page, count] of counts.entries()) {
        const b = await this.request(3, page);
        check(b[1] === page && b[2] === count, '收到不完整的键位页');
        for (let i = 3; i < 3 + count * 4; i += 4)
          slots.push([b[i], b[i + 1], asU16(b[i + 2], b[i + 3])]);
      }
      const a = await this.request(7),
        j = await this.request(9);
      const brightness = (await this.request(11))[1];
      const lights = Array.from((await this.request(13)).slice(1, 9));
      return normalize({
        slots,
        threshold: asU16(a[1], a[2]),
        mode: j[1],
        speed: j[2],
        brightness,
        lights,
      });
    }
    async apply(from, to) {
      const ack = async (...args) =>
        check((await this.request(...args))[1] === 1, '设备拒绝了写入请求');
      for (const [page, count] of counts.entries()) {
        const part = (x) => x.slots.slice(7 * page, 7 * page + count);
        if (equal(part(from), part(to))) continue;
        await ack(4, page, count, ...part(to).flatMap(([k, m, u]) => [k, m, u & 255, u >> 8]));
      }
      if (from.threshold !== to.threshold) await ack(8, to.threshold & 255, to.threshold >> 8);
      if (from.mode !== to.mode || from.speed !== to.speed) await ack(10, to.mode, to.speed);
      if (from.brightness !== to.brightness) await ack(12, to.brightness);
      if (!equal(from.lights, to.lights)) await ack(14, ...to.lights);
    }
    async save(baseline, draft, version) {
      const before = normalize(baseline),
        next = normalize(draft);
      check(equal(before.slots.slice(22), next.slots.slice(22)), '不能改动预留槽位');
      if (equal(before, next)) return before;
      check((await this.identify()) === version, '固件版本已改变');
      check(equal(await this.read(), before), '键盘已被其他程序修改，未写入。请备份草稿并重新读取');
      try {
        await this.apply(before, next);
        check(equal(await this.read(), next), '临时配置回读不一致');
      } catch (e) {
        let restored = false;
        if (!this.dead)
          try {
            await this.apply(await this.read(), before);
            restored = equal(await this.read(), before);
          } catch {
            /* no more writes when the connection is uncertain */
          }
        throw Error(
          e.message + '。未发出保存指令。' + (restored ? '已恢复初始值' : '请拔插后重新读取'),
        );
      }
      try {
        check((await this.request(5, 83, 65, 86, 69))[1] === 1, 'Flash 保存失败');
        const result = await this.read();
        check(equal(result, next), '保存后回读不一致');
        return result;
      } catch (e) {
        throw Error(e.message + '。保存结果未确认，请拔插后重新读取，不要直接重试');
      }
    }
  }
  return { filter, versions, Link, equal, normalize, importMap, matches, eventSlot };
})();
if (typeof module !== 'undefined') module.exports = Micro;
