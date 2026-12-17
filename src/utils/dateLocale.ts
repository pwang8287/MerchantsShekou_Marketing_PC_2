import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import zhCN from 'antd/locale/zh_CN';
import zhDatePicker from 'antd/es/date-picker/locale/zh_CN';
// 日期值的语言与组件文案分别配置，避免月份面板回退英文缩写。
dayjs.locale('zh-cn');
export const datePickerLocale={
 ...zhDatePicker,
 lang:{...zhDatePicker.lang,yearFormat:'YYYY 年',shortMonths:['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月']},
};
export const appLocale={...zhCN,DatePicker:datePickerLocale,Calendar:datePickerLocale};
