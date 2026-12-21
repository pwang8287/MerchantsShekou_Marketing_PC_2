export const bubbleSizeLabels = {
  amount: '签约金额',
  contracts: '签约套数',
  cycle: '成交周期',
  fee: '营销费用',
} as const;

export type BubbleSize = keyof typeof bubbleSizeLabels;

export const bubbleSizeOptions = (Object.keys(bubbleSizeLabels) as BubbleSize[])
  .map(value => ({value, label:bubbleSizeLabels[value]}));
