import { KpiValue } from './KpiValue';
import { useState } from 'react';
import { Progress,Tooltip } from 'antd';
import { CalendarOutlined,BookOutlined,BarChartOutlined } from '@ant-design/icons';
import type { DashboardFilter,KpiMetric,MarketingPerformanceMetric } from '../types';
import { useKpis } from '../hooks/useKpis';
import { statisticsPeriodPrefix } from '../utils/statisticsPeriod';
import { KpiComparison } from './KpiComparison';
import { KpiTrendPopover } from './KpiTrendPopover';
import { fmt } from '../utils/metrics';
import { token } from '../utils/theme';
import { SalesExpenseCard } from './SalesExpenseCard';
interface KpiCardsProps {rows:MarketingPerformanceMetric[];filter:DashboardFilter;grouped?:boolean;}
const icons=[CalendarOutlined,BookOutlined,BarChartOutlined];
function progressFor(k:KpiMetric){if(k.key==='visitPeople')return k.conversionProgress;return k.targetProgress;}
export function KpiCards({rows,filter,grouped}:KpiCardsProps){
 const kpis=useKpis(rows,filter),[open,setOpen]=useState('');const prefix=statisticsPeriodPrefix(filter.periodType);
 const expenseCard=<SalesExpenseCard rows={rows} filter={filter} grouped={grouped}/>;
 return <div className={`kpi-grid ${grouped?'project-kpis':''}`}>
 {grouped && expenseCard}
 {kpis.map((k,index)=>{
 const Icon=icons[index],progress=progressFor(k),color=token(`color-${['visits','subscriptions','contracts'][index]}`);
 return <article key={k.key} className={`panel kpi-card metric-tone-${k.key} ${filter.periodType==='year'?'kpi-card-year':''}`}>
 {!grouped&&<div className="kpi-title"><span className="kpi-icon"><Icon className="metric-icon"/></span><span>{k.label}</span><Tooltip title={k.note}><span className="caption ml-auto">ⓘ</span></Tooltip></div>}
 <div className="kpi-pair">
   <KpiValue label={prefix+k.label} note={prefix+k.label} value={k.value} unit={k.unit}>
    <KpiTrendPopover home={!grouped} rows={rows} filter={filter} metric={k.key} label={k.label}
     open={open===k.key} onOpenChange={value=>setOpen(value?k.key:'')}/>
   </KpiValue>
   <KpiValue label={k.cost.label} note={k.cost.note} value={k.cost.value===null?'—':fmt(k.cost.value,2)} unit={k.cost.value===null?'':k.cost.unit}/>
 </div>
 <KpiComparison yoy={k.yoy} mom={k.mom} showMom={filter.periodType==='month'&&!grouped}/>
 <div className="kpi-progress"><div className="kpi-progress-line"><Tooltip title={progress?.title}><span>{progress?.title}</span></Tooltip><strong className="numeric">{progress?.rate==null?'-':`${fmt(progress.rate,1)}%`}</strong></div><Progress percent={Math.min(100,Math.max(0,progress?.rate||0))} showInfo={false} strokeColor={color} size="small"/></div></article>;
 })}
 {!grouped && expenseCard}
 </div>;
}
