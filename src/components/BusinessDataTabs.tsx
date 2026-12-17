import type { ReactNode } from 'react';
import type { TableKind } from '../api/table';
import { SectionTabs } from './SectionTabs';
interface BusinessDataTabsProps {value:TableKind;onChange:(value:TableKind)=>void;extra:ReactNode;}
const items:{key:TableKind;label:string}[]=[{key:'advisor',label:'顾问数据'},{key:'self',label:'自渠数据'}];
export function BusinessDataTabs({value,onChange,extra}:BusinessDataTabsProps){
 return <SectionTabs ariaLabel="项目顾问及自渠数据" value={value} onChange={onChange} items={items} extra={extra}/>;
}
