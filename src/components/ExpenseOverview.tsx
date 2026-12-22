import { useMemo, useState } from 'react';
import type { useDashboard } from '../hooks/useDashboard';
import { periodBudget } from '../mocks/expenseOverview';
import { expenseDimensions, type ExpenseDimension } from '../utils/expenseAttribution';
import { expenseScope, expenseStructure } from '../utils/expenseStructure';
import { BudgetExecution } from './BudgetExecution';
import { ExpenseStructure } from './ExpenseStructure';
import { ExpenseAttribution } from './ExpenseAttribution';
import { Panel } from './Panel';
import { DataState } from './DataState';
import { SectionTabs } from './SectionTabs';
import { InsetSelector } from './InsetSelector';
import '../styles/expense.css';

type View = 'subject' | 'organization';
const tabs: {key:View;label:string}[] = [
  {key:'subject',label:'营销费用科目构成'},
  {key:'organization',label:'营销费用组织构成'},
];

export function ExpenseOverview({rows,filter,filtered}:ReturnType<typeof useDashboard>) {
  const [view,setView] = useState<View>('subject');
  const [choice,setChoice] = useState<ExpenseDimension>('group');
  const [selected,select] = useState('');
  const options = expenseDimensions(filter).filter(item=>item.value!=='subject');
  const organization = options.find(item=>item.value===choice) ?? options[0];
  const bySubject = view==='subject';
  const dimension = bySubject ? 'subject' : organization?.value ?? 'project';
  const groups = useMemo(()=>expenseStructure(filtered,dimension),[filtered,dimension]);
  const active = groups.some(item=>item.name===selected) ? selected : '';
  const scope = useMemo(()=>expenseScope(filter,dimension,active),[filter,dimension,active]);
  const budget = useMemo(()=>periodBudget(rows,filter),[rows,filter]);
  const selector = !bySubject && organization && <InsetSelector<ExpenseDimension>
    ariaLabel="营销费用组织构成维度" value={dimension} options={options}
    onChange={next=>{setChoice(next);select('');}}/>;

  return <Panel title="营销费用构成及归因分析" className="expense-overview numeric"
    subtitle="点击科目或组织查看费用变化贡献，再次点击恢复整体分析">
    <div className="expense-layout grid grid-cols-2 gap-6">
      <div className="expense-composition min-w-0 flex flex-col">
        <SectionTabs<View> ariaLabel="营销费用构成" compact items={tabs} value={view}
          onChange={next=>{setView(next);select('');}} extra={selector}/>
        <DataState empty={!groups.length}>
          <ExpenseStructure key={dimension} periodType={filter.periodType} groups={groups}
            heading={bySubject?'一级科目':organization?.label ?? '项目'} selected={active} onSelect={select}/>
        </DataState>
        <div className="budget-heading"><h3>费用预算执行进度</h3></div>
        <DataState empty={!budget}>
          {budget && <BudgetExecution budget={budget}
            showSalesFee={filter.periodType!=='month' && filter.periodType!=='year'}/>} 
        </DataState>
      </div>
      <ExpenseAttribution rows={rows} filter={scope} selected={bySubject?active:''} selectionLabel={active}/>
    </div>
  </Panel>;
}
