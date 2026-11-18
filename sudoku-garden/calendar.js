'use strict';
// UTC arithmetic on date-only values avoids daylight-saving gaps; today is local.
const GARDEN_CALENDAR = (() => {
  const DAY=86400000, start=Date.parse(GARDEN_PUZZLES.startDate+'T00:00:00Z');
  const dateFor=index=>new Date(start+index*DAY).toISOString().slice(0,10);
  const indexFor=date=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return -1;
    const index=(Date.parse(date+'T00:00:00Z')-start)/DAY;
    return Number.isInteger(index)&&index>=0&&index<GARDEN_PUZZLES.days&&dateFor(index)===date?index:-1;
  };
  const localDate=now=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const todayIndex=now=>Math.max(0,Math.min(GARDEN_PUZZLES.days-1,Math.floor((Date.parse(localDate(now)+'T00:00:00Z')-start)/DAY)));
  return {dateFor,indexFor,todayIndex};
})();
