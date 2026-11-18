const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.MILO_CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1100,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(__dirname+'/app.html').href);
 await page.evaluate(()=>{localStorage.clear();});await page.reload();
 await page.locator('#homeContinue').click();
 if(await page.locator('#howTo').evaluate(e=>e.open))await page.locator('#closeHowTo').click();
 assert.equal(await page.locator('#gardenSelect option').count(),365);
 assert.equal(await page.locator('#gardenSelect option:disabled').count(),364);
 await page.evaluate(()=>reset(100));assert.equal(await page.evaluate(()=>puzzleIndex),0);
 await page.evaluate(()=>{const select=document.getElementById('gardenSelect');select.value='100';select.dispatchEvent(new Event('change'));});assert.equal(await page.evaluate(()=>puzzleIndex),0);
 await page.evaluate(()=>{for(const [r,c] of puzzle().solution)play(r*10+c);});
 assert.equal(await page.evaluate(()=>finished),true);
 assert.equal(await page.locator('#next').isDisabled(),false);
 assert.equal(await page.locator('#undoButton').isDisabled(),true);
 const first=await page.evaluate(()=>({...campaignProgress.completedByPuzzleId[puzzle().id]}));
 await page.locator('#celebrationNext').click();
 assert.equal(await page.locator('#campaignLevels').isVisible(),true);
 await page.waitForFunction(()=>puzzleIndex===1&&campaignView==='play');assert.equal(await page.evaluate(()=>puzzleIndex),1);
 await page.evaluate(()=>{const [r,c]=puzzle().solution[0];play(r*10+c);});
 const board=await page.evaluate(()=>[...state]);await page.reload();
 await page.locator('#homeContinue').click();
 assert.equal(await page.evaluate(()=>puzzleIndex),1);assert.deepEqual(await page.evaluate(()=>state),board);
 await page.locator('#undoButton').click();assert.equal(await page.evaluate(()=>state.filter(v=>v===1).length),0);
 await page.evaluate(()=>reset(0));assert.equal(await page.evaluate(()=>finished),true);
 assert.equal(await page.locator('.milo-celebration').evaluate(e=>e.open),false);
 assert.deepEqual(await page.evaluate(()=>campaignProgress.completedByPuzzleId[puzzle().id]),first);
 await page.locator('#resetButton').click();assert.equal(await page.evaluate(()=>finished),false);
 assert.equal(await page.locator('#next').isDisabled(),false);
 await page.evaluate(()=>document.getElementById('continueCampaign').click());assert.equal(await page.evaluate(()=>puzzleIndex),1);
 // Seed the completed prefix to exercise the real final-level handlers.
 await page.evaluate(()=>{for(let i=0;i<364;i++)campaignProgress.completedByPuzzleId[DATA.puzzles[i].id]={moves:10,hints:0};reset(364);for(const [r,c] of puzzle().solution)play(r*10+c);});
 assert.equal(await page.locator('#celebrationNext').isDisabled(),true);
 assert.equal(await page.locator('#eveningWalk').isDisabled(),true);
 await page.evaluate(()=>nextCampaignLevel());assert.equal(await page.evaluate(()=>puzzleIndex),364);
 assert.equal(await page.evaluate(()=>Object.keys(campaignProgress.completedByPuzzleId).length),365);
 assert.deepEqual(errors,[]);
 await page.locator('#enjoyGarden').click();
 await page.screenshot({path:'/tmp/milo-campaign-desktop.png',fullPage:true});
 await page.setViewportSize({width:393,height:852});await page.reload();
 await page.locator('#homeContinue').click();
 assert.equal(await page.evaluate(()=>puzzleIndex),364);
 assert.equal(await page.locator('#gardenSelect option:disabled').count(),0);
 await page.locator('.evening-end button').last().scrollIntoViewIfNeeded();
 assert.equal(await page.locator('.evening-end button').last().isVisible(),true);
 await page.screenshot({path:'/tmp/milo-campaign-phone.png',fullPage:true});
 // Browser edition still has unrestricted 389-garden selection.
 await page.goto(pathToFileURL(__dirname+'/index.html').href);
 assert.equal(await page.evaluate(()=>DATA.puzzles.length),389);
 await page.evaluate(()=>reset(364));assert.equal(await page.evaluate(()=>puzzleIndex),364);
 assert.deepEqual(errors,[]);
 console.log('Browser checks passed: all navigation gates, solve/unlock, reload/resume, replay, final level, and original edition.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
