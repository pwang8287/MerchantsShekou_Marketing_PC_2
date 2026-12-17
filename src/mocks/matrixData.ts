import type { MarketingPerformanceMetric } from '../types';
import { metadata } from './projectCatalog';
const metrics=['visits','visitPeople','subscriptions','subscriptionUnits','subscriptionTargetUnits','contracts','amount','target','collection','fee'] as const;
// 九宫格只下钻到渠道对象，合并更细的触点，避免为每位顾问复制无用明细。
export function compactMatrixRecords(rows:MarketingPerformanceMetric[]):MarketingPerformanceMetric[]{
 const currentYear=Number(metadata.updatedAt.slice(0,4));
 const groups=new Map<string,MarketingPerformanceMetric>();
 for(const row of rows){
  const year=Number(row.period.slice(0,4));
  if(year<currentYear-1||year>currentYear)continue;
  const key=JSON.stringify([row.project,row.period,row.channel,row.channelObjectId,row.customer,row.advisorId,row.advisor]);
  const existing=groups.get(key);
  if(existing){
   for(const metric of metrics)existing[metric]=(existing[metric]??0)+(row[metric]??0);
  }else groups.set(key,{...row,id:`matrix-${key}`,channelDetail:'',channelDetailId:''});
 }
 return [...groups.values()];
}
