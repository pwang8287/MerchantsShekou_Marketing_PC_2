import type { BusinessRow, TableQuery } from '../api/table';
import { summarizeProjectData } from '../utils/projectDataTable';
import { expenseBudget, splitExpenses } from './expenseOverview';
import tree from './organizationTree.json';

const groups = new Map(tree.children.flatMap(group =>
  group.children.map(city => [city, group.name] as const)));

export function tableOrder(query: TableQuery) {
  const direction = query.sortOrder === 'ascend' ? 1 : -1;
  const field = query.sortField as keyof BusinessRow;
  return (a: BusinessRow, b: BusinessRow) => {
    const left = a[field], right = b[field];
    if (left == null || right == null) return Number(left == null) - Number(right == null);
    const result = typeof left === 'number' && typeof right === 'number'
      ? left - right : String(left).localeCompare(String(right),'zh-CN');
    return result * direction || a.id.localeCompare(b.id);
  };
}

function withBudget(row: BusinessRow, nonTransaction: number): BusinessRow {
  const {feeUsage,nonTransactionUsage} = expenseBudget(row.target,row.fee,nonTransaction);
  return {...row,nonTransaction,feeUsage,nonTransactionUsage};
}

function parentRow(path: string[], children: BusinessRow[]): BusinessRow {
  const summary = summarizeProjectData(children);
  const nonTransaction = children.reduce((sum,child) => sum + Math.round((child.nonTransaction ?? 0)*100),0)/100;
  return withBudget({
    ...summary, id:JSON.stringify(path), name:path[path.length-1], project:'', children,
    level:path.length === 1 ? 'group' : 'organization',
    revisitRate:null,dealCycle:null,recommendedVisits:0,recommendedContracts:0,referralConversion:null,
  },nonTransaction);
}

export function marketingTree(rows: BusinessRow[], query: TableQuery): BusinessRow[] {
  const grouped = new Map<string,Map<string,BusinessRow[]>>();
  const order = tableOrder(query);
  for (const row of rows) {
    const record = row.records[0];
    const city = record?.organization || record?.city || '未分配城市';
    const group = groups.get(city) || record?.region || '未分配城市群';
    const cities = grouped.get(group) ?? new Map<string,BusinessRow[]>();
    const projects = cities.get(city) ?? [];
    const id = JSON.stringify([group,city,row.name]);
    const {nonTransaction} = splitExpenses(row.fee,row.amount);
    projects.push(withBudget({...row,id,level:'project'},nonTransaction));
    cities.set(city,projects);
    grouped.set(group,cities);
  }
  return Array.from(grouped,([group,cities]) => {
    const children = Array.from(cities,([city,projects]) => parentRow([group,city],projects.sort(order)));
    return parentRow([group],children.sort(order));
  }).sort(order);
}
