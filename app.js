'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const icon = {
    usb: 'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0zM12 18v4',
    undo: 'M4 10l5-5m-5 5 5 5m-5-5h10a6 6 0 1 1 0 12',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01',
    github: 'M5 19 19 5M6 5h13v13',
    chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
    record: 'M2 5h20v14H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 15h10',
    save: 'M4 3h12l4 4v14H4zM8 3v6h7V3M8 21v-7h8v7',
    up: 'M4 16v4h16v-4M12 15V3m-5 5 5-5 5 5',
    down: 'M4 16v4h16v-4M12 15V3m-5 7 5 5 5-5',
    tune: 'M3 7h3m4 0h11M3 17h10m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m7 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
    x: 'M5 5 19 19M5 19 19 5',
  };
  function caption(el, label) {
    el.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icon[el.dataset.i] +
      '"/></svg>';
    el.append(label);
  }
  document.querySelectorAll('[data-i]').forEach((el) => caption(el, el.textContent));

  const names = new Map(),
    codes = new Map();
  function add(key, label, n) {
    names.set(n, label);
    if (key) codes.set(key, n);
  }
  function series(start, keys, labels = keys) {
    keys.forEach((key, i) => add(key, labels[i], start + i));
  }
  const letters = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  series(
    4,
    letters.map((k) => 'Key' + k),
    letters,
  );
  const numbers = Array.from('1234567890');
  series(
    30,
    numbers.map((k) => 'Digit' + k),
    numbers,
  );
  series(
    40,
    [
      'Enter',
      'Escape',
      'Backspace',
      'Tab',
      'Space',
      'Minus',
      'Equal',
      'BracketLeft',
      'BracketRight',
      'Backslash',
      'IntlHash',
      'Semicolon',
      'Quote',
      'Backquote',
      'Comma',
      'Period',
      'Slash',
      'CapsLock',
    ],
    [
      'Enter',
      'Esc',
      'Backspace',
      'Tab',
      'Space',
      '-',
      '=',
      '[',
      ']',
      String.fromCharCode(92),
      '#',
      ';',
      "'",
      '`',
      ',',
      '.',
      '/',
      'Caps Lock',
    ],
  );
  for (let i = 1; i <= 24; i++) add('F' + i, 'F' + i, i <= 12 ? 57 + i : 91 + i);
  series(
    70,
    [
      'PrintScreen',
      'ScrollLock',
      'Pause',
      'Insert',
      'Home',
      'PageUp',
      'Delete',
      'End',
      'PageDown',
      'ArrowRight',
      'ArrowLeft',
      'ArrowDown',
      'ArrowUp',
    ],
    ['PrtSc', 'ScrLk', 'Pause', 'Ins', 'Home', 'PgUp', 'Del', 'End', 'PgDn', '→', '←', '↓', '↑'],
  );
  series(
    83,
    [
      'NumLock',
      'NumpadDivide',
      'NumpadMultiply',
      'NumpadSubtract',
      'NumpadAdd',
      'NumpadEnter',
      ...numbers.map((k) => 'Numpad' + k),
      'NumpadDecimal',
    ],
    [
      'Num Lock',
      'Num /',
      'Num *',
      'Num −',
      'Num +',
      'Num ↵',
      ...numbers.map((k) => 'Num ' + k),
      'Num .',
    ],
  );
  add('IntlBackslash', 'ISO', 100);
  add('ContextMenu', 'Menu', 101);
  add('NumpadEqual', 'Num =', 103);
  const media = new Map([
    [233, '音量 +'],
    [234, '音量 −'],
    [226, '静音'],
    [205, '播放 / 暂停'],
    [181, '下一曲'],
    [182, '上一曲'],
    [183, '停止'],
    [111, '亮度 +'],
    [112, '亮度 −'],
  ]);
  // Index in these lists is the modifier bit number in the USB HID report.
  const modFamilies = ['Control', 'Shift', 'Alt', 'Meta'];
  const symbols = ['⌃', '⇧', '⌥', '⌘'];
  const modNames = Array.from({ length: 8 }, (_, i) => (i < 4 ? '左' : '右') + symbols[i % 4]);
  const mods = modNames.map(
    (_, i) => (i < 4 ? '左 ' : '右 ') + ['Ctrl', 'Shift', 'Alt', 'Cmd'][i % 4],
  );
  const parts = ([k, m, c]) => {
    if (!k) return [];
    if (k === 2) return [media.get(c) || 'HID ' + c];
    const out = modNames.filter((_, i) => m & (1 << i));
    if (c) out.push(names.get(c) || 'HID ' + c);
    return out;
  };
  const text = (s) => parts(s).join('') || '—';
  const description = (s) =>
    parts(s)
      .map((p) => (modNames.includes(p) ? mods[modNames.indexOf(p)] : p))
      .join(' + ') || '无输出';

  const label = (i) =>
    i < 13
      ? '按键 ' + String(i + 1).padStart(2, '0')
      : [
          '旋钮 · 顺时针',
          '旋钮 · 逆时针',
          '旋钮 · 按下',
          '摇杆 · 上',
          '摇杆 · 下',
          '摇杆 · 左',
          '摇杆 · 右',
          '摇杆 · 按下',
          '触摸 · 轻点',
        ][i - 13];
  const demo = {
    slots: [
      ...Array.from({ length: 13 }, (_, i) => [1, i >= 8 ? 2 : 0, 104 + (i % 8)]),
      ...[233, 234, 226].map((c) => [2, 0, c]),
      ...[82, 81, 80, 79, 40].map((c) => [1, 0, c]),
      [2, 0, 205],
      [0, 0, 0],
      [0, 0, 0],
    ],
    mode: 0,
    threshold: 1024,
    speed: 5,
    brightness: 128,
    lights: Array(8).fill(0),
  };
  const clone = structuredClone,
    same = Micro.equal;
  let base = clone(demo),
    draft = clone(base),
    selected = 0,
    link = null,
    version = '',
    busy = false,
    recording = false;
  let abandoned = false,
    generation = 0,
    notice = '',
    fullImport = false;
  const layout = [13, 0, 1, 16, 2, 3, 4, 5, 6, 7, 8, 9, 21, 10, 11, 12];
  const group = (i) => (i <= 12 || i === 21 ? [i] : i < 16 ? [13, 14, 15] : [16, 17, 18, 19, 20]);
  let baseApps = {},
    draftApps = {};
  const dirty = () => !same(base, draft) || !same(baseApps, draftApps);
  const appLabel = (app, slot) => (app ? app.name + ' · ' + Launcher.chord(app) : description(slot));
  const changed = (i) => !same(base.slots[i], draft.slots[i]) || !same(baseApps[i], draftApps[i]);
  const settingNames = {
    mode: '摇杆模式',
    threshold: '触发阈值',
    speed: '指针速度',
    brightness: '灯光亮度',
    lights: '灯光样式',
  };
  const showSetting = (k, v) =>
    k === 'mode'
      ? ['方向按键', '鼠标指针', '调色拖动'][v]
      : k === 'lights'
        ? [0, 4]
            .map((i) =>
              v[i]
                ? '#' +
                  v
                    .slice(i + 1, i + 4)
                    .map((n) => n.toString(16).padStart(2, '0'))
                    .join('')
                : '彩虹',
            )
            .join(' / ')
        : String(v);
  function differences() {
    const changes = [];
    for (let i = 0; i < 22; i++)
      if (changed(i))
        changes.push([
          label(i),
          appLabel(baseApps[i], base.slots[i]),
          appLabel(draftApps[i], draft.slots[i]),
        ]);
    for (const k of Object.keys(settingNames))
      if (!same(base[k], draft[k]))
        changes.push([settingNames[k], showSetting(k, base[k]), showSetting(k, draft[k])]);
    return changes;
  }
  function notify(msg = '', ok = false) {
    $('message').hidden = !msg;
    $('message').textContent = msg;
    $('message').classList.toggle('success', ok);
  }
  function el(type, str = '') {
    const node = document.createElement(type);
    node.textContent = str;
    return node;
  }
  function modal(title, body, ok = '确定', cancel = '取消') {
    const d = $('dialog');
    $('title').textContent = title;
    $('content').replaceChildren(body);
    $('ok').textContent = ok;
    $('cancel').textContent = cancel;
    $('cancel').hidden = !cancel;
    d.returnValue = 'cancel';
    d.showModal();
    return new Promise((resolve) =>
      d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }),
    );
  }
  // The active binding lives in draft. Keep the two alternative tab values
  // for each slot until the user discards edits or loads a different map.
  const alternatives = new Map();
  const lastSubslot = new Map();
  function select(i) {
    stopRecord();
    selected = i;
    lastSubslot.set(group(i)[0], i);
    render();
  }
  const lightsPreview = BoardView.mount($('board'), layout);
  function switchView(keys) {
    $('board').classList.toggle('show-keys', keys);
    $('physical').setAttribute('aria-pressed', !keys);
    $('mapped').setAttribute('aria-pressed', keys);
  }
  $('physical').onclick = () => switchView(false);
  $('mapped').onclick = () => switchView(true);
  const buttons = new Map();
  for (const [j, i] of layout.entries()) {
    const b = el('button');
    b.className = i < 13 ? 'cap' : 'special ' + { 13: 'dial', 16: 'stick', 21: 'pad' }[i];
    b.dataset.slot = i;
    b.dataset.row = Math.floor(j / 4);
    if (i < 13) b.append(el('b', String(i + 1).padStart(2, '0')), el('span'));
    else b.append(el('i'));
    b.onclick = () => select(lastSubslot.get(i) ?? i);
    const part = $('board').querySelector('[data-part="' + i + '"]');
    b.onpointerenter = () => part.classList.add('hovered');
    b.onpointerleave = () => part.classList.remove('hovered', 'down');
    b.onpointerdown = () => part.classList.add('down');
    b.onpointerup = b.onpointercancel = () => part.classList.remove('down');
    buttons.set(i, b);
    $('board').append(b);
  }
  let flashTimer;
  function feedback(i) {
    const b = buttons.get(group(i)[0]);
    const part = $('board').querySelector('[data-part="' + group(i)[0] + '"]');
    part.classList.add('down');
    setTimeout(() => part.classList.remove('down'), 170);
    b.classList.add('pressed');
    setTimeout(() => b.classList.remove('pressed'), 170);
    $('feedback').textContent = label(i) + '   ·   ' + text(base.slots[i]);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      $('feedback').textContent = '点击键帽、旋钮或摇杆，编辑对应功能';
    }, 1350);
  }
  function fill(select, map, value) {
    select.replaceChildren();
    for (const [code, name] of map) select.add(new Option(name, code));
    if (!map.has(value)) select.add(new Option('HID ' + value, value));
    select.value = value;
  }
  function update(slot, app = null) {
    if (busy) return;
    stopRecord();
    notify();
    if (app) draftApps[selected] = app;
    else delete draftApps[selected];
    draft.slots[selected] = slot;
    render();
  }
  function renderBinding() {
    const view = $('binding');
    view.replaceChildren();
    if (recording) {
      view.textContent = heldMods
        ? mods.filter((_, i) => heldMods & (1 << i)).join(' + ') + ' · 松开即可录入'
        : '请按下快捷键，或单独按下并松开修饰键';
      return;
    }
    if (draftApps[selected]) {
      view.append(el('strong', draftApps[selected].name));
      return;
    }
    const list = parts(draft.slots[selected]);
    if (!list.length) view.textContent = '无按键输出';
    list.forEach((part, j) => {
      if (j) view.append('+');
      const n = modNames.indexOf(part);
      const key = el('kbd', n < 0 ? part : mods[n]);
      if (n >= 0) key.title = modNames[n];
      view.append(key);
    });
  }
  function render() {
    lightsPreview(draft);
    const [k, m, c] = draft.slots[selected];
    document.body.classList.toggle('online', !!link);
    $('mode').textContent = link ? '固件 ' + version : abandoned ? '离线草稿' : '预览模式';
    $('state').textContent = busy
      ? notice
      : link
        ? 'OpenMicro 已连接 · USB'
        : abandoned
          ? '键盘已断开，草稿已保留'
          : '未连接键盘 · 当前显示示例布局';
    caption($('connect'), link ? '断开连接' : busy ? '连接中…' : '连接键盘');
    for (const [i, b] of buttons) {
      const active = group(i).includes(selected);
      const s = draftApps[i]?.name || text(draft.slots[i]);
      b.classList.toggle('appCap', !!draftApps[i]);
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active);
      b.classList.toggle('changed', group(i).some(changed));
      b.title = group(i)
        .map((n) => label(n) + '  ' + appLabel(draftApps[n], draft.slots[n]))
        .join(' / ');
      b.setAttribute('aria-label', b.title);
      if (i < 13) {
        const key = b.lastChild;
        key.textContent =
          { Backspace: '⌫', Enter: '↵', Space: '␣', '播放 / 暂停': '⏯', 'Caps Lock': '⇪' }[s] || s;
        if (draftApps[i]) key.textContent = s.length > 12 ? s.slice(0, 10) + '…' : s;
        const len = key.textContent.length;
        key.className = len > 5 ? 'tiny' : len > 3 ? 'compact' : '';
        const width = Array.from(key.textContent).reduce(
          (w, ch) => w + (/[左右]/.test(ch) ? 1 : 0.67),
          0,
        );
        key.style.fontSize = width > 5 ? Math.min(2.6, 15 / width) + 'cqw' : '';
      }
    }
    $('position').textContent = label(selected);
    $('directions').replaceChildren();
    if (group(selected).length > 1)
      for (const i of group(selected)) {
        const item = el('button', label(i).split(' · ')[1]);
        item.setAttribute('aria-pressed', i === selected);
        item.onclick = () => select(i);
        $('directions').append(item);
      }
    $('joyNote').hidden = selected < 16 || selected > 20 || !draft.mode;
    renderBinding();
    const app = draftApps[selected];
    const tab = app ? 2 : k === 1 ? 0 : k === 2 ? 1 : 3;
    $('launcher').hidden = !app;
    if (app) {
      $('appChoose').textContent = app.name;
      $('appChoose').title = app.path;
      $('appChord').textContent = Launcher.chord(app);
    }
    Array.from($('types').children).forEach((b, i) => {
      b.classList.toggle('active', tab === i);
      b.setAttribute('aria-pressed', tab === i);
    });
    $('keyboard').hidden = k !== 1 || !!app;
    $('media').hidden = k !== 2;
    $('disabled').hidden = !!k;
    if (!$('mods').children.length) {
      for (let i = 0; i < 8; i++) {
        const b = el('button', mods[i]);
        b.setAttribute('aria-label', mods[i]);
        b.title = mods[i] + '  ' + symbols[i % 4];
        b.dataset.bit = i;
        b.onclick = () => {
          const [, mask, code] = draft.slots[selected];
          update([1, mask ^ (1 << i), code]);
        };
        $('mods').append(b);
      }
    }
    for (const b of $('mods').children)
      b.setAttribute('aria-pressed', !!(m & (1 << Number(b.dataset.bit))));
    if (k === 1) setMainKey(c);
    if (k === 2) fill($('consumer'), media, c);
    caption($('record'), recording ? '取消录制 · Esc' : '录制快捷键');
    $('record').classList.toggle('on', recording);
    const n = differences().length;
    $('change').textContent = n ? n + ' 项待保存' : link ? '已与键盘同步' : '暂无改动';
    $('change').classList.toggle('dirty', !!n);
    for (const ctl of document.querySelectorAll('main button,main select,header button'))
      ctl.disabled = busy;
    $('revert').disabled = busy || !changed(selected);
    $('reset').disabled = busy || !n;
    $('save').disabled = busy || !link || !n;
    $('save').title = !link ? '请先连接键盘' : n ? '核对并保存改动' : '暂无改动';
    caption($('save'), n ? '保存到键盘 (' + n + ')' : '保存到键盘');
  }
  // Only observe key events during an explicit recording. The modifier
  // booleans on a main-key event do not contain left/right information.
  let heldMods = 0,
    chordMods = 0;
  function stopRecord() {
    recording = false;
    heldMods = chordMods = 0;
  }
  function cancelRecord() {
    if (!recording) return;
    stopRecord();
    caption($('record'), '录制快捷键');
    $('record').classList.remove('on');
    renderBinding();
  }
  $('record').onclick = () => {
    if (recording) return cancelRecord();
    recording = true;
    render();
  };
  function modifierBit(e) {
    const code = (e.code || '').replace(/^OS(Left|Right)$/, 'Meta$1');
    for (const [i, family] of modFamilies.entries()) {
      if (code === family + 'Left') return 1 << i;
      if (code === family + 'Right') return 1 << (i + 4);
      if (
        (e.key === family || (family === 'Alt' && e.key === 'AltGraph')) &&
        [1, 2].includes(e.location)
      )
        return 1 << (i + (e.location === 2 ? 4 : 0));
    }
    return 0;
  }
  function capture(e) {
    if (!recording) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') return cancelRecord();
    const bit = modifierBit(e);
    if (e.type === 'keyup') {
      if (!bit || !(heldMods & bit)) return;
      heldMods &= ~bit;
      if (!heldMods) update([1, chordMods, 0]);
      else renderBinding();
      return;
    }
    if (bit) {
      heldMods |= bit;
      chordMods = heldMods;
      renderBinding();
      return;
    }
    const key = codes.get(e.code);
    const flags = Number(e.ctrlKey) + 2 * e.shiftKey + 4 * e.altKey + 8 * e.metaKey;
    // Don't guess left when the modifier was pressed before recording.
    const known = (heldMods | (heldMods >> 4)) & 15;
    if (!key || flags & ~known) {
      heldMods = chordMods = 0;
      $('binding').textContent = !key
        ? '未识别，请手动选键或按 Esc'
        : '请先松开修饰键，再完整按一次组合键';
      return;
    }
    update([1, heldMods, key]);
  }
  window.addEventListener('keydown', capture, true);
  window.addEventListener('keyup', capture, true);
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!$('record').contains(e.target)) cancelRecord();
    },
    true,
  );
  window.addEventListener('blur', cancelRecord);
  const setMainKey = KeyPicker.attach($('key'), names, (code) =>
    update([1, draft.slots[selected][1], code]),
  );
  $('consumer').onchange = (e) => update([2, 0, +e.target.value]);
  function rememberType() {
    const current = draft.slots[selected];
    if (draftApps[selected]) return;
    const values = alternatives.get(selected) ?? [
      [0, 0, 0],
      [1, 0, 104],
      [2, 0, 205],
    ];
    values[current[0]] = [...current];
    alternatives.set(selected, values);
  }
  const chooseApp = Launcher.attach((app) => {
    rememberType();
    update(Launcher.slot(app), app);
  });
  function showApps() {
    cancelRecord();
    chooseApp(selected, draft, label, draftApps[selected]);
  }
  $('appChoose').onclick = showApps;
  $('appDownload').onclick = () => {
    Launcher.download(draftApps[selected]);
    appGuide();
  };
  function appGuide() {
    const app = draftApps[selected];
    const body = el('div');
    body.append(el('p', app.name + ' · ' + Launcher.chord(app)), el('p', app.path));
    const steps = el('ol');
    for (const step of [
      '在网页中将改动保存到键盘。键盘会发出上方组合键。',
      '下载并解压 ZIP，双击 .workflow 安装快速操作。它只包含系统的「启动应用程序」动作。也可将 .workflow 放入 ~/Library/Services。',
      '在「系统设置 → 键盘 → 键盘快捷键 → 服务」找到 OpenMicro ' +
        app.letter +
        '，启用并添加快捷键。此时直接按对应的实体键，或同时按 Control + Option + Command + ' +
        app.letter +
        '。',
      '退出网页后试按。若快捷键有冲突，换一个字母并重新绑定。删除映射时也请在系统中停用旧服务。',
    ])
      steps.append(el('li', step));
    body.append(
      steps,
      el('p', '也可在 Raycast 的扩展设置中直接给应用指定同一快捷键。请选择一种方法。'),
    );
    modal('设置 Mac 应用快捷键', body, '知道了', '');
  }
  $('appSteps').onclick = appGuide;
  Array.from($('types').children).forEach((button, index) => {
    button.onclick = () => {
      if (index === 2) {
        showApps();
        return;
      }
      const kind = [1, 2, null, 0][index];
      if (!draftApps[selected] && draft.slots[selected][0] === kind) return;
      rememberType();
      const values = alternatives.get(selected);
      if (draftApps[selected] && kind === 1 && !values) update([...draft.slots[selected]]);
      else
        update([
          ...(values?.[kind] ??
            [
              [0, 0, 0],
              [1, 0, 104],
              [2, 0, 205],
            ][kind]),
        ]);
    };
  });
  $('revert').onclick = () => {
    alternatives.delete(selected);
    update([...base.slots[selected]], baseApps[selected]);
  };
  $('reset').onclick = async () => {
    if (
      await modal('撤销全部改动', el('p', '恢复到本次读取的键位和参数，不更改硬件。'), '撤销全部')
    ) {
      alternatives.clear();
      draft = clone(base);
      draftApps = clone(baseApps);
      fullImport = false;
      notify();
      render();
    }
  };
  $('help').onclick = () =>
    modal('使用帮助', $('instructions').content.cloneNode(true), '知道了', '');
  $('tune').onclick = async () => {
    const gen = generation;
    const answer = modal('灯光与摇杆', $('settings').content.cloneNode(true), '应用到草稿');
    $('joyMode').selectedIndex = draft.mode;
    for (const k of ['speed', 'threshold', 'brightness']) {
      const ctl = $(k);
      ctl.value = draft[k];
      ctl.oninput = () => (ctl.previousElementSibling.firstElementChild.textContent = ctl.value);
      ctl.oninput();
    }
    const channels = [$('keyLight'), $('baseLight')];
    channels.forEach((ctl, i) => {
      ctl.selectedIndex = draft.lights[i * 4];
      const color = ctl.nextElementSibling;
      color.value =
        '#' +
        draft.lights
          .slice(4 * i + 1, 4 * i + 4)
          .map((v) => v.toString(16).padStart(2, '0'))
          .join('');
      ctl.onchange = () => {
        color.disabled = !ctl.selectedIndex;
      };
      ctl.onchange();
    });
    if (!(await answer) || gen !== generation) return;
    draft.mode = $('joyMode').selectedIndex;
    for (const k of ['speed', 'threshold', 'brightness']) draft[k] = +$(k).value;
    draft.lights = channels.flatMap((ctl) => [
      ctl.selectedIndex,
      ...ctl.nextElementSibling.value
        .slice(1)
        .match(/../g)
        .map((v) => parseInt(v, 16)),
    ]);
    notify();
    render();
  };
  function download(config, suffix) {
    const apps = config === base ? baseApps : draftApps;
    const body = JSON.stringify(
      { format: 'openmicro-web/1', config, ...(Object.keys(apps).length ? { apps } : {}) },
      null,
      2,
    );
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = 'OpenMicro-' + suffix + '-' + Date.now() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  $('export').onclick = () => download(draft, dirty() ? 'draft' : link ? 'backup' : 'offline');
  $('load').onclick = () => $('file').click();
  $('file').onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const gen = generation;
    try {
      if (f.size > 1048576) throw Error('配置文件超过 1 MB');
      const imported = JSON.parse(await f.text());
      const config = Micro.importMap(imported);
      if (gen !== generation || busy) return;
      if (!same(config.slots.slice(22), base.slots.slice(22))) throw Error('预留槽位与当前设备不符');
      if (
        dirty() &&
        !(await modal('替换草稿', el('p', '未保存的编辑会被导入配置替换。键盘内容不变。'), '导入'))
      )
        return;
      if (gen !== generation) return;
      alternatives.clear();
      draft = config;
      draftApps = Launcher.parse(imported.apps, config);
      fullImport = !link;
      notify('已导入到草稿，尚未写入设备。', true);
      render();
    } catch (e) {
      notify('导入失败。' + e.message);
    }
  };
  function lock(msg) {
    busy = true;
    notice = msg;
    stopRecord();
    notify();
    render();
  }
  function unlock() {
    busy = false;
    render();
  }
  async function drop() {
    generation++;
    const old = link;
    link = null;
    abandoned = true;
    version = '';
    if ($('dialog').open) $('dialog').close('cancel');
    if ($('keyPicker').open) $('keyPicker').close();
    if ($('appPicker').open) $('appPicker').close();
    await old?.close();
  }
  navigator.hid?.addEventListener('disconnect', async (e) => {
    if (e.device !== link?.device) return;
    const pending = busy;
    await drop();
    unlock();
    notify(
      pending ? '连接中断，无法确认结果。请重新插拔键盘并读取。' : '键盘已断开，当前草稿可以导出。',
    );
  });
  // Reopen a previously authorized, unambiguous device without a picker.
  // Automatic paths never prompt, merge a draft, or send a write command.
  let manuallyDisconnected = false;
  async function connect(auto = false) {
    if (
      busy ||
      (auto &&
        (link ||
          manuallyDisconnected ||
          dirty() ||
          fullImport ||
          recording ||
          $('appPicker').open ||
          $('keyPicker').open ||
          $('dialog').open))
    )
      return;
    if (link) {
      manuallyDisconnected = true;
      lock('正在断开…');
      await drop();
      unlock();
      return;
    }
    if (!navigator.hid) {
      notify('需要桌面版 Chrome 或 Edge。请通过 HTTPS、localhost 或本地文件打开。');
      return;
    }
    lock(auto ? '正在读取已授权的键盘…' : '选择 OpenMicro 配置接口…');
    let next;
    try {
      // Reuse only a single matching device already authorized for this origin.
      const granted = navigator.hid.getDevices
        ? (await navigator.hid.getDevices()).filter(Micro.matches)
        : [];
      if (auto && granted.length !== 1) {
        if (granted.length > 1) notify('检测到多块已授权的键盘，请点击「连接键盘」选择设备。');
        return;
      }
      const devices =
        granted.length === 1
          ? granted
          : await navigator.hid.requestDevice({ filters: [Micro.filter] });
      if (!devices.length) {
        notify('未选择设备。请检查 USB 数据线、原生模式和浏览器的 HID 访问权限。');
        return;
      }
      const device = devices.find(Micro.matches);
      if (!device) throw Error('找不到匹配的原生接口，请确认设备为 OpenMicro 模式');
      await device.open();
      next = new Micro.Link(device, feedback);
      const fw = await next.identify();
      const current = await next.read();
      const loadedApps = Launcher.load(current);
      let mergedApps = clone(loadedApps);
      let merged = clone(current);
      if ((fullImport || dirty()) && (!same(draft, current) || !same(draftApps, loadedApps))) {
        const keep = await modal(
          '连接时保留草稿？',
          el(
            'p',
            fullImport
              ? '保留整份导入配置作为草稿，或改用实物配置。两者都不会自动写入。'
              : '仅叠加草稿中改过的项目，其他键位沿用实物配置。此次操作不会写入键盘。',
          ),
          fullImport ? '保留导入配置' : '保留改动',
          '仅用实物配置',
        );
        if (keep && fullImport) {
          merged = clone(draft);
          mergedApps = clone(draftApps);
          merged.slots.splice(22, 2, ...current.slots.slice(22));
        } else if (keep) {
          for (let i = 0; i < 22; i++)
            if (changed(i)) {
              merged.slots[i] = draft.slots[i];
              if (draftApps[i]) mergedApps[i] = draftApps[i];
              else delete mergedApps[i];
            }
          for (const k of Object.keys(settingNames))
            if (!same(base[k], draft[k])) merged[k] = draft[k];
        }
      }
      if (!device.opened) throw Error('设备已断开');
      alternatives.clear();
      manuallyDisconnected = false;
      fullImport = false;
      link = next;
      version = fw;
      generation++;
      abandoned = false;
      base = current;
      draft = merged;
      baseApps = loadedApps;
      draftApps = mergedApps;
    } catch (e) {
      await next?.close();
      notify('连接失败。' + e.message + ' 请退出其他配置器后重试。');
    } finally {
      unlock();
    }
  }
  $('connect').onclick = () => connect(false);
  function autoRead() {
    if (!navigator.hid?.getDevices) return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', autoRead, { once: true });
      return;
    }
    return connect(true);
  }
  navigator.hid?.addEventListener('connect', (e) => {
    if (Micro.matches(e.device)) autoRead();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) autoRead();
  });

  $('save').onclick = async () => {
    if (!link || busy || !dirty()) return;
    const gen = generation,
      body = el('div');
    body.append(
      el(
        'p',
        same(base, draft)
          ? '仅更新此浏览器中的应用标签，键盘输出不变。'
          : '将以下改动保存到 OpenMicro。写入期间请勿拔线。',
      ),
    );
    if (!same(baseApps, draftApps))
      body.append(
        el(
          'p',
          '键盘只保存快捷键。应用名称和路径保存在本浏览器。请另行设置 Mac 快速操作，移除应用时停用旧服务。',
        ),
      );
    for (const [name, a, b] of differences()) {
      const row = el('div');
      row.className = 'diff';
      row.append(el('strong', name), el('span', a), el('span', '→'), el('strong', b));
      body.append(row);
    }
    const backup = el('button', '下载写入前备份');
    backup.type = 'button';
    backup.onclick = () => download(base, 'before');
    body.append(backup);
    if (!(await modal('确认写入键盘', body, '确认保存')) || gen !== generation || !link) return;
    lock('正在校验并保存，请勿拔线…');
    try {
      const write = () => link.save(base, draft, version);
      const result = navigator.locks
        ? await navigator.locks.request('openmicro-write', { ifAvailable: true }, (token) => {
            if (!token) throw Error('另一个配置器页面正在写入，已取消此次保存');
            return write();
          })
        : await write();
      if (gen !== generation) return;
      const hardwareChanged = !same(base, draft);
      const labelsChanged = !same(baseApps, draftApps);
      const stored = !labelsChanged || Launcher.save(draftApps);
      alternatives.clear();
      base = result;
      draft = clone(result);
      baseApps = clone(draftApps);
      if (!stored) notify('浏览器无法保留应用标签。请导出配置备份，重新打开后可能只显示快捷键。');
      else if (labelsChanged)
        notify(
          (hardwareChanged ? '键盘已保存并回读一致。' : '键盘输出未变。') +
            '应用标签已保存。请确认 Mac 已绑定对应快捷键。',
          true,
        );
      else notify('键盘已确认保存，回读一致。现在可以关闭网页。', true);
    } catch (e) {
      if (gen !== generation) return;
      await drop();
      notify(e.message + '。草稿可导出。');
    } finally {
      if (!link || gen === generation) unlock();
    }
  };
  window.addEventListener('beforeunload', (e) => {
    if (dirty() || busy || fullImport) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  render();
  autoRead();
})();
