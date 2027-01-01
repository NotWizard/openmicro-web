// Build a self-contained local copy without a server or a build dependency.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8').replaceAll('\r\n', '\n');
let html = read('index.html').replace(/\?v=[\d.]+(?=")/g, '');
// Keep the single-file release self-contained, including the app icon.
for (const asset of ['assets/mark.png', 'assets/favicon.png']) {
  if (!html.includes(asset)) throw Error('Missing asset reference ' + asset);
  const encoded = fs.readFileSync(path.join(__dirname, asset)).toString('base64');
  html = html.replace(asset, 'data:image/png;base64,' + encoded);
}
const hashes = [];
for (const file of [
  'protocol.js',
  'board.js',
  'key-picker.js',
  'mac-action.js',
  'launcher.js',
  'app.js',
]) {
  const code = read(file);
  if (code.toLowerCase().includes('</script')) throw Error('Unexpected script terminator');
  const tag = '<script src="' + file + '"></script>';
  if (!html.includes(tag)) throw Error('Script missing');
  html = html.replace(tag, () => '<script>' + code + '</script>');
  hashes.push("'sha256-" + createHash('sha256').update(code).digest('base64') + "'");
}
html = html.replace(
  /<link rel="stylesheet" href="style.css"\s*\/?\s*>/,
  () => '<style>' + read('style.css') + '</style>',
);
html = html.replace("script-src 'self'", 'script-src ' + hashes.join(' '));
if (!html.includes('<style>') || !html.includes(hashes[0])) throw Error('Incomplete bundle');
html += '\n<!--\n' + read('LICENSE') + '-->\n';
fs.writeFileSync(process.argv[2] || 'OpenMicro-Web.html', html);
