import type { SortOrder } from 'antd/es/table/interface';
export function TableSortIcon({order}:{order?:SortOrder}){
 return <svg className="table-sort-icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path className={order==='ascend'?'active':''} d="M1 5.5 6 .5 11 5.5Z"/><path className={order==='descend'?'active':''} d="M1 6.5 11 6.5 6 11.5Z"/></svg>;
}
