import test from 'node:test';
import assert from 'node:assert/strict';
import {national,pooled} from '../web/national.mjs';

test('shares keep unlocated rows, both versions and directed totals distinct',()=>{
 const row={kind:'ordinary',version:'reviewed',province:'BC',entity:'A',rows:2,amount_cents:10101,distribution:{'0–19.99':1,'20–99.99':1}};
 const report=national([row,{...row,province:'UNKNOWN',amount_cents:99999,distribution:{'500–999.99':2}},
   {...row,entity:'B',amount_cents:20},{...row,version:'submitted'},{...row,kind:'directed'}]);
 assert.deepEqual(report.reviewed,{count:6,cents:110120,under100:4});
 assert.equal(report.submitted.cents,10101);
 assert.equal(report.directed.count,2);
 assert.equal(report.parties[0].cents,110100);
 assert.equal(report.regions[0].label,'UNKNOWN');
 assert.equal(report.missing.count,2);
});
test('group labels are identified by wording, independently of province or amount',()=>{
 assert.equal(pooled({contributor:'Contributions of $200 or less/contributions de 200 $ ou moins'}),true);
 assert.equal(pooled({contributor:'Contributions of $20 or less'}),true);
 assert.equal(pooled({province:'UNKNOWN',amount:7000000}),false);
});

import {filesFor} from '../web/national.mjs';
import {analyse} from '../web/model.mjs';
test('national searches include missing codes and keep versions separate, even in comparisons',()=>{
 const aggregates=['reviewed','submitted'].flatMap(version=>['PE','NA','UNKNOWN'].map(province=>({version,province,kind:'ordinary',rows:2,amount_cents:version==='reviewed'?200:100})));
 const source_shards=aggregates.map(({version,province,rows:count})=>({version,province,count}));
 const raw={aggregates,source_shards};
 assert.deepEqual(filesFor(raw,'ALL','reviewed'),source_shards.slice(0,3));
 assert.deepEqual(filesFor(raw,'PE','submitted'),[source_shards[3]]);
 assert.deepEqual(analyse([],{province:'ALL',version:'reviewed',facets:{kind:'ordinary'}},raw).panels[1].items,[{label:'reviewed',value:6},{label:'submitted',value:3}]);
 for(const files of [source_shards.slice(1),[...source_shards,source_shards[0]],[{...source_shards[0],count:1},...source_shards.slice(1)]])
   assert.throws(()=>filesFor({...raw,source_shards:files},'ALL','reviewed'));
});
