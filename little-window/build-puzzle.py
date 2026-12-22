import json
solution=list(map(int,'534678912672195348198342567859761423426853791713924856961537284287419635345286179'))
givens=list(map(int,'530070000600195000098000060800060003400803001700020006060000280000419005000080079'))
picture=['000000000','001010000','000101000','011111100','011111110','011111010','001111100','000000000','011111110']
mask=[int(v) for r in picture for v in r]
def sums(v,m):
 out=[];s=0
 for n,on in zip(v,m):
  if on:s+=n
  elif s:out.append(s);s=0
 if s:out.append(s)
 return out
lines=[[r*9+c for c in range(9)] for r in range(9)]+[[r*9+c for r in range(9)] for c in range(9)]
clues=[sums([solution[i] for i in line],[mask[i] for i in line]) for line in lines]
patterns=[]
for line,clue in zip(lines,clues):
 patterns.append([[(b>>k)&1 for k in range(9)] for b in range(512) if sums([solution[i] for i in line],[(b>>k)&1 for k in range(9)])==clue])
known=[-1]*81
while True:
 before=known[:]
 for line,ps in zip(lines,patterns):
  opts=[p for p in ps if all(known[i]<0 or known[i]==p[k] for k,i in enumerate(line))]
  assert opts
  for k,i in enumerate(line):
   if len({p[k] for p in opts})==1:known[i]=opts[0][k]
 if known==before:break
assert known==mask,'Picture not deducible'
open('little-window/puzzle.js','w').write('const PUZZLE = '+json.dumps(dict(solution=solution,givens=givens,mask=mask,clues=clues))+';\n')
print('Picture verified: all 81 ink/paper cells follow from line deductions after digits are solved.')
