"""Build Milo's independent entrypoint; all runtime assets live in this folder."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parent
html=(ROOT/'index.template.html').read_text()
bank=json.loads((ROOT/'gardens.json').read_text());bank['puzzles']+=json.loads((ROOT/'challenges.json').read_text())['puzzles']
html=html.replace('__FIREFLY_DATA__',json.dumps(bank,separators=(',',':'))).replace('__GARDEN_CLASS__','wide').replace('__STORE__','milo:garden:results:v1')
a=html.index('  <nav class="garden-modes"');b=html.index('</nav>',a)+len('</nav>')
html=html[:a]+'''  <div class="difficulty-choice" aria-label="Puzzle difficulty"><button id="gentleGardens" aria-pressed="true">Evening walks · 365</button><button id="hardGardens" aria-pressed="false">Deep woods · 24 challenging</button></div><p id="difficultyDescription" class="difficulty-description"></p><nav class="garden-library" aria-label="Choose an evening walk"><label for="gardenSelect">Your evening walks<select id="gardenSelect"></select></label><span id="collectionProgress"></span></nav>
  <div class="music-controls"><button id="musicToggle" aria-pressed="false">♫ Music off</button><label for="musicVolume">Volume<input id="musicVolume" type="range" min="0" max="100" value="30"></label><span id="musicStatus" role="status" aria-live="polite"></span></div>'''+html[b:]
html=html.replace('Firefly — A moonlit logic puzzle','Milo & the Firefly Garden').replace('<h1>Firefly</h1>','<h1>Milo &amp; the Firefly Garden</h1>').replace('<p>A moonlit logic puzzle</p>','<p>A little light. A quiet evening together.</p>')
html=html.replace('A Little Game Lab prototype · Progress stays on this device','An evening with Milo · Your progress stays on this device')
html=html.replace('</head>','<link rel="stylesheet" href="milo.css"><link rel="stylesheet" href="standalone.css">\n</head>')
html=html.replace('</body>','<script src="milo.js"></script><script src="standalone.js"></script><script src="music.js"></script><script src="celebration.js"></script>\n</body>')
(ROOT/'index.html').write_text(html)
campaign=json.loads((ROOT/'campaign.json').read_text())
assert campaign['version']==1 and len(campaign['puzzleIds'])==365
assert len(set(campaign['puzzleIds']))==365
by_id={p['id']:p for p in bank['puzzles']}
assert all(i in by_id and not by_id[i].get('challengeRating') for i in campaign['puzzleIds'])
app_bank={'version':2,'puzzles':[by_id[i] for i in campaign['puzzleIds']]}
app=html.replace('const DATA='+json.dumps(bank,separators=(',',':'))+';', 'const DATA='+json.dumps(app_bank,separators=(',',':'))+';\nconst CAMPAIGN='+json.dumps(campaign,separators=(',',':'))+';')
a=app.index('  <div class="difficulty-choice"');b=app.index('  <div class="music-controls"',a)
app=app[:a]+'''  <nav class="garden-library" aria-label="Campaign levels"><label for="gardenSelect">Your levels<select id="gardenSelect"></select></label><span id="collectionProgress"></span><button class="action secondary" id="continueCampaign">Continue</button></nav>
'''+app[b:]
app=app.replace('milo:garden:results:v1','milo:campaign:unused-results:v1')
app=app.replace('<body class="wide">','<body class="wide campaign">').replace('</head>','<link rel="stylesheet" href="campaign.css">\n</head>')
app=app.replace('<script src="standalone.js"></script>','')
app=app.replace('  <section class="card">',(ROOT/'app-shell.html').read_text()+'\n  <section class="card" id="campaignPlay" hidden>')
app=app.replace('</body>','<script src="campaign-model.js"></script><script src="campaign.js"></script><script src="campaign-ui.js"></script>\n</body>')
app=app.replace('An evening with Milo · Your progress stays on this device','Progress stays on this device')
(ROOT/'app.html').write_text(app)
print('Built standalone Milo garden and sequential app edition.')
