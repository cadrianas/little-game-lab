'use strict';
const Mend={
 adjacent(a,b,n){return Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)===1;},
 fresh(p){return p.paths.map(route=>[route[0]]);},
 complete(p,paths,t){const r=paths[t],spec=p.paths[t];return r.length===spec.length&&r[0]===spec[0]&&r.at(-1)===spec.at(-1);},
 won(p,paths){return p.paths.every((_,t)=>this.complete(p,paths,t))&&new Set(paths.flat()).size===p.size*p.size;},
 step(p,paths,t,cell){
  const route=paths[t],spec=p.paths[t];
  const old=route.indexOf(cell);
  if(old>=0){if(old===route.length-1)return '';route.splice(old+1);return 'Unpicked. There’s always room to try another way.';}
  if(!this.adjacent(route.at(-1),cell,p.size))return 'Move to a neighbouring hole, one stitch at a time.';
  if(paths.some((r,j)=>j!==t&&r.includes(cell))||p.paths.some((r,j)=>j!==t&&(r[0]===cell||r.at(-1)===cell)))return 'Another thread belongs here. Try a different hole.';
  if(route.length>=spec.length)return 'All your stitches are used. Follow the thread back to unpick.';
  if(route.at(-1)===spec.at(-1))return 'This thread has reached its end. Unpick to change its route.';
  if(cell===spec.at(-1)&&route.length+1!==spec.length)return 'A little thread remains. Take a longer route to its matching end.';
  route.push(cell);return this.complete(p,paths,t)?'One thread tucked in. Nicely done.':'One stitch at a time.';
 },
 valid(p,paths){
  if(!Array.isArray(paths)||paths.length!==3)return false;
  const trial=this.fresh(p);
  for(let t=0;t<3;t++){
   if(!Array.isArray(paths[t])||paths[t][0]!==p.paths[t][0])return false;
   for(const c of paths[t].slice(1)){if(!Number.isInteger(c)||c<0||c>=p.size*p.size)return false;const before=trial[t].length;this.step(p,trial,t,c);if(trial[t].length!==before+1)return false;}
  }
  return true;
 }
};
if(typeof module!=='undefined')module.exports=Mend;
