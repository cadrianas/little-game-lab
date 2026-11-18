'use strict';
// Shared by the browser controller and Node verification; IDs are permanent.
const MiloCampaign = (() => {
 function create(map) {
  const ids = [...map.puzzleIds];
  if (!ids.length || new Set(ids).size !== ids.length) throw Error('Invalid campaign');
  const record = v => v && typeof v === 'object' && !Array.isArray(v);
  const empty = () => ({schemaVersion:1,campaignVersion:map.version,currentPuzzleId:ids[0],completedByPuzzleId:{},boardsByPuzzleId:{}});
  function load(raw) {
   const result = empty();
   if (!record(raw) || raw.schemaVersion !== 1 || raw.campaignVersion !== map.version) return result;
   if (record(raw.completedByPuzzleId)) for (const id of ids) {
    const entry = raw.completedByPuzzleId[id];
    if (record(entry) && Number.isInteger(entry.moves) && entry.moves >= 0 && Number.isInteger(entry.hints) && entry.hints >= 0) result.completedByPuzzleId[id] = {...entry};
   }
   if (record(raw.boardsByPuzzleId)) for (const id of ids) if (record(raw.boardsByPuzzleId[id])) result.boardsByPuzzleId[id] = raw.boardsByPuzzleId[id];
   if (ids.includes(raw.currentPuzzleId) && canOpen(result,ids.indexOf(raw.currentPuzzleId))) result.currentPuzzleId = raw.currentPuzzleId;
   else result.currentPuzzleId = ids[frontier(result)];
   return result;
  }
  function frontier(progress) {
   let i=0;while(i<ids.length && Object.hasOwn(progress.completedByPuzzleId,ids[i])) i++;
   return Math.min(i,ids.length-1);
  }
  function canOpen(progress,index) { return Number.isInteger(index) && index >= 0 && index < ids.length && index <= frontier(progress); }
  function complete(progress,id,stats) {
   const index=ids.indexOf(id);
   if (!canOpen(progress,index) || Object.hasOwn(progress.completedByPuzzleId,id)) return false;
   progress.completedByPuzzleId[id]={moves:stats.moves,hints:stats.hints};return true;
  }
  return {ids,empty,load,frontier,canOpen,complete};
 }
 return {create};
})();
if (typeof module !== 'undefined') module.exports = MiloCampaign;
