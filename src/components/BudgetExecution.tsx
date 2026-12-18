import { Progress } from 'antd';
import type { periodBudget } from '../mocks/expenseOverview';
import { fmt } from '../utils/metrics';
import { token } from '../utils/theme';

type Budget = NonNullable<ReturnType<typeof periodBudget>>;
function BudgetLine({item}:{item:Budget['items'][number]}) {
  const {name,actual,plan,percent,color} = item;
  const display = percent===null ? '—' : fmt(percent,2)+'%';
  return <div>
    <div className="flex items-center gap-3">
      <span>{name}</span>
      <span className="caption ml-auto">{fmt(actual,2)} / {fmt(plan,2)} 万元</span>
      <strong className="font-semibold text-right">{display}</strong>
    </div>
    <Progress percent={percent??0} showInfo={false} strokeColor={token(color)}
      trailColor={token('color-canvas')} aria-label={name} aria-valuetext={display}/>
  </div>;
}

interface BudgetExecutionProps { budget: Budget; showSalesFee: boolean }

export function BudgetExecution({budget,showSalesFee}:BudgetExecutionProps) {
  const visibleItems = showSalesFee ? budget.items : budget.items.slice(1);
  return <div className="budget-body flex flex-col gap-3">
    {visibleItems.map(item=><BudgetLine key={item.name} item={item}/>)}
  </div>;
}
