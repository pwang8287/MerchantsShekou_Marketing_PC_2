import { useMemo } from 'react';
import { BaseChart } from './BaseChart';
import { buildKpiTrend } from '../utils/kpiTrend';
import { chartBase } from '../charts/common';
import type { DashboardFilter,KpiKey,MarketingPerformanceMetric } from '../types';
import { token } from '../utils/theme';
import { fmt } from '../utils/metrics';
interface KpiTrendProps { rows:MarketingPerformanceMetric[];filter:DashboardFilter;metric:KpiKey;mode:'cumulative'; }
export function KpiTrend({rows,filter,metric,mode}:KpiTrendProps){
 const data=useMemo(()=>buildKpiTrend({key:metric,mode,filter,rows}),[rows,filter,metric,mode]);
 const color=token(`color-${{visitPeople:'visits',subscriptionUnits:'subscriptions',contracts:'contracts',amount:'accent',collection:'visits',completion:'contracts'}[metric]}`);
 const base=chartBase();const option={...base,xAxis:{...base.xAxis as object,data:data.points.map(p=>p.date),boundaryGap:true},yAxis:{...base.yAxis as object,min:0},series:[{type:'line' as const,smooth:true,symbol:'circle',symbolSize:6,lineStyle:{color,width:2},itemStyle:{color},areaStyle:{color,opacity:.06},data:data.points.map(p=>p.value),label:{show:data.points.length<=12,position:'top' as const,color:token('color-text')}}]};
 return <div className="trend-popover"><h3 className={`metric-tone-${metric}`}>{data.label} <span className="caption">{data.description}趋势</span></h3><div className={`kpi-number metric-tone-${metric} numeric`}>{fmt(data.latest||0)}<small>{data.unit}</small></div><BaseChart option={option}/></div>;
}
