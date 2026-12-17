import { useCallback,useEffect,useState } from 'react';
import { fetchContribution,type ContributionQuery,type ContributionResult } from '../api/contribution';
export function useContribution(query:ContributionQuery,open:boolean){
 const [result,setResult]=useState<ContributionResult>({total:0,nodes:[]});
 const [loading,setLoading]=useState(false),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 const key=JSON.stringify(query),retry=useCallback(()=>setRevision(value=>value+1),[]);
 useEffect(()=>{
  if(!open)return;
  let active=true;setLoading(true);setError('');
  void fetchContribution(JSON.parse(key) as ContributionQuery).then(data=>{if(active)setResult(data);}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'加载失败');}).finally(()=>{if(active)setLoading(false);});
  return ()=>{active=false;};
 },[key,open,revision]);
 return {...result,loading,error,retry};
}
