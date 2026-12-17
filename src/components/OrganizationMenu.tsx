import { Collapse,Empty } from 'antd';
import { OrganizationChevronIcon } from './OrganizationChevronIcon';
import { OrganizationOption } from './OrganizationOption';
interface OrganizationGroup {name:string;children:string[];}
interface OrganizationMenuProps {groups:OrganizationGroup[];rootName:string;showRoot:boolean;showIcons?:boolean;groupLabel?:string;value:string;expanded:string[];onExpand:(keys:string[])=>void;onChoose:(name:string)=>void;}
export function OrganizationMenu({groups,rootName,showRoot,value,expanded,onExpand,onChoose,showIcons=true,groupLabel='城市群'}:OrganizationMenuProps){
 const items=groups.map(group=>({key:group.name,classNames:{header:'organization-group-header'},label:<OrganizationOption showIcon={showIcons} name={group.name} kind="group" selected={value===group.name} onChoose={onChoose}/>,children:<div>{group.children.map(name=><OrganizationOption showIcon={showIcons} key={name} name={name} kind="company" selected={value===name} onChoose={onChoose}/>)}</div>}));
 if(!showRoot&&!groups.length)return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无匹配组织"/>;
 return <>{showRoot&&<OrganizationOption showIcon={showIcons} name={rootName} kind="root" selected={value===rootName} onChoose={onChoose}/>}<Collapse ghost items={items} activeKey={expanded} onChange={onExpand} expandIconPosition="end" collapsible="icon" expandIcon={({isActive})=><span className="organization-expand" aria-label={`${isActive?'收起':'展开'}${groupLabel}`}><OrganizationChevronIcon direction={isActive?'down':'right'}/></span>}/></>;
}
