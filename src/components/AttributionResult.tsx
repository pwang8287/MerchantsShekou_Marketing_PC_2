import { attributionTooltip, type AttributionUnit, type Contribution } from '../charts/attributionTooltip';
import { Tooltip } from 'antd';
import { escapeHtml } from '../utils/escapeHtml';
import { useMemo } from 'react';
import type { EChartsOption, TooltipComponentOption } from 'echarts';
import { BaseChart } from './BaseChart';
import { ComparisonBadge } from './ComparisonBadge';
import { fmt } from '../utils/metrics';
import { chartBase } from '../charts/common';
import { token } from '../utils/theme';
interface Analysis {
  previous:number; current:number; delta:number; rate:number|null;
  previousLabel:string; currentLabel:string; items:Contribution[];
}
function waterfallOption(analysis:Analysis,unit:AttributionUnit,digits:number,mode:'yoy'|'mom'):EChartsOption {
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
  const scroll = entries.length > 10;
  return {...chart,grid:{left:8,right:20,top:40,bottom:scroll?34:8,containLabel:true},
    dataZoom:scroll?[{type:'slider',xAxisIndex:0,startValue:0,endValue:8,bottom:0,
      height:18,showDetail:false,showDataShadow:false,brushSelect:false,
      borderColor:token('color-border'),fillerColor:token('color-soft')}]:[],

    tooltip:{...chart.tooltip as TooltipComponentOption,trigger:'item',renderMode:'html',
      formatter:p=>{
        const i=Array.isArray(p)?p[0].dataIndex:p.dataIndex;
        const item=analysis.items[i-1];
        if(item)return attributionTooltip(item,analysis,mode,unit);
        const text=entries[i].name+'  '+labels[i]+' '+unit;
        return escapeHtml(text);
      }},
    xAxis:{...chart.xAxis as object,data:entries.map(item=>item.name),axisLabel:{rotate:36,interval:0,hideOverlap:true,width:110,overflow:'truncate'}},
    yAxis:{...chart.yAxis as object,name:unit,scale:true},
    series:[
      {type:'bar',stack:'changes',silent:true,tooltip:{show:false},itemStyle:{opacity:0},data:entries.map(item=>item.base)},
      {type:'bar',stack:'changes',barMaxWidth:24,barMinHeight:1,labelLayout:{hideOverlap:true},
        data:entries.map((item,i)=>({value:item.value,
          itemStyle:{color:token(item.delta===null?'color-primary':item.delta>=0?'color-red':'color-green')},
          label:{show:true,position:'top',formatter:labels[i]}}))},
    ]};
}

interface ResultProps {selector?:React.ReactNode;analysis:Analysis;mode:'yoy'|'mom';unit?:AttributionUnit}
export function AttributionResult({selector,analysis,mode,unit='万元'}:ResultProps) {
  const prefix=mode==='yoy'?'同比':'环比';
  const digits=unit==='万元'?2:0;
  const option=useMemo(()=>waterfallOption(analysis,unit,digits,mode),[analysis,unit,digits,mode]);
  const cards=[
    {label:analysis.currentLabel+'（'+unit+'）',value:fmt(analysis.current,digits)},
    {label:analysis.previousLabel+'（'+unit+'）',value:fmt(analysis.previous,digits)},
    {label:prefix+'变化（'+unit+'）',value:<ComparisonBadge value={analysis.delta} unit=""/>},
    {label:prefix+'增长率',value:<ComparisonBadge value={analysis.rate}/>},
  ];
  return <>
    <div className="attribution-cards">{cards.map(card=><div className="attribution-card" key={card.label}>
      <Tooltip title={card.label}><span className="caption block truncate">{card.label}</span></Tooltip><strong className="numeric">{card.value}</strong>
    </div>)}</div>
    {selector}
    <BaseChart option={option} className="expense-waterfall"/>
  </>;
}

