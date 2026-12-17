import { useState } from 'react';
import { Button,Popover } from 'antd';
import { useMatrixChannelStore } from '../stores/matrixChannel';
import { matrixChannelOptions } from '../utils/matrixChannels';
import { OrganizationChevronIcon } from './OrganizationChevronIcon';
import { OrganizationMenu } from './OrganizationMenu';
interface MatrixChannelSelectorProps {disabled?:boolean;}
const root=matrixChannelOptions[0];
const groups=(root.children||[]).map(group=>({name:group.title,children:(group.children||[]).map(child=>child.title)}));
const options=[root,...(root.children||[]).flatMap(group=>[group,...(group.children||[])])];
export function MatrixChannelSelector({disabled}:MatrixChannelSelectorProps){
 const {selection,setSelection}=useMatrixChannelStore();
 const [open,setOpen]=useState(false),[expanded,setExpanded]=useState<string[]>(['线下渠道']);
 const selected=options.find(option=>option.value===selection)?.title||root.title;
 function choose(name:string){
  setSelection(options.find(option=>option.title===name)?.value||'all');
  setOpen(false);
 }
 const content=<div className="organization-menu" onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}><div className="organization-tree"><OrganizationMenu groups={groups} rootName={root.title} showRoot value={selected} expanded={expanded} onExpand={setExpanded} onChoose={choose} showIcons={false} groupLabel="渠道"/></div></div>;
 return <Popover classNames={{root:'organization-popover',body:'organization-popover-body'}} content={content} trigger="click" placement="bottomLeft" arrow={false} open={open} onOpenChange={setOpen}><Button className={`organization-trigger matrix-channel-selector ${open?'open':''}`} aria-label="筛选渠道" aria-expanded={open} disabled={disabled} onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}>{selected}<OrganizationChevronIcon className="organization-caret"/></Button></Popover>;
}
