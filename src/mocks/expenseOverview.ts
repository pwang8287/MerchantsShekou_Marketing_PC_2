import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { filterRows, summarize } from '../utils/metrics';
import { statisticsPeriodPrefix } from '../utils/statisticsPeriod';
import { allocateInteger } from './allocation';
import dictionary from './marketingExpenseDictionary.json';

const { subjects, categories, totals } = dictionary;
const included = subjects.filter(s => totals.incurred.categoryIds.includes(s.categoryId)
  && !totals.incurred.excludeSubjectIds.includes(s.id));
const rate = (amount:number, base:number) => base ? amount / base * 100 : null;
export const budgetRate = 0.15;
export const nonTransactionShare = 32;

// 以现有模拟费用规模为基准，渠道投入随当期费用与签约比例变化。
export function splitExpenses(fee:number, amount:number) {
  const agency = Math.max(30, Math.min(55, 42 + ((rate(fee, amount) ?? 0.16) - 0.16) * 120));
  const weights: Record<string,number> = {
    marketingTeam:1, siteManagement:6, contentService:2, mediaAdvertising:7,
    marketingEvents:5, customerDevelopment:5, displayPackaging:1, publicityMaterials:1,
    salesSite:2, salesPromotion:3, salesAgency:3, brokerChannel:agency-6,
    referralMarketing:2, otherAgency:1, projectSalesTeam:64-agency, brandSupport:3,
  };
  const values = allocateInteger(Math.round(fee * 100), included.map(s => weights[s.id]));
  const sum = (ids:string[], exclude:string[] = []) => included.reduce((total,s,i) =>
    ids.includes(s.categoryId) && !exclude.includes(s.id) ? total + values[i] : total, 0) / 100;
  const groups = Object.entries(categories).map(([id,name]) => {
    const value = sum([id]);
    const items = included.flatMap((subject,i) => {
      if (subject.categoryId !== id) return [];
      const cost = values[i] / 100;
      return [{id:subject.id, name:subject.name, value:cost, percent:rate(cost,value)}];
    });
    return { id, name, value, percent:rate(value,fee), items };
  });
  const rule = totals.nonTransaction;
  return { groups, nonTransaction:sum(rule.categoryIds,rule.excludeSubjectIds) };
}

export function expenseBudget(target:number,fee:number,nonTransaction:number) {
  const budget = target * budgetRate / 100;
  const nonBudget = budget * nonTransactionShare / 100;
  return { budget, nonBudget, feeUsage:rate(fee,budget), nonTransactionUsage:rate(nonTransaction,nonBudget) };
}

export function periodBudget(rows:MarketingPerformanceMetric[], filter:DashboardFilter) {
  const month = filter.period[1];
  const [year,m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year,m,0)).toISOString().split('T')[0];
  const end = filter.metricDateRange?.[1] ?? last;
  const period:DashboardFilter['period'] = [year+'-01',month];
  const full = filterRows(rows,filter,[year+'-01',year+'-12'],false);
  const yearRows = filterRows(full,{...filter,period,metricDateRange:[year+'-01-01',end]});
  const current = filterRows(rows,filter); if (!current.length) return null;
  const { amount, fee, target } = summarize(current);
  const annual = summarize(full), ytd = summarize(yearRows);
  const { nonTransaction } = splitExpenses(fee,amount);
  const {budget,nonBudget,feeUsage:usage,nonTransactionUsage} = expenseBudget(target,fee,nonTransaction);
  const sales = rate(amount,target);
  const remaining = Math.max(0,annual.target-ytd.target);
  const prefix = statisticsPeriodPrefix(filter.periodType);
  const transaction = Math.round((fee - nonTransaction) * 100) / 100;
  const transactionBudget = budget - nonBudget;
  const showTransaction = filter.periodType === 'month' || filter.periodType === 'year';
  const items = [
    { name:prefix+'销售费用使用进度', actual:fee, plan:budget, percent:usage, color:'color-visits' },
    ...(showTransaction ? [{
      name:prefix+'成交费用使用进度', actual:transaction, plan:transactionBudget,
      percent:rate(transaction,transactionBudget), color:'color-accent',
    }] : []),
    { name:prefix+'非成交费用使用进度', actual:nonTransaction, plan:nonBudget,
      percent:nonTransactionUsage, color:'color-subscriptions' },
  ];
  return { end, items, gap:sales===null || usage===null ? null : sales-usage,
    forecast:annual.target && yearRows.length ? rate(ytd.fee+remaining*budgetRate/100,ytd.amount+remaining) : null };
}
