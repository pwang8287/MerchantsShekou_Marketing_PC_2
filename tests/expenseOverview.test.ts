import { test } from 'node:test';
import assert from 'node:assert/strict';
import { periodBudget, splitExpenses } from '../src/mocks/expenseOverview';
import { records } from '../src/mocks/data';
import { expenseAttribution } from "../src/utils/expenseAttribution";
import { filterRows, summarize } from '../src/utils/metrics';
import type { DashboardFilter } from '../src/types';

test('费用按分配精度对账，非成交剔除促销，零费用无占比',()=>{
  for (const fee of [0,0.01,884.30,17086.58]) {
    const {groups}=splitExpenses(fee,10000);
    assert.equal(groups.reduce((s,g)=>s+Math.round(g.value*100),0),Math.round(fee*100));
  }
  assert.equal(splitExpenses(100,10000).nonTransaction,30);
  assert.ok(splitExpenses(0,0).groups.every(g=>g.percent===null));
});

const filter:DashboardFilter={organization:'',region:'',city:'',project:records[0].project,channel:'',customer:'',
  basis:'签约口径',period:['2026-12','2026-12']};
test('月度和年度新增成交费用进度，季度和自定义保持原有项目',()=>{
  for (const [periodType,prefix] of [['month','月度'],['year','年度'],['quarter','季度'],['custom','累计']] as const) {
    const budget=periodBudget(records,{...filter,periodType});
    const names = periodType==='month'||periodType==='year'
      ? ['销售费用','成交费用','非成交费用'] : ['销售费用','非成交费用'];
    assert.deepEqual(budget?.items.map(item=>item.name),names.map(name=>prefix+name+'使用进度'));
  }
});
test('按选定日期统计两项费用及预算，全年预测单独计算',()=>{
  for(const range of [['2026-06-01','2026-06-30'],['2026-04-01','2026-06-30'],
    ['2026-05-12','2026-06-03'],['2026-01-01','2026-12-31']] as [string,string][]){
    const f:DashboardFilter={...filter,period:[range[0].slice(0,7),range[1].slice(0,7)],metricDateRange:range};
    const result=periodBudget(records,f)!;
    const s=summarize(filterRows(records,f));
    assert.equal(result.items.length,2);
    const [fee,non]=result.items;
    assert.equal(fee.actual,s.fee);
    assert.equal(fee.plan,s.target*0.15/100);
    assert.equal(non.actual,splitExpenses(s.fee,s.amount).nonTransaction);
    assert.equal(non.plan,fee.plan*32/100);
    assert.equal(result.gap,s.completion-Number(fee.percent));
  }
  const year=summarize(filterRows(records,filter,['2026-01','2026-12'],false));
  assert.equal(periodBudget(records,filter)?.forecast,year.fee/year.amount*100);
  assert.equal(periodBudget([],filter),null);
});
test('科目归因与构成金额一致，二级贡献可对账，缺失对比不补零',()=>{
  for(const mode of ['mom','yoy'] as const){
    const all=expenseAttribution(records,filter,mode)!;
    for(const group of all.items){
      const result=expenseAttribution(records,filter,mode,group.name)!;
      assert.equal(result.current,group.current);
      assert.equal(result.previous,group.previous);
      assert.equal(result.items.reduce((s,i)=>s+Math.round(i.delta*100),0),Math.round(result.delta*100));
    }
  }
  assert.equal(expenseAttribution(filterRows(records,filter),filter),null);
});

test('四类费用归因使用原分配金额，按父级计算比例，剔除空置房',()=>{
  for (const fee of [0,0.01,884.30,17086.58]) {
    const {groups}=splitExpenses(fee,10000);
    assert.deepEqual(groups.map(group=>group.items.length),[2,8,4,2]);
    for (const group of groups) {
      assert.equal(group.items.reduce((sum,item)=>sum+Math.round(item.value*100),0),Math.round(group.value*100));
      for (const item of group.items) {
        assert.notEqual(item.id,'vacantProperty');
        assert.equal(item.percent,group.value ? item.value/group.value*100 : null);
      }
    }
  }
});
test('费用归因首尾标签随同比和跨年环比切换，月份补零',()=>{
  const january:DashboardFilter={...filter,periodType:'month',period:['2026-01','2026-01']};
  const mom=expenseAttribution(records,january,'mom');
  assert.equal(mom?.previousLabel,'2025年12月');
  assert.equal(mom?.currentLabel,'2026年01月');
  const yoy=expenseAttribution(records,january,'yoy');
  assert.equal(yoy?.previousLabel,'2025年01月');
  assert.equal(yoy?.currentLabel,'2026年01月');
});

test('月度、年度成交费用与非成交费用可对账，零预算不显示百分比',()=>{
  for(const periodType of ['month','year'] as const){
    const scope={...filter,periodType};
    const [sales,deal,non]=periodBudget(records,scope)!.items;
    assert.equal(Math.round((deal.actual+non.actual)*100),Math.round(sales.actual*100));
    assert.equal(deal.plan,sales.plan-non.plan);
    assert.equal(deal.percent,deal.actual/deal.plan*100);
    const zero=filterRows(records,scope).map(row=>({...row,target:0}));
    assert.equal(periodBudget(zero,scope)?.items[1].percent,null);
  }
});
