import type { DashboardFilter } from '../types';
import type { ProjectDataRow } from '../utils/projectDataTable';
export type TableKind='project'|'advisor'|'self';
export type MarketingLevel = 'group' | 'organization' | 'project';
export interface TableQuery {level?: MarketingLevel;hierarchy?: boolean;kind:TableKind;filter:DashboardFilter;search:string;stage:string;page:number;pageSize:number;sortField:string;sortOrder:'ascend'|'descend';projects?:string[];}
export interface BusinessRow extends ProjectDataRow {
 level?: MarketingLevel;
 children?: BusinessRow[];
 nonTransaction?: number | null;
 feeUsage?: number | null;
 nonTransactionUsage?: number | null;
 id:string;project:string;city?:string;revisitRate:number|null;dealCycle:number|null;recommendedVisits:number;recommendedContracts:number;referralConversion:number|null; }
export interface TableResult {items:BusinessRow[];total:number;}
export async function fetchTable(query:TableQuery):Promise<TableResult>{
 if(import.meta.env.VITE_USE_MOCK!=='false'){const {queryMockTable}=await import('../mocks/tableService');return queryMockTable(query);}
 const response=await fetch(`${import.meta.env.VITE_API_BASE_URL||'/api'}/marketing/${query.kind}/list`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(query)});
 if(!response.ok)throw new Error('表格加载失败');const result:TableResult|null=await response.json();return result||{items:[],total:0};
}
