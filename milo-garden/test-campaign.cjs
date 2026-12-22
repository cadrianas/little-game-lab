const assert=require('node:assert/strict');
const fs=require('node:fs');
const {create}=require('./campaign-model.js');
const map=JSON.parse(fs.readFileSync(__dirname+'/campaign.json'));
const campaign=create(map),progress=campaign.empty();
assert.equal(campaign.canOpen(progress,0),true);
for(const i of [-1,1,364,365,NaN])assert.equal(campaign.canOpen(progress,i),false);
assert.equal(campaign.complete(progress,map.puzzleIds[2],{moves:2,hints:0}),false);
for(let i=0;i<365;i++){
 assert.equal(campaign.frontier(progress),i);
 assert.equal(campaign.complete(progress,map.puzzleIds[i],{moves:10,hints:1}),true);
 assert.equal(campaign.complete(progress,map.puzzleIds[i],{moves:99,hints:9}),false);
 assert.deepEqual(progress.completedByPuzzleId[map.puzzleIds[i]],{moves:10,hints:1});
}
assert.equal(campaign.canOpen(progress,365),false);
assert.equal(campaign.frontier(progress),364);
assert.deepEqual(campaign.load(JSON.parse(JSON.stringify(progress))),progress);
assert.deepEqual(campaign.load(null),campaign.empty());
assert.deepEqual(campaign.load([]),campaign.empty());
assert.deepEqual(campaign.load({...progress,schemaVersion:99}),campaign.empty());
assert.equal(campaign.load({...campaign.empty(),currentPuzzleId:map.puzzleIds[364]}).currentPuzzleId,map.puzzleIds[0]);
console.log('Campaign model: unlocks, replay, final level, serialization, and malformed-save checks passed.');
