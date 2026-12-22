import type { ColumnsType } from 'antd/es/table';
import type { BusinessRow } from '../api/table';
import { fmt } from '../utils/metrics';
import { formatProjectMetric } from '../utils/projectTableDisplay';

const fields = [
  {key:'fee',title:'销售费用'},
  {key:'nonTransaction',title:'非成交费用'},
  {key:'feeUsage',title:'销售费用使用进度'},
  {key:'nonTransactionUsage',title:'非成交费用使用进度'},
] as const;

export function expenseColumns(): ColumnsType<BusinessRow> {
  return fields.map(field => ({
    key:field.key, dataIndex:field.key, title:field.title, sorter:true, align:'right',
    render:(value?:number|null) => {
      if (value == null || !Number.isFinite(value)) return '—';
      if (field.key === 'feeUsage' || field.key === 'nonTransactionUsage') {
        return formatProjectMetric(value,'%',2);
      }
      return formatProjectMetric(value,'万元',2);
    },
  }));
}
