import { projectDataColumns } from './projectDataTable';
import { fmt } from './metrics';
export function formatProjectMetric(value:number|null|undefined,unit:string,digits=0):string{
 if(value==null||!Number.isFinite(value))return '-';
 return `${fmt(value,digits)}${unit==='%'?'':' '}${unit}`;
}
export function formatProjectName(name:string,city?:string):string{
 if(!city)return name;
 const prefix=`${city}·`;
 return name.startsWith(prefix)?name.slice(prefix.length):name;
}
export function projectExportHeader(title:string,key:string):string{
 const unit=['monthlyCompletion','feeUsage','nonTransactionUsage'].includes(key)?'%':projectDataColumns.find(column=>column.key===key)?.unit;
 return unit?`${title}（${unit}）`:title;
}

const businessUnits:Record<string,string>={amount:'万元',visitPeople:'人',subscriptionUnits:'套',contracts:'套',visitConversion:'%',revisitRate:'%',dealCycle:'天',recommendedVisits:'人',recommendedContracts:'套',referralConversion:'%'};
export function businessExportHeader(title:string,key:string,kind:'project'|'advisor'|'self'):string{
 if(kind==='project')return projectExportHeader(title,key);
 return businessUnits[key]?`${title}（${businessUnits[key]}）`:title;
}
