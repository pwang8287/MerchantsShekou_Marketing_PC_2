import type { DashboardFilter,StatisticsPeriodType } from '../types';
import tree from '../mocks/organizationTree.json';
import { machineDate,periodAnchor,resolveStatisticsPeriod } from './statisticsPeriod';
export function selectOrganization(filter:DashboardFilter,value:string):DashboardFilter {
 const group=tree.children.find(item=>item.name===value);
 return {...filter,organization:value===tree.name||group?'':value,organizationNames:group?.children||[],organizationLabel:value,project:'',city:'',region:''};
}
export function commitPeriod(filter:DashboardFilter,next:Partial<DashboardFilter>):DashboardFilter {
 return resolveStatisticsPeriod({...filter,...next,region:'',city:'',project:'',channelObject:'',channelDetail:'',customer:''});
}
export function changePeriodType(filter:DashboardFilter,type:StatisticsPeriodType):DashboardFilter {
 const date=filter.metricDateRange?.[1]||filter.metricDate||machineDate();
 return commitPeriod(filter,{periodType:type,periodAnchor:type==='custom'?filter.periodAnchor:periodAnchor(type,date)});
}
