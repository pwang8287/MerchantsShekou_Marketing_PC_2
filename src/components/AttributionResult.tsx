import { useMemo } from 'react';
import type { EChartsOption, TooltipComponentOption } from 'echarts';
import { BaseChart } from './BaseChart';
import { ComparisonBadge } from './ComparisonBadge';
import { fmt } from '../utils/metrics';
import { chartBase } from '../charts/common';
import { token } from '../utils/theme';
interface Analysis {
  previous:number; current:number; delta:number; rate:number|null;
  previousLabel:string; currentLabel:string; items:{name:string;delta:number}[];
}
function waterfallOption(analysis:Analysis,unit:string,digits:number):EChartsOption {
  let running = analysis.previous;
  const changes = analysis.items.map(({name,delta})=>{
    const base = Math.min(running,running+delta);
    running+=delta;
    return {name,base,delta,value:Math.abs(delta)};
  });
  const entries = [{name:analysis.previousLabel,value:analysis.previous,base:0,delta:null}, ...changes,
    {name:analysis.currentLabel,value:analysis.current,base:0,delta:null}];
  const labels = entries.map(({delta,value})=>(delta && delta>0?'+':'')+fmt(delta??value,digits));
  const chart=chartBase();
  return {...chart,grid:{left:8,right:20,top:40,bottom:8,containLabel:true},
    tooltip:{...chart.tooltip as TooltipComponentOption,trigger:'item',renderMode:'richText',
      formatter:p=>{const i=Array.isArray(p)?p[0].dataIndex:p.dataIndex;return entries[i].name+'  '+labels[i]+' '+unit;}},
    xAxis:{...chart.xAxis as object,data:entries.map(item=>item.name),axisLabel:{rotate:36,interval:0,hideOverlap:true}},
    yAxis:{...chart.yAxis as object,name:unit,scale:true},
    series:[
      {type:'bar',stack:'changes',silent:true,tooltip:{show:false},itemStyle:{opacity:0},data:entries.map(item=>item.base)},
      {type:'bar',stack:'changes',barMaxWidth:24,barMinHeight:1,
        data:entries.map((item,i)=>({value:item.value,
          itemStyle:{color:token(item.delta===null?'color-primary':item.delta>=0?'color-red':'color-green')},
          label:{show:true,position:'top',formatter:labels[i]}}))},
    ]};
}

interface ResultProps {analysis:Analysis;mode:'yoy'|'mom';unit?:string;metric?:string}
export function AttributionResult({analysis,mode,unit='万元',metric='费用'}:ResultProps) {
  const prefix=mode==='yoy'?'同比':'环比';
  const digits=unit==='万元'?2:0;
  const option=useMemo(()=>waterfallOption(analysis,unit,digits),[analysis,unit,digits]);
  const cards=[
    {label:'当前'+metric+'（'+unit+'）',value:fmt(analysis.current,digits)},
    {label:'对比'+metric+'（'+unit+'）',value:fmt(analysis.previous,digits)},
    {label:prefix+'变化（'+unit+'）',value:<ComparisonBadge value={analysis.delta} unit=""/>},
    {label:prefix+'增长率',value:<ComparisonBadge value={analysis.rate}/>},
  ];
  return <>
    <div className="attribution-cards">{cards.map(card=><div className="attribution-card" key={card.label}>
      <span className="caption">{card.label}</span><strong className="numeric">{card.value}</strong>
    </div>)}</div>
    <BaseChart option={option} className="expense-waterfall"/>
  </>;
}

