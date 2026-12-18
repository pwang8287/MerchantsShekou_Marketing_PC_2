import { splitExpenses } from '../mocks/expenseOverview';
import type { Summary } from '../types';

export const expenseFields: { value: keyof ExpenseValues; label: string }[] = [
  { value: 'fee', label: '销售费用' },
  { value: 'transaction', label: '成交费用' },
  { value: 'nonTransaction', label: '非成交费用' },
  { value: 'feeRate', label: '营销费率' },
];

export interface ExpenseValues {
  fee: number;
  transaction: number | null;
  nonTransaction: number | null;
  feeRate: number | null;
}

export function expenseValues({ fee, amount }: Summary, mock: boolean): ExpenseValues {
  const nonTransaction = mock ? splitExpenses(fee, amount).nonTransaction : null;
  return {
    fee,
    transaction: nonTransaction === null ? null : Math.round((fee - nonTransaction) * 100) / 100,
    nonTransaction,
    feeRate: amount ? fee / amount * 100 : null,
  };
}

export function expenseAverage(values: ExpenseValues[], total: Summary): ExpenseValues {
  const count = values.length;
  const mean = (key: 'transaction' | 'nonTransaction') => {
    if (!count || values.some(item => item[key] === null)) return null;
    return values.reduce((sum, item) => sum + (item[key] ?? 0), 0) / count;
  };
  return {
    fee: count ? total.fee / count : 0,
    transaction: mean('transaction'),
    nonTransaction: mean('nonTransaction'),
    feeRate: total.amount ? total.fee / total.amount * 100 : null,
  };
}
