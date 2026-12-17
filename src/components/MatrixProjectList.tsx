import { Button,Empty,Input,Tooltip } from 'antd';
import type { AggregateRow } from '../types';
import { CityDot } from './CityDot';
interface MatrixProjectListProps {items:AggregateRow[];search:string;selected:string;cities:string[];onSearch:(value:string)=>void;onSelect:(value:string)=>void;}
export function MatrixProjectList({items,search,selected,cities,onSearch,onSelect}:MatrixProjectListProps){
 return <aside className="panel matrix-project-sidebar" aria-label="项目列表"><div className="matrix-project-search"><Input size="small" allowClear aria-label="搜索项目" placeholder="请输入项目名称搜索" value={search} onChange={event=>onSearch(event.target.value)}/><div className="matrix-project-count"><strong>共 {items.length} 个项目</strong>{selected&&<Button size="small" type="link" onClick={()=>onSelect('')}>清除选择</Button>}</div></div><div className="matrix-project-list">
 {items.map(item=><Tooltip key={item.name} title={item.name}><button type="button" className={`matrix-project-item ${selected===item.name?'selected':''}`} aria-pressed={selected===item.name} onClick={()=>onSelect(selected===item.name?'':item.name)}><CityDot city={item.records[0]?.city||''} cities={cities}/><span className="matrix-project-name">{item.name}</span></button></Tooltip>)}
 {!items.length&&<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无匹配项目"/>}</div></aside>;
}
