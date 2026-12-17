export interface BarDatum {name:string;value:number;average?:boolean;}
export function withAverage(items:BarDatum[],name='平均值'):BarDatum[]{
 if(!items.length)return [];
 const average={name,value:items.reduce((sum,item)=>sum+item.value,0)/items.length,average:true};
 const result=[...items];result.splice(Math.floor(items.length/2),0,average);return result;
}
