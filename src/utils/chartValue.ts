import { fmt } from './metrics';
export function formatChartValue(value:unknown,average=false,digits=0):string{
 if(typeof value!=='number'||!Number.isFinite(value))return '-';
 return fmt(value,average?2:digits);
}
