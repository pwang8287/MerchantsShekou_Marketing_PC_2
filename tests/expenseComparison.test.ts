import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expenseCategories } from '../src/charts/conversionComparison';
import { expenseFields } from '../src/charts/expenseComparison';
import { records } from '../src/mocks/data';
import { splitExpenses } from '../src/mocks/expenseOverview';

const rows = [
  { project:'甲', fee:1, amount:100 },
  { project:'乙', fee:9, amount:300 },
  { project:'丙', fee:2, amount:0 },
  { project:'丁', fee:0, amount:100 },
].map(item => ({...records[0], ...item}));

test('营销费用按四个指标降序排列，均值居中，分项与费用总额对账', () => {
  for (const {value} of expenseFields) {
    const categories = expenseCategories(rows,'project',value,true);
    const avg = categories[2];
    assert.equal(avg.average,true);
    assert.equal(avg.summary.fee,3);
    assert.equal(avg.summary.feeRate,2.4);
    const items = categories.filter(item => !item.average);
    const ranks = items.map(item => item.summary[value] ?? -Infinity);
    assert.deepEqual(ranks,[...ranks].sort((a,b) => b-a));
    for (const {name,summary} of items) {
      const row = rows.find(item => item.project === name)!;
      assert.equal(summary.nonTransaction,splitExpenses(row.fee,row.amount).nonTransaction);
      assert.equal(summary.transaction! + summary.nonTransaction!,row.fee);
    }
    for (const key of ['transaction','nonTransaction'] as const) {
      const mean = items.reduce((sum,item) => sum + item.summary[key]!,0) / items.length;
      assert.equal(avg.summary[key],mean);
    }
  }
});

test('零签约费率留空，零费用费率保留零，空列表不产生均值', () => {
  const items = expenseCategories(rows,'project','feeRate',true);
  assert.deepEqual(items.map(item => item.summary.feeRate),[3,1,2.4,0,null]);
  assert.deepEqual(expenseCategories([],'project','fee',true),[]);
});

test('真实数据缺少费用拆分时保留总额与费率，不填模拟明细', () => {
  for (const dimension of ['group','organization','project'] as const) {
    const items = expenseCategories(rows,dimension,'fee',false);
    assert.equal(items[0].summary.fee,dimension === 'project' ? 9 : 12);
    assert.ok(items.every(({summary}) => summary.transaction === null && summary.nonTransaction === null));
  }
});
