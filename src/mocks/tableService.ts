import { records } from './data';
import { buildProjectDataRows } from '../utils/projectDataTable';
import { buildAdvisorProjectRows } from '../utils/advisorData';
import { simulatedDealCycle } from '../utils/dealCycle';
import type { TableQuery,BusinessRow,TableResult } from '../api/table';
function decorate(row:ReturnType<typeof buildProjectDataRows>[number],kind:TableQuery['kind']):BusinessRow{
 const visits=Math.round(row.visitPeople*.62),contracts=Math.round(row.contracts*.65);
 return {...row,id:JSON.stringify([row.name,row.records[0]?.project]),project:row.records[0]?.project||'',revisitRate:row.visitPeople?34+(row.visitPeople%24):null,dealCycle:simulatedDealCycle(row.records),recommendedVisits:visits,recommendedContracts:contracts,referralConversion:visits?contracts/visits*100:null};
}
export function queryMockTable(query:TableQuery):TableResult {
 const source=query.kind==='project'?buildProjectDataRows(records,query.filter):buildAdvisorProjectRows(records,query.filter);
 const items=source.map(row=>decorate(row,query.kind)).filter(row=>row.name.includes(query.search)||row.project.includes(query.search)).filter(row=>query.stage==='全部'||!query.stage||row.salesStatus===query.stage).filter(row=>!query.projects||query.projects.includes(row.project));
 const direction=query.sortOrder==='ascend'?1:-1,field=query.sortField as keyof BusinessRow;
 items.sort((a,b)=>{const left=a[field],right=b[field];return typeof left==='number'&&typeof right==='number'?(left-right)*direction:String(left??'').localeCompare(String(right??''),'zh-CN')*direction;});
 return {items:items.slice((query.page-1)*query.pageSize,query.page*query.pageSize),total:items.length};
}
