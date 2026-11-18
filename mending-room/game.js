'use strict';
const $=id=>document.getElementById(id), colors=['#984f64','#537a72','#9c732d'],names=['Rose','Juniper','Honey'];
const KEY='mending-room-v1';let saved={patches:{},done:[],finished:{}},index=0,selected=0,paths=[],history=[],dragging=false,lastCell=-1,sound=false,audio;
try{const data=JSON.parse(localStorage.getItem(KEY));if(data&&typeof data.patches==='object'&&data.patches&&Array.isArray(data.done))saved={patches:data.patches,finished:data.finished&&typeof data.finished==='object'?data.finished:{},done:data.done.filter(id=>PATCHES.some(p=>p.id===id))};}catch{}
const patch=()=>PATCHES[index];
function say(s){$('message').textContent=s;}
function save(){saved.patches[patch().id]=paths.map(r=>[...r]);try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{$('saved').textContent='Saving isn’t available in this browser. You can still keep stitching.';}}
function stitchSound(finished=false){if(!sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='sine';o.frequency.setValueAtTime(finished?660:360,t);o.frequency.exponentialRampToValueAtTime(finished?440:180,t+.15);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.3);}catch{sound=false;$('sound').textContent='Sound unavailable';$('sound').setAttribute('aria-pressed','false');}}
function render(){
 for(const q of PATCHES){const r=saved.patches[q.id];if(saved.done.includes(q.id)&&!saved.finished[q.id]&&Mend.valid(q,r)&&Mend.won(q,r))saved.finished[q.id]=r.map(route=>[...route]);}
 const p=patch(),won=Mend.won(p,paths);$('patch-title').textContent=p.name;$('patch-count').textContent=`Patch ${index+1} / ${PATCHES.length}`;$('story').textContent=p.story;
 [...$('spools').children].forEach((b,t)=>{const used=paths[t].length-1,total=p.paths[t].length-1,complete=Mend.complete(p,paths,t);b.setAttribute('aria-pressed',String(t===selected));b.innerHTML=`<span class="letter">${'ABC'[t]}</span><span class="name">${names[t]}<small>${total} stitches long</small></span><span class="remaining">${complete?'✓ tucked in':`${used} / ${total}`}</span>`;b.setAttribute('aria-label',`Thread ${'ABC'[t]}, ${names[t]}, ${used} of ${total} stitches${complete?', complete':''}`);});
 [...$('holes').children].forEach((b,i)=>{const owner=paths.findIndex(r=>r.includes(i)),end=p.paths.findIndex(r=>r[0]===i||r.at(-1)===i),t=end>=0?end:owner;b.style.setProperty('--thread',colors[t>=0?t:selected]);b.className=(owner>=0?'visited ':'')+(i===paths[selected].at(-1)?'tip':'');b.innerHTML=end>=0?`<span class="end ${p.paths[end][0]===i?'start':''}">${'ABC'[end]}</span>`:'<span class="dot"></span>';b.setAttribute('aria-label',`Row ${Math.floor(i/p.size)+1}, column ${i%p.size+1}${end>=0?`, thread ${'ABC'[end]} ${p.paths[end][0]===i?'start':'end'}`:owner>=0?`, stitched with ${'ABC'[owner]}`:', worn hole'}`);});
 const xy=i=>`${35+(i%p.size+.5)*430/p.size},${35+(Math.floor(i/p.size)+.5)*430/p.size}`;
 $('threads').innerHTML=paths.map((r,t)=>`<polyline class="thread-shadow" points="${r.map(xy).join(' ')}" stroke="#493126" transform="translate(1 2)"/><polyline class="thread-line" points="${r.map(xy).join(' ')}" stroke="${colors[t]}"/><polyline class="thread-highlight" points="${r.map(xy).join(' ')}"/>`).join('');
 $('undo').disabled=!history.length;$('unpick').disabled=paths[selected].length===1;$('next').hidden=!won||index===PATCHES.length-1;
 [...$('quilt').children].forEach(b=>{const i=+b.dataset.patch;const done=saved.done.includes(PATCHES[i].id);b.className=done?'done':'';b.setAttribute('aria-current',String(index===i));const q=PATCHES[i],routes=saved.finished[q.id];b.innerHTML=(done&&Mend.valid(q,routes)?`<svg viewBox="0 0 100 100" aria-hidden="true">${routes.map((r,t)=>`<polyline fill="none" stroke="${colors[t]}" stroke-width="3" stroke-linecap="round" points="${r.map(c=>`${10+(c%q.size+.5)*80/q.size},${10+(Math.floor(c/q.size)+.5)*80/q.size}`).join(' ')}"/>`).join('')}</svg>`:'')+`<span>${done?'✓ ':''}Patch ${i+1}</span>`;});$('quilt-count').textContent=`${saved.done.length} / ${PATCHES.length} mended`;
}
function move(cell){
 const before=JSON.stringify(paths),message=Mend.step(patch(),paths,selected,cell);
 if(before!==JSON.stringify(paths)){history.push({paths:JSON.parse(before),selected});if(history.length>150)history.shift();if(Mend.won(patch(),paths)){if(!saved.done.includes(patch().id))saved.done.push(patch().id);saved.finished[patch().id]=paths.map(r=>[...r]);say(saved.done.length===PATCHES.length?'A year of little repairs, a quilt to keep. Stay as long as you like.':'Mended, and made yours. This patch is part of your quilt now.');stitchSound(true);}else{say(message);stitchSound();}save();render();}else if(message)say(message);
}
function choose(t){selected=t;render();say(`Follow ${names[t].toLowerCase()} from its filled ${'ABC'[t]} to its outlined ${'ABC'[t]}.`);}
function load(i){if(!Number.isInteger(i)||i<0||i>=PATCHES.length)return;index=i;buildQuilt();$('patch-select').value=String(i);$('previous-patch').disabled=i===0;$('following-patch').disabled=i===PATCHES.length-1;selected=0;history=[];const p=patch();paths=Mend.valid(p,saved.patches[p.id])?saved.patches[p.id].map(r=>[...r]):Mend.fresh(p);$('holes').innerHTML='';$('holes').style.setProperty('--size',p.size);$('threads').setAttribute('viewBox','0 0 500 500');for(let cell=0;cell<p.size*p.size;cell++){const b=document.createElement('button');b.dataset.cell=cell;b.type='button';b.addEventListener('click',e=>{if(e.detail===0){const start=p.paths.findIndex(r=>r[0]===cell);if(start>=0&&start!==selected)choose(start);else move(cell);}});b.addEventListener('keydown',e=>{const r=Math.floor(cell/p.size),c=cell%p.size,next={ArrowLeft:r*p.size+Math.max(0,c-1),ArrowRight:r*p.size+Math.min(p.size-1,c+1),ArrowUp:Math.max(0,r-1)*p.size+c,ArrowDown:Math.min(p.size-1,r+1)*p.size+c}[e.key];if(next!==undefined){e.preventDefault();$('holes').children[next].focus();}});$('holes').append(b);}render();say(Mend.won(p,paths)?'A familiar patch, beautifully mended.':'Choose a thread, then stitch through neighbouring holes.');}
for(let t=0;t<3;t++){const b=document.createElement('button');b.className='spool';b.style.setProperty('--thread',colors[t]);b.onclick=()=>choose(t);$('spools').append(b);}
function buildQuilt(){
 $('quilt').innerHTML='';
 const nearby=[index-1,index,index+1].filter(i=>i>=0&&i<PATCHES.length);
 const recent=saved.done.slice(-3).map(id=>PATCHES.findIndex(p=>p.id===id));
 for(const i of [...new Set([...recent,...nearby])].sort((a,b)=>a-b)){
  const b=document.createElement('button');b.dataset.patch=i;b.onclick=()=>{save();load(i);};b.setAttribute('aria-label',`Open patch ${i+1}: ${PATCHES[i].name}`);$('quilt').append(b);
 }
}
PATCHES.forEach((p,i)=>{const option=document.createElement('option');option.value=i;option.textContent=`${i+1}. ${p.name} · ${p.size} × ${p.size}`;$('patch-select').append(option);});
$('patch-select').addEventListener('change',()=>{save();load(Number($('patch-select').value));});
$('previous-patch').onclick=()=>{save();load(index-1);};
$('following-patch').onclick=()=>{save();load(index+1);};
$('holes').addEventListener('pointerdown',e=>{if(e.button!==0)return;const b=e.target.closest('button');if(!b)return;e.preventDefault();b.focus();const cell=+b.dataset.cell,start=patch().paths.findIndex(r=>r[0]===cell);if(start>=0&&start!==selected)choose(start);else move(cell);dragging=true;lastCell=cell;$('holes').setPointerCapture(e.pointerId);});
$('holes').addEventListener('pointermove',e=>{if(!dragging)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#holes button');if(!b)return;const cell=+b.dataset.cell;if(cell!==lastCell){lastCell=cell;move(cell);}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('holes').addEventListener(event,()=>{dragging=false;lastCell=-1;});
$('undo').onclick=()=>{if(!history.length)return;const old=history.pop();paths=old.paths;selected=old.selected;save();render();say('One stitch back. Take your time.');};
$('unpick').onclick=()=>move(patch().paths[selected][0]);
$('reset').onclick=()=>{history.push({paths:paths.map(r=>[...r]),selected});paths=Mend.fresh(patch());save();render();say('A fresh piece of thread. Your previous work is one undo away.');};
$('next').onclick=()=>{save();load(Math.min(index+1,PATCHES.length-1));};
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'Sound on':'Sound off';if(sound)stitchSound();};
load(0);
