import { ConfigProvider,Tabs } from 'antd';
import type { ReactNode } from 'react';
import { token } from '../utils/theme';
interface SectionTabsProps<T extends string> {value:T;onChange:(value:T)=>void;items:{key:T;label:string}[];extra?:ReactNode;compact?:boolean;ariaLabel:string;}
export function SectionTabs<T extends string>({value,onChange,items,extra,compact=false,ariaLabel}:SectionTabsProps<T>){
 const theme={components:{Tabs:{inkBarColor:token('color-transparent'),horizontalItemPadding:'0',horizontalItemGutter:8}}};
 return <ConfigProvider theme={theme}><Tabs aria-label={ariaLabel} tabBarExtraContent={extra?{right:extra}:undefined} activeKey={value} onChange={key=>onChange(key as T)} items={items.map(item=>({key:item.key,label:<span className={`section-tab-label ${compact?'compact':''} ${value===item.key?'selected':''}`}>{item.label}</span>}))}/></ConfigProvider>;
}
