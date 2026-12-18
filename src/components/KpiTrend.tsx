import { useMemo } from 'react';
import { HomeTrend } from './HomeTrend';
import { BaseChart } from './BaseChart';
import { buildKpiTrend } from '../utils/kpiTrend';
import { chartBase } from '../charts/common';
import type { DashboardFilter,KpiKey,MarketingPerformanceMetric } from '../types';
import { token, fontSize } from '../utils/theme';
import { fmt } from '../utils/metrics';
interface KpiTrendProps { home:boolean; rows:MarketingPerformanceMetric[];filter:DashboardFilter;metric:KpiKey;mode:'cumulative'; }
function formatTrendAxis(value:string,index:number,lastIndex:number){
 const match=value.match(/^(\d{4})-(\d{2})/);
 if(!match)return value;
 if(index===lastIndex)return '末月';
 return index===0?`${match[1].slice(2)}年${Number(match[2])}月`:`${Number(match[2])}月`;
}
export function KpiTrend({home,rows,filter,metric,mode}:KpiTrendProps){
 const data=useMemo(()=>buildKpiTrend({key:metric,mode,filter,rows}),[rows,filter,metric,mode]);
 const color=token(`color-${{visitPeople:'visits',subscriptionUnits:'subscriptions',contracts:'contracts',amount:'accent',collection:'visits',completion:'contracts',fee:'accent'}[metric]}`);
 const digits=metric==='fee'?2:0;
 const latest=data.latest==null?'-':fmt(data.latest,digits);
 if(home){
  const tone=metric==='fee'?'home-trend-fee':`metric-tone-${metric}`;
  return <HomeTrend tone={tone} data={data} color={color} digits={digits} latest={latest}/>;
 }
 const base=chartBase();
 const lastIndex=data.points.length-1;
 const option={...base,grid:{left:64,right:28,top:34,bottom:50,containLabel:true},xAxis:{...base.xAxis as object,data:data.points.map((p,index)=>formatTrendAxis(p.date,index,lastIndex)),boundaryGap:false,axisLabel:{color:token('color-secondary'),hideOverlap:true}},yAxis:{...base.yAxis as object,min:0,axisLabel:{color:token('color-secondary')},splitNumber:4},series:[{type:'line' as const,smooth:true,symbol:'circle',symbolSize:11,lineStyle:{color,width:4},itemStyle:{color:token('color-surface'),borderColor:color,borderWidth:3},areaStyle:{color,opacity:.08},data:data.points.map((p,index)=>({value:p.value,symbolSize:index===lastIndex?14:11,itemStyle:index===lastIndex?{color,borderColor:color,borderWidth:0}:undefined})),label:{show:true,position:'top' as const,color,fontSize:fontSize('xs'),formatter:(params:{value:unknown})=>typeof params.value==='number'?fmt(params.value,metric==='fee'?2:0):''},labelLayout:{hideOverlap:true}}]};

 return <div className={`trend-popover metric-tone-${metric}`}><div className="trend-heading"><span className="trend-accent"/><h3>{data.label}<span className="caption"> {data.description}趋势</span></h3></div><div className="trend-current numeric">{latest}<small>{data.unit} 末月值</small></div><BaseChart option={option}/><div className="trend-footer"><span><i className="trend-dot trend-dot-hollow"/>月度值</span><span><i className="trend-dot"/>所选周期末月值</span><span className="trend-footer-note">末期统计至所选截止日期</span></div></div>;
}
