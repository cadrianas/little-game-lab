#!/usr/bin/env python3
"""Export original and wide self-contained Firefly pages from one template."""
from pathlib import Path
ROOT=Path(__file__).resolve().parent
template=(ROOT/'prototype.template.html').read_text()
for source,output,wide in [('days.json','prototype.html',False),('wide-days.json','wide.html',True)]:
 data=(ROOT/source).read_text().strip()
 html=template.replace('__FIREFLY_DATA__',data).replace('__GARDEN_CLASS__','wide' if wide else '').replace('__STANDARD_CURRENT__','' if wide else 'aria-current="page"').replace('__WIDE_CURRENT__','aria-current="page"' if wide else '').replace('__STORE__','firefly:wide:v1' if wide else 'firefly:playtest:v2')
 if wide:
  html=html.replace('Firefly — A moonlit logic puzzle','Milo & the Firefly Garden').replace('<h1>Firefly</h1>','<h1>Milo &amp; the Firefly Garden</h1>').replace('<p>A moonlit logic puzzle</p>','<p>A quiet evening walk · 10 × 10</p>')
  html=html.replace('</head>','<link rel="stylesheet" href="milo.css">\n</head>').replace('</body>','<script src="milo.js"></script>\n</body>')
 (ROOT/output).write_text(html)
 print('Wrote '+output)
