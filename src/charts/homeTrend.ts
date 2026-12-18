import { color as colors, graphic, type EChartsOption, type LineSeriesOption } from 'echarts';
import { chartBase } from './common';
import type { buildKpiTrend, KpiTrendPoint } from '../utils/kpiTrend';
import { fmt } from '../utils/metrics';
import { fontSize, token } from '../utils/theme';

export type TrendData = ReturnType<typeof buildKpiTrend>;

function axisLabel(points: KpiTrendPoint[], color: string) {
  const last = points.length - 1;
  const step = Math.max(1, Math.ceil(last / 11));
  return {
    color: token('color-secondary'), margin: 12, lineHeight: fontSize('base'),
    interval: (i: number) => i === last || (i % step === 0 && last - i >= step),
    showMaxLabel: true, hideOverlap: true,
    formatter: (date: string, index: number) => {
      const match = date.match(/^(\d{4})-(\d{2})$/);
      const month = Number(match?.[2]);
      const label = match ? month + '月' : date;
      const year = match && (!index || month === 1) ? '\n' + match[1] + '年' : '';
      return index === last ? `{end|${label}}\n{end|末期}` : label + year;
    },
    rich: { end: { color, fontWeight: 600, fontSize: fontSize('xs') } },
  };
}

function trendLine(data: TrendData, color: string, digits: number): LineSeriesOption {
  const surface = token('color-surface');
  const values = data.points.flatMap(p => p.value === null ? [] : [p.value]);
  const floor = Math.min(...values);
  const lowerLimit = floor + (Math.max(...values) - floor) * 0.16;
  const fill = new graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: colors.modifyAlpha(color, 0.22) },
    { offset: 1, color: colors.modifyAlpha(color, 0) },
  ]);
  return {
    name: data.label, type: 'line', smooth: 0.3, smoothMonotone: 'x',
    symbol: 'circle', symbolSize: 7, showAllSymbol: true,
    lineStyle: { color, width: 2.2 }, areaStyle: { color: fill, opacity: 1 },
    itemStyle: { color: surface, borderColor: color, borderWidth: 2 },
    emphasis: { scale: 1.35, itemStyle: { color, borderColor: surface } },
    labelLayout: { hideOverlap: true },
    data: data.points.map(({ value }, i) => {
      const end = i === data.points.length - 1;
      const below = i % 2 === 1 && value !== null && value > lowerLimit;
      return {
        value: value ?? '-',
        symbolSize: end ? 10 : 7,
        itemStyle: end ? { color, borderWidth: 4, borderColor: colors.modifyAlpha(color, 0.18) } : undefined,
        label: {
          show: value !== null, position: below ? 'bottom' : 'top', distance: 7,
          color, fontSize: fontSize('xs'), fontWeight: end ? 600 : 500,
          formatter: value === null ? '' : fmt(value, digits),
        },
      };
    }),
  };
}

export function homeTrendOption(data: TrendData, color: string, digits: number): EChartsOption {
  const base = chartBase();
  const points = data.points;
  return {
    ...base, color: [color],
    grid: { left: 12, right: 16, top: 32, bottom: 12, containLabel: true },
    tooltip: {
      ...base.tooltip as object, renderMode: 'richText', position: undefined,
      axisPointer: { type: 'line', lineStyle: { type: 'dashed', color } },
      formatter: params => {
        const item = Array.isArray(params) ? params[0] : params;
        const point = points[item?.dataIndex];
        if (!point) return '';
        const amount = point.value === null ? '—' : fmt(point.value, digits) + ' ' + data.unit;
        return `${point.start} 至 ${point.end}\n${data.label}  ${amount}`;
      },
    },
    xAxis: {
      type: 'category', boundaryGap: true, data: points.map(p => p.date),
      axisLabel: axisLabel(points, color), axisTick: { show: false },
      axisLine: { lineStyle: { color: token('color-border') } },
    },
    yAxis: {
      ...base.yAxis as object, type: 'value', scale: true, minInterval: digits ? 0.01 : 1,
      splitLine: { lineStyle: { color: token('color-grid') } },
    },
    series: [trendLine(data, color, digits)],
  };
}
