"""Generate six reproducible 10×10 Firefly gardens, preserving the original bank."""
import json
from pathlib import Path
from generate import make_puzzle
ROOT=Path(__file__).resolve().parent
specs=[(10,51001,'Lantern Meadow','Wide garden'),(10,51002,'Willow Reach','Wide garden'),(10,51003,'Moonlit Orchard','Wide garden'),(10,51004,'Silver Marsh','Wide garden'),(10,51005,'Quiet Clearing','Wide garden'),(10,51006,'Beyond the Ferns','Wide garden')]
if __name__=='__main__':
 puzzles=[]
 for spec in specs:
  p=make_puzzle(*spec);puzzles.append(p);print(f"{p['name']}: {p['baseSolutions']} base candidates, {len(p['flowers'])} flowers",flush=True)
 (ROOT/'wide-days.json').write_text(json.dumps({'version':2,'puzzles':puzzles},indent=2)+'\n')
