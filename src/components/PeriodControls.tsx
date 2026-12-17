import { ConfigProvider,DatePicker,Radio,Select } from 'antd';
import dayjs from 'dayjs';
import { renderPeriodCell,isFutureMonth } from './PeriodMonthCell';
import { datePickerLocale } from '../utils/dateLocale';
import type { DashboardFilter,StatisticsPeriodType } from '../types';
interface PeriodPickerProps {filter:DashboardFilter;onChange:(next:Partial<DashboardFilter>)=>void;}
interface PeriodControlsProps extends PeriodPickerProps {extended:boolean;onTypeChange:(type:StatisticsPeriodType)=>void;}
function PeriodPicker({filter,onChange}:PeriodPickerProps){
 const type=filter.periodType||'month',anchor=filter.periodAnchor||'',quarter=Number(anchor.slice(-1))||1;
 const range=filter.metricDateRange;
 if(type==='custom')return <DatePicker.RangePicker locale={datePickerLocale} aria-label="自定义统计起止日期" allowClear={false} value={range?[dayjs(range[0]),dayjs(range[1])]:null} onChange={values=>{if(values?.[0]&&values[1])onChange({metricDateRange:[values[0].format('YYYY-MM-DD'),values[1].format('YYYY-MM-DD')]});}}/>;
 if(type==='quarter')return <><DatePicker locale={datePickerLocale} aria-label="选择季度年份" className="period-year" picker="year" allowClear={false} value={dayjs(anchor.slice(0,4))} format="YYYY年" onChange={date=>date&&onChange({periodAnchor:`${date.year()}-Q${quarter}`})}/><Select aria-label="选择统计季度" className="period-quarter" value={quarter} options={[1,2,3,4].map(value=>({label:`第${value}季度`,value}))} onChange={value=>onChange({periodAnchor:`${anchor.slice(0,4)}-Q${value}`})}/></>;
 const isYear=type==='year';
 return <ConfigProvider theme={{components:{DatePicker:{withoutTimeCellHeight:isYear?36:48}}}}><DatePicker locale={datePickerLocale} aria-label={isYear?'选择统计年份':'选择统计月份'} className={isYear?'period-year':'period-month'} picker={isYear?'year':'month'} cellRender={renderPeriodCell(isYear?'':anchor)} disabledDate={isYear?undefined:value=>isFutureMonth(value)} panelRender={panel=><div className="period-month-panel">{panel}</div>} allowClear={false} value={dayjs(anchor)} format={isYear?'YYYY年':'YYYY年MM月'} onChange={date=>date&&onChange({periodAnchor:date.format(isYear?'YYYY':'YYYY-MM')})}/></ConfigProvider>;
}
export function PeriodControls({filter,extended,onChange,onTypeChange}:PeriodControlsProps){
 const options=extended?[{label:'月',value:'month'},{label:'季',value:'quarter'},{label:'年',value:'year'},{label:'自定义',value:'custom'}]:[{label:'月',value:'month'},{label:'年',value:'year'}];
 return <div className="period-controls" title={filter.metricDateRange?.join(' 至 ')}><Radio.Group aria-label="统计周期类型" optionType="button" options={options} value={filter.periodType||'month'} onChange={event=>onTypeChange(event.target.value)}/><PeriodPicker filter={filter} onChange={onChange}/></div>;
}
