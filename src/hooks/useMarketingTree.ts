import { useEffect, useMemo, useState, type Key, type KeyboardEvent } from 'react';
import type { TableProps } from 'antd';
import type { BusinessRow } from '../api/table';
import { marketingPathRows } from '../utils/marketingRows';

export function useMarketingTree(items: BusinessRow[], search:string, scopeKey:string) {
  const rows = useMemo(()=>marketingPathRows(items).map(item=>item.row),[items]);
  const parents = useMemo(()=>rows.filter(row=>row.children?.length).map(row=>row.id),[rows]);
  const [expansion,setExpansion] = useState<{search:string;keys:readonly Key[]}>({search:'',keys:[]});
  const [selectedId,select] = useState('');
  useEffect(()=>select(''),[scopeKey,search]);
  const current = rows.find(row=>row.id===selectedId);
  const keys = expansion.search === search ? expansion.keys : search ? parents : [];
  const allOpen = parents.length > 0 && parents.every(id=>keys.includes(id));
  const change = (next: readonly Key[])=>setExpansion({search,keys:next});
  const toggle = (row:BusinessRow) => select(id=>id===row.id?'':row.id);
  const expandable:TableProps<BusinessRow>['expandable'] = {
    expandedRowKeys:keys, onExpandedRowsChange:change, indentSize:16,
  };
  const onRow = (row:BusinessRow)=>({
    tabIndex:0, 'aria-selected':current?.id===row.id,
    onClick:()=>toggle(row),
    onKeyDown:(event:KeyboardEvent<HTMLElement>)=>{
      if(event.target===event.currentTarget && event.key==='Enter')toggle(row);
    },
  });
  const rowClassName = (row:BusinessRow)=> {
    const kind = row.children?.length ? ' marketing-summary' : '';
    return 'project-choice'+kind+(current?.id===row.id?' selected':'');
  };
  return {current,expandable,onRow,rowClassName,allOpen,hasParents:parents.length>0,
    toggleAll:()=>change(allOpen?[]:parents)};
}
