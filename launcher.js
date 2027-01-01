// A shortcut is stored on the pad. Its app association lives on this Mac.
// No enumeration of installed software or transmission of application paths.
'use strict';
const Launcher = (() => {
  const store = 'openmicro.app-labels.v1';
  const catalog = [
    ['Codex', 'K', 'ChatGPT'],
    ['Antigravity', 'A'],
    ['Google Chrome', 'G'],
    ['Visual Studio Code', 'V'],
    ['Finder', 'F', '/System/Library/CoreServices/Finder.app'],
    ['Ghostty', 'T'],
    ['Obsidian', 'O'],
    ['Notion', 'N'],
    ['微信', 'W', 'WeChat'],
    ['Safari', 'S'],
    ['终端', 'R', '/System/Applications/Utilities/Terminal.app'],
    ['ChatGPT', 'P'],
    ['Codex 独立版', 'X', 'Codex'],
    ['Claude', 'D'],
    ['Cursor', 'U'],
    ['Blender', 'B'],
    ['Xcode', 'E'],
    ['邮件', 'M', '/System/Applications/Mail.app'],
    ['日历', 'L', '/System/Applications/Calendar.app'],
    ['备忘录', 'J', '/System/Applications/Notes.app'],
  ].map(([name, letter, file = name]) => ({
    name,
    letter,
    path: file.startsWith('/') ? file : '/Applications/' + file + '.app',
  }));
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
  function slot(app) {
    return [1, 13, 4 + letters.indexOf(app.letter)];
  }
  function chord(app) {
    return '⌃⌥⌘ ' + app.letter;
  }
  function parse(raw, config) {
    const out = {};
    for (let i = 0; i < 22; i++) {
      const a = raw?.[i];
      if (
        !a ||
        typeof a.name !== 'string' ||
        a.name.length > 80 ||
        typeof a.letter !== 'string' ||
        !/^[A-Z0-9]$/.test(a.letter)
      )
        continue;
      try {
        const path = MacAction.checkedPath(a.path);
        if (Micro.equal(config.slots[i], slot(a)))
          out[i] = { name: a.name.trim(), letter: a.letter, path };
      } catch {
        /* stale label, never apply it to an unrelated binding */
      }
    }
    return out;
  }
  function load(config) {
    try {
      return parse(JSON.parse(localStorage.getItem(store)), config);
    } catch {
      return {};
    }
  }
  function save(labels) {
    try {
      if (Object.keys(labels).length) localStorage.setItem(store, JSON.stringify(labels));
      else localStorage.removeItem(store);
      return true;
    } catch {
      return false;
    }
  }
  function download(app) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(MacAction.archive(app.path, app.letter));
    a.download = 'OpenMicro-' + app.letter + '-macOS.zip';
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  function attach(onPick) {
    const $ = (id) => document.getElementById(id);
    const dlg = $('appPicker'),
      query = $('appSearch'),
      list = $('appResults'),
      path = $('appPath'),
      letter = $('appLetter'),
      error = $('appError');
    let chosen, ctx;
    const choose = (app) => {
      chosen = { ...app };
      path.value = app.path;
      letter.value = app.letter;
      mark();
      validate();
    };
    for (const s of letters) letter.add(new Option('⌃⌥⌘ ' + s, s));
    function mark() {
      for (const b of list.children)
        b.setAttribute(
          'aria-pressed',
          b.dataset.path === path.value && b.textContent === chosen?.name,
        );
    }
    function validate() {
      let warning = '';
      try {
        MacAction.checkedPath(path.value.trim());
        const code = slot({ letter: letter.value });
        const other = ctx.draft.slots
          .slice(0, 22)
          .findIndex((s, i) => i !== ctx.index && Micro.equal(s, code));
        if (other >= 0) warning = '该组合已分配给' + ctx.label(other) + '，请换一个字母。';
      } catch (e) {
        warning = e.message;
      }
      error.textContent = warning;
      error.hidden = !warning;
      $('applyApp').disabled = !!warning;
      mark();
    }
    function draw() {
      const q = query.value.trim().toLowerCase();
      list.replaceChildren();
      for (const app of catalog.filter((a) =>
        (a.name + ' ' + a.path.split('/').pop()).toLowerCase().includes(q),
      )) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = app.name;
        b.dataset.path = app.path;
        b.onclick = () => choose(app);
        list.append(b);
      }
      $('appMissing').hidden = !!list.children.length;
      mark();
    }
    path.oninput = validate;
    letter.onchange = validate;
    query.oninput = draw;
    query.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        list.firstElementChild?.click();
        path.focus();
      }
    };
    $('applyApp').onclick = () => {
      validate();
      if ($('applyApp').disabled) return;
      const file = path.value.trim();
      const app = {
        name: file === chosen?.path ? chosen.name : file.split('/').pop().slice(0, -4).slice(0, 80),
        path: file,
        letter: letter.value,
      };
      dlg.close();
      onPick(app);
    };
    $('cancelApp').onclick = $('closeApp').onclick = () => dlg.close();
    dlg.onclick = (e) => {
      if (e.target === dlg) dlg.close();
    };
    return (index, draft, label, current) => {
      ctx = { index, draft, label };
      query.value = '';
      const initial =
        current ||
        catalog.find((a) => a.letter === { 2: 'K', 3: 'A', 4: 'G', 5: 'V' }[index]) ||
        catalog[0];
      draw();
      choose(initial);
      list.scrollTop = 0;
      dlg.showModal();
      query.focus();
    };
  }
  return { attach, chord, slot, load, save, parse, download };
})();
