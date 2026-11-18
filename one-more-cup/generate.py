import random,json
random.seed(82)
units=[[r*9+c for c in range(9)] for r in range(9)]+[[r*9+c for r in range(9)] for c in range(9)]+[[(br+r)*9+bc+c for r in range(3) for c in range(3)] for br in (0,3,6) for bc in (0,3,6)]
peers=[set(sum([u for u in units if i in u],[]))-{i} for i in range(81)]
def candidates(b,i,edges):
 return [n for n in range(1,10) if all(b[j]!=n for j in peers[i]) and all(not b[j] or abs(n-b[j])>=5 for a,j in edges if a==i)]
def solve(b,edges):
 b=b[:]
 while 0 in b:
  cs={i:candidates(b,i,edges) for i in range(81) if not b[i]}
  if any(not v for v in cs.values()):return False
  step=next(((i,v[0]) for i,v in cs.items() if len(v)==1),None)
  if step is None:
   for u in units:
    for n in range(1,10):
     places=[i for i in u if i in cs and n in cs[i]]
     if len(places)==1:step=(places[0],n);break
    if step:break
  if not step:return False
  b[step[0]]=step[1]
 return b
bank=[]
for k in range(3):
 nums=random.sample(range(1,10),9); rows=[g*3+r for g in random.sample(range(3),3) for r in random.sample(range(3),3)];cols=[g*3+c for g in random.sample(range(3),3) for c in random.sample(range(3),3)]
 sol=[nums[(r*3+r//3+c)%9] for r in rows for c in cols]
 paths=[];used=set()
 for i in random.sample(range(81),81):
  if i in used:continue
  p=[i]
  for _ in range(3):
   a=p[-1];ns=[j for j in range(81) if max(abs(a//9-j//9),abs(a%9-j%9))==1 and j not in used and j not in p and abs(sol[a]-sol[j])>=5]
   if not ns:break
   p.append(random.choice(ns))
  if len(p)>=3:paths.append(p);used.update(p)
  if len(paths)==4:break
 edges=[e for p in paths for a,b in zip(p,p[1:]) for e in ((a,b),(b,a))]
 b=sol[:]
 for i in random.sample(range(81),81):
  old=b[i];b[i]=0
  if not solve(b,edges):b[i]=old
 assert solve(b,edges)==sol
 assert all(abs(sol[a]-sol[j])>=5 for a,j in edges)
 bank.append(dict(givens=b,solution=sol,paths=paths))
 print('Page',k+1,'givens',sum(bool(n) for n in b),'solved by singles')
open('one-more-cup/puzzles.js','w').write('const PUZZLES = '+json.dumps(bank)+';\n')
