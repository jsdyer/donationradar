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
