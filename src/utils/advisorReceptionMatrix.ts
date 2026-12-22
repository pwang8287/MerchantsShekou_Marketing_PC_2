import { matrixRegionName, type MatrixYMetric } from './matrixYAxis';
import type { AggregateRow, DashboardFilter, MarketingPerformanceMetric } from '../types';
import type { GridCell, GridResult } from '../types/nineGrid';
import { filterRows, groupRows, summarize } from './metrics';
import { simulatedDealCycle } from './dealCycle';

import { buildMatrixAxis,projectMatrixValue,matrixAxisInset } from './matrixScale';

export function buildAdvisorReceptionMatrix(
  rows: MarketingPerformanceMetric[],
  filter: DashboardFilter,
  dimension: 'advisor' | 'project' = 'advisor',
  yMetric: MatrixYMetric = 'dailyPeople',
) {
  const days=statisticsDays(filter);
  const yValue=(row:AggregateRow)=>yMetric==='feeRate'?row.fee/row.amount*100:yMetric==='contractCost'?row.fee*10000/row.contracts:row.visitPeople/days;
  const groups = groupRows(filterRows(rows, filter), dimension);
  const eligible=(row:AggregateRow)=>row.visitPeople>0 && (yMetric!=='contractCost'||row.contracts>0) && Number.isFinite(yValue(row));
  const valid = groups.filter(eligible);
  const xScale=buildMatrixAxis(valid.map(row=>row.contracts/row.visitPeople*100),matrixAxisInset.x);
  const yScale=buildMatrixAxis(valid.map(yValue));
  const xEdges=xScale.edges,yEdges=yScale.edges;
  const cells=matrixCells(yMetric);
  const result: GridResult = {
    points: valid.map((row) => {
      const x = (row.contracts / row.visitPeople) * 100,
        y = yValue(row);
      const projectedX=projectMatrixValue(x,xScale),projectedY=projectMatrixValue(y,yScale);
      const col=projectedX.band,band=projectedY.band;
      return {
        name: dimension === 'project' ? row.name : row.name + ' · ' + row.records[0].project,
        group: row.records[0].project,
        x,
        y,
        normalizedX:projectedX.normalized,normalizedY:projectedY.normalized,
        plotX:projectedX.position,plotY:projectedY.position,
        cell: cells[(2 - band) * 3 + col],
        current: row,
        previous: summarize([]),
        records: row.records,
        dealCycle: simulatedDealCycle(row.records),
      };
    }),
    excluded: groups
      .filter((row) => !eligible(row))
      .map((row) => ({
        name: row.name,
        group: row.records[0].project,
        reason: row.visitPeople ? yMetric==='contractCost' ? '缺少有效的签约套数或营销费用，无法计算单套签约成本' : '缺少有效的签约金额或费用，无法计算营销费率' : '接待人数为零，无法计算转化率',
      })),
    cells,
    previousPeriod: filter.period,
    total: groups.length,
  };
  return { ...result, xEdges, yEdges, days, yMetric };
}

// 月度回放以筛选截止月为 T，历史月取完整自然月，末月截至筛选截止日。
export function buildReceptionHistory(
  rows: MarketingPerformanceMetric[],
  filter: DashboardFilter,
  dimension: 'advisor' | 'project',
  count: number,
  yMetric: MatrixYMetric = 'dailyPeople',
):{month:string;start:string;end:string;result:ReturnType<typeof buildAdvisorReceptionMatrix>}[] {
  const cutoff =
    filter.metricDateRange?.[1] ||
    filter.metricDate ||
    `${filter.period[1]}-${new Date(Date.UTC(Number(filter.period[1].slice(0, 4)), Number(filter.period[1].slice(5)), 0)).getUTCDate()}`;
  const anchor = new Date(cutoff + 'T00:00:00Z');
  const frames = Array.from({ length: count }, (_, index) => {
    const date = new Date(
      Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - count + index + 1, 1),
    );
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    const start = month + '-01';
    const end =
      index === count - 1
        ? cutoff
        : `${month}-${new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()}`;
    return {
      month,
      start,
      end,
      result: buildAdvisorReceptionMatrix(
        rows,
        {
          ...filter,
          period: [month, month],
          periodType: 'month',
          periodAnchor: month,
          metricDateRange: [start, end],
          metricDate: end,
        },
        dimension, yMetric,
      ),
    };
  });
  return frames;
}

function matrixCells(yMetric:MatrixYMetric){
  const cells: GridCell[] = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++)
      cells.push({
        id: `${row}-${col}`,
        row,
        col,
        name: matrixRegionName(yMetric,2-row,col),
        tone: col === 2 ? 'good' : col === 0 ? 'risk' : 'neutral',
        advice: '',
      });
 return cells;
}

function statisticsDays(filter:DashboardFilter){
  const start = filter.metricDateRange?.[0] || filter.period[0] + '-01';
  const end =
    filter.metricDateRange?.[1] ||
    filter.metricDate ||
    `${filter.period[1]}-${new Date(Date.UTC(Number(filter.period[1].slice(0, 4)), Number(filter.period[1].slice(5)), 0)).getUTCDate()}`;
  const days = Math.max(
    1,
    Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000) + 1,
  );
 return days;
}
