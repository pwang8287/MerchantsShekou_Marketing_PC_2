import { channelLeaves } from './channels';
import { allocateInteger } from './allocation';
import { projects } from './projectCatalog';
type Project=typeof projects[number];
export function baseFact(year:number,month:number,p:Project,pi:number,ci:number,ti:number){
          const season = 0.84 + month * 0.025 + Math.sin(month + pi) * 0.13;
          const growth =
            year === 2026
              ? 1 +
                [-0.23, -0.1, 0.02, 0.17, 0.28, -0.05, 0.09, 0.21][pi % 8] +
                [-0.12, 0.07, 0.2, -0.02, 0.04, 0.13, -0.08][ci]
              : 1;
          const costFactor =
            year === 2026
              ? 1 +
                [-0.1, 0.14, -0.02, -0.16, 0.12, 0.04, 0.18, -0.07][pi % 8] +
                [-0.13, 0, 0.12, 0.05, -0.08, 0.08, -0.02][ci]
              : 1;
          const visits = Math.round(Math.round((84 + pi * 7 + ci * 19 + ti * 11) * season * growth) * (0.31 + ci * 0.025)),
            subscriptions = Math.round(visits * (0.23 + ti * 0.025)),
            contracts = Math.round(subscriptions * (0.75 + ci * 0.02));
          const amount = Math.round(contracts * (220 + ti * 90) * p.factor),
            target = Math.round((3300 + pi * 220 + ci * 450 + ti * 350) * p.factor),
            collection = Math.round(amount * (0.83 + ci * 0.018));
          const feeCents = Math.round(
            (visits * (ci === 0 ? 110 : 210 + ci * 65) * costFactor) / (31 + ci * 2.5),
          );
 return {visits,subscriptions,contracts,amount,target,collection,feeCents};
}
export function factParts(year:number,month:number,p:Project,pi:number,ci:number,ti:number,channel:string){
 const {visits,subscriptions,contracts,amount,target,collection,feeCents}=baseFact(year,month,p,pi,ci,ti);
          const period = `${year}-${String(month).padStart(2, '0')}`;
          const leaves = channelLeaves.filter((l) => l.channel === channel);
          // 子对象采用稳定但不同的年度份额；基础业绩只分配一次，不并存父级重复事实。
          const sales = leaves.map(
            (l, i) =>
              1 +
              ((i + pi + ti) % 4) * 0.2 +
              (year === 2026 ? [-0.35, 0.45, -0.1, 0.25][(l.objectIndex + pi) % 4] : 0),
          );
          const traffic = leaves.map(
            (l, i) =>
              1 +
              ((i + pi + ti) % 4) * 0.2 +
              (year === 2026 ? [0.35, -0.25, 0.2, -0.1][(l.objectIndex + pi) % 4] : 0),
          );
          const contractParts = allocateInteger(contracts, sales),
            extraSubs = allocateInteger(subscriptions - contracts, traffic),
            extraVisits = allocateInteger(visits - subscriptions, traffic);
          const subscriptionParts = contractParts.map((v, i) => v + extraSubs[i]),
            visitParts = subscriptionParts.map((v, i) => v + extraVisits[i]);
          const moneyWeights = contractParts.some(Boolean) ? contractParts : sales;
          const amounts = allocateInteger(amount, moneyWeights),
            targets = allocateInteger(target, traffic),
            collections = allocateInteger(collection, moneyWeights),
            fees = allocateInteger(feeCents, traffic),
            visitPeopleParts = allocateInteger(Math.round(visits * (1.3 + ti * 0.12)), visitParts),
            subscriptionUnitParts = allocateInteger(
              subscriptions + Math.round(subscriptions * 0.04),
              subscriptionParts,
            ),
            subscriptionTargets = allocateInteger(
              Math.round((18 + pi * 2 + ci * 2 + ti * 2) * p.factor),
              traffic,
            );
 return {period,leaves,visitParts,visitPeopleParts,subscriptionParts,subscriptionUnitParts,subscriptionTargets,contractParts,amounts,targets,collections,fees};
}
