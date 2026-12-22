const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const ctx={};vm.createContext(ctx);for(const f of ['puzzles.js','calendar.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
const bank=vm.runInContext('GARDEN_PUZZLES',ctx);
for(const [mode,n,h] of [['morning',6,2],['greenhouse',9,3]]){
 assert.equal(bank[mode].length,365);const masks=new Set();let min=n*n,max=0;
 const units=[];
 for(let r=0;r<n;r++)units.push(Array.from({length:n},(_,c)=>r*n+c));
 for(let c=0;c<n;c++)units.push(Array.from({length:n},(_,r)=>r*n+c));
 for(let r=0;r<n;r+=h)for(let c=0;c<n;c+=3)units.push(Array.from({length:n},(_,i)=>(r+Math.floor(i/3))*n+c+i%3));
 const peers=Array.from({length:n*n},(_,i)=>[...new Set(units.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
 const cand=(b,i)=>Array.from({length:n},(_,v)=>v+1).filter(v=>peers[i].every(j=>b[j]!==v));
 for(const [day,p] of bank[mode].entries()){
  assert.equal(p.givens.length,n*n);assert.equal(p.solution.length,n*n);
  assert(new RegExp(`^[0-${n}]+$`).test(p.givens));assert(new RegExp(`^[1-${n}]+$`).test(p.solution));
  const g=p.givens.split('').map(Number),s=p.solution.split('').map(Number);
  for(const u of units)assert.equal(new Set(u.map(i=>s[i])).size,n);
  assert(g.every((v,i)=>!v||v===s[i]));
  const mask=p.givens.replace(/[1-9]/g,'x');assert(!masks.has(mask));masks.add(mask);
  const b=[...g];let steps=0;
  while(b.includes(0)){const i=b.findIndex((v,i)=>!v&&cand(b,i).length===1);assert(i>=0,`${mode} ${day+1} requires more than singles`);b[i]=cand(b,i)[0];steps++;}
  assert.equal(b.join(''),p.solution);
  let count=0;function solve(b){if(count>1)return;let best=-1,options=[];for(let i=0;i<b.length;i++)if(!b[i]){const c=cand(b,i);if(!c.length)return;if(best<0||c.length<options.length){best=i;options=c;}if(c.length===1)break;}if(best<0){count++;return;}for(const v of options){b[best]=v;solve(b);b[best]=0;}}
  solve([...g]);assert.equal(count,1,`${mode} ${day+1} not unique`);
  const clues=n*n-steps;min=Math.min(min,clues);max=Math.max(max,clues);
 }
 console.log(`${mode}: all 365 valid, distinct clue layouts, unique solutions, singles-only; ${min}–${max} clues.`);
}
const run=s=>vm.runInContext(s,ctx);
for(let i=0;i<365;i++)assert.equal(run(`GARDEN_CALENDAR.indexFor(GARDEN_CALENDAR.dateFor(${i}))`),i);
for(const invalid of ['2026-02-30','bad','2026-09-10','2027-09-11',''])assert.equal(run(`GARDEN_CALENDAR.indexFor(${JSON.stringify(invalid)})`),-1);
for(const date of ['2026-11-01','2027-03-14'])assert.equal(run(`GARDEN_CALENDAR.dateFor(GARDEN_CALENDAR.todayIndex(new Date('${date}T12:00:00')))`),date);
assert.equal(run("GARDEN_CALENDAR.todayIndex(new Date('2030-01-01T12:00:00'))"),364);
console.log('Calendar: all dates round-trip, bounds and daylight-saving dates verified.');
