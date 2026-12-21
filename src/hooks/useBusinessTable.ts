import { useState,useEffect,useCallback } from 'react';
import { fetchTable,type TableQuery,type TableResult } from '../api/table';
export function useBusinessTable(query:TableQuery){
 const [result,setResult]=useState<TableResult>({items:[],total:0}),[loading,setLoading]=useState(true),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 const [loadedKey,setLoadedKey]=useState('');
 const key=JSON.stringify(query),retry=useCallback(()=>setRevision(v=>v+1),[]);
 useEffect(()=>{let active=true;setLoading(true);setError('');const timeout=setTimeout(()=>{void fetchTable(JSON.parse(key) as TableQuery).then(data=>{if(active){setLoadedKey(key);setResult(data);}}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'加载失败');}).finally(()=>{if(active)setLoading(false);});},120);return ()=>{active=false;clearTimeout(timeout);};},[key,revision]);
 const pending=loadedKey!==key;
 return {items:pending?[]:result.items,total:pending?0:result.total,loading:loading||(pending&&!error),error,retry};
}
