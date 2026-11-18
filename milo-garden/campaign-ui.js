'use strict';
// Presentation only: unreleased level tiles never enter the playable campaign map.
let campaignView='home',mapTravelTimer=null;
const homeView=$('#campaignHome'),levelsView=$('#campaignLevels'),playView=$('#campaignPlay');
function showCampaignView(view,focus=true){
 clearTimeout(mapTravelTimer);mapTravelTimer=null;
 persistLevel();campaignView=view;
 homeView.hidden=view!=='home';levelsView.hidden=view!=='levels';playView.hidden=view!=='play';
 document.body.dataset.view=view;
 document.querySelectorAll('[data-view]').forEach(button=>{if(button.dataset.view===view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 refreshCampaignUI();window.scrollTo(0,0);
 if(view==='levels')scrollToCampaignLevel();
 if(focus){const heading=view==='home'?$('#homeTitle'):view==='levels'?$('#levelsTitle'):$('#puzzleLabel');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
}
function openCampaignLevel(index){if(!campaign.canOpen(campaignProgress,index))return;reset(index);showCampaignView('play');}
function continueCampaign(){
 const current=campaign.ids.indexOf(campaignProgress.currentPuzzleId);
 const resume=current>=0&&campaign.canOpen(campaignProgress,current)&&!Object.hasOwn(campaignProgress.completedByPuzzleId,campaign.ids[current]);
 openCampaignLevel(resume?current:campaign.frontier(campaignProgress));
}
function drawLevelGrid(){
 const start=0,end=DATA.puzzles.length,grid=$('#levelGrid');grid.replaceChildren();
 const spacing=104,padding=70,height=end*spacing+70;
 grid.style.setProperty('--map-height',`${height}px`);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 100 ${height}`);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('garden-trail');
 const points=Array.from({length:end},(_,i)=>[50+28*Math.sin(i*Math.PI/3),padding+i*spacing]);
 function trailPath(count){let d=`M ${points[0][0]} ${points[0][1]}`;for(let i=1;i<count;i++){const [x,y]=points[i],[px,py]=points[i-1],mid=(y+py)/2;d+=` C ${px} ${mid}, ${x} ${mid}, ${x} ${y}`;}return d;}
 for(const [style,count] of [['trail-base',end],['trail-lit',campaign.frontier(campaignProgress)+1]]){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',trailPath(count));path.setAttribute('class',style);path.setAttribute('vector-effect','non-scaling-stroke');svg.append(path);}
 grid.append(svg);
 $('#chapterStatus').textContent=`${end} levels available`;
 for(let i=start;i<end;i++){
  const button=document.createElement('button'),released=i<DATA.puzzles.length,complete=released&&Object.hasOwn(campaignProgress.completedByPuzzleId,DATA.puzzles[i].id),unlocked=released&&campaign.canOpen(campaignProgress,i);
  const status=!released?'Coming later':complete?'Complete':unlocked?'Ready to play':'Locked';
  button.className=`level-tile ${!released?'upcoming':complete?'complete':unlocked?'ready':'locked'}`;
  button.disabled=!unlocked;button.setAttribute('aria-label',`Level ${i+1}: ${status}${released?' · '+DATA.puzzles[i].name:''}`);
  if(unlocked&&!complete)button.setAttribute('aria-current','step');
  const number=document.createElement('strong');number.textContent=i+1;
  const mark=document.createElement('span');mark.textContent=!released?'Soon':complete?'✓':unlocked?'Play':'·';
  button.style.setProperty('--node-x',`${points[i][0]}%`);button.style.setProperty('--node-y',`${points[i][1]}px`);
  button.append(number,mark);button.onclick=()=>openCampaignLevel(i);grid.append(button);
  if(unlocked&&!complete){const milo=document.createElement('img');milo.src='milo-paw.png';milo.alt='';milo.className='map-milo';button.append(milo);}
  if(i%25===0){const sign=document.createElement('span');sign.className='map-sign';sign.textContent=['Lantern Meadow','Willow Reach','Moonlit Orchard','Silver Marsh','Fern Hollow'][Math.floor(i/25)%5];sign.style.top=`${points[i][1]+46}px`;grid.append(sign);}
  if(i%4===2){const plant=document.createElement('span');plant.className='map-plant';plant.textContent=i%8===2?'✿':'❧';plant.setAttribute('aria-hidden','true');plant.style.top=`${points[i][1]-10}px`;plant.style.left=i%8===2?'14%':'82%';grid.append(plant);}
 }

}
function refreshCampaignUI(){
 const complete=Object.keys(campaignProgress.completedByPuzzleId).length,total=DATA.puzzles.length;
 const current=campaign.ids.indexOf(campaignProgress.currentPuzzleId),target=current>=0&&!Object.hasOwn(campaignProgress.completedByPuzzleId,campaign.ids[current])?current:campaign.frontier(campaignProgress);
 $('#homeProgress').textContent='Completed';
 $('#homeProgressNumber').textContent=`${complete} / ${total}`;
 const hasBoard=campaignProgress.boardsByPuzzleId[campaign.ids[target]]?.state?.some(v=>v!==0);
 $('#homeContinueLabel').textContent=complete===total?'Replay a level':`Continue · Level ${target+1}`;
 $('#homeNextLevel').textContent=DATA.puzzles[target].name;
 const frontier=campaign.frontier(campaignProgress);
 $('#pathCurrentLabel').textContent=`Level ${frontier+1}`;$('#pathCurrentName').textContent=DATA.puzzles[frontier].name;$('#pathPlay').textContent=`${complete===total?'Replay':'Play'} level ${frontier+1} →`;
 if(campaignView==='levels')drawLevelGrid();
}
function scrollToCampaignLevel(index=campaign.frontier(campaignProgress)){
 const grid=$('#levelGrid'),target=grid.querySelectorAll('button')[index];
 if(target){grid.scrollTop=Math.max(0,grid.scrollTop+target.getBoundingClientRect().top-grid.getBoundingClientRect().top-grid.clientHeight/2+target.clientHeight/2);}
}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>showCampaignView(button.dataset.view));
$('#homeContinue').onclick=continueCampaign;
$('#homeBrowse').onclick=()=>showCampaignView('levels');
$('#findCurrent').onclick=()=>{scrollToCampaignLevel();$('#levelGrid').querySelectorAll('button')[campaign.frontier(campaignProgress)]?.focus({preventScroll:true});};
const settings=$('#campaignSettings');
$('#settingsMusic').append(document.querySelector('.music-controls'));
$('#openSettings').onclick=()=>settings.showModal();$('#closeSettings').onclick=()=>settings.close();
$('#settingsHowTo').onclick=()=>{settings.close();$('#howTo').showModal();};
const uiCampaignRender=render;render=function(){uiCampaignRender();refreshCampaignUI();};
// Home gives the first-run context; the rules remain one tap away and appear on first play.
function needsCampaignRules(){try{return !localStorage.getItem(STORE+':seen');}catch{return false;}}
const firstRules=needsCampaignRules();
if($('#howTo').open)$('#howTo').close();
const enterLevel=openCampaignLevel;
openCampaignLevel=function(index){enterLevel(index);if(firstRules&&needsCampaignRules()&&campaignView==='play')$('#howTo').showModal();};
showCampaignView('home',false);

// Keep the shared browser game intact; customize only the app's completion panel.
$('#celebrationTitle').textContent='Level complete';
celebration.querySelector('.eyebrow').remove();
celebration.querySelector('.celebration-copy > p:last-of-type').remove();
const completionSummary=document.createElement('dl');completionSummary.className='completion-summary';
completionSummary.innerHTML='<div><dt>Moves</dt><dd id="completionMoves"></dd></div><div><dt>Hints</dt><dd id="completionHints"></dd></div>';
celebration.querySelector('.actions').before(completionSummary);
$('#enjoyGarden').textContent='Back to garden';
$('#celebrationNext').classList.replace('secondary','primary');
$('#enjoyGarden').classList.replace('primary','secondary');
const summarizeCompletion=celebrate;
celebrate=function(){if(!finished)return;$('#completionMoves').textContent=moves;$('#completionHints').textContent=hints;summarizeCompletion();if(!$('#celebrationNext').disabled)$('#celebrationNext').focus();};
const zoomBoard=document.createElement('button');zoomBoard.id='zoomBoard';zoomBoard.type='button';zoomBoard.className='soft-button';zoomBoard.textContent='Enlarge board';zoomBoard.setAttribute('aria-pressed','false');
const boardFrame=document.querySelector('.board-frame');boardFrame.prepend(zoomBoard);
zoomBoard.onclick=()=>{const enlarged=boardFrame.classList.toggle('board-enlarged');zoomBoard.setAttribute('aria-pressed',String(enlarged));zoomBoard.textContent=enlarged?'Fit board':'Enlarge board';};
const playMilo=document.createElement('img');playMilo.className='play-milo';playMilo.src='milo-sitting.png';playMilo.alt='Milo';document.querySelector('.topline').prepend(playMilo);

function travelToNextGarden(){
 const next=puzzleIndex+1;
 if(!campaign.canOpen(campaignProgress,next))return;
 if(celebration.open)celebration.close();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){openCampaignLevel(next);return;}
 showCampaignView('levels',false);
 const destination=$('#levelGrid').querySelectorAll('button')[next];
 destination.classList.add('newly-unlocked');destination.focus({preventScroll:true});
 mapTravelTimer=setTimeout(()=>{mapTravelTimer=null;openCampaignLevel(next);},1100);
}
$('#celebrationNext').onclick=travelToNextGarden;
$('#eveningWalk').onclick=travelToNextGarden;
$('#anotherButton').onclick=travelToNextGarden;

// Direct map access, deliberate board tools, and protection against accidental resets.
$('#pathPlay').onclick=()=>openCampaignLevel(campaign.frontier(campaignProgress));
for(let i=0;i<DATA.puzzles.length;i+=25){const option=document.createElement('option');option.value=i;option.textContent=`${i+1}–${Math.min(i+25,DATA.puzzles.length)}`;$('#pathJump').append(option);}
$('#pathJump').onchange=()=>scrollToCampaignLevel(Number($('#pathJump').value));
const originalRefresh=refreshCampaignUI;
refreshCampaignUI=function(){originalRefresh();$('#pathJump').value=String(Math.floor(campaign.frontier(campaignProgress)/25)*25);};
const restartButton=$('#resetButton').cloneNode(true);$('#resetButton').replaceWith(restartButton);
restartButton.onclick=()=>{if(!finished&&state.some(v=>v!==0))$('#resetConfirmation').showModal();else reset();};
$('#cancelRestart').onclick=()=>$('#resetConfirmation').close();
$('#confirmRestart').onclick=()=>{$('#resetConfirmation').close();reset();};
const toolBar=document.createElement('div');toolBar.className='placement-tools';toolBar.setAttribute('role','group');toolBar.setAttribute('aria-label','Board tools');
toolBar.innerHTML='<button id="toolFirefly" aria-pressed="true">Firefly</button><button id="toolEmpty" aria-pressed="false">Mark empty</button><button id="toolPencil" aria-pressed="false">Pencil</button>';
$('.side .actions').before(toolBar);
let placementTool=1;
function selectPlacementTool(value){placementTool=value;pencilMode=value===3;for(const [id,v] of [['toolFirefly',1],['toolEmpty',2],['toolPencil',3]])$('#'+id).setAttribute('aria-pressed',String(value===v));setFeedback(value===1?'Tap to place a firefly. Tap it again to remove it.':value===2?'Tap to mark a square as empty.':'Tap to pencil in a possible firefly.');}
$('#toolFirefly').onclick=()=>selectPlacementTool(1);$('#toolEmpty').onclick=()=>selectPlacementTool(2);$('#toolPencil').onclick=()=>selectPlacementTool(3);
$('#pencilButton').hidden=true;
const inspectOrPlace=play;
play=function(index,reverse=false){
 if(flowerMap().has(key(Math.floor(index/puzzle().size),index%puzzle().size))){inspectOrPlace(index,reverse);return;}
 if(finished)return;
 const wasFinished=finished;history.push([...state]);if(history.length>10)history.shift();hintCell=null;moves++;
 const tool=reverse?2:placementTool;state[index]=state[index]===tool?0:tool;render();
 setFeedback(conflicts().size?'Check the highlighted row, habitat, or flower.':tool===2?'Marked empty.':tool===3?'Possible firefly marked.':'Tap a flower to check its neighbours.',conflicts().size?'error':'');
 if(!wasFinished&&finished)celebrate();
};
const steps=$('#howTo').querySelectorAll('.step p');steps[3].textContent='Every firefly must sit beside at least one moonflower. Fireflies may touch. Choose Firefly, Mark empty, or Pencil below the board, then tap a square. Tap the same mark again to remove it. Undo keeps your last 10 changes.';
const backToPath=document.createElement('button');backToPath.className='back-to-path';backToPath.textContent='← Garden path';backToPath.onclick=()=>showCampaignView('levels');$('.topline').prepend(backToPath);
$('#zoomBoard').textContent='Zoom in';zoomBoard.onclick=()=>{const enlarged=boardFrame.classList.toggle('board-enlarged');zoomBoard.setAttribute('aria-pressed',String(enlarged));zoomBoard.textContent=enlarged?'Zoom out':'Zoom in';};
