import type { MarketingPerformanceMetric } from '../types';
export interface DashboardResponse { rows:MarketingPerformanceMetric[]; updatedAt:string; }
export async function fetchDashboard():Promise<DashboardResponse> {
 if(import.meta.env.VITE_USE_MOCK!=='false') { const {records,metadata}=await import('../mocks/data');return {rows:records,updatedAt:metadata.updatedAt}; }
 const response=await fetch(`${import.meta.env.VITE_API_BASE_URL||'/api'}/marketing/dashboard`,{credentials:'include'});
 if(!response.ok) throw new Error(`数据加载失败（${response.status}）`);
 const body: {code:number;data:MarketingPerformanceMetric[]|null;updatedAt:string;message?:string}=await response.json();
 if(body.code!==0) throw new Error(body.message||'数据加载失败');
 return {rows:body.data||[],updatedAt:body.updatedAt||''};
}
