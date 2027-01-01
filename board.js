// Hand-drawn board view. All dimensions are in a 1000-unit square.
// The photo, HID reports and user labels are never inserted in this SVG.
'use strict';
const BoardView = (() => {
  const marks = {
    0: '<path d="M0-30 10-10 32-6 16 10 19 32 0 22-19 32-16 10-32-6-10-10Z"/>',
    1: '<path d="M-30 11A30 30 0 0 1 30 11Q30 33 11 33H-11Q-30 33-30 11ZM-13-16l-5-12 M0-19v-17M13-16l5-12M-9 18Q0 25 9 18"/><path d="M-12 5h.6M12 5h.6M-18-29h.1M0-36h.1M18-29h.1" stroke-width="11"/>',
    6: [-27, 6].flatMap((x) => [-27, 6].map((y) => rect(x, y, 21, 21, 2, 'none'))).join(''),
    7: '<path d="M-29 3-12 20 29-22"/>',
    8: '<path d="M-21-21 21 21 M21-21-21 21"/>',
    9: '<rect x="-27" y="-29" width="54" height="58" rx="6"/><path d="m-15-13 5 6-5 6 M-4 5h11"/>',
    10: '<rect x="-9" y="-32" width="18" height="40" rx="9"/><path d="M-21-4v6a21 21 0 0 0 42 0v-6M0 23v11"/>',
    11: '<path d="M-32 32-21-4Q-6-1 3 16ZM-21-4Q-20 9 3 16M6-8c2-13 11-2 13-16l8-4M-7-17q-1-5 4-8l-1-6M16 5c6 1 5-8 13-5M-23-26h.1M24 21h.1M7-31h.1M32-13h.1"/>',
    12: '<path d="M-21-29H21 M0-29v12M-13 8a21 21 0 0 1 42 0q0 11-11 11h-22q-9 0-9-11ZM6-12V3h21M-13 5h-14M-28-4v17M0 19v11m15-11v11m-25 1h35"/>',
  };
  function rect(x, y, w, h, r, fill, attr = '') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`;
  }
  const circle = (x, y, r, fill, attr = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
  const use = (id, x, y, angle = 0) =>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
  function gradient(id, colors, attrs = '', radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${id}" ${attrs}>${colors
      .split(' ')
      .map((color, i, all) => {
        const [tone, opacity = 1] = color.split('/');
        return `<stop offset="${i / (all.length - 1)}" stop-color="${tone}" stop-opacity="${opacity}"/>`;
      })
      .join('')}</${tag}>`;
  }
  const diag = 'x2=".72" y2="1"';
  const vertical = 'x2="0" y2="1"';
  const hue = [
    '#ff4932',
    '#ffd72c',
    '#d781ff',
    '#72ff00',
    '#00ff8e',
    '#00efb8',
    '#00c6ff',
    '#45ffc2',
    '#6baeff',
    '#2887ff',
    '#2848ff',
    '#792aff',
    '#5587ff',
    '#6a60ff',
    '#17fdfa',
    '#d978ff',
  ];
  function definitions() {
    return `<defs>
      ${gradient('boardBase', '#fffef7 #f7f5ed #eeeae2 #f7f5ea', diag)}
      ${gradient('pcb', '#f7f7f5 #e9e9e6 #e5e5e4 #f0ede9', diag)}
      ${gradient('gold', '#ffedb9 #9f6f32 #e0b65b #efcf7d #b78733', diag)}
      ${gradient('steel', '#766043 #ffefc4 #897652 #dbc59c #fffbe5 #766144', diag)}
      ${gradient('pin', '#4b4943 #f4efe7 #99958b #66615a', vertical)}
      ${gradient('bevel', '#f7f4e9 #e8e5de #c7c3b9 #b4afa7', diag)}
      ${gradient('face', '#e8e6e0 #efede7 #fbfaf5', 'cx=".43" cy=".38" r=".68"', true)}
      ${gradient('yellow', '#ffe360 #ffd22b #ecb209 #c68b06', diag)}
      ${gradient('happy', '#ffce1d #ffd633 #ffe252', 'cx=".47" cy=".41" r=".70"', true)}
      ${gradient('rim', '#ffffff/.92 #ffffff/.16 #858078/.18 #514c47/.3', diag)}
      ${gradient('glass', '#ffffff/.9 #ffffff/.15 #eefff6/.33 #78b2b2/.5', diag)}
      ${gradient('clear', '#318883/.25 #c9e9df/.12 #fbfffb/.50', 'cx=".52" cy=".49" r=".61"', true)}
      ${gradient('wheel', '#f2efe7 #f9f8f2 #ebe8e1 #dad6cf', diag)}
      ${gradient('edge', '#ddd9cf #bfbcb5 #898784', vertical)}
      ${gradient('thumb', '#e9e6e0 #f2efe9 #fffdf8 #dedbd3', 'cx=".45" cy=".43" r=".62"', true)}
      ${gradient('cable', '#ad110e #ee3020 #ff452f #df2116 #a01612')}
      ${gradient('plug', '#1c1c1b #4b4945 #393836 #2b2a28 #171816')}
      ${gradient('ledCore', '#fff #faffed/.88 #ffffff/.08 #ffffff/0', '', true)}

      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".69" numOctaves="3" stitchTiles="stitch"/></filter>
      <pattern id="texture" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" filter="url(#grain)" opacity=".29"/></pattern>
      <pattern id="knurl" width="10" height="9" patternUnits="userSpaceOnUse">
        <path d="M0 5 5 0 10 5 5 9Z" fill="#ffffff" opacity=".35"/>
        <path d="M0 5 5 9 10 5" fill="none" stroke="#a3a097" stroke-opacity=".37" stroke-width="1.8"/>
      </pattern>
      <pattern id="mesh" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M0 0l9 8M9 0 0 8" stroke="#520d03" opacity=".29" stroke-width="1.7"/></pattern>
      <filter id="part-shadow" x="-50%" y="-50%" width="210%" height="220%"><feDropShadow dx="3" dy="7" stdDeviation="4" flood-color="#282118" flood-opacity=".39"/></filter>
      <filter id="key-shadow" x="-40%" y="-40%" width="190%" height="200%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#15100a" flood-opacity=".48"/><feDropShadow dx="6" dy="10" stdDeviation="9" flood-color="#14141b" flood-opacity=".24"/></filter>
      <g id="screw" filter="url(#part-shadow)">
        ${circle(0, 0, 21, 'url(#steel)')}${circle(0, 0, 17, 'url(#steel)', 'stroke="#ffefcb" stroke-width="1.5"')}
        <path d="M-10 0-4.8-8.5H5L10 0 5 8.5H-5Z" fill="#342e25" stroke="#887957" stroke-width="2"/>
        <path d="M-8 0-4 7H4L8 0" stroke="#d5bf8f" stroke-width="2" fill="#756348"/>
      </g>
      <g id="led">
        ${[-9, 6].map((y) => rect(-34, y, 68, 5, 1, 'url(#pin)')).join('')}
        ${rect(-18, -15, 36, 30, 2, '#cbc7ad', 'stroke="#aa9f83"')}${rect(-15, -13, 30, 26, 2, '#fffbe6')}
        ${rect(-10, -10, 20, 20, 1, '#e4dec9')}${circle(0, 0, 6, '#faf9ee')}
      </g>
      <g id="jack">
        ${rect(-17, -410, 34, 348, 9, 'url(#cable)')}${rect(-17, -410, 34, 348, 9, 'url(#mesh)')}
        ${rect(-14, -162, 28, 89, 8, 'url(#plug)')}${rect(-23, -99, 46, 94, 6, 'url(#plug)')}
        ${rect(-37, -11, 74, 20, 3, 'url(#steel)')}${rect(-49, -87, 98, 77, 7, 'url(#plug)')}
        ${circle(0, -48, 19, '#282824')}${circle(0, -49, 17, 'url(#pin)')}
      </g>
    </defs>`;
  }

  // Light is simulated, not a hardware color measurement. Separate gradients let
  // each LED have its own hue without animating the whole board.
  function halo(i, x, y, rx, ry, amount = 1, chain = 'key') {
    return `<ellipse class="glow ${chain}" data-led="${i}" style="--glow:${amount}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#h${i})"/>`;
  }
  function board() {
    const leds = [
      [345, 62],
      [656, 62],
      [941, 344],
      [941, 656],
      [656, 938],
      [345, 938],
      [59, 656],
      [59, 344],
    ];
    const traces = Array.from(
      { length: 8 },
      (_, i) =>
        `<path d="M${86 + i * 5} 370v${92 + i * 5}l${40 + i * 3} 40h${98 + i * 5}l75 75v${115 - i * 5}l-96 96h-100"/>`,
    ).join('');
    return `
      ${use('jack', 500, 1)}
      ${rect(0, 0, 1000, 1000, 75, 'url(#boardBase)', 'stroke="#c7c5bc" stroke-width="2"')}
      ${rect(5, 4, 990, 989, 71, 'none', 'stroke="#fff" stroke-width="5"')}
      ${rect(21, 21, 958, 958, 57, 'url(#pcb)', 'stroke="#99978e" stroke-width="2"')}
      ${rect(24, 25, 952, 950, 54, 'none', 'stroke="#fefefe" stroke-width="3"')}
      <g stroke="#a7a8a3" fill="none" opacity=".28" stroke-width="1.6">
       ${traces}<path d="M210 812h92l103 105h325l80-80V218l105-105M510 42v54l140 140v290l123 123M218 103V64h103M128 236v27L48 343"/>
       <path d="M339 826 226 939H125M885 768h49V445l-75-75V239M198 111V62H93"/>
      </g>
      ${rect(1, 1, 998, 998, 74, 'url(#texture)')}
      ${[
        [73, 73],
        [927, 73],
        [73, 927],
        [927, 927],
      ]
        .map(([x, y], i) => use('screw', x, y, 13 + i * 31))
        .join('')}
      ${[457, 543].map((x) => [31, 71].map((y) => rect(x - 4, y - 9, 8, 18, 4, '#4b463b', 'stroke="#cab893" stroke-width="2"')).join('')).join('')}
      ${[473, 526].map((x) => circle(x, 65, 4, '#443e39')).join('')}
      <g font-family="monospace" font-size="16" fill="#504e49">
      ${leds.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${[0, 0, 90, 90, 180, 180, -90, -90][i]})">${use('led', 0, 0)}<text x="-20" y="30">LED${i + 1}</text></g>`).join('')}
      <text x="380" y="50">C18</text><text x="553" y="85">R3</text><text x="593" y="959">C20</text>
      <text transform="translate(52 793) rotate(-90)">R1</text>
      <text transform="translate(954 418) rotate(-90)">C19</text>
      <text transform="translate(49 611) rotate(-90)">C21</text>
      </g>
      ${leds.map(([x, y], i) => halo(i + 8, x, y, 59, 59, 0.42, 'ambient')).join('')}
      ${[0, 1, 2, 3].map((i) => halo(i + 3, 200 + i * 200, 424, 167, 202, 0.91) + halo(i + 8, 200 + i * 200, 702, 204, 185, 1, 'ambient')).join('')}
      ${[0, 1, 2].map((i) => halo(i + 12, 405 + 200 * i, 825, 166, 165, 0.84, 'ambient')).join('')}
      ${halo(7, 492, 272, 160, 143, 0.85)}
    `;
  }
  function cap(i) {
    const honey = i === 1;
    return `<g filter="url(#key-shadow)">
      ${rect(-94, -93, 188, 187, 31, honey ? 'url(#yellow)' : 'url(#bevel)')}
      ${rect(-94, -93, 188, 187, 31, 'none', 'stroke="url(#rim)" stroke-width="3"')}
      <path d="M-86 85-69 65M86 85 69 65" stroke="#817a70" opacity=".2" stroke-width="2"/>
      ${rect(-83, -87, 166, 164, 39, honey ? 'url(#happy)' : 'url(#face)', 'stroke="url(#rim)" stroke-width="1.5"')}
      ${rect(-93, -93, 186, 184, 31, 'url(#texture)')}
      <g class="legend" transform="translate(0 -4)" fill="none" stroke="#28252a" stroke-width="7.6" stroke-linecap="round" stroke-linejoin="round">${marks[i]}</g>
    </g>`;
  }
  function clearCap(i) {
    return `<g>
      ${rect(-92, -93, 185, 188, 26, '#869491', 'opacity=".6" filter="url(#key-shadow)"')}
      ${rect(-76, -78, 152, 150, 22, '#e1f2e9', 'fill-opacity=".41" stroke="#e5fffa" stroke-opacity=".52" stroke-width="4"')}
      ${rect(-90, -92, 180, 185, 25, 'url(#glass)', 'stroke="url(#rim)" stroke-width="4"')}
      ${rect(-79, -83, 158, 162, 32, 'url(#clear)', 'stroke="#fff" stroke-width="3" stroke-opacity=".34"')}
      ${halo(i + 1, 0, 48, 124, 119, 1, 'key')}
      ${halo(i + 1, 2, 44, 118, 76, 0.97)}
      ${circle(0, -4, 34, '#b5bb8f', 'opacity=".70" stroke="#cfd9c1" stroke-width="5"')}
      ${circle(0, -5, 29, '#c6c7a9', 'opacity=".42"')}
      <path d="M-13-4H13M0-16V8" stroke="#f7ffd2" stroke-width="9" opacity=".19"/>
      ${circle(0, 47, 34, 'url(#ledCore)', 'class="glow key"')}
      ${circle(0, 47, 10, 'white', 'class="glow key"')}
      <path d="M-81-35v-23q0-25 25-25h60M-57-90h91" fill="none" stroke="white" stroke-width="4" opacity=".65"/>
      ${rect(-92, -92, 184, 182, 26, 'url(#texture)')}
      ${halo(i - 2, -1, -87, 68, 10, 0.91)}
    </g>`;
  }
  function control(i) {
    if (i < 13) return i >= 2 && i <= 5 ? clearCap(i) : cap(i);
    if (i === 21)
      return (
        circle(0, -18, 45, 'url(#gold)', 'stroke="#c29e52" stroke-width="1.3"') +
        circle(0, -18, 45, 'url(#texture)')
      );
    if (i === 13)
      return `<g filter="url(#key-shadow)">
      ${rect(-68, -60, 136, 121, 13, 'url(#pin)')}
      ${circle(-5, -1, 95, 'url(#edge)')}
      ${circle(-5, -3, 94, 'url(#knurl)')}
      ${circle(-10, -13, 92, 'url(#wheel)', 'stroke="#e4e0d7" stroke-dasharray="4 5" stroke-width="4"')}
      ${circle(-10, -13, 91, 'url(#knurl)')}
      ${circle(-10, -13, 90, 'url(#texture)')}
    </g>`;
    return `<g filter="url(#key-shadow)">
      ${rect(-98, -103, 185, 202, 9, '#18191c')}
      ${rect(-91, -103, 163, 193, 11, 'url(#steel)')}
      ${rect(-113, -54, 55, 120, 13, '#1f2424')}
      <path d="M-105 0h22m-11-10v20" stroke="#90ada1" stroke-width="7"/>
      ${rect(-38, 63, 92, 40, 4, '#292c2b')}
      ${circle(-75, -89, 8, '#292929')}
      ${circle(13, -1, 99, 'url(#edge)')}
      ${circle(18, -15, 99, 'url(#thumb)')}
      ${circle(18, -15, 98, 'url(#texture)')}
    </g>`;
  }
  function mount(target, layout) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('model');
    svg.innerHTML =
      definitions() +
      `<defs>${hue.map((c, i) => gradient('h' + i, [1, 0.67, 0.22, 0].map((a) => c + '/' + a).join(' '), '', true)).join('')}</defs>` +
      board() +
      layout
        .map(
          (i, n) =>
            `<g transform="translate(${200 + (n % 4) * 200} ${200 + Math.floor(n / 4) * 200})"><g class="part" data-part="${i}">${control(i)}</g></g>`,
        )
        .join('');
    target.prepend(svg);
    let previous = '';
    return function lighting({ brightness, lights }) {
      const current = [brightness, ...lights].join(',');
      if (current === previous) return;
      previous = current;
      svg.style.setProperty('--intensity', Math.min(1, Math.sqrt(brightness / 146)));
      hue.forEach((color, i) => {
        const start = i >= 8 ? 4 : 0;
        const rgb = lights.slice(start + 1, start + 4).join(',');
        svg
          .querySelectorAll('#h' + i + ' stop')
          .forEach((stop) =>
            stop.setAttribute('stop-color', lights[start] ? 'rgb(' + rgb + ')' : color),
          );
      });
    };
  }
  return { mount };
})();
