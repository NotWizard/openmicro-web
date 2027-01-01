// Renders only the current key group or the filtered search result.
// The focused choice is separate from the actual binding until confirmed.
'use strict';
const KeyPicker = (() => {
  const range = (start, n) => Array.from({ length: n }, (_, i) => start + i);
  const groups = {
    常用: [0, 40, 41, 42, 43, 44, 76, 57, 80, 82, 81, 79, 74, 77, 75, 78, 73, 70],
    字母: range(4, 26),
    数字符号: [...range(30, 10), ...range(45, 12), 100],
    功能键: [...range(58, 12), ...range(104, 12)],
    导航编辑: [...range(40, 5), 57, ...range(70, 13), 101],
    小键盘: [...range(83, 17), 103],
  };
  const aliases = {
    0: '仅修饰键 单独 无主键 modifier none',
    40: '回车 确定 return',
    41: '退出 escape 取消',
    42: '退格 删除 back',
    43: '制表 缩进',
    44: '空格 spacebar',
    45: '减号 横线',
    46: '等号 加号',
    47: '左方括号',
    48: '右方括号',
    49: '反斜杠',
    50: '井号',
    51: '分号',
    52: '引号',
    53: '反引号 波浪号',
    54: '逗号',
    55: '句号 点',
    56: '斜杠',
    57: '大小写 锁定 capslock',
    70: '截图 截屏 打印屏幕 printscreen',
    71: '滚动锁定 scrolllock',
    72: '暂停',
    73: '插入 insert',
    74: '行首 开头 主页',
    75: '上翻页 向上翻页 pageup',
    76: '向前删除 删除 delete',
    77: '行尾 结尾',
    78: '下翻页 向下翻页 pagedown',
    79: '右 右箭头 右方向键 arrowright right',
    80: '左 左箭头 左方向键 arrowleft left',
    81: '下 下箭头 下方向键 arrowdown down',
    82: '上 上箭头 上方向键 arrowup up',
    101: '菜单 右键',
  };
  function attach(button, names, choose) {
    const modal = document.getElementById('keyPicker');
    const search = document.getElementById('keySearch');
    const tabs = document.getElementById('keyGroups');
    const grid = document.getElementById('keyGrid');
    const current = document.getElementById('keyCurrent');
    const all = new Map([[0, '仅修饰键'], ...names]);
    const buttons = new Map();
    let category,
      visible = [],
      index;
    function setValue(code) {
      button.value = code;
      button.textContent = all.get(code) ?? 'HID ' + code;
    }
    function activate(i) {
      if (!visible.length) return;
      index = (i + visible.length) % visible.length;
      for (const [n, b] of [...grid.children].entries()) b.classList.toggle('cursor', index === n);
      const item = grid.children[index];
      search.setAttribute('aria-activedescendant', item.id);
      if (modal.open) item.scrollIntoView({ block: 'nearest' });
    }
    function pick(code) {
      modal.close();
      choose(code);
    }
    function draw() {
      const normalize = (s) => s.toLowerCase().replace(/\s/g, '');
      const term = normalize(search.value);
      const selected = Number(button.value);
      for (const [name, b] of buttons) b.setAttribute('aria-pressed', !term && name === category);
      visible = term
        ? [...all.keys()]
            .filter((n) => {
              const extra = (n >= 83 && n <= 99) || n === 103 ? '小键盘 numpad' : '';
              return [
                all.get(n),
                aliases[n] || '',
                extra,
                extra && '小键盘' + all.get(n).slice(4),
              ].some((s) => normalize(s).includes(term));
            })
            .sort(
              (a, b) =>
                Number(normalize(all.get(b)) === term) - Number(normalize(all.get(a)) === term),
            )
        : groups[category];
      grid.replaceChildren();
      search.removeAttribute('aria-activedescendant');
      for (const n of visible) {
        const opt = document.createElement('button');
        opt.type = 'button';
        opt.id = 'usage-' + n;
        opt.setAttribute('role', 'option');
        opt.setAttribute('aria-selected', n === selected);
        opt.textContent = all.get(n);
        opt.dataset.code = n;
        opt.title = aliases[n] || all.get(n);
        opt.tabIndex = -1;
        opt.onpointermove = () => {
          if (visible[index] !== n) activate(visible.indexOf(n));
        };
        opt.onclick = () => pick(n);
        grid.append(opt);
      }
      document.getElementById('keyEmpty').hidden = !!visible.length;
      grid.scrollTop = 0;
      activate(term ? 0 : Math.max(0, visible.indexOf(selected)));
    }
    for (const name of Object.keys(groups)) {
      const group = document.createElement('button');
      group.type = 'button';
      group.textContent = name;
      group.onclick = () => {
        category = name;
        search.value = '';
        draw();
        search.focus();
      };
      buttons.set(name, group);
      tabs.append(group);
    }
    button.onclick = () => {
      category =
        Object.keys(groups).find((name) => groups[name].includes(Number(button.value))) || '常用';
      search.value = '';
      current.textContent = '当前主键 · ' + button.textContent;
      modal.showModal();
      draw();
      search.focus();
    };
    modal.querySelector('.closePicker').onclick = () => modal.close();
    modal.onclick = (e) => {
      if (e.target === modal) modal.close();
    };
    search.oninput = draw;
    search.onkeydown = (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        modal.close();
        return;
      }
      if (!visible.length) return;
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
      if (e.key === 'Enter') {
        e.preventDefault();
        pick(visible[index]);
      } else if (Object.hasOwn(move, e.key)) {
        e.preventDefault();
        activate(index + move[e.key]);
      }
    };
    return setValue;
  }
  return { attach };
})();
