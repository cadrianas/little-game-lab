'use strict';
// Every animal and garden object, drawn as inline SVG (64 × 64).
(function () {
  const INK = '#2b2622';
  const eyes = (x1, x2, y, r = 3.4, ink = INK) => [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .34}" fill="#fff"/>`).join('');
  const smile = (x, y, w = 4, color = INK) => `<path d="M${x - w} ${y}q${w / 2} ${w * .8} ${w} 0q${w / 2} ${w * .8} ${w} 0" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
  const blush = (x1, x2, y, c = '#e58f7b') => `<g fill="${c}" opacity=".45"><ellipse cx="${x1}" cy="${y}" rx="4" ry="2.6"/><ellipse cx="${x2}" cy="${y}" rx="4" ry="2.6"/></g>`;
  const spikes = (cx, cy, r1, r2, n) => Array.from({length: n * 2}, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r1 : r2; return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; }).join(' ');

  const ANIMALS = {
    pip: {name: 'Pip', kind: 'mouse', tint: '#e9c9b8', draw: `
      <circle cx="16" cy="21" r="12" fill="#9c8a86"/><circle cx="48" cy="21" r="12" fill="#9c8a86"/>
      <circle cx="16" cy="21" r="7.5" fill="#eab3ac"/><circle cx="48" cy="21" r="7.5" fill="#eab3ac"/>
      <path d="M32 18c12 0 19 9 19 19 0 11-10 19-19 19s-19-8-19-19c0-10 7-19 19-19z" fill="#b5a29c"/>
      <ellipse cx="32" cy="47" rx="10" ry="8" fill="#ded0c8"/>
      <path d="M12 43l11 2M12 49l11-1M52 43l-11 2M52 49l-11-1" stroke="#76655f" stroke-width="1.1" stroke-linecap="round"/>
      ${eyes(24, 40, 37)}<ellipse cx="32" cy="44" rx="3.4" ry="2.6" fill="#d9776f"/>${smile(32, 48, 3.6)}`},
    bramble: {name: 'Bramble', kind: 'hedgehog', tint: '#d8c39b', draw: `
      <polygon points="${spikes(32, 31, 22, 29, 17)}" fill="#6a4c3a"/><polygon points="${spikes(32, 33, 17, 23, 15)}" fill="#8a6650"/>
      <circle cx="16" cy="29" r="5" fill="#d9b48d"/><circle cx="48" cy="29" r="5" fill="#d9b48d"/>
      <path d="M32 26c5-4 16 0 16 12 0 11-8 18-16 18s-16-7-16-18c0-12 11-16 16-12z" fill="#efd4ae"/>
      ${blush(21, 43, 45)}${eyes(25, 39, 38)}<ellipse cx="32" cy="44" rx="4" ry="3.2" fill="${INK}"/>${smile(32, 49, 3.6)}`},
    clover: {name: 'Clover', kind: 'rabbit', tint: '#cfe0b4', draw: `
      <path d="M23 29C15 20 13 5 19 3s11 12 10 25zM41 29c8-9 10-24 4-26s-11 12-10 25z" fill="#e8ddce"/>
      <path d="M23 25c-4-6-6-16-3-17s6 8 6 17zM41 25c4-6 6-16 3-17s-6 8-6 17z" fill="#eab5ab"/>
      <path d="M32 24c12 0 18 7 18 16 0 10-8 16-18 16s-18-6-18-16c0-9 6-16 18-16z" fill="#f3ebdf"/>
      ${blush(20, 44, 46)}${eyes(24, 40, 39)}<path d="M29 44h6l-3 3.4z" fill="#d9776f"/>${smile(32, 48.5, 3.6)}
      <path d="M30.4 51h3.2v3.6h-3.2z" fill="#fff" stroke="#c9bdab" stroke-width=".7"/>`},
    juniper: {name: 'Juniper', kind: 'fox', tint: '#f3cf9c', draw: `
      <path d="M11 6l17 14-15 13zM53 6L36 20l15 13z" fill="#c8602c"/><path d="M15 13l9 8-8 7zM49 13l-9 8 8 7z" fill="#4a2f27"/>
      <path d="M32 17c13 0 21 9 21 17 0 6-13 22-21 22S11 40 11 34c0-8 8-17 21-17z" fill="#de7437"/>
      <path d="M11 34c8-2 16 3 21 12 5-9 13-14 21-12 0 6-13 22-21 22S11 40 11 34z" fill="#f8ecdb"/>
      ${eyes(23, 41, 35)}<ellipse cx="32" cy="48" rx="3.8" ry="3" fill="${INK}"/>`},
    olive: {name: 'Olive', kind: 'owl', tint: '#c9cfe6', draw: `
      <path d="M12 9c5 3 9 5 20 5s15-2 20-5c1 8 3 15 3 24 0 14-10 23-23 23S9 47 9 33c0-9 2-16 3-24z" fill="#7f6650"/>
      <path d="M19 47c4-4 22-4 26 0-3 6-8 9-13 9s-10-3-13-9z" fill="#c7ab86"/>
      <path d="M24 50l2 2 2-2M30 53l2 2 2-2M36 50l2 2 2-2" fill="none" stroke="#7f6650" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="22" cy="30" r="11" fill="#f1e3c8"/><circle cx="42" cy="30" r="11" fill="#f1e3c8"/>
      <circle cx="22" cy="30" r="7" fill="#e6a534"/><circle cx="42" cy="30" r="7" fill="#e6a534"/>
      ${eyes(22, 42, 30, 4.4)}<path d="M28 36h8l-4 8z" fill="#d98127"/>`},
    moss: {name: 'Moss', kind: 'frog', tint: '#d7e3a4', draw: `
      <circle cx="19" cy="19" r="10" fill="#6f9d4b"/><circle cx="45" cy="19" r="10" fill="#6f9d4b"/>
      <path d="M32 18c15 0 25 8 25 19 0 12-12 18-25 18S7 49 7 37c0-11 10-19 25-19z" fill="#7fae55"/>
      <path d="M12 43c5 8 35 8 40 0-2 8-10 12-20 12s-18-4-20-12z" fill="#d4e2a0"/>
      <circle cx="19" cy="19" r="6.6" fill="#fbf6e2"/><circle cx="45" cy="19" r="6.6" fill="#fbf6e2"/>${eyes(19, 45, 19, 4)}
      <path d="M13 39c8 7 30 7 38 0" fill="none" stroke="#38562b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="29" cy="32" r="1.1" fill="#38562b"/><circle cx="35" cy="32" r="1.1" fill="#38562b"/>${blush(14, 50, 35)}`},
    biscuit: {name: 'Biscuit', kind: 'squirrel', tint: '#f0cfae', draw: `
      <path d="M50 58c12-6 14-26 5-37-6-7-16-5-16 2 0 5 6 5 7 10 2 9-4 15-4 20z" fill="#a4532d"/><path d="M50 50c6-7 6-18 1-24" fill="none" stroke="#cf8556" stroke-width="3" stroke-linecap="round"/>
      <path d="M12 6l11 14-11 7zM44 6L33 20l11 7z" fill="#a4532d"/><path d="M14 14l6 7-5 3zM42 14l-6 7 5 3z" fill="#e8b48e"/>
      <path d="M28 18c12 0 18 8 18 18 0 11-8 20-18 20s-18-9-18-20c0-10 6-18 18-18z" fill="#c06d3e"/>
      <path d="M28 40c8 0 11 3 11 8 0 5-5 8-11 8s-11-3-11-8c0-5 3-8 11-8z" fill="#f6e2c9"/>
      ${eyes(20, 36, 35)}<ellipse cx="28" cy="43.5" rx="3" ry="2.3" fill="${INK}"/>${smile(28, 47, 3.4)}`},
    soot: {name: 'Soot', kind: 'cat', tint: '#d9d2e6', draw: `
      <path d="M11 5l16 15-16 12zM53 5L37 20l16 12z" fill="#35323d"/><path d="M15 13l8 8-8 6zM49 13l-8 8 8 6z" fill="#8a6470"/>
      <path d="M32 17c13 0 21 8 21 19s-10 20-21 20-21-9-21-20 8-19 21-19z" fill="#403c49"/>
      <path d="M9 42l12 2M9 49l12-2M55 42l-12 2M55 49l-12-2" stroke="#a9a3b5" stroke-width="1.1" stroke-linecap="round"/>
      <ellipse cx="23" cy="35" rx="5.6" ry="5" fill="#d6d667"/><ellipse cx="41" cy="35" rx="5.6" ry="5" fill="#d6d667"/>
      <ellipse cx="23" cy="35" rx="1.9" ry="4.4" fill="#17151c"/><ellipse cx="41" cy="35" rx="1.9" ry="4.4" fill="#17151c"/>
      <path d="M17 30q6-4 12 1M47 30q-6-4-12 1" stroke="#403c49" stroke-width="3" fill="none"/>
      <path d="M29.4 43h5.2L32 46z" fill="#c98491"/>${smile(32, 47, 3.4, '#a9a3b5')}`},
    puddle: {name: 'Puddle', kind: 'duck', tint: '#bfdde2', draw: `
      <path d="M29 9c-2-6 6-8 6-3 4-3 6 2 2 5z" fill="#f4efe2"/>
      <path d="M32 9c13 0 20 10 20 23S43 56 32 56 12 45 12 32 19 9 32 9z" fill="#faf6ea"/>
      <path d="M14 42c6 9 30 9 36 0-3 9-10 14-18 14s-15-5-18-14z" fill="#e4dcc8"/>
      ${eyes(22, 42, 28)}${blush(18, 46, 36)}
      <path d="M32 32c8 0 14 4 14 8s-6 7-14 7-14-3-14-7 6-8 14-8z" fill="#efa02f"/><path d="M19 40c6 3 20 3 26 0" fill="none" stroke="#b86d15" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="29" cy="36" r="1" fill="#b86d15"/><circle cx="35" cy="36" r="1" fill="#b86d15"/>`},
    barley: {name: 'Barley', kind: 'badger', tint: '#d5d3c8', draw: `
      <circle cx="13" cy="20" r="7" fill="#3a383a"/><circle cx="51" cy="20" r="7" fill="#3a383a"/><circle cx="13" cy="20" r="3.4" fill="#efe9dc"/><circle cx="51" cy="20" r="3.4" fill="#efe9dc"/>
      <path d="M32 10c13 0 22 9 22 22 0 12-12 24-22 24S10 44 10 32c0-13 9-22 22-22z" fill="#f3eee2"/>
      <path d="M17 16c6-5 10-5 11-4 1 10 0 25-6 36-6-4-12-10-12-17 0-6 3-12 7-15zM47 16c-6-5-10-5-11-4-1 10 0 25 6 36 6-4 12-10 12-17 0-6-3-12-7-15z" fill="#3a383a"/>
      <g fill="#fff"><circle cx="22" cy="33" r="4.6"/><circle cx="42" cy="33" r="4.6"/></g>${eyes(22, 42, 33, 3.4)}
      <ellipse cx="32" cy="46" rx="4.8" ry="3.6" fill="${INK}"/>${smile(32, 51, 3.4)}`}
  };

  // Garden objects.
  const THINGS = {
    T: '<ellipse cx="32" cy="55" rx="17" ry="4" fill="#0004"/><path d="M28 38h8l2 17H26z" fill="#6e4b34"/><circle cx="21" cy="32" r="14" fill="#33573b"/><circle cx="44" cy="31" r="14" fill="#2c4d35"/><circle cx="32" cy="20" r="15" fill="#416b45"/><circle cx="27" cy="16" r="6" fill="#5a8655"/><circle cx="19" cy="29" r="4" fill="#4b7a4c"/>',
    W: '<rect width="64" height="64" fill="#2f6f8f"/><path d="M8 20q6-5 12 0t12 0M30 36q6-5 12 0t12 0M8 52q6-5 12 0t12 0" fill="none" stroke="#8fc6d6" stroke-width="2.4" stroke-linecap="round" opacity=".75"/><ellipse cx="46" cy="17" rx="8" ry="5" fill="#5d9a5c"/><path d="M46 17l8-3" stroke="#2f6f8f" stroke-width="2"/>',
    C: '<path d="M14 30h16l-3 22H17zM35 34h15l-3 18h-9z" fill="#b5623f"/><path d="M12 26h20v6H12zM33 31h19v5H33z" fill="#cd7a53"/><path d="M22 26c-6-4-6-12 0-16 6 4 6 12 0 16zM42 31c-5-3-5-10 0-13 5 3 5 10 0 13z" fill="#5d8f55"/>',
    B: '<ellipse cx="32" cy="54" rx="24" ry="4" fill="#0003"/><path d="M12 40h4v14h-4zM48 40h4v14h-4z" fill="#7a5337"/><rect x="7" y="35" width="50" height="7" rx="2" fill="#b98654"/><rect x="9" y="17" width="46" height="5" rx="2" fill="#b98654"/><rect x="9" y="25" width="46" height="5" rx="2" fill="#a87546"/><path d="M13 15h4v22h-4zM47 15h4v22h-4z" fill="#8f6240"/>',
    F: '<path d="M16 54V34M32 56V28M48 54V36M24 56V44M41 56V46" stroke="#7fa968" stroke-width="2.6" stroke-linecap="round"/>' + [[16, 30, '#f2b8c6'], [32, 22, '#f6dd8a'], [48, 32, '#c9b5ef'], [24, 42, '#f4efe2'], [41, 44, '#f2b8c6']].map(([x, y, c]) => `<g fill="${c}"><circle cx="${x}" cy="${y - 5}" r="4"/><circle cx="${x + 5}" cy="${y - 1}" r="4"/><circle cx="${x + 3}" cy="${y + 4}" r="4"/><circle cx="${x - 3}" cy="${y + 4}" r="4"/><circle cx="${x - 5}" cy="${y - 1}" r="4"/></g><circle cx="${x}" cy="${y}" r="3" fill="#d7902f"/>`).join(''),
    S: '<ellipse cx="32" cy="50" rx="22" ry="6" fill="#0003"/><path d="M14 28h36v18c2 3 5 4 5 6H9c0-2 3-3 5-6z" fill="#7b5638"/><ellipse cx="32" cy="28" rx="18" ry="8" fill="#d9b582"/><ellipse cx="32" cy="28" rx="11" ry="4.7" fill="none" stroke="#a87b4c" stroke-width="1.7"/><ellipse cx="32" cy="28" rx="4.5" ry="2" fill="none" stroke="#a87b4c" stroke-width="1.6"/>',
    paw: '<ellipse cx="32" cy="42" rx="15" ry="13"/><ellipse cx="12" cy="29" rx="6" ry="8" transform="rotate(-24 12 29)"/><ellipse cx="25" cy="16" rx="6.4" ry="9" transform="rotate(-8 25 16)"/><ellipse cx="40" cy="16" rx="6.4" ry="9" transform="rotate(8 40 16)"/><ellipse cx="52" cy="29" rx="6" ry="8" transform="rotate(24 52 29)"/>'
  };

  const SCENES = {
    hole: '<ellipse cx="32" cy="42" rx="25" ry="13" fill="#8d6646"/><ellipse cx="32" cy="42" rx="18" ry="8.5" fill="#2c1f18"/><path d="M44 31c4-9 9-13 13-12M50 26c-1-4 1-8 4-9" stroke="#7fa968" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="57" cy="17" r="5" fill="#f4efe2"/><circle cx="57" cy="17" r="2" fill="#f0c04c"/><circle cx="12" cy="34" r="4" fill="#8d6646"/>',
    plate: '<circle cx="32" cy="35" r="23" fill="#f2ead9"/><circle cx="32" cy="35" r="15" fill="#ddd2bd"/><g fill="#6b3558"><circle cx="27" cy="33" r="3"/><circle cx="37" cy="39" r="2.2"/><circle cx="34" cy="29" r="1.6"/></g><g fill="#c28e52"><circle cx="30" cy="41" r="2"/><circle cx="40" cy="31" r="1.8"/></g>',
    lantern: '<path d="M22 16c0-12 20-12 20 0" fill="none" stroke="#d8c28c" stroke-width="3"/><path d="M19 16h26l-3 6H22z" fill="#d8c28c"/><path d="M20 22h24v26H20z" fill="#4a5568"/><path d="M20 22h24v26H20zM32 22v26" fill="none" stroke="#d8c28c" stroke-width="2.6"/><path d="M17 48h30v7H17z" fill="#d8c28c"/><path d="M30 34c-4-4 4-5 1-10" stroke="#c9ced6" stroke-width="2" fill="none" stroke-linecap="round"/>',
    teacup: '<ellipse cx="30" cy="51" rx="25" ry="6" fill="#e9dfca"/><path d="M11 26h38c0 15-7 23-19 23S11 41 11 26z" fill="#f7f1e4"/><path d="M48 30c12-3 12 13-3 12" fill="none" stroke="#f7f1e4" stroke-width="4"/><path d="M11 26h38v5H12z" fill="#7fa9c4"/><path d="M54 8l1.6 4.4L60 14l-4.4 1.6L54 20l-1.6-4.4L48 14l4.4-1.6z" fill="#fff7cf"/>',
    peg: '<path d="M2 20q30 9 60 0" stroke="#e9dfca" stroke-width="2.6" fill="none"/><path d="M17 14h7v28h-7zM41 14h7v28h-7z" fill="#d6a869"/><path d="M20.5 26v16M44.5 26v16" stroke="#8a6238" stroke-width="1.8"/><path d="M24 38c8 3 2 9 9 11s3 6 8 8" stroke="#cf4a43" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    seeds: '<path d="M8 34h48v21H8z" fill="#a87546"/><path d="M8 34h48v5H8z" fill="#8b5d36"/><path d="M12 12h14v24H12z" fill="#e58b7a" transform="rotate(-6 19 24)"/><path d="M26 9h13v27H26z" fill="#f2d272"/><path d="M39 13h13v23H39z" fill="#9cc48b" transform="rotate(7 45 24)"/><circle cx="32.500" cy="20" r="4" fill="#d9772f"/><path d="M19 19v8M15.500 23h7" stroke="#fff" stroke-width="2"/>',
    note: '<path d="M6 46h52v9H6z" fill="#a87546"/><path d="M10 40h44v6H10z" fill="#c9965e"/><path d="M26 35V11l19-4v23" fill="none" stroke="#f6dd8a" stroke-width="3.600"/><ellipse cx="21" cy="35" rx="6.500" ry="5" fill="#f6dd8a"/><ellipse cx="40" cy="30" rx="6.500" ry="5" fill="#f6dd8a"/>',
    spoon: '<path d="M4 16h56v40H4z" fill="#b8504a"/><path d="M4 24h56M4 34h56M4 44h56M15 16v40M26 16v40M37 16v40M48 16v40" stroke="#f3e6d2" stroke-width="2.600" opacity=".55"/><g fill="none" stroke="#fff7e6" stroke-width="2" stroke-dasharray="3 3"><ellipse cx="22" cy="28" rx="6" ry="8"/><path d="M24 36l8 16"/></g>',
    honey: '<path d="M16 20h32v30c0 5-3 7-7 7H23c-4 0-7-2-7-7z" fill="#f5e6bd" opacity=".9"/><path d="M16 50h32c0 5-3 7-7 7H23c-4 0-7-2-7-7z" fill="#e2a130"/><path d="M13 11h38v9H13z" fill="#c9776a"/><path d="M21 28h22v14H21z" fill="#fffaf0"/><path d="M32 31l4 2.500v4L32 40l-4-2.500v-4z" fill="#e2a130"/>',
    gift: '<path d="M10 28h44v28H10z" fill="#d8b98a"/><path d="M7 19h50v11H7z" fill="#e8cda2"/><path d="M28 19h8v37h-8z" fill="#5b8fc4"/><path d="M32 19C20 20 14 8 22 6s10 8 10 13c0-5 2-15 10-13s2 14-10 13z" fill="none" stroke="#5b8fc4" stroke-width="4"/>'
  };

  const svg = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${inner}</svg>`;
  window.MysteryArt = {ANIMALS, THINGS, SCENES, svg,
    face: (id, cls = '') => svg(`<circle cx="32" cy="32" r="31.500" fill="${ANIMALS[id].tint}"/><g transform="translate(6.400 6) scale(.8)">${ANIMALS[id].draw}</g>`, `face ${cls}`)};
})();
