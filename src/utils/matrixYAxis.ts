import type { BubbleSize } from './matrixBubbleSize';

export const yMetricLabels = { dailyPeople: '日均接待人数', feeRate: '营销费率', contractCost: '单套签约成本' } as const;
export type MatrixYMetric = keyof typeof yMetricLabels;

export function isProjectOnly(size: BubbleSize, metric: MatrixYMetric) {
 return size === 'fee' || metric === 'feeRate' || metric === 'contractCost';
}

export function matrixRegionName(metric: MatrixYMetric, band: number, column: number) {
  const levels = ['低', '中', '高'];
 const unit = metric === 'feeRate' ? '费率' : metric === 'contractCost' ? '成本' : '量';
  return `${levels[band]}${unit}${levels[column]}转化`;
}
