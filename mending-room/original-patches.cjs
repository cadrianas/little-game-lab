'use strict';
const PATCHES=[
 {id:'cuff',name:'A favourite cuff',size:4,story:'A soft shirt, worn at the edges.',paths:[[0,4,8,12,13],[1,2,3,7,6,5,9],[10,11,15,14]]},
 {id:'pocket',name:'The pocket keeper',size:5,story:'For the pocket that carried all the little treasures.',paths:[[0,1,6,5,10,15,20,21],[2,3,4,9,8,7,12,11,16,17,22],[13,14,19,24,23,18]]},
 {id:'blanket',name:'Sunday blanket',size:5,story:'One more mend. Many more quiet afternoons.',paths:[[4,9,14,19,24,23,18,13,8],[3,2,1,0,5,6,7,12,11,10],[15,16,17,22,21,20]]}
];
if(typeof module!=='undefined')module.exports=PATCHES;
