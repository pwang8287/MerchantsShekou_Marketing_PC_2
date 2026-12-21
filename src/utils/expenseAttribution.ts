import { formatStatisticsPeriod } from './statisticsPeriod';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { filterRows, summarize } from './metrics';
import { attributionPreviousFilter, type AttributionComparison } from './conversionAttribution';
import { splitExpenses } from '../mocks/expenseOverview';

import { channelRankingDimensions, organizationGroups, type ChannelRankingDimension } from './channelRanking';
import { allocateInteger } from '../mocks/allocation';

export type ExpenseDimension = 'subject' | ChannelRankingDimension;
const labels:Record<ExpenseDimension,string>={subject:'科目',group:'城市群',organization:'城市',project:'项目'};
export function expenseDimensions(filter:DashboardFilter) {
  const values:ExpenseDimension[]=['subject'];
  if(!filter.project)values.push(...channelRankingDimensions(filter));
  return values.map(value=>({value,label:labels[value]}));
}

function breakdown(rows:MarketingPerformanceMetric[], selected:string) {
  const {fee,amount}=summarize(rows);
  const {groups}=splitExpenses(fee,amount);
  const group=groups.find(item=>item.name===selected);
  return {total:group?.value ?? Math.round(fee*100)/100, items:group?.items ?? groups};
}

function contributions(rows:MarketingPerformanceMetric[],selected:string,dimension:ExpenseDimension) {
  const result=breakdown(rows,selected);
  if(dimension==='subject')return result;
  const groups=organizationGroups(rows,dimension);
  // 模拟科目在各组织分别拆分会产生尾差，按各组试算金额分配构成图中的总额。
  const weights=groups.map(group=>selected?breakdown(group.records,selected).total:group.fee);
  const values=result.total ? allocateInteger(Math.round(result.total*100),
    weights.some(Boolean)?weights:groups.map(group=>group.fee)) : groups.map(()=>0);
  const items=groups.map(({name},index)=>({id:name,name,value:values[index]/100}));
  return {total:result.total,items};
}

export function expenseAttribution(rows:MarketingPerformanceMetric[], filter:DashboardFilter,
  mode:AttributionComparison='mom', selected='',dimension:ExpenseDimension='subject') {
  const prior=attributionPreviousFilter(filter,mode);
  const currentRows=filterRows(rows,filter);
  const previousRows=filterRows(rows,prior);
  if (!currentRows.length || !previousRows.length) return null;
  const now=contributions(currentRows,selected,dimension);
  const before=contributions(previousRows,selected,dimension);
  const currentValues=new Map(now.items.map(item=>[item.name,item.value]));
  const previousValues=new Map(before.items.map(item=>[item.name,item.value]));
  const names=new Set([...currentValues.keys(),...previousValues.keys()]);
  const items=Array.from(names,name=>{
    const current=currentValues.get(name)??0;
    const previous=previousValues.get(name)??0;
    return {name,current,previous,delta:Math.round((current-previous)*100)/100};
  });
  if(dimension!=='subject')items.sort((a,b)=>b.delta-a.delta);
  const delta=Math.round((now.total-before.total)*100)/100;
  return {current:now.total,previous:before.total,delta,items,
    rate:before.total ? delta/before.total*100 : null,
    previousLabel:formatStatisticsPeriod(prior),
    currentLabel:formatStatisticsPeriod(filter)};
}
