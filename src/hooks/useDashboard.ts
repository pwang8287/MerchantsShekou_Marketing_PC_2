import { useMemo } from 'react';
import { useDashboardStore } from '../stores/dashboard';
import { filterRows, summarize } from '../utils/metrics';
import type { DashboardFilter } from '../types';
export function useDashboard(scope?:Partial<DashboardFilter>) {
 const rows=useDashboardStore(s=>s.rows),base=useDashboardStore(s=>s.filter);
 const scopeKey=JSON.stringify(scope||{});
 const filter=useMemo(()=>({...base,...JSON.parse(scopeKey) as Partial<DashboardFilter>}),[base,scopeKey]);
 const filtered=useMemo(()=>filterRows(rows,filter),[rows,filter]);
 const summary=useMemo(()=>summarize(filtered),[filtered]);
 return {rows,filter,filtered,summary};
}
