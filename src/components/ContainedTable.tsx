import { Table } from 'antd';
import type { TableProps } from 'antd';
import type { KeyboardEvent } from 'react';
import { token } from '../utils/theme';
import { useTableBodyOverflow } from '../hooks/useTableBodyOverflow';
interface ContainedTableProps<T extends object> extends Omit<TableProps<T>,'sticky'|'scroll'> {scrollX?:number|string;hideScrollbars?:boolean;pageSticky?:boolean;}
function scrollFromKeyboard(event:KeyboardEvent<HTMLDivElement>){
 if(event.target!==event.currentTarget||!['ArrowLeft','ArrowRight'].includes(event.key))return;
 const scroller=Array.from(event.currentTarget.querySelectorAll('div')).find(element=>element.scrollWidth>element.clientWidth&&/auto|scroll/.test(getComputedStyle(element).overflowX));
 if(!scroller)return;
 event.preventDefault();scroller.scrollBy({left:(event.key==='ArrowRight'?1:-1)*scroller.clientWidth/3});
}
export function ContainedTable<T extends object>({scrollX='max-content',hideScrollbars=false,pageSticky=false,...props}:ContainedTableProps<T>){
 const maxHeight=Number.parseFloat(token('table-body-max-height'));
 const {ref,overflow}=useTableBodyOverflow(maxHeight,props.dataSource);
 return <div ref={ref} className={hideScrollbars?'table-viewport table-viewport-hide-scrollbars':'table-viewport'} tabIndex={hideScrollbars?0:undefined} role={hideScrollbars?'region':undefined} aria-label={hideScrollbars?'数据表，可使用左右方向键横向浏览':undefined} onKeyDown={hideScrollbars?scrollFromKeyboard:undefined}><Table<T> {...props} sticky={pageSticky} onHeaderRow={props.onHeaderRow||(()=>({className:'contained-header-row'}))} scroll={{x:scrollX,...(!pageSticky&&overflow?{y:maxHeight}:{})}}/></div>;
}
