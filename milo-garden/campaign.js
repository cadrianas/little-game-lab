'use strict';
const campaign=MiloCampaign.create(CAMPAIGN),campaignKey='milo:campaign:progress:v1';
let campaignProgress=campaign.empty(),changingLevel=true;
try{campaignProgress=campaign.load(JSON.parse(localStorage.getItem(campaignKey)));}catch{}
const levelSelect=document.getElementById('gardenSelect');
function writeCampaign(){
 try{localStorage.setItem(campaignKey,JSON.stringify(campaignProgress));}
 catch{document.querySelector('.footer-note').textContent='Progress could not be saved. Keep this page open to continue your campaign.';}
}
function validBoard(values){return Array.isArray(values)&&values.length===puzzle().size**2&&values.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=3&&(!flowerMap().has(key(Math.floor(i/puzzle().size),i%puzzle().size))||v===0));}
function persistLevel(){
 if(changingLevel)return;
 campaignProgress.currentPuzzleId=puzzle().id;
 campaignProgress.boardsByPuzzleId[puzzle().id]={state:[...state],history:history.slice(-10).map(s=>[...s]),moves,hints};
 writeCampaign();
}
function campaignControls(){
 levelSelect.replaceChildren();
 DATA.puzzles.forEach((p,i)=>{
  const option=document.createElement('option');option.value=i;option.disabled=!campaign.canOpen(campaignProgress,i);
  option.textContent=`Level ${i+1} · ${p.name}${Object.hasOwn(campaignProgress.completedByPuzzleId,p.id)?' · Complete':option.disabled?' · Locked':''}`;
  levelSelect.append(option);
 });
 levelSelect.value=String(puzzleIndex);
 const count=Object.keys(campaignProgress.completedByPuzzleId).length,last=puzzleIndex===DATA.puzzles.length-1;
 document.getElementById('collectionProgress').textContent=`${count} / ${DATA.puzzles.length} complete`;
 $('#puzzleLabel').textContent=`Level ${puzzleIndex+1} of ${DATA.puzzles.length}`;
 $('#previous').disabled=puzzleIndex===0;
 $('#next').disabled=!campaign.canOpen(campaignProgress,puzzleIndex+1);
 $('#undoButton').disabled=finished||!history.length;
 $('#undoButton').textContent=`Undo (${history.length}/10)`;
 $('#resetButton').textContent=finished?'Replay level':'Reset';
 $('#continueCampaign').textContent=count===DATA.puzzles.length?'Replay levels':'Continue';
 for(const id of ['eveningWalk','celebrationNext','anotherButton']){
  const button=document.getElementById(id);button.disabled=last||!campaign.canOpen(campaignProgress,puzzleIndex+1);button.textContent=last?'All levels explored':'Next level';
 }
 if(finished&&last)ending.querySelector('p').textContent='All 365 gardens are glowing. Milo is ready to rest. You can replay any level.';
 else ending.querySelector('p').textContent='The garden is glowing. Milo is already dreaming.';
}
// Completion and unlock live in the same record. Restoration/replay never overwrites first-completion stats.
save=function(){campaign.complete(campaignProgress,puzzle().id,{moves,hints});if(!changingLevel)persistLevel();};
const campaignBaseRender=render;
render=function(){campaignBaseRender();campaignControls();persistLevel();};
const campaignBaseReset=reset;
reset=function(nextIndex){
 const restart=nextIndex===undefined,target=restart?puzzleIndex:nextIndex;
 if(!campaign.canOpen(campaignProgress,target)){campaignControls();return;}
 persistLevel();changingLevel=true;campaignBaseReset(target);
 const entry=campaignProgress.boardsByPuzzleId[puzzle().id];
 if(!restart&&entry&&validBoard(entry.state)){
  state=[...entry.state];history=Array.isArray(entry.history)?entry.history.slice(-10).filter(validBoard).map(s=>[...s]):[];
  moves=Number.isInteger(entry.moves)&&entry.moves>=0?entry.moves:0;hints=Number.isInteger(entry.hints)&&entry.hints>=0?entry.hints:0;
 }
 changingLevel=false;render();
 setFeedback(finished?'The garden is glowing. Replay with Reset, or choose another level.':'Choose a tool, then tap a square. Tap a flower to inspect its clue.');
};
function nextCampaignLevel(){if(puzzleIndex<DATA.puzzles.length-1)reset(puzzleIndex+1);}
$('#eveningWalk').onclick=nextCampaignLevel;
$('#celebrationNext').onclick=()=>{celebration.close();nextCampaignLevel();};
// Replace the template's modulo navigation, including its hidden result-screen button.
$('#anotherButton').replaceWith($('#anotherButton').cloneNode(true));
$('#anotherButton').onclick=nextCampaignLevel;
$('#continueCampaign').onclick=()=>reset(campaign.frontier(campaignProgress));
levelSelect.onchange=()=>reset(Number(levelSelect.value));
const baseCelebrate=celebrate;
celebrate=function(){baseCelebrate();$('#celebrationGarden').textContent=`${puzzle().name} · Level ${puzzleIndex+1} of ${DATA.puzzles.length}`;campaignControls();};
window.addEventListener('pagehide',persistLevel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persistLevel();});
reset(campaign.ids.indexOf(campaignProgress.currentPuzzleId));
