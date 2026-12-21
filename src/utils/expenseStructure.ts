import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { splitExpenses } from '../mocks/expenseOverview';
import { organizationGroups } from './channelRanking';
import { marketingScope } from './marketingAttribution';
import type { ExpenseDimension } from './expenseAttribution';
import { summarize } from './metrics';

export interface StructureItem {
  id: string;
  name: string;
  value: number;
  percent: number | null;
}

export function expenseStructure(rows: MarketingPerformanceMetric[], dimension: ExpenseDimension): StructureItem[] {
  if (!rows.length) return [];
  const {fee,amount} = summarize(rows);
  if (dimension === 'subject') return splitExpenses(fee,amount).groups;
  const total = Math.round(fee * 100);
  return organizationGroups(rows,dimension).map(group => {
    const cents = Math.round(group.fee * 100);
    return {id:group.name,name:group.name,value:cents/100,percent:total ? cents/total*100 : null};
  }).sort((a,b)=>b.value-a.value);
}

export function expenseScope(filter:DashboardFilter, dimension:ExpenseDimension, name:string) {
  if (!name || dimension === 'subject') return filter;
  return marketingScope(filter,{level:dimension,name});
}
