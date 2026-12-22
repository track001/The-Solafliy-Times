// Celebrate only after the server confirms the player's new, outright first place.
export function isNewRecord(before,after,score){
 return Array.isArray(before)&&Array.isArray(after)&&score>0&&
   before.every(row=>Number(row.score)<score)&&
   after.some(row=>row.is_you&&Number(row.rank)===1&&Number(row.score)===score)&&
   after.every(row=>row.is_you||Number(row.score)<score);
}
