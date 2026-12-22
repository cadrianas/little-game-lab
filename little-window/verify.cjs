const fs=require('fs'),vm=require('vm'),assert=require('assert');
class El{constructor(){this.children=[];this.textContent='';this.dataset={};this.className=''}append(e){this.children.push(e)}replaceChildren(){this.children=[]}setAttribute(){}focus(){}}
const els={};const ctx=vm.createContext({document:{getElementById:id=>els[id]??=new El(),createElement:()=>new El(),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},console});
vm.runInContext(fs.readFileSync(__dirname+'/puzzle.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8'),ctx);
vm.runInContext(`
for(const u of units)if(new Set(u.map(i=>PUZZLE.solution[i])).size!==9)throw Error('Bad solution');
let steps=0;
while(!complete()&&steps<200){$('hint').onclick();let msg=$('message').textContent,m=msg.match(/can be (\\d)/);if(m){setMode('number');enter(+m[1])}else if(msg.includes('must be ink'))mark(1);else if(msg.includes('must be paper'))mark(0);else throw Error('Hint stalled: '+msg);steps++}
if(!complete())throw Error('Not complete');
console.log('Full hint walkthrough passed:',steps,'deductions; unique sudoku and picture.');
$('reveal').onclick();if(!picture)throw Error('Reveal failed');
$('undo').onclick();if(complete())throw Error('Undo failed');
console.log('Completion, reveal, undo passed.');
selected=PUZZLE.givens.findIndex(v=>!v);setMode('number');enter(PUZZLE.solution[selected]===9?1:PUZZLE.solution[selected]+1);
if(!$('board').children[selected].className.includes('mistake')||!$('message').textContent.includes('not correct'))throw Error('Missing mistake feedback');
enter(PUZZLE.solution[selected]);if($('board').children[selected].className.includes('mistake'))throw Error('Mistake not cleared');
if(!$('board').children[selected].className.includes('entered'))throw Error('Missing entered style');
console.log('Incorrect entry feedback and correction passed.');
`,ctx);
