/* Optional microbenchmark: node tests/performance-benchmark.js [previous temporal-engine.cjs] */
'use strict';
const {performance}=require('node:perf_hooks'),assert=require('node:assert/strict'),path=require('node:path');
const current=require('../js/temporal-engine.js');
const base=Array.from({length:10000},(_,i)=>({id:i,t:'Existing message '+i}));
const target=[...base,...Array.from({length:10000},(_,i)=>({id:i+base.length,t:'New message '+i}))];
const patch=current.diff(base,target);
function bench(name,e){const times=[];for(let j=0;j<7;j++){const src=e.clone(base),t=performance.now(),result=e.apply(src,patch);times.push(performance.now()-t);assert.deepEqual(result,target)}console.log(name,'median',times.sort((a,b)=>a-b)[3].toFixed(1),'ms')}
if(process.argv[2])bench('Previous',require(path.resolve(process.argv[2])));bench('Current',current);
