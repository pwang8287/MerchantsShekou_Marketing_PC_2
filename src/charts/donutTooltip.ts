import type { TooltipComponentOption } from 'echarts';
import { escapeHtml } from '../utils/escapeHtml';
import { fmt } from '../utils/metrics';
import { fontSize,token } from '../utils/theme';
import { chartBase } from './common';
export interface DonutTooltipItem {name:string;value?:number|null;percent?:number|null;dataIndex?:number;}
export type DonutColor='accent'|'amber'|'red'|`channel-${1|2|3|4|5|6|7}`;
export const channelTooltipColors:DonutColor[]=['channel-1','channel-2','channel-3','channel-4','channel-5','channel-6','channel-7'];
export function donutTooltip(item:DonutTooltipItem,label:string,unit:string,colors:DonutColor[],shareLabel='占比',digits=0):string{
 const index=Number.isInteger(item.dataIndex)&&item.dataIndex!>=0?item.dataIndex!:0;
 const color=colors[index%colors.length]||'channel-1';
 const value=item.value!=null&&Number.isFinite(item.value)?`${fmt(item.value,digits)} ${escapeHtml(unit)}`:'-';
 const share=item.percent!=null&&Number.isFinite(item.percent)?`${fmt(item.percent,2)}%`:'-';
 const dotClass=color.startsWith('channel-')?`channel-tooltip-dot-${color.slice(8)}`:`donut-tooltip-dot-${color}`;
 return `<div class="channel-tooltip-content"><div><span class="channel-tooltip-dot ${dotClass}"></span>${escapeHtml(item.name)}</div><div>${escapeHtml(label)}：${value}</div><div>${escapeHtml(shareLabel)}：${share}</div></div>`;
}
export function donutTooltipOption(label:string,unit:string,colors:DonutColor[],shareLabel='占比',digits=0):TooltipComponentOption{
 return {...chartBase().tooltip as TooltipComponentOption,trigger:'item',className:'channel-donut-tooltip',padding:Number.parseFloat(token('space-control')),borderWidth:1,borderColor:token('color-channel-tooltip-border'),textStyle:{color:token('color-channel-tooltip-text'),fontSize:fontSize('xs'),fontFamily:token('font-sans')},extraCssText:'border-radius:var(--radius-small);box-shadow:var(--shadow-channel-tooltip);',formatter:(params:unknown)=>donutTooltip(params as DonutTooltipItem,label,unit,colors,shareLabel,digits)};
}
