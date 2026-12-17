import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import type { GridCell, GridResult } from '../types/nineGrid';
import { filterRows, groupRows, summarize } from './metrics';
import { simulatedDealCycle } from './dealCycle';

import { buildMatrixAxis,projectMatrixValue,matrixAxisInset } from './matrixScale';

export function buildAdvisorReceptionMatrix(
  rows: MarketingPerformanceMetric[],
  filter: DashboardFilter,
  dimension: 'advisor' | 'project' = 'advisor',
) {
  const days=statisticsDays(filter);
  const groups = groupRows(filterRows(rows, filter), dimension);
  const valid = groups.filter((row) => row.visitPeople > 0);
  const xScale=buildMatrixAxis(valid.map(row=>row.contracts/row.visitPeople*100),matrixAxisInset.x);
  const yScale=buildMatrixAxis(valid.map(row=>row.visitPeople/days));
  const xEdges=xScale.edges,yEdges=yScale.edges;
  const cells=matrixCells();
  const result: GridResult = {
    points: valid.map((row) => {
      const x = (row.contracts / row.visitPeople) * 100,
        y = row.visitPeople / days;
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
      .filter((row) => !row.visitPeople)
      .map((row) => ({
        name: row.name,
        group: row.records[0].project,
        reason: '接待人数为零，无法计算转化率',
      })),
    cells,
    previousPeriod: filter.period,
    total: groups.length,
  };
  return { ...result, xEdges, yEdges, days };
}

// 月度回放以筛选截止月为 T，历史月取完整自然月，末月截至筛选截止日。
export function buildReceptionHistory(
  rows: MarketingPerformanceMetric[],
  filter: DashboardFilter,
  dimension: 'advisor' | 'project',
  count: number,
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
        dimension,
      ),
    };
  });
  return frames;
}

function matrixCells(){
  const cells: GridCell[] = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++)
      cells.push({
        id: `${row}-${col}`,
        row,
        col,
        name: `${['高', '中', '低'][row]}量${['低', '中', '高'][col]}转化`,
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
