import {test} from 'node:test';import assert from 'node:assert/strict';
import {queryFor,researchLinks,vehicleEndpoints,vinEndpoint,epaEndpoint,parseGarage,dividerVoltage,totals,STARTER_MAKES,STARTER_MODELS,yearOptions,suggestionMatches,parseMakeCatalog,mergeMakeCatalog,modelCatalogURL,parseModelCatalog,epaSpecRows,parseVehicleList,mergeVehicles} from '../src/garageLogic.js';
test('optional repair fields and safe public query',()=>{const v={issue:'P0302 & misfire',notes:'SECRET',vin:'SECRET',client:'SECRET'};assert.equal(queryFor(v),'P0302 & misfire');assert.equal(vehicleEndpoints(v),null);const links=researchLinks(v);assert(links.some(([n,u])=>n.includes('YouTube')&&new URL(u).searchParams.get('search_query')==='P0302 & misfire repair diagnosis'));assert(!JSON.stringify(links).includes('SECRET'));assert.deepEqual(researchLinks({}),[])});
test('official sources and optional VIN',()=>{const v={year:'2020',make:'Toyota',model:'RAV4',trim:'Hybrid',issue:'brakes'};const x=vehicleEndpoints(v);assert.equal(new URL(x.recalls).searchParams.get('model'),'RAV4');assert.equal(new URL(x.complaints).searchParams.get('modelYear'),'2020');assert.equal(new URL(x.epa).searchParams.get('make'),'Toyota');assert.equal(vinEndpoint('BAD'),null);assert.match(vinEndpoint('1HGCM82633A004352'),/vpic.nhtsa.dot.gov/);assert.equal(epaEndpoint('a/b'),null);assert.match(epaEndpoint('1234'),/vehicle\/1234$/)});
test('private state parsing and lab arithmetic',()=>{assert.deepEqual(parseGarage('bad'),{jobs:[],wishlist:[]});assert.deepEqual(parseGarage('{"jobs":[{},{"id":"ok","notes":"private"}]}').jobs,[{id:'ok',notes:'private'}]);assert.deepEqual(totals([{partsCost:'25.50',otherCost:'10',earned:'100'}]),{cost:35.5,earned:100});assert.equal(dividerVoltage(5,1000,1000),2.5)});
test('catalog autocomplete is case insensitive, allows unknown values, and filters by exact make ID',()=>{
 const tesla=STARTER_MAKES.find(x=>x.name==='Tesla');assert.equal(tesla.id,441);
 assert.deepEqual(suggestionMatches(STARTER_MAKES.map(x=>x.name),'tes'),['Tesla']);
 assert.deepEqual(suggestionMatches(STARTER_MODELS.tesla,'model y'),['Model Y']);
 assert(yearOptions().includes('2021'));assert.deepEqual(suggestionMatches(['Honda'],'unlisted'),[]);
 assert.match(modelCatalogURL(tesla,'2021'),/GetModelsForMakeIdYear\/makeId\/441\/modelyear\/2021/);
 assert.match(modelCatalogURL(tesla,''),/GetModelsForMakeId\/441/);
 assert.match(modelCatalogURL(tesla,'1985'),/GetModelsForMakeId\/441/);
 const makes=mergeMakeCatalog(STARTER_MAKES,parseMakeCatalog({Results:[{MakeId:441,MakeName:'TESLA'},{MakeId:999,MakeName:'Fixture Motors'}]}));
 assert.equal(makes.filter(x=>x.name.toLowerCase()==='tesla').length,1);
 assert(makes.some(x=>x.name==='Fixture Motors'));
 assert.deepEqual(parseModelCatalog({Results:[{Make_ID:441,Model_Name:'Model Y'},{Make_ID:999,Model_Name:'Other'}]},tesla),['Model Y']);
 const links=researchLinks({year:'2021',make:'Tesla',model:'Model Y'});
 assert(links.some(([n,u])=>n.includes('2020–2024 service manual')&&u.includes('service.tesla.com')));
 assert(!researchLinks({year:'2026',make:'Tesla',model:'Model Y'}).some(([n])=>n.includes('2020–2024')));
});
test('EPA electric specifications use MPGe, not gasoline MPG',()=>{const rows=Object.fromEntries(epaSpecRows({fuelType:'Electricity',city08:130,comb08:120,range:300,combE:28,cylinders:0}));assert.equal(rows['Combined MPGe'],120);assert.equal(rows['EPA estimated range (mi)'],300);assert.equal(rows['Electricity use (kWh/100 mi)'],28);assert(!Object.hasOwn(rows,'Cylinders'));assert(!Object.hasOwn(rows,'Combined MPG'));assert.equal(Object.fromEntries(epaSpecRows({fuelType:'Regular Gasoline',comb08:30}))['Combined MPG'],30)});

test('private vehicle seeds merge with saved edits without losing other starters',()=>{const seed=[{id:'a',title:'Original',make:'Fixture',model:'Car'},{id:'b',title:'Second',make:'Fixture',model:'Truck'}];const result=mergeVehicles(seed,[{id:'a',title:'Edited',make:'Fixture',model:'Car'}]);assert.equal(result.length,2);assert.equal(result[0].title,'Edited');assert.equal(result[1].title,'Second');assert.deepEqual(parseVehicleList(null),[]);assert.deepEqual(parseVehicleList([{bad:'x'}]),[]);assert.equal(parseVehicleList([{id:'a',notes:'PRIVATE',year:'2000'}])[0].notes,'PRIVATE');assert.equal(mergeVehicles([{id:'a',owner:'Fixture',relation:'Self'}],[{id:'a',title:'Edited'}])[0].owner,'Fixture');assert.equal(mergeVehicles([{id:'a',notes:'Old'}],[{id:'a',notes:''}])[0].notes,'');assert(!Object.hasOwn(parseVehicleList([{id:'a',secret:'ignored'}])[0],'secret'))});
