import { donutTooltip,channelTooltipColors,type DonutTooltipItem } from './donutTooltip';
export function channelTooltip(item:DonutTooltipItem,label:string,unit:string):string{
 return donutTooltip(item,label,unit,channelTooltipColors,'渠道占比');
}
