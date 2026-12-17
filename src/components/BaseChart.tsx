import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption, ECharts } from 'echarts';
export interface ChartEvent { name?:string; dataIndex?:number; seriesIndex?:number; componentType?:string; data?:unknown; }
interface BaseChartProps { option:EChartsOption; baseOption?:EChartsOption; className?:string; onClick?:(event:ChartEvent)=>void; onHover?:(event:ChartEvent)=>void; onLeave?:()=>void; onReady?:(chart:ECharts)=>void; }
export function BaseChart({option,baseOption,className='',onClick,onHover,onLeave,onReady}:BaseChartProps) {
 const element=useRef<HTMLDivElement>(null),instance=useRef<ECharts|null>(null);
 const callbacks=useRef({onClick,onHover,onLeave,onReady});callbacks.current={onClick,onHover,onLeave,onReady};
 useEffect(()=>{
  if(!element.current)return;const chart=echarts.init(element.current);instance.current=chart;
  chart.on('click',event=>callbacks.current.onClick?.(event as ChartEvent));
  chart.on('mouseover',event=>callbacks.current.onHover?.(event as ChartEvent));
  chart.on('mouseout',()=>callbacks.current.onLeave?.());chart.getZr().on('globalout',()=>callbacks.current.onLeave?.());
  callbacks.current.onReady?.(chart);const observer=new ResizeObserver(()=>chart.resize());observer.observe(element.current);
  return ()=>{observer.disconnect();chart.dispose();instance.current=null;};
 },[]);
 useEffect(()=>{if(baseOption)instance.current?.setOption(baseOption,{notMerge:true});},[baseOption]);
 useEffect(()=>{instance.current?.setOption(option,{notMerge:!baseOption});},[option,baseOption]);
 return <div ref={element} className={`chart-shell ${className}`} role="img" aria-label="数据分析图表"/>;
}
