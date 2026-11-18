const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(require('path').join(__dirname,'game.js'),'utf8');
for(const mode of ['morning','greenhouse']) for(const date of ['2026-09-11','2026-09-12','2027-09-10']){
 const elements={}; const el=()=>({children:[],classList:{toggle(){}},style:{},dataset:{},setAttribute(k,v){this[k]=v},append(c){this.children.push(c)},prepend(){},after(){},addEventListener(){},focus(){},closest(){return false}});
 const get=id=>elements[id] ||= el();const store={};
 const context={console,Math,Array,JSON,Number,String,URL,URLSearchParams,document:{body:{dataset:{mode}},querySelector:get,querySelectorAll:()=>[],getElementById:get,createElement:el,addEventListener(){}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},window:{location:{search:'?date='+date,href:'http://localhost/prototype.html?date='+date,assign(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},confirm:()=>true}};
 vm.createContext(context);for(const file of ['puzzles.js','calendar.js'])vm.runInContext(fs.readFileSync(require('path').join(__dirname,file),'utf8'),context);vm.runInContext(source,context);
 const run=s=>vm.runInContext(s,context);
 assert.equal(get('board').children.length,mode==='greenhouse'?81:36);
 assert.equal(run('puzzleDate'),date);assert.equal(run('KEY'),(mode==='greenhouse'?'little-sudoku-greenhouse-v1':'little-sudoku-garden-v1')+(date==='2026-09-11'?'':':'+date));
 const size=run('SIZE'), given=run('[...GIVEN]'), solution=run('[...SOLUTION]');
 let board=[...given],solutions=0;
 const cand=(b,i)=>run(`candidates(${JSON.stringify(b)},${i})`);
 function search(b){if(solutions>1)return;const i=b.indexOf(0);if(i<0){solutions++;return;}for(const n of cand(b,i)){b[i]=n;search(b);b[i]=0;}}
 search([...board]);assert.equal(solutions,1);
 let steps=0;while(board.includes(0)){const i=board.findIndex((v,i)=>!v&&cand(board,i).length===1);assert(i>=0,'No single-candidate step');board[i]=cand(board,i)[0];steps++;}assert.equal(board.join(),solution.join());
 const first=given.indexOf(0);run(`select(${first});pencil=true;enter(2)`);assert.equal(run(`notes[${first}][0]`),2);run('undo();pencil=false');assert.equal(run(`notes[${first}].length`),0);
 for(let i=0;i<given.length;i++)if(!given[i])run(`select(${i});enter(${solution[i]})`);
 assert.equal(run('completed().filter(Boolean).length'),size);assert.match(get('message').textContent,/full bloom/);
 run('undo()');assert.equal(run('completed().filter(Boolean).length'),size-1);
 get('restart').onclick();assert.equal(run('values.join()'),given.join());
 console.log(`${mode} ${date}: ${solutions} solution, ${steps} single-candidate steps; pencil, undo, completion, restart, and storage verified.`);
}
