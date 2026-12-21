import { escapeHtml } from '../utils/escapeHtml';
import { fmt } from '../utils/metrics';
import type { AttributionComparison } from '../utils/conversionAttribution';

export interface Contribution {
  name:string;
  current:number;
  previous:number;
  delta:number;
}
export type AttributionUnit = '万元' | '人' | '套';
interface PeriodLabels {currentLabel:string;previousLabel:string}

export function attributionTooltip(item:Contribution, periods:PeriodLabels, mode:AttributionComparison, unit:AttributionUnit) {
  const tone = item.delta > 0 ? 'increase' : item.delta < 0 ? 'decrease' : 'unchanged';
  const value = (n:number) => fmt(n,unit==='万元'?2:0)+' '+unit;
  const delta = (item.delta > 0 ? '+' : '') + value(item.delta);
  return `<div class="expense-change-tip">
    <strong>${escapeHtml(item.name)}</strong>
    <span>${escapeHtml(periods.currentLabel)}</span><span>${value(item.current)}</span>
    <span>${escapeHtml(periods.previousLabel)}</span><span>${value(item.previous)}</span>
    <span>${mode==='yoy'?'同比':'环比'}变化</span><span class="${tone}">${delta}</span>
  </div>`;
}
