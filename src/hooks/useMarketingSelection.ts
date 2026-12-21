import { useState, type KeyboardEvent } from 'react';
import type { BusinessRow } from '../api/table';

export function useMarketingSelection(items:BusinessRow[],scope:string) {
  const [choice,setChoice]=useState({scope,id:''});
  if(choice.scope!==scope)setChoice({scope,id:''});
  const current=items.find(row=>row.id===choice.id);
  const toggle=(row:BusinessRow)=>setChoice({scope,id:current?.id===row.id?'':row.id});
  const onRow=(row:BusinessRow)=>({
    tabIndex:0,'aria-selected':current?.id===row.id,
    onClick:()=>toggle(row),
    onKeyDown:(event:KeyboardEvent<HTMLElement>)=>{
      if(event.target===event.currentTarget && event.key==='Enter')toggle(row);
    },
  });
  const rowClassName=(row:BusinessRow)=>current?.id===row.id?'project-choice selected':'project-choice';
  return {current,onRow,rowClassName};
}
