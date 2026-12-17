import dayjs from 'dayjs';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { filterRows, summarize } from './metrics';
import { attributionPreviousFilter, type AttributionComparison } from './conversionAttribution';
import { splitExpenses } from '../mocks/expenseOverview';

function breakdown(rows:MarketingPerformanceMetric[], selected:string) {
  const {fee,amount}=summarize(rows);
  const {groups}=splitExpenses(fee,amount);
  const group=groups.find(item=>item.name===selected);
  return {total:group?.value ?? Math.round(fee*100)/100, items:group?.items ?? groups};
}

export function expenseAttribution(rows:MarketingPerformanceMetric[], filter:DashboardFilter,
  mode:AttributionComparison='mom', selected='') {
  const prior=attributionPreviousFilter(filter,mode);
  const currentRows=filterRows(rows,filter);
  const previousRows=filterRows(rows,prior);
  if (!currentRows.length || !previousRows.length) return null;
  const now=breakdown(currentRows,selected);
  const before=breakdown(previousRows,selected);
  const items=now.items.map(({id,name,value})=>{
    const previous=before.items.find(item=>item.id===id)?.value ?? 0;
    return {name,current:value,previous,delta:Math.round((value-previous)*100)/100};
  });
  const delta=Math.round((now.total-before.total)*100)/100;
  return {current:now.total,previous:before.total,delta,items,
    rate:before.total ? delta/before.total*100 : null,
    previousLabel:dayjs(prior.period[1]).format('YYYY年MM月'),
    currentLabel:dayjs(filter.period[1]).format('YYYY年MM月')};
}
