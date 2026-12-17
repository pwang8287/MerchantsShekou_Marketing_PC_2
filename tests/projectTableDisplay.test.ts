import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatProjectMetric,projectExportHeader } from '../src/utils/projectTableDisplay';
test('项目指标在数据后显示单位，保留千分位与金额精度',()=>{
 assert.equal(formatProjectMetric(82894,'万元',2),'82,894.00 万元');
 assert.equal(formatProjectMetric(219,'套'),'219 套');
 assert.equal(formatProjectMetric(1268,'人'),'1,268 人');
 assert.equal(formatProjectMetric(4836.53,'元/套',2),'4,836.53 元/套');
 assert.equal(formatProjectMetric(47.27,'%',2),'47.27%');
});
test('零值带单位、缺失值不带单位；导出保留单位口径',()=>{
 assert.equal(formatProjectMetric(0,'万元',2),'0.00 万元');
 assert.equal(formatProjectMetric(null,'人'),'-');
 assert.equal(formatProjectMetric(undefined,'%'),'-');
 assert.equal(formatProjectMetric(NaN,'套'),'-');
 assert.equal(projectExportHeader('签约金额','amount'),'签约金额（万元）');
 assert.equal(projectExportHeader('月度签约达成率','monthlyCompletion'),'月度签约达成率（%）');
 assert.equal(projectExportHeader('项目名称','name'),'项目名称');
});

test('顾问／自渠CSV列头保留移至数据后的单位口径',async()=>{
 const {businessExportHeader}=await import('../src/utils/projectTableDisplay');
 assert.equal(businessExportHeader('签约金额','amount','advisor'),'签约金额（万元）');
 assert.equal(businessExportHeader('接待人数','visitPeople','advisor'),'接待人数（人）');
 assert.equal(businessExportHeader('平均成交周期','dealCycle','advisor'),'平均成交周期（天）');
 assert.equal(businessExportHeader('推荐到访人数','recommendedVisits','self'),'推荐到访人数（人）');
 assert.equal(businessExportHeader('转化率','referralConversion','self'),'转化率（%）');
 assert.equal(businessExportHeader('顾问名称','name','advisor'),'顾问名称');
});
