import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectOrganization,commitPeriod,changePeriodType } from '../src/utils/globalFilters';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import tree from '../src/mocks/organizationTree.json';
import type { DashboardFilter } from '../src/types';
const base:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:'',period:['2025-05','2025-05'],periodType:'month',periodAnchor:'2025-05',channel:'线上获客',customer:'',basis:'签约口径'},new Date(2026,10,11));
test('总部、城市群及城市公司选择保持层级范围与原筛选一致',()=>{
 const group=tree.children[0],city=group.children[0];
 const company=selectOrganization(base,city);
 assert.equal(company.organization,city);
 const grouped=selectOrganization(company,group.name);
 assert.equal(grouped.organization,'');assert.deepEqual(grouped.organizationNames,group.children);
 const root=selectOrganization(grouped,tree.name);
 assert.equal(root.organization,'');assert.deepEqual(root.organizationNames,[]);
 assert.equal(root.channel,base.channel);assert.equal(base.organizationLabel,undefined);
});
test('历史月份切换年、季及自定义时沿用所选日期，周期变更清理附加条件',()=>{
 const year=changePeriodType(base,'year');
 assert.equal(year.periodAnchor,'2025');assert.deepEqual(year.metricDateRange,['2025-01-01','2025-12-31']);
 const quarter=changePeriodType(base,'quarter');
 assert.equal(quarter.periodAnchor,'2025-Q2');assert.deepEqual(quarter.metricDateRange,['2025-04-01','2025-06-30']);
 const custom=changePeriodType(base,'custom');assert.deepEqual(custom.metricDateRange,base.metricDateRange);
 const changed=commitPeriod({...base,project:'项目',customer:'客户',channelObject:'对象',channelDetail:'明细'},{periodAnchor:'2025-06'});
 assert.equal(changed.project,'');assert.equal(changed.customer,'');assert.equal(changed.channelObject,'');assert.equal(changed.channelDetail,'');
 assert.equal(changed.channel,base.channel);assert.equal(base.periodAnchor,'2025-05');
});
