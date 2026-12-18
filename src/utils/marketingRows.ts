import type { BusinessRow } from '../api/table';

export function marketingPathRows(rows: BusinessRow[], path: string[] = []): {row:BusinessRow;path:string[]}[] {
  return rows.flatMap(row => {
    const next = [...path,row.name];
    return [{row,path:next}, ...marketingPathRows(row.children ?? [],next)];
  });
}
