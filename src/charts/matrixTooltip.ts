import { yMetricLabels,type MatrixYMetric } from '../utils/matrixYAxis';
import type { GridPoint,GridCell } from '../types/nineGrid';
import { bubbleSizeLabels, type BubbleSize } from '../utils/matrixBubbleSize';
import { fmt } from '../utils/metrics';
import { escapeHtml as escape } from '../utils/escapeHtml';
function row(label:string,value:string,highlight=false,tone?:GridCell['tone']){
 const regionClass=tone?{good:'region-good',risk:'region-risk',neutral:'region-neutral'}[tone]:'';
 return `<div class="matrix-tooltip-row"><span class="matrix-tooltip-label">${escape(label)}</span><span class="matrix-tooltip-value ${highlight?'highlight':''} ${regionClass}">${escape(value)}</span></div>`;
}
export function matrixTooltip(point:GridPoint,month:string,size:BubbleSize,dimension:'project'|'advisor'='project',yMetric:MatrixYMetric='dailyPeople'):string{
 const yUnit=yMetric==='feeRate'?'%':yMetric==='contractCost'?' 元/套':' 人/日';
 const yLabel=row(yMetricLabels[yMetric],fmt(point.y,2)+yUnit);
 const sizeName=bubbleSizeLabels[size];
 const fee=size==='fee'?row(sizeName,Number.isFinite(point.current.fee)?`${fmt(point.current.fee,2)} 万元`:'—'):'';
 const name=dimension==='advisor'?(point.records[0]?.advisor||'未分配顾问'):point.name;
 const project=dimension==='advisor'?row('项目名称',point.group):'';
 const divider='<div class="matrix-tooltip-divider"></div>';
 const cycle=size==='cycle'?row('平均成交周期',point.dealCycle===null?'-':`${fmt(point.dealCycle,2)} 天`):'';
 return `<div class="matrix-tooltip"><div class="matrix-tooltip-heading"><span class="matrix-tooltip-badge">气泡大小：${sizeName}</span></div><div class="matrix-tooltip-name" title="${escape(name)}">${escape(name)}</div>${row('统计周期',month)}${project}${divider}${row('接待人数',`${fmt(point.current.visitPeople)} 人`)}${yLabel}${row('到访至签约转化率',`${fmt(point.x,2)}%`)}${divider}${row('签约套数',`${fmt(point.current.contracts)} 套`)}${row('签约金额',`${fmt(point.current.amount,2)} 万元`)}${fee}${cycle}${divider}${row('所属区域',point.cell.name,true,point.cell.tone)}</div>`;
}
