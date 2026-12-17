import { useLayoutEffect,useRef,useState } from 'react';
export function useTableBodyOverflow(maxHeight:number,revision:unknown){
 const ref=useRef<HTMLDivElement>(null),[overflow,setOverflow]=useState(false);
 useLayoutEffect(()=>{
  const body=ref.current?.querySelector('tbody');
  if(!body)return;
  const measure=()=>setOverflow(body.getBoundingClientRect().height>maxHeight);
  measure();const observer=new ResizeObserver(measure);observer.observe(body);
  return ()=>observer.disconnect();
 },[maxHeight,revision,overflow]);
 return {ref,overflow};
}
