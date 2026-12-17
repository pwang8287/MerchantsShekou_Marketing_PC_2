import type { ContributionQuery,ContributionResult } from '../api/contribution';
import { organizationContribution,type OrganizationContributionNode } from '../utils/organizationContribution';
import { records } from './data';
import { channelCatalog } from './channels';
export function queryMockContribution(query:ContributionQuery):ContributionResult{
 const result=organizationContribution(records,query.filter,query.metric);
 const channel=channelCatalog.find(item=>item.id===query.sortField);
 const value=(node:OrganizationContributionNode)=>channel?node.channels[channel.name]??0:query.sortField==='share'?node.share??0:node.value;
 const direction=query.sortOrder==='ascend'?1:-1;
 const sort=(nodes:OrganizationContributionNode[]):OrganizationContributionNode[]=>nodes.map(node=>({...node,...(node.children?{children:sort(node.children)}:{})})).sort((a,b)=>direction*(value(a)-value(b))||a.id.localeCompare(b.id));
 return {...result,nodes:sort(result.nodes)};
}
