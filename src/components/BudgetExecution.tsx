import { Progress } from 'antd';
import type { periodBudget } from '../mocks/expenseOverview';
import { fmt } from '../utils/metrics';
import { token } from '../utils/theme';
import { EfficiencyMetric } from './EfficiencyMetric';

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

export function BudgetExecution({budget}:{budget:Budget}) {
  return <div className="budget-body flex flex-col gap-3">
    {budget.items.map(item=><BudgetLine key={item.name} item={item}/>)}
    <div className="budget-summary grid grid-cols-2">
      <EfficiencyMetric name="本期进度差额（销售 − 费用）" value={budget.gap} unit="个百分点"/>
      <EfficiencyMetric name="预计全年营销费率" value={budget.forecast} unit="%"/>
    </div>
  </div>;
}
