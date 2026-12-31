import test from 'node:test';import assert from 'node:assert/strict';import {readResale,blankResale,landed,totals,repairDelta,offerSummary,safeUrl,listingText,pricingGuide} from '../src/garageResaleLogic.js';
test('missing purchase is not treated as zero',()=>{assert.equal(totals({target:6000},[]).profit,null);assert.equal(totals({purchase:'0',target:'0'},[]).profit,0)});
test('cash investment, profit and labor value',()=>{const r=totals({purchase:3500,target:6800,hours:12,hourly:25,sellingFees:50},[{cost:650},{cost:75},{cost:150}]);assert.equal(r.investment,4375);assert.equal(r.profit,2375);assert.equal(r.afterLabor,2075);assert.equal(r.breakEven,4425)});
test('unknown expense does not fabricate profit',()=>assert.equal(totals({purchase:500,target:2000},[{cost:''}]).profit,null));
test('landed parts cost includes shipping tax fees and core',()=>{assert.equal(landed({price:100,tax:8,shipping:15,fees:2,core:20}),145);assert.equal(landed({shipping:5}),null)});
test('repair estimate distinguishes cash and labor',()=>assert.deepEqual(repairDelta(100,20,10,300,2,50),{cash:130,net:170,afterLabor:70}));
test('best offer excludes estimates, expired and declined offers',()=>assert.equal(offerSummary([{kind:'Estimate',price:9000},{kind:'Purchase offer',price:8000,expires:'2026-12-30'},{kind:'Purchase offer',price:7000,status:'Declined'},{kind:'Purchase offer',price:6000}], '2026-12-31')[0].price,6000));
test('safe URL and listing exclude VIN',()=>{assert.equal(safeUrl('javascript:alert(1)'),null);assert.match(listingText({year:'2015',make:'Hyundai',model:'Tucson'},{vin:'SECRET',asking:6000},{issues:'Scratch'}),/Known issues: Scratch/);assert.doesNotMatch(listingText({},{vin:'SECRET'},{}),/SECRET/)});
test('invalid data returns empty project',()=>assert.deepEqual(readResale('bad'),blankResale()));

test('price guidance uses only reviewed comparable asking prices',()=>{const r=pricingGuide([{kind:'Asking price',comparable:'Yes',price:6000},{kind:'Asking price',comparable:'Yes',price:8000},{kind:'Estimate',comparable:'Yes',price:10000}],8000,7500);assert.deepEqual(r,{count:2,median:7000,low:6000,high:8000,above:1000,belowMinimum:true})});
