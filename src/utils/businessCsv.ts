import type { ColumnsType } from 'antd/es/table';
import { fetchTable, type BusinessRow, type TableQuery } from '../api/table';
import { exportCsv } from './export';
import { businessExportHeader,formatProjectName } from './projectTableDisplay';

export async function downloadBusinessCsv(query:TableQuery,title:string,columns:ColumnsType<BusinessRow>) {
  const result = await fetchTable({...query,page:1,pageSize:100000});
  const headers = columns.map(col=>businessExportHeader(String(col.title),String(col.key),query.kind));
  const rows = result.items.map(row=>columns.map(col=>{
    const value = row[col.key as keyof BusinessRow];
    if(query.kind==='project'&&String(col.key)==='name'&&typeof value==='string')return formatProjectName(value,row.city);
    return typeof value==='string'||typeof value==='number'?value:'-';
  }));
  exportCsv(title,headers,rows,[query.search,query.stage]);
}
