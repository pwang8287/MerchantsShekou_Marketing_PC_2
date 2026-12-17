import type { DashboardFilter } from '../types';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import type { OrganizationContributionNode } from '../utils/organizationContribution';
export interface ContributionQuery {filter:DashboardFilter;metric:ConversionStageKey;sortField:string;sortOrder:'ascend'|'descend';}
export interface ContributionResult {total:number;nodes:OrganizationContributionNode[];}
export async function fetchContribution(query:ContributionQuery):Promise<ContributionResult>{
 if(import.meta.env.VITE_USE_MOCK!=='false'){
  const {queryMockContribution}=await import('../mocks/contributionService');
  return queryMockContribution(query);
 }
 const response=await fetch(`${import.meta.env.VITE_API_BASE_URL||'/api'}/marketing/contribution/list`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(query)});
 if(!response.ok)throw new Error('组织贡献加载失败');
 const result:ContributionResult|null=await response.json();
 return {total:result?.total??0,nodes:result?.nodes??[]};
}
