'use strict';
// Keep the actual garden (and its live blooms) next to the board at every width.
const gardenView = document.querySelector('.garden-view');
const compactGarden = window.matchMedia('(max-width: 760px)');
function placeGarden() {
  if (compactGarden.matches) document.getElementById('title').after(gardenView);
  else document.querySelector('.garden').prepend(gardenView);
}
compactGarden.addEventListener('change', placeGarden);
placeGarden();
const greenhouse = document.body.dataset.mode === 'greenhouse';
const SIZE = greenhouse ? 9 : 6;
const BOX_HEIGHT = greenhouse ? 3 : 2;
const DIGITS = Array.from({length:SIZE},(_,i)=>i+1);
const mode = greenhouse ? 'greenhouse' : 'morning';
const requestedDay = GARDEN_CALENDAR.indexFor(new URLSearchParams(window.location.search).get('date'));
const dayIndex = requestedDay >= 0 ? requestedDay : GARDEN_CALENDAR.todayIndex(new Date());
const puzzleDate = GARDEN_CALENDAR.dateFor(dayIndex);
const puzzle = GARDEN_PUZZLES[mode][dayIndex];
const SOLUTION = puzzle.solution.split('').map(Number);
const GIVEN = puzzle.givens.split('').map(Number);
// Day one retains the prototype key and exact puzzle to preserve existing progress.
const legacyKey = greenhouse ? 'little-sudoku-greenhouse-v1' : 'little-sudoku-garden-v1';
const KEY = dayIndex === 0 ? legacyKey : `${legacyKey}:${puzzleDate}`;
const unit = greenhouse ? 'boxes' : 'rows';
const group = i => greenhouse ? Math.floor(Math.floor(i/SIZE)/3)*3+Math.floor(i%SIZE/3) : Math.floor(i/SIZE);
const $ = id => document.getElementById(id);
const peers = (a,b) => Math.floor(a/SIZE)===Math.floor(b/SIZE)||a%SIZE===b%SIZE||(Math.floor(a/(SIZE*BOX_HEIGHT))===Math.floor(b/(SIZE*BOX_HEIGHT))&&Math.floor(a%SIZE/3)===Math.floor(b%SIZE/3));
const candidates = (values,i) => DIGITS.filter(n=>!values.some((v,j)=>v===n&&peers(i,j)));
let values=[...GIVEN], notes=Array.from({length:SIZE*SIZE},()=>[]), selected=GIVEN.indexOf(0), pencil=false, history=[], sound=false, audio;
let storageOK=true, adMuted=false;
// Optional web-portal layer (portal.js). Absent in the Little Game Lab build.
const portal = window.GardenPortal || null;
const store = () => (portal && portal.storage) || window.localStorage;
try{const data=JSON.parse(store().getItem(KEY));if(data&&Array.isArray(data.values)&&data.values.length===SIZE*SIZE&&data.values.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=SIZE&&(!GIVEN[i]||n===GIVEN[i]))){values=data.values;if(Array.isArray(data.notes)&&data.notes.length===SIZE*SIZE&&data.notes.every(ns=>Array.isArray(ns)&&ns.every(n=>Number.isInteger(n)&&n>=1&&n<=SIZE)))notes=data.notes;}}catch{storageOK=false;}
function save(){try{store().setItem(KEY,JSON.stringify({values,notes}));}catch{storageOK=false;}$('save-status').textContent=storageOK?'Saved here as you go.':'Saving unavailable in this browser.';}
function say(text){$('message').textContent=text;}
function snapshot(){history.push({values:[...values],notes:notes.map(n=>[...n])});if(history.length>100)history.shift();}
function chime(){if(!sound||adMuted)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();[523.25,659.25,783.99].forEach((frequency,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.13;o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1);});}catch{sound=false;$('sound').textContent='Sound unavailable';$('sound').setAttribute('aria-pressed','false');}}
function completed(){return DIGITS.map((_,g)=>values.every((n,i)=>group(i)!==g||n===SOLUTION[i]));}
function render(){
  const groups=completed(),count=groups.filter(Boolean).length;
  [...$('board').children].forEach((cell,i)=>{
    cell.className='cell'+(GIVEN[i]?' given':'')+(peers(i,selected)?' peer':'')+(values[selected]&&values[i]===values[selected]?' same':'')+(groups[group(i)]?' complete':'')+(i===selected?' selected':'');
    cell.tabIndex=i===selected?0:-1;
    cell.setAttribute('aria-label',`Row ${Math.floor(i/SIZE)+1}, column ${i%SIZE+1}, ${values[i]||'empty'}${GIVEN[i]?', given':''}${notes[i].length?', notes '+notes[i].join(', '):''}`);
    cell.setAttribute('aria-pressed',String(i===selected));
    cell.innerHTML=values[i]?String(values[i]):notes[i].length?'<span class="pencil-grid" aria-hidden="true">'+DIGITS.map(n=>`<span>${notes[i].includes(n)?n:'·'}</span>`).join('')+'</span>':'';
  });
  $('notes').setAttribute('aria-pressed',String(pencil));
  $('undo').disabled=!history.length;
  $('next-garden').hidden=count!==SIZE||dayIndex===GARDEN_PUZZLES.days-1;
  $('hint').disabled=count===SIZE;
  $('progress').textContent=greenhouse?`${count} of 9 plants in bloom`:`${count} of 6 rows in bloom`;
  $('progress-fill').style.width=`${count/SIZE*100}%`;
  document.querySelector('[role=progressbar]').setAttribute('aria-valuenow',String(count));
  $('art').style.filter=greenhouse?'none':`saturate(${.5+count/12})`;
  [...$('blooms').children].forEach((b,i)=>{
    b.classList.toggle('bloomed',groups[i]);
    if(greenhouse)b.textContent=groups[i]?['🌼','🌸','🌷','🌺','🌻','🌼','🌷','🌸','🌺'][i]:'🌿';
  });
  $('season').textContent=count===SIZE?'A GARDEN, GROWN':greenhouse?'RAIN ON THE GLASS':count?'COMING INTO BLOOM':'THE FIRST SEEDS';
  $('garden-title').innerHTML=count===SIZE?'Look what<br>you’ve grown.':greenhouse?'Stay a little.<br>The rain can wait.':count?'A little lovelier,<br>one row at a time.':'Good things<br>take a little time.';
  $('garden-text').textContent=count===SIZE?'Every number has found its place. Stay a while and enjoy your garden.':greenhouse?'Nine little pots. Each completed 3 × 3 box brings one into bloom. Pick whichever corner feels inviting.':'Each completed row brings a little more life to your garden.';
}
function select(i,focus=false){selected=i;render();if(focus)$('board').children[i].focus();}
function enter(n){if(GIVEN[selected]){say('That number is already planted. Choose an empty square.');return;}const before=completed().filter(Boolean).length;snapshot();if(pencil&&n){if(values[selected]){history.pop();say('Erase this number before adding pencil notes.');return;}notes[selected]=notes[selected].includes(n)?notes[selected].filter(x=>x!==n):[...notes[selected],n].sort();say('A possibility, pencilled in.');}else{values[selected]=n;notes[selected]=[];if(n)notes.forEach((ns,i)=>{if(peers(i,selected))notes[i]=ns.filter(v=>v!==n);});say(n?'Take your time. Your garden is growing.':'A little space to try again.');}const after=completed().filter(Boolean).length;if(after>before){chime();if(after===SIZE&&portal)portal.complete();say(after===SIZE?'Your garden is in full bloom. Beautifully tended.':(greenhouse?'A box is complete. A new flower opens on the potting bench.':'A row is complete. A little more of your garden is in bloom.'));}render();save();}
function hint(){const wrong=values.findIndex((v,i)=>v&&v!==SOLUTION[i]);if(wrong!==-1){select(wrong,true);say(`Let’s revisit row ${Math.floor(wrong/SIZE)+1}, column ${wrong%SIZE+1}. This number doesn’t fit the finished puzzle. Erase it and try again.`);return;}const i=values.findIndex((v,i)=>!v&&candidates(values,i).length===1);if(i!==-1){select(i,true);say(`Row ${Math.floor(i/SIZE)+1}, column ${i%SIZE+1}: look at its row, column, and box. Only ${candidates(values,i)[0]} can fit here.`);}else say(values.every(Boolean)?'Your garden is complete. Take a moment to enjoy it.':'Try pencilling in the possible numbers for an empty square.');}
GIVEN.forEach((_,i)=>{const cell=document.createElement('button');cell.className='cell';cell.addEventListener('click',()=>select(i));$('board').append(cell);});
DIGITS.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label',`Enter ${n}`);b.onclick=()=>enter(n);$('numbers').append(b);});
(greenhouse?Array(9).fill('🌿'):['🌼','🌸','🌷','🌻','🌺','🌼']).forEach(f=>{const s=document.createElement('span');s.textContent=f;$('blooms').append(s);});
$('notes').onclick=()=>{pencil=!pencil;render();say(pencil?'Pencil is on. Mark the numbers that might fit.':'Pencil is off. Plant a number.');};
$('erase').onclick=()=>enter(0);
function undo(){if(!history.length)return;const s=history.pop();values=s.values;notes=s.notes;render();save();say('One step back. There’s plenty of time.');}
$('undo').onclick=undo;$('hint').onclick=()=>portal?portal.hint(hint):hint();
let rainNode=null, rainGain=null;
function setRain(on){
  if(!greenhouse)return;
  if(!on){if(rainNode){rainNode.stop();rainNode.disconnect();rainNode=null;rainGain.disconnect();}return;}
  try{
    audio ||= new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),data=buffer.getChannelData(0);
    let last=0;for(let i=0;i<data.length;i++){last=(last+.025*(Math.random()*2-1))/1.025;data[i]=last*5;}
    rainNode=audio.createBufferSource();rainNode.buffer=buffer;rainNode.loop=true;
    rainGain=audio.createGain();rainGain.gain.value=.16;rainNode.connect(rainGain);rainGain.connect(audio.destination);rainNode.start();
  }catch{sound=false;updateSound();say('Rain audio is unavailable in this browser. You can still enjoy the quiet.');}
}
function updateSound(){$('sound').textContent=greenhouse?(sound?'Rain on':'Rain off'):(sound?'Sound on':'Sound off');$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;updateSound();if(greenhouse)setRain(sound&&!adMuted);else if(sound)chime();};
document.addEventListener('visibilitychange',()=>{if(greenhouse)setRain(sound&&!adMuted&&!document.hidden);});
window.addEventListener('pagehide',()=>setRain(false));
window.addEventListener('pageshow',()=>{if(greenhouse&&sound&&!adMuted&&!rainNode)setRain(true);});
// Portals mute the game while an ad plays or when the player mutes the site.
function setMuted(on){adMuted=on;if(greenhouse)setRain(sound&&!on&&!document.hidden);}
$('restart').onclick=()=>{if(!window.confirm('Start this garden again? Your current numbers and notes will be cleared.'))return;snapshot();values=[...GIVEN];notes=Array.from({length:SIZE*SIZE},()=>[]);select(GIVEN.indexOf(0));save();say('A fresh start, in the same little garden.');};
document.addEventListener('keydown',e=>{if(e.target.closest('summary,a')||e.altKey)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();return;}if(e.ctrlKey||e.metaKey)return;if(/^[1-9]$/.test(e.key)&&+e.key<=SIZE){e.preventDefault();enter(+e.key);}else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();enter(0);}else if(e.key.toLowerCase()==='p'){$('notes').click();}else if(e.target.closest('#board')&&e.key.startsWith('Arrow')){const r=Math.floor(selected/SIZE),c=selected%SIZE;const next={ArrowLeft:r*SIZE+Math.max(0,c-1),ArrowRight:r*SIZE+Math.min(SIZE-1,c+1),ArrowUp:Math.max(0,r-1)*SIZE+c,ArrowDown:Math.min(SIZE-1,r+1)*SIZE+c}[e.key];if(next!==undefined){e.preventDefault();select(next,true);}}});
render();save();if(completed().every(Boolean))say('Welcome back. Your garden is in full bloom.');

