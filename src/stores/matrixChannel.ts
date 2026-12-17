import { create } from 'zustand';
import { resolveMatrixChannel,type MatrixChannelSelection } from '../utils/matrixChannels';
interface MatrixChannelState extends MatrixChannelSelection {setSelection:(value:string)=>void;reset:()=>void;}
export const useMatrixChannelStore=create<MatrixChannelState>(set=>({
 ...resolveMatrixChannel('all'),setSelection:value=>set(resolveMatrixChannel(value)),reset:()=>set(resolveMatrixChannel('all')),
}));
