// Builds the CrazyGames upload: spool-sort/portal/ and portal.zip.
//   node spool-sort/build-portal.cjs
// prototype.html stays the source; this copies it as index.html with the hub
// link removed and the SDK plus portal layer added.
'use strict';
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const src = __dirname, out = path.join(src, 'portal');
const SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>';

function transform(html) {
  const steps = [
    [/<a href="\.\.\/index\.html">← Little Game Lab<\/a>/, '<span class="brand">Spool Sort</span>'],
    [/  <script src="levels\.js" defer><\/script>\n  <script src="core\.js" defer><\/script>\n  <script src="game\.js" defer><\/script>/,
      `  <link rel="stylesheet" href="portal.css">\n  <link rel="preload" as="script" href="levels.js">\n  <link rel="preload" as="script" href="core.js">\n  <link rel="preload" as="script" href="game.js">\n  ${SDK}\n  <script src="portal.js" defer></script>`],
  ];
  for (const [pattern, replacement] of steps) {
    if (!pattern.test(html)) throw new Error(`prototype.html: expected ${pattern} not found`);
    html = html.replace(pattern, replacement);
  }
  if (/\.\.\//.test(html)) throw new Error('prototype.html: still links outside the game folder');
  if (/href="https?:/.test(html)) throw new Error('prototype.html: links out to another site');
  return html;
}

fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), transform(fs.readFileSync(path.join(src, 'prototype.html'), 'utf8')));
for (const file of ['levels.js', 'core.js', 'game.js', 'portal.js', 'style.css', 'portal.css'])
  fs.copyFileSync(path.join(src, file), path.join(out, file));

const zip = path.join(src, 'portal.zip');
fs.rmSync(zip, {force: true});
execFileSync('zip', ['-q', '-X', '-r', zip, '.'], {cwd: out});
const bytes = fs.readdirSync(out).reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`Built ${path.relative(process.cwd(), out)}/ (${(bytes / 1024).toFixed(0)} KB) and ${path.relative(process.cwd(), zip)} (${(fs.statSync(zip).size / 1024).toFixed(0)} KB).`);
