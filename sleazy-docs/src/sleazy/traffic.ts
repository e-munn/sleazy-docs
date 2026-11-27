import {storage} from './storage';
export function trafficFromParams(params:URLSearchParams) {
 const kind=params.get('traffic');
 if(kind==='visitor')return {trafficKind:'visitor' as const,testRun:null};
 if(kind==='agent'){
   const run=params.get('test_run');
   return {trafficKind:'agent' as const,testRun:run&&/^[a-zA-Z0-9_-]{1,80}$/.test(run)?run:null};
 }
 return null;
}
export function copyTraffic() {
 const explicit=trafficFromParams(new URLSearchParams(location.search));
 if(explicit)storage.setItem('sleazy-test-traffic',JSON.stringify(explicit),true);
 if(explicit)return explicit;
 try {
  const saved=JSON.parse(storage.getItem('sleazy-test-traffic')||'null');
  if(saved?.trafficKind==='agent')return trafficFromParams(new URLSearchParams({traffic:'agent',test_run:saved.testRun||''}))!;
 }catch{}
 return {trafficKind:'visitor' as const,testRun:null};
}
