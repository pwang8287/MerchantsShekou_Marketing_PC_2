import type { MarketingPerformanceMetric } from '../types';
import {channelCatalog} from './channels';
import {projects} from './projectCatalog';
import {factParts} from './factFactory';
export {projects,metadata} from './projectCatalog';
export const channels=channelCatalog.map(item=>item.name);
export const customers=['首置客群','改善客群','高端客群'];
function facts(year:number,month:number,pi:number,ci:number,ti:number):MarketingPerformanceMetric[]{
 const p=projects[pi],channel=channels[ci],customer=customers[ti];
 const {period,leaves,visitParts,visitPeopleParts,subscriptionParts,subscriptionUnitParts,subscriptionTargets,contractParts,amounts,targets,collections,fees}=factParts(year,month,p,pi,ci,ti,channel);
 return leaves.map((leaf, i) => ({
              id: `${period}-${pi}-${ci}-${ti}-${leaf.channelDetailId}`,
              organization: p.organization,
              region: p.region,
              city: p.city,
              project: p.name,
              period,
              channel,
              channelObject: leaf.channelObject,
              channelObjectId: leaf.channelObjectId,
              channelDetail: leaf.channelDetail,
              channelDetailId: leaf.channelDetailId,
              customer,
              property: ti === 2 ? '低密住宅' : '高层住宅',
              area: ['90㎡以下', '90–140㎡', '140㎡以上'][ti],
              visits: visitParts[i],
              visitPeople: visitPeopleParts[i],
              subscriptionUnits: subscriptionUnitParts[i],
              subscriptionTargetUnits: subscriptionTargets[i],
              subscriptions: subscriptionParts[i],
              contracts: contractParts[i],
              amount: amounts[i],
              target: targets[i],
              collection: collections[i],
              fee: fees[i] / 100,
            }));

}
export const records:MarketingPerformanceMetric[]=[];
for(const year of [2025,2026])
 for(let month=1;month<=12;month++)
  projects.forEach((_,pi)=>channels.forEach((_,ci)=>customers.forEach((_,ti)=>records.push(...facts(year,month,pi,ci,ti)))));
