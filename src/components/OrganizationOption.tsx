import { Button } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { OrganizationBuildingIcon } from './OrganizationBuildingIcon';
interface OrganizationOptionProps {name:string;kind:'root'|'group'|'company';selected:boolean;showIcon?:boolean;onChoose:(name:string)=>void;}
export function OrganizationOption({name,kind,selected,showIcon=true,onChoose}:OrganizationOptionProps){
 const className=`organization-option organization-${kind} ${selected?'selected':''}`;
 return <Button type="text" className={className} aria-pressed={selected} onClick={event=>{event.stopPropagation();onChoose(name);}} onKeyDown={event=>event.stopPropagation()}>
 {showIcon&&(kind==='group'?<span className="organization-dot"/>:<OrganizationBuildingIcon/>)}<span>{name}</span>{selected&&<CheckOutlined className="organization-check"/>}
 </Button>;
}
