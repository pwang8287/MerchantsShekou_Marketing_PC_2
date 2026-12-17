import type { ColumnsType } from 'antd/es/table';
import type { SortOrder } from 'antd/es/table/interface';
import { TableSortIcon } from './TableSortIcon';
interface TableSortState {sortField:string;sortOrder:'ascend'|'descend';}
export function compactSortColumns<T extends object>(columns:ColumnsType<T>,sort?:TableSortState):ColumnsType<T>{
 return columns.map((column,index)=>{
  if('children' in column)return column;
  if(index===0)return {...column,sorter:undefined,sortOrder:undefined,sortIcon:undefined};
  if(!column.sorter)return column;
  const controlled=sort?{sortOrder:column.key===sort.sortField?sort.sortOrder:null,sortDirections:['ascend','descend','ascend'] as SortOrder[]}:{};
  return {...column,...controlled,sortIcon:()=>null,title:props=>{
   const order=props.sortColumns?.find(item=>item.column.key===column.key)?.order;
   const label=typeof column.title==='function'?column.title(props):column.title;
   return <span className="table-sort-title"><span className="table-sort-label">{label}</span><TableSortIcon order={order}/></span>;
  }};
 });
}
