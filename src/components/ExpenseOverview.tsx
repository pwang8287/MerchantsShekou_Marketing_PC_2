import { useMemo, useState } from 'react';
import type { useDashboard } from '../hooks/useDashboard';
import { periodBudget } from '../mocks/expenseOverview';
import { BudgetExecution } from './BudgetExecution';
import { ExpenseStructure } from './ExpenseStructure';
import { Panel } from './Panel';
import { DataState } from './DataState';
import '../styles/expense.css';
import { ExpenseAttribution } from './ExpenseAttribution';

export function ExpenseOverview({rows,filter,filtered,summary}:ReturnType<typeof useDashboard>) {
  const [selected, select] = useState('');
  const budget = useMemo(()=>periodBudget(rows,filter),[rows,filter]);
  return <div className="expense-overview numeric grid grid-cols-2 gap-4">
    <Panel title="营销费用结构">
      <DataState empty={!filtered.length}>
        <ExpenseStructure periodType={filter.periodType} fee={summary.fee} amount={summary.amount} selected={selected} onSelect={select}/>
      </DataState>
      <div className="budget-heading"><h3>费用预算执行进度</h3></div>
      <DataState empty={!budget}>{budget && <BudgetExecution budget={budget} showSalesFee={filter.periodType !== 'month'}/>}</DataState>
    </Panel>
    <ExpenseAttribution rows={rows} filter={filter} selected={selected}/>
  </div>;
}
