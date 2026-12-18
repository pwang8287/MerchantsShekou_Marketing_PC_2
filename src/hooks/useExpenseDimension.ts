import { useState } from 'react';
import type { DashboardFilter } from '../types';
import { expenseDimensions, type ExpenseDimension } from '../utils/expenseAttribution';

export function useExpenseDimension(filter: DashboardFilter) {
  const [choice, setChoice] = useState<ExpenseDimension>('subject');
  const options = expenseDimensions(filter);
  const active = options.find(item => item.value === choice) ?? options[0];
  if (active.value !== choice) setChoice(active.value);
  const caption = active.value === 'subject' ? '一级费用科目变化贡献' : '各' + active.label + '费用变化贡献';
  return {
    caption,
    dimension: active.value,
    selectorProps: {
      ariaLabel: '营销费用归因维度', fullWidthTrack: true,
      value: active.value, options, onChange: setChoice,
    },
  };
}
