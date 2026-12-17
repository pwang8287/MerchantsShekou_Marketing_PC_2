import { useState } from 'react';
import { Popover,Progress,Tooltip } from 'antd';
import { LineChartOutlined,CalendarOutlined,BookOutlined,BarChartOutlined } from '@ant-design/icons';
import type { DashboardFilter,KpiMetric,MarketingPerformanceMetric } from '../types';
import { useKpis } from '../hooks/useKpis';
import { statisticsPeriodPrefix } from '../utils/statisticsPeriod';
import { KpiComparison } from './KpiComparison';
import { KpiTrend } from './KpiTrend';
import { fmt } from '../utils/metrics';
import { token } from '../utils/theme';
interface KpiCardsProps {rows:MarketingPerformanceMetric[];filter:DashboardFilter;grouped?:boolean;}
const icons=[CalendarOutlined,BookOutlined,BarChartOutlined];
function progressFor(k:KpiMetric){if(k.key==='visitPeople')return k.conversionProgress;return k.targetProgress;}
interface KpiValueProps {label:string; value:string; unit:string; note:string; children?:React.ReactNode}
function KpiValue({label,value,unit,note,children}:KpiValueProps){
 return <div className="kpi-data-group">
  <div className="kpi-label"><Tooltip title={note}><span className="kpi-label-text">{label}</span></Tooltip>{children}</div>
  <Tooltip title={value+' '+unit}><div className="kpi-number numeric">{value}<small>{unit}</small></div></Tooltip>
 </div>;
}
export function KpiCards({rows,filter,grouped}:KpiCardsProps){
 const kpis=useKpis(rows,filter),[open,setOpen]=useState('');const prefix=statisticsPeriodPrefix(filter.periodType);
 return <div className={`kpi-grid ${grouped?'project-kpis':''}`}>{kpis.map((k,index)=>{
 const Icon=icons[index],progress=progressFor(k),color=token(`color-${['visits','subscriptions','contracts'][index]}`);
 return <article key={k.key} className={`panel kpi-card metric-tone-${k.key} ${filter.periodType==='year'?'kpi-card-year':''}`}>
 {!grouped&&<div className="kpi-title"><span className="kpi-icon"><Icon className="metric-icon"/></span><span>{k.label}</span><Tooltip title={k.note}><span className="caption ml-auto">ⓘ</span></Tooltip></div>}
 <div className="kpi-pair">
   <KpiValue label={prefix+k.label} note={prefix+k.label} value={k.value} unit={k.unit}>
    <Popover trigger="click" open={open===k.key} onOpenChange={value=>setOpen(value?k.key:'')}
     content={<KpiTrend rows={rows} filter={filter} metric={k.key} mode="cumulative"/>} placement="bottom" destroyOnHidden>
     <button className="trend-trigger" aria-label={k.label+'累计趋势'}><LineChartOutlined/></button>
    </Popover>
   </KpiValue>
   <KpiValue label={k.cost.label} note={k.cost.note} value={k.cost.value===null?'—':fmt(k.cost.value,2)} unit={k.cost.value===null?'':k.cost.unit}/>
 </div>
 <KpiComparison yoy={k.yoy} mom={k.mom} showMom={filter.periodType==='month'&&!grouped}/>
 <div className="kpi-progress"><div className="kpi-progress-line"><Tooltip title={progress?.title}><span>{progress?.title}</span></Tooltip><strong className="numeric">{progress?.rate==null?'-':`${fmt(progress.rate,1)}%`}</strong></div><Progress percent={Math.min(100,Math.max(0,progress?.rate||0))} showInfo={false} strokeColor={color} size="small"/></div></article>;
 })}</div>;
}
