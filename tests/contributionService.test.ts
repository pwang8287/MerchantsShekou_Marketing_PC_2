import { test } from 'node:test';
import assert from 'node:assert/strict';
import { queryMockContribution } from '../src/mocks/contributionService';
import { channelCatalog } from '../src/mocks/channels';
import { organizationContribution,type OrganizationContributionNode } from '../src/utils/organizationContribution';
import { records } from '../src/mocks/data';
import type { ContributionQuery } from '../src/api/contribution';
const query:ContributionQuery={filter:{organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],channel:'',customer:'',basis:'签约口径',periodType:'month',periodAnchor:'2026-11'},metric:'visitPeople',sortField:'value',sortOrder:'ascend'};
function assertSorted(nodes:OrganizationContributionNode[],value:(node:OrganizationContributionNode)=>number,direction:number){
 for(let index=1;index<nodes.length;index++)assert.ok(direction*(value(nodes[index])-value(nodes[index-1]))>=0);
 for(const node of nodes)if(node.children)assertSorted(node.children,value,direction);
}
test('组织贡献对完整层级按数量、占比和各渠道双向排序，保留总量和节点',()=>{
 const original=organizationContribution(records,query.filter,query.metric);
 const ids=(nodes:OrganizationContributionNode[]):string[]=>nodes.flatMap(node=>[node.id,...ids(node.children||[])]).sort();
 for(const sortField of ['value','share',...channelCatalog.map(channel=>channel.id)]){
  const channel=channelCatalog.find(item=>item.id===sortField);
  const value=(node:OrganizationContributionNode)=>channel?node.channels[channel.name]??0:sortField==='share'?node.share??0:node.value;
  for(const sortOrder of ['ascend','descend'] as const){
   const result=queryMockContribution({...query,sortField,sortOrder});
   assert.equal(result.total,original.total);assert.deepEqual(ids(result.nodes),ids(original.nodes));
   assertSorted(result.nodes,value,sortOrder==='ascend'?1:-1);
  }
 }
});
test('组织贡献沿用当前组织和时间筛选，空期间返回空树',()=>{
 const all=queryMockContribution(query);
 const organization=records.find(row=>row.period==='2026-11')!.organization;
 const result=queryMockContribution({...query,filter:{...query.filter,organization}});
 const expected=organizationContribution(records,{...query.filter,organization},query.metric);
 assert.ok(result.total<all.total);assert.equal(result.total,expected.total);
 assert.deepEqual(queryMockContribution({...query,filter:{...query.filter,period:['2024-01','2024-01']}}),{total:0,nodes:[]});
});
