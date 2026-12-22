const assert=require('assert'),P=require('./puzzles.js'),M=require('./core.js');
for(const p of P){
 assert.equal(p.paths.flat().length,p.size*p.size);assert.equal(new Set(p.paths.flat()).size,p.size*p.size);
 for(const r of p.paths)for(let i=1;i<r.length;i++)assert(M.adjacent(r[i-1],r[i],p.size));
 const paths=M.fresh(p);for(let t=0;t<3;t++)for(const c of p.paths[t].slice(1))M.step(p,paths,t,c);
 assert(M.won(p,paths));assert(M.valid(p,paths));
 M.step(p,paths,0,p.paths[0][1]);assert.equal(paths[0].length,2);assert(!M.won(p,paths));
 assert(!M.valid(p,[[999],[],[]]));
 
}
const p=P[0],paths=M.fresh(p),before=JSON.stringify(paths);
M.step(p,paths,0,1);assert.equal(JSON.stringify(paths),before,'Cannot use another endpoint');
M.step(p,paths,0,5);assert.equal(JSON.stringify(paths),before,'Cannot stitch diagonally');
for(const c of p.paths[0].slice(1))M.step(p,paths,0,c);
const full=JSON.stringify(paths);M.step(p,paths,0,14);assert.equal(JSON.stringify(paths),full,'Cannot exceed budget');
console.log('Collision, diagonal, and stitch-budget restrictions verified.');

assert.equal(P.length,365);assert.equal(new Set(P.map(p=>p.id)).size,365);assert.deepStrictEqual(P.slice(0,3),require('./original-patches.cjs'));console.log('All 365 patches: complete coverage, valid routes, saved-state validation and unpicking verified. Original three preserved.');
