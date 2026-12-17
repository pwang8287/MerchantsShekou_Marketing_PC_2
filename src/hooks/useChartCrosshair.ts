import { useCallback,useRef } from 'react';
import { graphic,type ECharts } from 'echarts';
import { token } from '../utils/theme';
interface BubbleMouseEvent {seriesType?:string;data?:{point?:unknown};event?:{offsetX:number;offsetY:number};}
export function useChartCrosshair(){
 const instance=useRef<ECharts|null>(null);
 const ready=useCallback((chart:ECharts)=>{
  instance.current=chart;
  const style={stroke:token('color-history-alt'),lineDash:[4,4],lineWidth:1};
  const horizontal=new graphic.Line({silent:true,shape:{x1:0,y1:0,x2:0,y2:0},style,z:10});
  const vertical=new graphic.Line({silent:true,shape:{x1:0,y1:0,x2:0,y2:0},style,z:10});
  const hide=()=>{horizontal.hide();vertical.hide();};
  chart.getZr().add(horizontal);chart.getZr().add(vertical);hide();
  const move=(raw:unknown)=>{
   const event=raw as BubbleMouseEvent;
   if(event.seriesType!=='scatter'||!event.data?.point||!event.event){hide();return;}
   const point=[event.event.offsetX,event.event.offsetY];
   if(!chart.containPixel({gridIndex:0},point)){hide();return;}
   const a=chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},[0,0]) as number[];
   const b=chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},[3,3]) as number[];
   horizontal.setShape({x1:a[0],x2:b[0],y1:point[1],y2:point[1]});
   vertical.setShape({x1:point[0],x2:point[0],y1:a[1],y2:b[1]});
   horizontal.show();vertical.show();
  };
  chart.on('mouseover',move);chart.on('mousemove',move);
  chart.on('mouseout',hide);chart.getZr().on('globalout',hide);chart.on('click',hide);
 },[]);
 return {ready,instance};
}
