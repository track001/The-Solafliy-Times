import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planRace,RACE_CAR_WIDTH} from '../src/raceAnimation.js';

function position(path, time, duration){
  const progress=time/duration;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(progress<=b.offset)return a.x+(b.x-a.x)*(progress-a.offset)/(b.offset-a.offset);
  }
  return path.at(-1).x;
}

for(const width of [240,350,1200]) {
  test('independent early leader and winner, with exact flag cutoffs at width '+width,()=>{
    for(const early of [0,1])for(const winner of [0,1]){
      const inputs=[early?.8:.2,winner?.8:.2,.5];
      const plan=planRace(width,9,width-35,()=>inputs.shift());
      assert.equal(plan.earlyLeader,early);
      assert.equal(plan.winner,winner);
      for(const car of plan.cars)for(let i=1;i<car.length;i++)assert.ok(car[i].x>car[i-1].x);
      assert.ok(plan.cars[early][1].x>plan.cars[1-early][1].x);
      assert.ok(plan.cars[winner][3].x>plan.cars[1-winner][3].x);
      if(early!==winner)assert.equal(plan.cars[0][2].x,plan.cars[1][2].x);
      assert.equal(plan.startWave.start,0);
      assert.ok(plan.startWave.end<plan.finishWave.start);
      assert.ok(plan.cars.every(car=>position(car,plan.startWave.end,plan.duration)>=9-1e-6));
      assert.ok(plan.cars.every(car=>position(car,plan.finishWave.end,plan.duration)>=width-1e-6));
      assert.ok(plan.cars.some(car=>Math.abs(position(car,plan.finishWave.end,plan.duration)-width)<1e-6));
      const crossingTime=plan.finishWave.start+120;
      assert.ok(Math.abs(position(plan.cars[winner],crossingTime,plan.duration)+RACE_CAR_WIDTH*.97-(width-35))<1e-6);
      assert.ok(plan.finishWave.end<=plan.duration);
    }
  });
}
