import { Button,Input,Radio,Dropdown,Checkbox } from 'antd';
import { DownloadOutlined,SettingOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { BusinessRow, TableQuery } from '../api/table';
import { levelNames } from './BusinessColumns';

interface Props {
  query:TableQuery;
  columns:ColumnsType<BusinessRow>;
  hidden:string[];
  setHidden:(keys:string[])=>void;
  search:(keyword:string)=>void;
  stage:(value:string)=>void;
  download:()=>void;
}

const stages=[{label:'全部',value:'全部'},{label:'新盘',value:'新开盘'},{label:'持销',value:'持续销售'},
  {label:'尾盘',value:'尾盘'},{label:'未开盘',value:'未开盘'}];

export function BusinessTableTools({query,columns,hidden,setHidden,search,stage,download}:Props) {
  const placeholder=query.level?'搜索'+levelNames[query.level]+'名称':'搜索顾问或项目名称';
  const settings=<div className="panel flex flex-col gap-2">{columns.map(col=>{
    const key=String(col.key);
    return <Checkbox disabled={query.kind==='project'&&key==='name'} key={key} checked={!hidden.includes(key)}
      onChange={event=>setHidden(event.target.checked?hidden.filter(item=>item!==key):[...hidden,key])}>
      {String(col.title)}
    </Checkbox>;
  })}</div>;
  return <div className="table-tools">
    <Input.Search aria-label={placeholder} allowClear className="search-input" placeholder={placeholder}
      value={query.search} onChange={event=>search(event.target.value)}/>
    {query.level==='project' && <Radio.Group className="table-stages" value={query.stage} options={stages}
      optionType="button" size="small" onChange={event=>stage(event.target.value)}/>}
    <div className="table-actions">
      <Dropdown trigger={['click']} popupRender={()=>settings}><Button icon={<SettingOutlined/>}>列设置</Button></Dropdown>
      <Button icon={<DownloadOutlined/>} onClick={download}>导出 CSV</Button>
    </div>
  </div>;
}
