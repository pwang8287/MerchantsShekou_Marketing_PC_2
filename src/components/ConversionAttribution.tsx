import { useState,useMemo } from 'react';
import { InsetSelector } from './InsetSelector';
import { RightOutlined } from '@ant-design/icons';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { conversionAttribution,type AttributionDimension,type ConversionStageKey } from '../utils/conversionAttribution';
import { BaseChart } from './BaseChart';
import { chartBase } from '../charts/common';
import { token } from '../utils/theme';
import { fmt } from '../utils/metrics';
import { ComparisonBadge } from './ComparisonBadge';
import { OrganizationContributionDrawer } from './OrganizationContributionDrawer';
export function ConversionAttribution({rows,filter,metric}:{rows:MarketingPerformanceMetric[];filter:DashboardFilter;metric:ConversionStageKey}){
 const [mode,setMode]=useState<'yoy'|'mom'>('mom'),[dimension,setDimension]=useState<AttributionDimension>('channel'),[open,setOpen]=useState(false);
 const effective=filter.periodType==='year'?'yoy':mode,label=effective==='yoy'?'同比':'环比';
 const analysis=useMemo(()=>conversionAttribution(rows,filter,metric,filter.project?'channel':dimension,effective),[rows,filter,metric,dimension,effective]);
 const option=useMemo(()=>{let running=analysis.previous;const changes=analysis.items.map(item=>{const before=running;running+=item.delta;return {name:item.name,value:Math.abs(item.delta),base:Math.min(before,running),delta:item.delta};});
 const entries=[{name:analysis.previousLabel,value:analysis.previous,base:0,delta:null},...changes,{name:analysis.currentLabel,value:analysis.current,base:0,delta:null}],base=chartBase();
 return {...base,xAxis:{...base.xAxis as object,data:entries.map(item=>item.name),axisLabel:{rotate:25,hideOverlap:true}},series:[{type:'bar' as const,stack:'changes',silent:true,itemStyle:{opacity:0},data:entries.map(item=>item.base)},{type:'bar' as const,stack:'changes',barMaxWidth:24,data:entries.map(item=>({value:item.value,itemStyle:{color:token(item.delta===null?'color-primary':item.delta>=0?'color-red':'color-green'),borderRadius:[4,4,0,0]},label:{show:true,position:'top' as const,formatter:()=>`${item.delta!==null&&item.delta>0?'+':''}${fmt(item.delta??item.value)}`}}))}]};},[analysis]);
 const metrics=[{label:analysis.currentLabel,value:fmt(analysis.current)},{label:analysis.previousLabel,value:fmt(analysis.previous)}];
 return <><div className="flex justify-between items-center mt-3">{filter.periodType!=='year'?<InsetSelector ariaLabel="同比环比" selectedTone="primary" value={mode} options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]} onChange={value=>setMode(value as 'yoy'|'mom')}/>:<span/>}{!filter.project&&<button className="link-button" onClick={()=>setOpen(true)}>查看更多 <RightOutlined/></button>}</div>
 <div className="attribution-cards">{metrics.map(item=><div className="attribution-card" key={item.label}><span className="caption">{item.label}</span><strong className="numeric">{item.value}</strong></div>)}<div className="attribution-card"><span className="caption">{label}增长数量</span><strong><ComparisonBadge value={analysis.delta} unit=""/></strong></div><div className="attribution-card"><span className="caption">{label}增长率</span><strong><ComparisonBadge value={analysis.rate}/></strong></div></div>
 {!filter.project&&<InsetSelector ariaLabel="归因分析维度" fullWidthTrack value={dimension} options={[{label:'渠道',value:'channel'},{label:'城市群',value:'group'},{label:'城市公司',value:'organization'},{label:'项目',value:'project'}]} onChange={value=>setDimension(value as AttributionDimension)}/>}
 <BaseChart option={option}/><OrganizationContributionDrawer open={open} onClose={()=>setOpen(false)} filter={filter} metric={metric}/></>;
}
