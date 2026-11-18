// Builds the CrazyGames upload: sudoku-garden/portal/ and portal.zip.
//   node sudoku-garden/build-portal.cjs
// The Little Game Lab pages (prototype.html, greenhouse.html) stay the source;
// this copies them with the hub link removed, the SDK added, and the morning
// garden renamed to index.html (the portal entry file).
'use strict';
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const src = __dirname, out = path.join(src, 'portal');
const SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>';

function transform(html, name) {
  const steps = [
    [/<a href="\.\.\/index\.html">← Little Game Lab<\/a>/, '<span class="brand">A Little Sudoku Garden</span>'],
    [/  <script src="puzzles\.js" defer><\/script>\n  <script src="calendar\.js" defer><\/script>\n  <script src="game\.js" defer><\/script>/,
      `  <link rel="stylesheet" href="portal.css">\n  <link rel="preload" as="script" href="puzzles.js">\n  <link rel="preload" as="script" href="calendar.js">\n  <link rel="preload" as="script" href="game.js">\n  ${SDK}\n  <script src="portal.js" defer></script>`],
    [/href="prototype\.html"/g, 'href="index.html"'],
  ];
  for (const [pattern, replacement] of steps) {
    if (!pattern.test(html)) throw new Error(`${name}: expected ${pattern} not found`);
    pattern.lastIndex = 0;
    html = html.replace(pattern, replacement);
  }
  if (/\.\.\//.test(html)) throw new Error(`${name}: still links outside the game folder`);
  return html;
}

fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), transform(fs.readFileSync(path.join(src, 'prototype.html'), 'utf8'), 'prototype.html'));
fs.writeFileSync(path.join(out, 'greenhouse.html'), transform(fs.readFileSync(path.join(src, 'greenhouse.html'), 'utf8'), 'greenhouse.html'));
for (const file of ['puzzles.js', 'calendar.js', 'game.js', 'portal.js', 'style.css', 'portal.css', 'garden.webp', 'greenhouse.webp'])
  fs.copyFileSync(path.join(src, file), path.join(out, file));

const zip = path.join(src, 'portal.zip');
fs.rmSync(zip, {force: true});
execFileSync('zip', ['-q', '-X', '-r', zip, '.'], {cwd: out});
const bytes = fs.readdirSync(out).reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`Built ${path.relative(process.cwd(), out)}/ (${(bytes / 1024).toFixed(0)} KB) and ${path.relative(process.cwd(), zip)} (${(fs.statSync(zip).size / 1024).toFixed(0)} KB).`);