const dayPicker = $('puzzle-date');
dayPicker.min = GARDEN_CALENDAR.dateFor(0);
dayPicker.max = GARDEN_CALENDAR.dateFor(GARDEN_PUZZLES.days-1);
dayPicker.value = puzzleDate;
$('day-number').textContent = `Garden ${dayIndex+1} of ${GARDEN_PUZZLES.days}`;
function openDay(index) {
  if(index<0||index>=GARDEN_PUZZLES.days)return;
  save();
  const url = new URL(window.location.href);
  url.searchParams.set('date',GARDEN_CALENDAR.dateFor(index));
  window.location.assign(url.href);
}
dayPicker.addEventListener('change',()=>{
  const index=GARDEN_CALENDAR.indexFor(dayPicker.value);
  if(index<0){dayPicker.value=puzzleDate;say('Choose a date within this year of gardens.');return;}
  openDay(index);
});
$('previous-day').disabled=dayIndex===0;
$('next-day').disabled=dayIndex===GARDEN_PUZZLES.days-1;
$('previous-day').onclick=()=>openDay(dayIndex-1);
$('next-day').onclick=()=>openDay(dayIndex+1);
$('today').onclick=()=>openDay(GARDEN_CALENDAR.todayIndex(new Date()));
$('next-garden').onclick=()=>{const go=()=>openDay(dayIndex+1);if(portal)portal.next(go);else go();};
if(portal)portal.attach({key:KEY,say,setMuted,complete:completed().every(Boolean)});
document.querySelectorAll('.places a').forEach(link=>{
  const url=new URL(link.href,window.location.href);url.searchParams.set('date',puzzleDate);link.href=url.href;
});
