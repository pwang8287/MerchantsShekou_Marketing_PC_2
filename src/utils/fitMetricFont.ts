export function fitMetricFont(text:string,maxWidth:number,sizes:number[],measure:(text:string,size:number)=>number):number{
 const ordered=[...new Set(sizes)].filter(size=>Number.isFinite(size)&&size>=12).sort((a,b)=>b-a);
 return ordered.find(size=>measure(text,size)<=maxWidth)??ordered[ordered.length-1];
}
