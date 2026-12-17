interface TooltipBounds {left:number;top:number;right:number;bottom:number;}
interface TooltipSize {contentSize:number[];viewSize:number[];}
export function placeChartTooltip(point:number[],contentSize:number[],bounds:TooltipBounds):[number,number]{
 const [width=0,height=0]=contentSize,[x=0,y=0]=point,gap=12;
 const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(value,Math.max(min,max)));
 const nextX=x+gap+width<=bounds.right?x+gap:x-width-gap;
 const nextY=y+gap+height<=bounds.bottom?y+gap:y-height-gap;
 return [clamp(nextX,bounds.left,bounds.right-width),clamp(nextY,bounds.top,bounds.bottom-height)];
}
export function positionChartTooltip(point:number[],_params:unknown,element:unknown,_rect:unknown,size:TooltipSize):[number,number]{
 const chart=element instanceof HTMLElement?element.parentElement:null,rect=chart?.getBoundingClientRect();
 const bounds:TooltipBounds={left:0,top:0,right:size.viewSize[0],bottom:size.viewSize[1]};
 if(rect){
  bounds.left=Math.max(0,-rect.left);bounds.top=Math.max(0,-rect.top);
  bounds.right=Math.min(bounds.right,window.innerWidth-rect.left);
  bounds.bottom=Math.min(bounds.bottom,window.innerHeight-rect.top);
  let parent=chart?.parentElement;
  while(parent){
   const style=getComputedStyle(parent);
   if(/auto|scroll|hidden|clip/.test(style.overflowY)){
    const clip=parent.getBoundingClientRect();
    bounds.top=Math.max(bounds.top,clip.top-rect.top);bounds.bottom=Math.min(bounds.bottom,clip.bottom-rect.top);
   }
   if(/auto|scroll|hidden|clip/.test(style.overflowX)){
    const clip=parent.getBoundingClientRect();
    bounds.left=Math.max(bounds.left,clip.left-rect.left);bounds.right=Math.min(bounds.right,clip.right-rect.left);
   }
   parent=parent.parentElement;
  }
 }
 return placeChartTooltip(point,size.contentSize,bounds);
}
