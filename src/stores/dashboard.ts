import { create } from 'zustand';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { fetchDashboard } from '../api/dashboard';
import { machineDate, resolveStatisticsPeriod } from '../utils/statisticsPeriod';
export function defaultFilter(): DashboardFilter {
 const date=machineDate();
 return resolveStatisticsPeriod({periodType:'month',periodAnchor:date.slice(0,7),period:[date.slice(0,7),date.slice(0,7)],organization:'',organizationLabel:'招商蛇口',organizationNames:[],region:'',city:'',project:'',channel:'',customer:'',basis:'签约口径'});
}
interface DashboardState {
 filter:DashboardFilter; rows:MarketingPerformanceMetric[]; status:'loading'|'ready'|'error'; error:string; updatedAt:string;
 setFilter:(filter:DashboardFilter)=>void; reset:()=>void; load:()=>Promise<void>;
}
export const useDashboardStore=create<DashboardState>((set)=>({
 filter:defaultFilter(), rows:[], status:'loading',error:'',updatedAt:'',
 setFilter:(filter)=>set({filter}), reset:()=>set({filter:defaultFilter()}),
 load:async()=>{set({status:'loading',error:''});try { const data=await fetchDashboard();set({...data,status:'ready'}); } catch(error){set({status:'error',error:error instanceof Error?error.message:'加载失败'});} }
}));
