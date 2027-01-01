// Synthetic fixture, no access to hardware. Implements the vendor collection.
class Pad extends EventTarget {
  constructor() {
    super();
    this.vendorId = 0x1209;
    this.productId = 1;
    this.productName = 'OpenMicro';
    const reports = [{ reportId: 0, items: [{ reportSize: 8, reportCount: 32 }] }];
    this.collections = [
      { usagePage: 0xff60, usage: 0x61, inputReports: reports, outputReports: reports },
    ];
    this.settings = { 7: [0, 4], 9: [0, 5], 11: [120], 13: [0, 0, 0, 0, 1, 255, 126, 12], 16: [0] };
    this.pages = [7, 7, 7, 3].map((n, p) =>
      Array.from({ length: n }, (_, i) => [1, 0, 4 + 7 * p + i, 0]).flat(),
    );
    this.pages[3] = [2, 0, 205, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.log = [];
    this.saves = 0;
    this.opened = true;
    this.version = '0.9.0';
  }
  async open() {
    this.opened = true;
  }
  async close() {
    this.opened = false;
  }
  emit(bytes) {
    const e = new Event('inputreport');
    const b = new Uint8Array(38);
    b.set(bytes, 4);
    e.reportId = 0;
    e.data = new DataView(b.buffer, 4, 32);
    this.dispatchEvent(e);
  }
  async sendReport(id, b) {
    if (!this.opened || id !== 0 || b.length !== 32) throw Error('Incorrect framing');
    const [op, p, n] = b;
    this.log.push(Array.from(b));
    this.emit([128, 0, 1, 1]);
    if (this.intercept?.(b)) return;
    if (op === 1) this.emit([1, this.version.length, ...new TextEncoder().encode(this.version)]);
    else if (op === 3) this.emit([3, p, this.pages[p].length / 4, ...this.pages[p]]);
    else if (op === 4) {
      if (n * 4 !== this.pages[p].length) throw Error('Wrong page count');
      this.pages[p] = Array.from(b.slice(3, 3 + 4 * n));
      this.emit([4, 1]);
    } else if (op === 5) {
      if (String.fromCharCode(...b.slice(1, 5)) !== 'SAVE') throw Error('Wrong save token');
      this.saves++;
      this.persisted = structuredClone(this.pages);
      this.emit([5, 1]);
    } else if (this.settings[op]) this.emit([op, ...this.settings[op]]);
    else if ([8, 10, 12, 14].includes(op)) {
      this.settings[op - 1] = Array.from(b.slice(1, 1 + this.settings[op - 1].length));
      this.emit([op, 1]);
    } else throw Error('Unexpected operation ' + op);
  }
}
if (typeof module !== 'undefined') module.exports = Pad;
if (typeof window !== 'undefined') window.TestPad = Pad;
