import { useEffect,useRef,useState } from 'react';
import { Input,Select } from 'antd';
import type { InputRef } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { projects } from '../mocks/projectCatalog';
interface ProjectSelectorProps {value:string;onChange:(value:string)=>void;}
export function ProjectSelector({value,onChange}:ProjectSelectorProps){
 const [search,setSearch]=useState(''),[open,setOpen]=useState(false);
 const input=useRef<InputRef>(null),keyword=search.trim().toLowerCase();
 const options=projects.filter(project=>project.name.toLowerCase().includes(keyword)).map(project=>({value:project.name,label:project.name}));
 useEffect(()=>{if(open)input.current?.focus();},[open]);
 function visibility(visible:boolean){setOpen(visible);if(visible)setSearch('');}
 return <Select aria-label="选择项目" className="project-picker" value={value} options={options} open={open} onOpenChange={visibility} onChange={next=>{onChange(next);setOpen(false);}} notFoundContent="暂无匹配项目" popupRender={menu=><><div className="project-search" onKeyDown={event=>{if(event.key!=='Escape')event.stopPropagation();}}><Input ref={input} autoFocus aria-label="搜索项目名称" prefix={<SearchOutlined/>} placeholder="搜索项目名称" allowClear value={search} onChange={event=>setSearch(event.target.value)}/></div>{menu}</>}/>;
}
