import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticPlan,planOutcome,appointmentText} from '../src/garageDiagnosis.js';
const tesla={year:'2021',make:'Tesla',model:'Model Y'};
test('Tesla symptoms choose specific plans and branch safely',()=>{
 for(const [issue,id] of [['won’t charge at any station','charging'],['12V low voltage warning','low-voltage'],['range suddenly drops','range'],['touchscreen black','screen'],['P0302','ev-incompatible'],['smoke from charge port','urgent'],['brakes not working','urgent'],['heater no heat','hvac'],['flat tire','tire'],['door window stuck','door'],['mystery gremlin','unclear']])assert.equal(diagnosticPlan({...tesla,issue}).id,id,issue);
 const v={...tesla,issue:'Unable to charge'},p=diagnosticPlan(v);
 assert.match(planOutcome(p,'Multiple chargers')[3],/Tesla service/);
 assert.match(planOutcome(p,'Only one charger')[2],/do not order/);
 assert.match(appointmentText(v,p,'Multiple chargers'),/Requested appointment: Tesla service: Charging/);
 assert.equal(planOutcome(p,'invalid'),null);
});
test('gas and unknown vehicles are not assumed EV',()=>{
 assert.equal(diagnosticPlan({make:'Toyota',issue:'P0302'}).id,'misfire');
 assert.equal(diagnosticPlan({make:'Toyota',issue:'won’t start'}).id,'start');
 assert.equal(diagnosticPlan({guide:'Door / body / window',observation:'Physical damage'}).id,'door');
});
