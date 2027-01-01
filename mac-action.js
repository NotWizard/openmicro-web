// Generate a standard macOS Quick Action locally. The only action is Apple's
// Launch Application with a literal path. No shell script or executable.
'use strict';
const MacAction = (() => {
  const encoder = new TextEncoder();
  function checkedPath(path) {
    if (path === '/System/Library/CoreServices/Finder.app') return path;
    if (
      typeof path !== 'string' ||
      path.length > 250 ||
      !/^\/(?:System\/)?Applications\/(?:[^/]+\/)*[^/]+\.app$/i.test(path) ||
      /[\x00-\x1F\x7f\\]/.test(path) ||
      path.split('/').some((x) => x.startsWith('.') || x.trim() !== x)
    )
      throw Error('请使用「应用程序」目录中的 .app 路径');
    return path;
  }
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  function xml(v) {
    if (typeof v === 'boolean') return v ? '<true/>' : '<false/>';
    if (typeof v === 'number') return '<integer>' + v + '</integer>';
    if (typeof v === 'string') return '<string>' + escape(v) + '</string>';
    if (Array.isArray(v)) return '<array>' + v.map(xml).join('') + '</array>';
    return (
      '<dict>' +
      Object.entries(v)
        .map(([key, value]) => '<key>' + escape(key) + '</key>' + xml(value))
        .join('') +
      '</dict>'
    );
  }
  const plist = (value) =>
    '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">' + xml(value) + '</plist>\n';
  function files(path, letter) {
    checkedPath(path);
    if (!/^[A-Z0-9]$/.test(letter)) throw Error('请指定一个字母或数字');
    const id = () => crypto.randomUUID().toUpperCase();
    const name = 'OpenMicro ' + letter + ' ' + path.split('/').pop().slice(0, -4).slice(0, 48);
    const service = { NSMenuItem: { default: name }, NSMessage: 'runWorkflowAsService' };
    const empty = { Container: 'List', Types: [] };
    const action = {
      ActionBundlePath: '/System/Library/Automator/Launch Application.action',
      ActionName: 'Launch Application',
      ActionParameters: { appPath: path },
      AMAccepts: { ...empty, Optional: true },
      AMProvides: empty,
      AMActionVersion: '1.1.1',
      AMApplication: ['Finder'],
      AMParameterProperties: { appPath: { isPathPopUp: true, variableUUIDsInMenu: [] } },
      arguments: {
        0: { 'default value': path, name: 'appPath', required: '0', type: '0', uuid: '0' },
      },
      BundleIdentifier: 'com.apple.Automator.OpenApplication',
      CanShowSelectedItemsWhenRun: true,
      CanShowWhenRun: true,
      Category: ['AMCategoryUtilities'],
      CFBundleVersion: '1.1.1',
      'Class Name': 'AMLaunchApplication',
      InputUUID: id(),
      OutputUUID: id(),
      UUID: id(),
      UnlocalizedApplications: ['Finder'],
      isViewVisible: true,
    };
    const workflow = {
      AMDocumentVersion: '2',
      AMApplicationVersion: '2.10',
      actions: [{ action }],
      connectors: {},
      workflowMetaData: {
        workflowTypeIdentifier: 'com.apple.Automator.servicesMenu',
        serviceInputTypeIdentifier: 'com.apple.Automator.nothing',
        serviceOutputTypeIdentifier: 'com.apple.Automator.nothing',
        serviceProcessesInput: 0,
        serviceApplicationBundleID: '',
        serviceApplicationPath: '',
        serviceProcessesInputInPlace: 0,
      },
    };
    const dir = name + '.workflow/Contents/';
    return {
      [dir + 'Info.plist']: plist({ NSServices: [service] }),
      [dir + 'document.wflow']: plist(workflow),
    };
  }

  // ZIP "store" records, UTF-8 paths. CRC-32 here is the ZIP file checksum.
  function zip(entries) {
    const records = [],
      directory = [];
    const u16 = (n) => [n & 255, (n >>> 8) & 255];
    const u32 = (n) => [...u16(n), ...u16(n >>> 16)];
    let offset = 0;
    for (const [name, text] of Object.entries(entries)) {
      const bytes = encoder.encode(text),
        key = encoder.encode(name);
      let crc = -1;
      for (const b of bytes) {
        crc ^= b;
        for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      const header = [
        ...u16(20),
        ...u16(0x800),
        ...u16(0),
        ...u16(0),
        ...u16(33),
        ...u32(~crc),
        ...u32(bytes.length),
        ...u32(bytes.length),
        ...u16(key.length),
        ...u16(0),
      ];
      const local = Uint8Array.of(...u32(0x04034b50), ...header, ...key);
      records.push(local, bytes);
      directory.push(
        Uint8Array.of(
          ...u32(0x02014b50),
          ...u16(20),
          ...header,
          ...u16(0),
          ...u16(0),
          ...u16(0),
          ...u32(0),
          ...u32(offset),
          ...key,
        ),
      );
      offset += local.length + bytes.length;
    }
    const n = directory.length;
    const end = Uint8Array.of(
      ...u32(0x06054b50),
      0,
      0,
      0,
      0,
      ...u16(n),
      ...u16(n),
      ...u32(directory.reduce((a, b) => a + b.length, 0)),
      ...u32(offset),
      0,
      0,
    );
    return new Blob([...records, ...directory, end], { type: 'application/zip' });
  }
  return { checkedPath, files, archive: (path, letter) => zip(files(path, letter)) };
})();
if (typeof module !== 'undefined') module.exports = MacAction;
