import type { MarketingPerformanceMetric } from '../types';
import { projectSalesStatus } from '../mocks/projectSalesStatus';
export interface MatrixVisibility {tier:string;city:string;stage:string;}
export function tierForCity(city:string){
 if(['上海','北京','深圳','广州'].includes(city))return '一线城市';
 if(['南京','杭州','成都','重庆','佛山','东莞','苏州','武汉','天津'].includes(city))return '新一线城市';
 return '二线城市';
}
export function filterMatrixVisibility(rows:MarketingPerformanceMetric[],visibility:MatrixVisibility):MarketingPerformanceMetric[]{
 return rows.filter(row=>(visibility.tier==='全部'||tierForCity(row.city)===visibility.tier)&&(!visibility.city||row.city===visibility.city)&&(visibility.stage==='全部'||projectSalesStatus[row.project]===visibility.stage));
}
