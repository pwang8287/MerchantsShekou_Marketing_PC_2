import { expenseAverage, expenseFields, expenseValues, type ExpenseValues } from './expenseComparison';
import type { EChartsOption, SeriesOption } from 'echarts';
import type { MarketingPerformanceMetric, Summary } from '../types';
import type { ChannelRankingDimension } from '../utils/channelRanking';
import { groupRows, summarize } from '../utils/metrics';
import tree from '../mocks/organizationTree.json';
import { chartBase } from './common';
import { formatChartValue } from '../utils/chartValue';
import { token, fontSize } from '../utils/theme';

export function comparisonGroups(rows:MarketingPerformanceMetric[],dimension:ChannelRankingDimension){
  if(dimension!=='group') return groupRows(rows,dimension);
  return groupRows(rows.map(row=>({...row,region:tree.children.find(group=>
    group.children.includes(row.organization))?.name||row.region})),'region');
}

export const conversionFields=[
  {value:'visitPeople',label:'到访人数'},
  {value:'subscriptionUnits',label:'认购套数'},
  {value:'contracts',label:'签约套数'},
  {value:'visitSub',label:'到访至认购转化率'},
  {value:'subContract',label:'认购至签约转化率'},
];

export function conversionValue(row:Summary,key:string){
  if(key==='feeRate') return row.amount ? row.fee/row.amount*100 : null;
  if(key==='visitSub') return row.visitPeople?row.subscriptionUnits/row.visitPeople*100:0;
  if(key==='subContract') return row.subscriptionUnits?row.contracts/row.subscriptionUnits*100:0;
  return row[key as 'visitPeople'|'subscriptionUnits'|'contracts'];
}

export function comparisonCategories(rows:MarketingPerformanceMetric[],dimension:ChannelRankingDimension,sort:string){
  const rank=(s:Summary)=>conversionValue(s,sort)??-Infinity;
  const groups=comparisonGroups(rows,dimension).sort((a,b)=>rank(b)-rank(a));
  const categories=groups.map(row=>({name:row.name,summary:row as Summary,average:false}));
  const count=groups.length;
  if(count){
    // 比率使用合计分子与合计分母，避免小项目与大项目等权。
    const total=summarize(rows);
    const summary={...total,visitPeople:total.visitPeople/count,
      subscriptionUnits:total.subscriptionUnits/count,contracts:total.contracts/count};
    categories.splice(Math.floor(count/2),0,{name:'均值',summary,average:true});
  }
  return categories;
}

export function expenseCategories(rows:MarketingPerformanceMetric[],dimension:ChannelRankingDimension,sort:string,mock:boolean){
  const key = expenseFields.find(field=>field.value===sort)?.value ?? 'fee';
  const groups = comparisonGroups(rows,dimension).map(row=>({
    name:row.name, summary:expenseValues(row,mock), average:false,
  }));
  const rank = (row:ExpenseValues)=>row[key] ?? -Infinity;
  groups.sort((a,b)=>rank(b.summary)-rank(a.summary));
  if(groups.length){
    const summary=expenseAverage(groups.map(group=>group.summary),summarize(rows));
    groups.splice(Math.floor(groups.length/2),0,{name:'均值',summary,average:true});
  }
  return groups;
}

type Category = ReturnType<typeof comparisonCategories>[number] | ReturnType<typeof expenseCategories>[number];

function comparisonSeries(categories:Category[],expense:boolean):SeriesOption[]{
  const colors=expense ? ['color-accent','color-visits','color-contracts','color-amber']
    : ['color-visits','color-amber','color-contracts','color-channel-6','color-channel-7'];
  const fields=expense ? expenseFields : conversionFields;
  return fields.map(({label,value:key},index):SeriesOption=>{
    const color=token(colors[index]), fee=key==='feeRate';
    const bar=expense ? !fee : key==='visitPeople'||key==='subscriptionUnits'||key==='contracts';
    const tooltip={valueFormatter:(value:unknown,dataIndex:number)=>{
      const formatted=formatChartValue(value,categories[dataIndex]?.average,bar&&!expense?0:2);
      if(formatted==='-') return formatted;
      return formatted + (bar ? (expense?' 万元':'') : '%');
    }};
    const data=categories.map(({summary,average})=>({
      value:'transaction' in summary ? summary[key as keyof ExpenseValues] : conversionValue(summary,key),
      itemStyle:{color:token(average?'color-average':colors[index]),borderWidth:average&&bar?1:0,
        borderType:'dashed' as const,borderColor:token('color-history'),borderRadius:[4,4,0,0]},
    }));
    const common={name:label,tooltip,data,itemStyle:{color}};
    if(bar) return {...common,type:'bar',yAxisIndex:0,barMaxWidth:22};
    return {...common,type:'line',yAxisIndex:1,lineStyle:{width:2,color},
      symbol:'emptyCircle',symbolSize:5,z:fee?5:3,clip:!fee};
  });
}

export function conversionComparisonOption(rows:MarketingPerformanceMetric[],dimension:ChannelRankingDimension,
  sort:string,expense=false,mock=false):EChartsOption{
  const categories=expense ? expenseCategories(rows,dimension,sort,mock) : comparisonCategories(rows,dimension,sort);
  const axisNameStyle={color:token('color-muted'),fontSize:fontSize('xs'),lineHeight:fontSize('xs')*1.5};
  const base=chartBase();
  return {...base,
    legend:{bottom:0,padding:0,itemWidth:20,itemHeight:12,itemGap:12,textStyle:{fontSize:fontSize('xs'),color:token('color-muted')}},
    grid:{left:48,right:48,top:36,bottom:32,containLabel:true},
    xAxis:{...base.xAxis as object,data:categories.map(item=>item.name),axisLabel:{rotate:15,hideOverlap:true}},
    yAxis:[
      {...base.yAxis as object,name:expense?'费用（万元）':'数量',nameGap:12,nameTextStyle:{...axisNameStyle,align:'left'}},
      {type:'value',name:expense?'营销费率（%）':'转化率（%）',nameGap:12,nameTextStyle:{...axisNameStyle,align:'right'},
        min:0,max:expense?undefined:range=>Math.max(100,Math.ceil(range.max)),splitLine:{show:false}},
    ],
    series:comparisonSeries(categories,expense),
  };
}
