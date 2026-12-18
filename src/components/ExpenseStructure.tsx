import { useCallback, useMemo, useState } from 'react';
import { Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { StatisticsPeriodType } from '../types';
import { splitExpenses } from '../mocks/expenseOverview';
import { fmt } from '../utils/metrics';
import { palette } from '../utils/theme';
import { ChannelDonut } from './ChannelDonut';
import { ContainedTable } from './ContainedTable';

const amountTitles: Record<StatisticsPeriodType,string> = {
  month:'本月金额（万元）', quarter:'本季度金额（万元）',
  year:'本年金额（万元）', custom:'本期金额（万元）',
};
interface ExpenseProps { periodType?:StatisticsPeriodType; fee:number; amount:number; selected:string; onSelect:(name:string)=>void }
type Item = ReturnType<typeof splitExpenses>['groups'][number]['items'][number];

export function ExpenseStructure({periodType='custom',fee,amount,selected,onSelect}:ExpenseProps) {
  const groups = useMemo(()=>splitExpenses(fee,amount).groups,[fee,amount]);
  const [active,hover] = useState('');
  const open = useCallback((name:string)=>{
    hover('');
    onSelect(selected===name ? '' : name);
  },[selected,onSelect]);
  const columns=useMemo<ColumnsType<Item>>(()=>{
    const colors=palette();
    const cell={className:'unit-metric-cell channel-table-cell',onHeaderCell:()=>({className:'unit-column-heading'})};
    return [
      {...cell,width:'40%',title:'一级科目',key:'name',render:(_,row,index)=>
        <span className="expense-name">
          <span className="color-dot" ref={el=>el?.style.setProperty('--city-color',colors[index%colors.length])}/>
          <Tooltip title={row.name}>
            <button type="button" className="link-button truncate"
              aria-pressed={selected===row.name}
              onClick={event=>{event.stopPropagation();open(row.name);}}>{row.name}</button></Tooltip>
        </span>},
      {...cell,title:amountTitles[periodType],key:'value',align:'right',render:(_,row)=>fmt(row.value,2)},
      {...cell,width:'23%',title:'费用占比',key:'percent',align:'right',render:(_,row)=>row.percent===null?'—':fmt(row.percent,2)+'%'},
    ];
  },[selected,open,periodType]);
  return <div className="structure-layout expense-mix">
    <ChannelDonut items={groups} active={active} selected={selected} onHover={hover} onLeave={()=>hover('')}
      onSelect={open} label="营销费用" digits={2} unit="万元" shareLabel="费用占比"/>
    <div className="min-w-0">
      <ContainedTable<Item> className="channel-legend-table" size="small" tableLayout="fixed"
        columns={columns} rowKey="id" dataSource={groups} pagination={false} pageSticky scrollX="100%"
        rowClassName={row=>'channel-table-row expense-clickable '+(selected===row.name||active===row.name?'channel-row-active':'')}
        onRow={row=>({onMouseEnter:()=>hover(row.name),onMouseLeave:()=>hover(''),onClick:()=>open(row.name)})}/>
    </div>
  </div>;
}
