import type { GridPoint } from '../types/nineGrid';

// 历史点自带所属期的归一化分区坐标，复用对象而不套用末期刻度。
export function matrixReplayPoints(
  snapshot: GridPoint[],
  frame: GridPoint[],
  selectedName: string,
) {
  const moving = selectedName ? frame.find((point) => point.name === selectedName) : undefined;
  return [...snapshot]
    .sort((a, b) => b.current.amount - a.current.amount)
    .flatMap((point) => (point.name === selectedName ? (moving ? [moving] : []) : [point]));
}
