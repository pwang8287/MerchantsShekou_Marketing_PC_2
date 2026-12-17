export function matrixTemporalLabel(index:number,count:number):string{
 return index===count-1?'当月':`T-${count-1-index}`;
}
