import type { ColumnsType } from 'antd/es/table';
import { fetchTable, type BusinessRow, type TableQuery } from '../api/table';
import { exportCsv } from './export';
import { businessExportHeader } from './projectTableDisplay';
import { marketingPathRows } from './marketingRows';

export async function downloadBusinessCsv(query:TableQuery,title:string,columns:ColumnsType<BusinessRow>) {
  const result = await fetchTable({...query,page:1,pageSize:100000});
  const tree = result.items.some(row=>row.children?.length);
  const fields = columns.filter(col=>!tree || col.key!=='name');
  const headers = fields.map(col=>businessExportHeader(String(col.title),String(col.key),query.kind));
  if(tree) headers.unshift('城市群','城市','项目');
  const rows = marketingPathRows(result.items).map(({row,path})=>{
    const values = fields.map(col=>{
      const value = row[col.key as keyof BusinessRow];
      return typeof value==='string'||typeof value==='number'?value:'-';
    });
    return tree ? [path[0],path[1]??'',path[2]??'',...values] : values;
  });
  exportCsv(title,headers,rows,[query.search,query.stage]);
}
