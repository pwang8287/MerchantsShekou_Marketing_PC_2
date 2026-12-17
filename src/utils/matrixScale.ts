export type MatrixEdges=[number,number,number,number];
export interface MatrixAxisScale {min:number;max:number;edges:MatrixEdges;normalizedEdges:MatrixEdges;}
// 在最窄支持布局与520图高下，为最大气泡及描边留约31的空间，不移动分位线。
export const matrixAxisInset={x:.112,y:.228};
function quantile(ordered:number[],fraction:number):number{
 const position=(ordered.length-1)*fraction,index=Math.floor(position),weight=position-index;
 return ordered[index]+(ordered[Math.min(index+1,ordered.length-1)]-ordered[index])*weight;
}
export function buildMatrixAxis(values:number[],inset=matrixAxisInset.y):MatrixAxisScale{
 const ordered=values.filter(Number.isFinite).sort((a,b)=>a-b),min=ordered[0]??0,max=ordered[ordered.length-1]??min;
 if(max===min)return {min,max,edges:[min,min,min,min],normalizedEdges:[0,1/3,2/3,1]};
 const normalized=ordered.map(value=>(value-min)/(max-min));
 const low=quantile(normalized,1/3),high=quantile(normalized,2/3);
 const margin=Math.max(0,Math.min(.5,inset)),lower=low*margin/(1-margin),upper=(1-high)*margin/(1-margin);
 return {min,max,edges:[min-lower*(max-min),min+low*(max-min),min+high*(max-min),max+upper*(max-min)],normalizedEdges:[-lower,low,high,1+upper]};
}
export function projectMatrixValue(value:number,scale:MatrixAxisScale):{normalized:number;position:number;band:number}{
 if(scale.min===scale.max)return {normalized:.5,position:1.5,band:1};
 const normalized=Math.max(0,Math.min(1,(value-scale.min)/(scale.max-scale.min)));
 const edges=scale.normalizedEdges,band=normalized<edges[1]?0:normalized>edges[2]?2:1;
 const span=edges[band+1]-edges[band];
 const position=band+(span?(normalized-edges[band])/span:.5);
 return {normalized,position,band};
}
