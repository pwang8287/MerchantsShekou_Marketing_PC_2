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

test('明细选择逐级缩小费用归因范围，项目仅保留科目',()=>{
  const city=selectOrganization(filter,'上海公司');
  const project={...city,project:'上海·招商苏河玺'};
  assert.deepEqual(expenseDimensions(project),[{value:'subject',label:'科目'}]);
  for(const scope of [filter,selectOrganization(filter,'东部城市群'),city,project]){
    for(const mode of ['yoy','mom'] as const){
      const base=expenseAttribution(records,scope,mode)!;
      for(const {value} of expenseDimensions(scope)){
        const result=expenseAttribution(records,scope,mode,'',value)!;
        assert.equal(result.current,base.current);
        assert.equal(result.previous,base.previous);
        assert.equal(result.items.reduce((sum,item)=>sum+Math.round(item.delta*100),0),Math.round(base.delta*100));
      }
    }
  }
});
