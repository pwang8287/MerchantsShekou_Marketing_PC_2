import { test } from 'node:test';
import assert from 'node:assert/strict';
import { channelTooltip } from '../src/charts/channelTooltip';
import { donutTooltip } from '../src/charts/donutTooltip';
import { propertyDonutColors } from '../src/charts/propertyDonut';
test('渠道提示框展示对应色点、阶段数量单位和两位占比',()=>{
 const html=channelTooltip({name:'自渠自拓',value:2627,percent:13.4,dataIndex:2},'到访人数','人');
 assert.ok(html.includes('channel-tooltip-dot-3'));assert.ok(html.includes('自渠自拓'));
 assert.ok(html.includes('到访人数：2,627 人'));assert.ok(html.includes('渠道占比：13.40%'));
});
test('渠道提示框保留零值、处理缺失并转义外部文本',()=>{
 const html=channelTooltip({name:'<img src=x>',value:0,percent:0},'到访人数','人');
 assert.ok(html.includes('到访人数：0 人'));assert.ok(html.includes('渠道占比：0.00%'));
 assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));
 const empty=channelTooltip({name:'渠道',value:null,percent:NaN},'数量','套');
 assert.ok(empty.includes('数量：-'));assert.ok(empty.includes('渠道占比：-'));
});

test('业态提示框使用对应业态色点及当前指标文案，布局与渠道一致',()=>{
 for(const label of ['签约套数','认购套数','可售套数']){
  const html=donutTooltip({name:'商业',value:145,percent:10.28,dataIndex:1},label,'套',propertyDonutColors,'业态占比');
  assert.ok(html.includes('donut-tooltip-dot-amber'));assert.ok(html.includes(`${label}：145 套`));
  assert.ok(html.includes('业态占比：10.28%'));assert.ok(!html.includes('渠道占比'));
 }
});
