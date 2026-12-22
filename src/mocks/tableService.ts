import { marketingPathRows } from '../utils/marketingRows';
import { marketingTree, tableOrder } from './marketingTree';
import { records } from './data';
import { buildProjectDataRows } from '../utils/projectDataTable';
import { buildAdvisorProjectRows } from '../utils/advisorData';
import { simulatedDealCycle } from '../utils/dealCycle';
import type { TableQuery,BusinessRow,TableResult } from '../api/table';
function decorate(row:ReturnType<typeof buildProjectDataRows>[number],kind:TableQuery['kind']):BusinessRow{
 const visits=Math.round(row.visitPeople*.62),contracts=Math.round(row.contracts*.65);
 return {...row,id:JSON.stringify([row.name,row.records[0]?.project]),project:row.records[0]?.project||'',city:row.records[0]?.city||'',revisitRate:row.visitPeople?34+(row.visitPeople%24):null,dealCycle:simulatedDealCycle(row.records),recommendedVisits:visits,recommendedContracts:contracts,referralConversion:visits?contracts/visits*100:null};
}
function marketingLevelRows(rows:BusinessRow[],query:TableQuery) {
 const tree=marketingTree(rows,query);
 const keyword=query.search.trim();
 return marketingPathRows(tree)
   .filter(({row})=>row.level===query.level && row.name.includes(keyword))
   .map(({row})=>{
     const {children,...item}=row;
     return item;
   }).sort(tableOrder(query));
}

export function queryMockTable(query:TableQuery):TableResult {
 const project=query.kind==='project';
 const source=project?buildProjectDataRows(records,query.filter):buildAdvisorProjectRows(records,query.filter);
 const stage=project && query.level && query.level!=='project' ? '全部' : query.stage;
 const scoped=source.map(row=>decorate(row,query.kind))
   .filter(row=>!stage || stage==='全部'||row.salesStatus===stage)
   .filter(row=>!query.projects||query.projects.includes(row.project));
 let items:BusinessRow[];
 if(project && query.level)items=marketingLevelRows(scoped,query);
 else {
   const filtered=scoped.filter(row=>row.name.includes(query.search)||row.project.includes(query.search));
   items=project && query.hierarchy ? marketingTree(filtered,query) : filtered.sort(tableOrder(query));
 }
 return {items:items.slice((query.page-1)*query.pageSize,query.page*query.pageSize),total:items.length};
}
