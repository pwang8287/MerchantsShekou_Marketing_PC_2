import type { BusinessRow } from '../api/table';
import type { DashboardFilter } from '../types';
import tree from '../mocks/organizationTree.json';
import { channelRankingDimensions } from './channelRanking';
import type { AttributionDimension } from './conversionAttribution';

const labels: Record<AttributionDimension,string> = {
  channel:'渠道', group:'城市群', organization:'城市', project:'项目',
};

export function marketingScope(filter:DashboardFilter,row?:Pick<BusinessRow,'name'|'level'>):DashboardFilter {
  if (!row) return filter;
  if (row.level==='group') {
    const members = tree.children.find(group=>group.name===row.name)?.children ?? [];
    const organizationNames = members.filter(name=>!filter.organizationNames?.length || filter.organizationNames.includes(name));
    return {...filter, organizationNames, organizationLabel:row.name};
  }
  if (row.level==='organization') return {...filter,organization:row.name,organizationLabel:row.name};
  return {...filter,project:row.name};
}

export function scopeName(filter:DashboardFilter) {
  return filter.project || filter.organization || filter.city || filter.region || filter.organizationLabel || tree.name;
}

export function attributionDimensions(filter:DashboardFilter) {
  const dimensions:AttributionDimension[]=['channel'];
  if (!filter.project) dimensions.push(...channelRankingDimensions(filter));
  return dimensions.map(value=>({value,label:labels[value]}));
}
