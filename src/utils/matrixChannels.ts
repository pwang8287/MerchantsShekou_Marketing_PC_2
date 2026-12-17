import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { channelCatalog } from '../mocks/channels';
export type MatrixChannelGroup='全渠道'|'线下渠道'|'线上渠道';
export interface MatrixChannelSelection {selection:string;channelGroup:MatrixChannelGroup;subChannel:string;}
interface ChannelOption {title:string;value:string;children?:ChannelOption[];}
const online=channelCatalog.find(channel=>channel.name==='线上获客');
export const matrixChannelOptions:ChannelOption[]=[{title:'全渠道',value:'all',children:[
 {title:'线下渠道',value:'offline',children:channelCatalog.filter(channel=>channel.name!=='线上获客').map(channel=>({title:channel.name,value:`channel:${channel.id}`}))},
 {title:'线上渠道',value:'online',children:online?.objects.map(object=>({title:object.name,value:`object:${object.id}`}))||[]},
]}];
export function resolveMatrixChannel(selection:string):MatrixChannelSelection{
 if(selection==='offline')return {selection,channelGroup:'线下渠道',subChannel:''};
 if(selection==='online')return {selection,channelGroup:'线上渠道',subChannel:''};
 const channel=channelCatalog.find(item=>selection===`channel:${item.id}`&&item.name!=='线上获客');
 if(channel)return {selection,channelGroup:'线下渠道',subChannel:channel.name};
 const object=online?.objects.find(item=>selection===`object:${item.id}`);
 if(object)return {selection,channelGroup:'线上渠道',subChannel:object.id};
 return {selection:'all',channelGroup:'全渠道',subChannel:''};
}

export function matrixAnalysisFilter(filter:DashboardFilter,selection:MatrixChannelSelection):DashboardFilter{
 return {...filter,channel:selection.channelGroup==='线上渠道'?'线上获客':selection.channelGroup==='线下渠道'?selection.subChannel:'',channelObject:selection.channelGroup==='线上渠道'?selection.subChannel:'',channelDetail:''};
}
export function matrixPopulation(rows:MarketingPerformanceMetric[],selection:MatrixChannelSelection){
 return selection.channelGroup==='线下渠道'?rows.filter(row=>row.channel!=='线上获客'):rows;
}
