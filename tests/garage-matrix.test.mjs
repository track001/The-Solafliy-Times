import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticPlan,planOutcome} from '../src/garageDiagnosis.js';
import {vehicleEndpoints,vehicleCacheKey} from '../src/garageLogic.js';
export const matrix=[
 ['2008','Toyota','4Runner','Gasoline','engine misfire rough idle','misfire'],
 ['2018','Toyota','Camry','Gasoline','Check engine P0420','catalyst'],
 ['2016','Honda','Civic','Gasoline','A/C blowing warm','hvac'],
 ['2018','Ford','F-150','Gasoline','Clunk over bumps','noise'],
 ['2019','Subaru','Outback','Gasoline','Transmission slipping','transmission'],
 ['2018','Chevrolet','Silverado 1500','Gasoline','alternator not charging','start'],
 ['2017','Volkswagen','Golf','Gasoline','window not opening','door'],
 ['2020','Toyota','Prius','Hybrid','P0A80 hybrid system warning','hybrid'],
 ['2021','Tesla','Model Y','Battery electric','unable to charge','charging'],
 ['2022','Tesla','Model 3','Battery electric','low voltage battery','low-voltage'],
 ['2020','Nissan','Leaf','Battery electric','unable to charge','charging'],
 ['2020','Chevrolet','Bolt EV','Battery electric','range loss','range'],
 ['2022','Ford','Mustang Mach-E','Battery electric','touchscreen black','screen'],
 ['2023','Hyundai','Ioniq 5','Battery electric','charging interrupted','charging'],
 ['2023','Kia','EV6','Battery electric','high voltage warning','urgent'],
 ['2020','Honda','CR-V','Gasoline','P0455 EVAP','evap'],
 ['2019','Mazda','CX-5','Gasoline','brake pedal sinks','brakes'],
 ['2020','BMW','330i','Gasoline','coolant leak','coolant'],
 ['2018','Jeep','Wrangler','Gasoline','flat tire','tire'],
 ['2019','Ram','2500','Diesel','P2002 DPF warning','diesel'],
 ['2020','GMC','Sierra 2500 HD','Diesel','DEF warning','diesel'],
 ['2021','Hyundai','Tucson','Gasoline','P0171 check engine','engine-code'],
 ['2021','Toyota','RAV4','Hybrid','P0A80 hybrid system warning','hybrid'],
 ['2019','Ford','Fusion','Plug-in hybrid','No crank clicking','start'],
];
for(const [year,make,model,powertrain,issue,id] of matrix)test([year,make,model,issue].join(' '),()=>{
 const v={year,make,model,powertrain,issue};const plan=diagnosticPlan(v);
 assert.equal(plan.id,id);assert.ok(plan.checks.length>=3);assert.ok(plan.options.every(x=>x.length===4));assert.ok(planOutcome(plan,plan.options[0][0]));
 if(make!=='Tesla')assert.ok(!JSON.stringify({appointment:plan.appointment,checks:plan.checks,sources:plan.sources,options:plan.options}).includes('Tesla service'));
 const ep=vehicleEndpoints(v);assert.ok(ep.recalls.includes('modelYear='+year));assert.equal(new URL(ep.complaints).searchParams.get('model'),model);
 assert.equal(vehicleCacheKey(v),[year,make.toLowerCase(),model.toLowerCase()].join('|'));
});
