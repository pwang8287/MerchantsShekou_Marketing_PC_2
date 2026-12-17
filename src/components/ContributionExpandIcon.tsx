import type { TableProps } from 'antd';
import type { OrganizationContributionNode } from '../utils/organizationContribution';
import { OrganizationChevronIcon } from './OrganizationChevronIcon';
type ExpandProps=Parameters<NonNullable<NonNullable<TableProps<OrganizationContributionNode>['expandable']>['expandIcon']>>[0];
export function ContributionExpandIcon({expanded,expandable,record,onExpand}:ExpandProps){
 if(!expandable)return <span className="contribution-expand-placeholder" aria-hidden="true"/>;
 return <button type="button" className="contribution-expand" aria-label={`${expanded?'收起':'展开'}${record.name}`} aria-expanded={expanded} onClick={event=>{event.stopPropagation();onExpand(record,event);}}><OrganizationChevronIcon direction={expanded?'down':'right'}/></button>;
}
