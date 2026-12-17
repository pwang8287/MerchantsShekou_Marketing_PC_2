import { useMemo,useRef,useState } from 'react';
import { Button,Input,Popover } from 'antd';
import type { InputRef } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import tree from '../mocks/organizationTree.json';
import { OrganizationBuildingIcon } from './OrganizationBuildingIcon';
import { OrganizationChevronIcon } from './OrganizationChevronIcon';
import { OrganizationMenu } from './OrganizationMenu';
interface OrganizationSelectorProps { value:string;onChange:(value:string)=>void;disabled?:boolean; }
export function OrganizationSelector({value,onChange,disabled}:OrganizationSelectorProps) {
 const [open,setOpen]=useState(false),[search,setSearch]=useState('');
 const [expanded,setExpanded]=useState<string[]>(['南部城市群']);
 const input=useRef<InputRef>(null),keyword=search.trim().toLowerCase();
 const rootMatches=tree.name.toLowerCase().includes(keyword);
 const groups=useMemo(()=>tree.children.map(group=>({name:group.name,children:group.children.filter(name=>!keyword||rootMatches||group.name.toLowerCase().includes(keyword)||name.toLowerCase().includes(keyword))})).filter(group=>group.children.length),[keyword,rootMatches]);
 function visibility(visible:boolean){setOpen(visible);if(visible)setSearch('');}
 function choose(name:string){onChange(name);setOpen(false);}
 const content=<div className="organization-menu" onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}><div className="organization-search"><Input ref={input} aria-label="搜索组织" placeholder="搜索城市群或城市公司" prefix={<SearchOutlined/>} allowClear value={search} onChange={event=>setSearch(event.target.value)}/></div><div className="organization-tree"><OrganizationMenu groups={groups} rootName={tree.name} showRoot={!keyword||rootMatches} value={value} expanded={keyword?groups.map(group=>group.name):expanded} onExpand={setExpanded} onChoose={choose}/></div></div>;
 return <Popover classNames={{root:'organization-popover',body:'organization-popover-body'}} content={content} trigger="click" placement="bottomLeft" arrow={false} open={open} onOpenChange={visibility} afterOpenChange={visible=>{if(visible)input.current?.focus();}}><Button disabled={disabled} className={`organization-trigger ${open?'open':''}`} icon={<OrganizationBuildingIcon/>} aria-label="选择组织范围" aria-expanded={open} onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}>{value||tree.name}<OrganizationChevronIcon className="organization-caret"/></Button></Popover>;
}
