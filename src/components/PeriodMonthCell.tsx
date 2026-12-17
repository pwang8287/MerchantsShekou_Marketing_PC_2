import dayjs from 'dayjs';
import type { DatePickerProps } from 'antd';
import type { Dayjs } from 'dayjs';
import { cloneElement,isValidElement } from 'react';
import type { ReactNode } from 'react';
const monthNames=['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];
interface PeriodMonthCellProps {value:Dayjs;selectedMonth:string;now?:Dayjs;}
export function PeriodMonthCell({value,selectedMonth,now=dayjs()}:PeriodMonthCellProps){
 const current=value.isSame(now,'month'),future=value.isAfter(now,'month'),selected=value.format('YYYY-MM')===selectedMonth;
 const className=`period-month-cell ${current?'current':''} ${selected?'selected':''} ${future?'future':''}`;
 return <span className={className} aria-current={current?'date':undefined} aria-disabled={future||undefined} title={current?'机器时间当前月份':undefined}>{monthNames[value.month()]}</span>;
}
export function renderPeriodCell(selectedMonth:string):NonNullable<DatePickerProps['cellRender']>{
 return (value,info):ReactNode=>{
  if(info.type!=='month'||!dayjs.isDayjs(value)||!isValidElement<{children?:ReactNode}>(info.originNode))return info.originNode;
  return cloneElement(info.originNode,{},<PeriodMonthCell value={value} selectedMonth={selectedMonth}/>);
 };
}

export function isFutureMonth(value:Dayjs,now=dayjs()){return value.isAfter(now,'month');}
