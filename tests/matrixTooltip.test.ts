import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matrixTooltip } from '../src/charts/matrixTooltip';
import { buildReceptionHistory } from '../src/utils/advisorReceptionMatrix';
import { records } from '../src/mocks/data';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import type { DashboardFilter } from '../src/types';
const filter:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],channel:'',customer:'',basis:'签约口径',periodType:'month',periodAnchor:'2026-11'},new Date(2026,10,11));
const point=buildReceptionHistory(records,filter,'project',3)[2].result.points[0];
test('气泡名称与区域文本转义，不能注入提示框HTML',()=>{
 const html=matrixTooltip({...point,name:'<img src=x onerror="alert(1)">',cell:{...point.cell,name:'<script>区域</script>'}},'2026-09','amount');
 assert.ok(!html.includes('<img'));assert.ok(!html.includes('<script>'));
 assert.ok(html.includes('&lt;img'));assert.ok(html.includes('&quot;'));assert.ok(html.includes('2026-09'));
});
test('零值仍显示为零，周期无值显示缺省，周期字段只在相应模式出现',()=>{
 const zero={...point,x:0,y:0,dealCycle:null,current:{...point.current,visitPeople:0,contracts:0,amount:0}};
 const cycle=matrixTooltip(zero,'2026-11','cycle'),amount=matrixTooltip(zero,'2026-11','amount');
 assert.ok(cycle.includes('0.00%'));assert.ok(cycle.includes('0 人'));assert.ok(cycle.includes('0.00 万元'));
 assert.ok(cycle.includes('平均成交周期'));assert.ok(!amount.includes('平均成交周期'));
});

test('所属区域沿用九宫格列的色调，转化率使用常规文字色',()=>{
 const tones=['risk','neutral','good'] as const;
 for(const [col,tone] of tones.entries())for(let row=0;row<3;row++){
  const cell={...point.cell,row,col,tone,name:`${['低','中','高'][row]}量${['低','中','高'][col]}转化`};
  const html=matrixTooltip({...point,cell},'2026-11','amount');
  assert.ok(html.includes(`class="matrix-tooltip-value highlight region-${tone}">${cell.name}</span>`));
  assert.ok(html.includes(`class="matrix-tooltip-value  ">${point.x.toFixed(2)}%</span>`));
 }
});

test('顾问标题不重复项目，项目名称属性位于统计周期之后',()=>{
 const advisor={...point,name:'顾问01 · 上海项目',group:'上海项目',records:[{...point.records[0],advisor:'顾问01'}]};
 const html=matrixTooltip(advisor,'2026-11','amount','advisor');
 assert.ok(html.includes('title="顾问01">顾问01</div>'));assert.ok(!html.includes('顾问01 · 上海项目'));
 assert.ok(html.indexOf('统计周期')<html.indexOf('项目名称'));assert.ok(html.indexOf('项目名称')<html.indexOf('接待人数'));
 assert.ok(html.includes('上海项目'));
 assert.ok(!matrixTooltip(point,'2026-11','amount','project').includes('项目名称'));
 const escaped=matrixTooltip({...advisor,group:'<img src=x>'},'2026-11','amount','advisor');assert.ok(!escaped.includes('<img'));assert.ok(escaped.includes('&lt;img'));
});

test('项目和顾问营销费用提示使用万元、千分位和两位小数，保留实际零值',()=>{
 for(const dimension of ['project','advisor'] as const){
  for(const [fee,text] of [[1234.56,'1,234.56 万元'],[0,'0.00 万元']] as const){
   const sample={...point,current:{...point.current,fee}};
   const html=matrixTooltip(sample,'2026年11月','fee',dimension);
   assert.ok(html.includes('气泡大小：营销费用'));
   assert.ok(html.includes(text));
   assert.ok(!matrixTooltip(sample,'2026年11月','amount',dimension).includes('营销费用'));
  }
 }
});
