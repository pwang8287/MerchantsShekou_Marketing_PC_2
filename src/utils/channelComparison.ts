import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { splitAdvisorRecords } from '../mocks/advisors';
import { comparisonChannelRows } from './channelBenchmark';
import { channelRankingRows,type ChannelRankingDimension,type ChannelRankingMetric } from './channelRanking';
import { filterRows,groupRows } from './metrics';
import { withAverage,type BarDatum } from './chartAverage';
export type ChannelComparisonDimension=ChannelRankingDimension|'advisor';
export interface ChannelComparisonSeries {name:string;colorToken:string;values:(number|null)[];}
export interface ChannelComparisonData {items:BarDatum[];series:ChannelComparisonSeries[];}
export function buildChannelComparison(rows:MarketingPerformanceMetric[],filter:DashboardFilter,channel:string,metric:ChannelRankingMetric,dimension:ChannelComparisonDimension):ChannelComparisonData{
 const names=[...new Set(rows.map(row=>row.project))].sort();
 const hasAdvisors=rows.some(row=>row.advisorId||row.advisor);
 const aggregate=(facts:MarketingPerformanceMetric[])=>{
  if(dimension!=='advisor')return channelRankingRows(facts,dimension,metric);
  const source=hasAdvisors?facts:splitAdvisorRecords(facts,names);
  return groupRows(source,'advisor').map(row=>({name:row.name,value:row[metric]})).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name,'zh-CN'));
 };
 const current=filterRows(rows,{...filter,channel});
 const items=withAverage(aggregate(current));
 const definitions=[{name:'本期值',facts:current,colorToken:'color-primary'},...(filter.periodType==='month'?[{name:'上个月值',facts:comparisonChannelRows(rows,filter,channel,'mom'),colorToken:'color-history'}]:[]),{name:'去年同期值',facts:comparisonChannelRows(rows,filter,channel,'yoy'),colorToken:'color-history-alt'}];
 const series=definitions.map(definition=>{
  const values=definition.facts?.length?aggregate(definition.facts):null;
  const lookup=new Map(values?.map(item=>[item.name,item.value]));
  const average=values?.length?values.reduce((sum,item)=>sum+item.value,0)/values.length:null;
  return {name:definition.name,colorToken:definition.colorToken,values:items.map(item=>values?(item.average?average:lookup.get(item.name)??0):null)};
 });
 return {items,series};
}
