import {test} from 'node:test';
import assert from 'node:assert/strict';
import {expenseAttribution,expenseDimensions} from '../src/utils/expenseAttribution';
import {selectOrganization} from '../src/utils/globalFilters';
import {records} from '../src/mocks/data';
import type {DashboardFilter} from '../src/types';

const filter:DashboardFilter={organization:'',region:'',city:'',project:'',channel:'',customer:'',
  basis:'签约口径',period:['2026-11','2026-11'],periodType:'month'};
test('费用归因只提供科目和下级组织维度',()=>{
  const labels=(name:string)=>expenseDimensions(selectOrganization(filter,name)).map(o=>o.label);
  assert.deepEqual(labels('招商蛇口'),['科目','城市群','城市','项目']);
  assert.deepEqual(labels('南部城市群'),['科目','城市','项目']);
  assert.deepEqual(labels('深圳公司'),['科目','项目']);
});
test('切换归因维度保留科目与两期总额，贡献合计等于费用变化',()=>{
  for(const mode of ['yoy','mom'] as const){
    for(const subject of ['', '代理及中介渠道费','推广活动费']){
      const base=expenseAttribution(records,filter,mode,subject)!;
      for(const dim of ['group','organization','project'] as const){
        const result=expenseAttribution(records,filter,mode,subject,dim)!;
        for(const field of ['current','previous','delta'] as const){
          assert.equal(result[field],base[field]);
          assert.equal(result.items.reduce((sum,x)=>sum+Math.round(x[field]*100),0),Math.round(base[field]*100));
        }
      }
    }
  }
});
test('两期项目不重合时保留新增和退出贡献',()=>{
  const sample=[{...records[0],project:'退出',period:'2026-10',fee:20},
    {...records[0],project:'新增',period:'2026-11',fee:50}];
  const result=expenseAttribution(sample,filter,'mom','','project')!;
  assert.deepEqual(result.items.map(i=>[i.name,i.delta]),[['新增',50],['退出',-20]]);
});
