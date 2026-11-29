import { describe, expect, it } from 'vitest';
import { DEFAULT_STUDY_PLAN, nextStudyGeneration, validStudyPlan } from './studyGenerationPlan';
import { spreadBatchOrder } from './studySourceBatches';

describe('personalized generation',()=>{
  it('defaults to the approved initial targets and bounds each request',()=>{
    expect(DEFAULT_STUDY_PLAN).toEqual({scope:'all',lessons:6,questions:10,flashcards:10,difficulty:'mixed'});
    expect(nextStudyGeneration(DEFAULT_STUDY_PLAN,{lessons:5,questions:8,flashcards:10,levels:{easy:4,medium:4,hard:0}})).toEqual({
      count:3,difficulty:'hard',goal:'aplicar',kind:'pratica',targets:{lessons:1,questions:2,flashcards:0}});
    expect(nextStudyGeneration(DEFAULT_STUDY_PLAN,{lessons:6,questions:10,flashcards:10,levels:{easy:4,medium:3,hard:3}})).toBeUndefined();
    expect(validStudyPlan({...DEFAULT_STUDY_PLAN,questions:101})).toBe(false);
  });
  it('balances the ten questions across the three requested levels',()=>{
    const inventory={lessons:6,questions:0,flashcards:10,levels:{easy:0,medium:0,hard:0}};
    for(let i=0;i<10;i++){
      const next=nextStudyGeneration(DEFAULT_STUDY_PLAN,inventory);
      if(!next)break;
      const added=next.targets?.questions??0;
      expect(added).toBeGreaterThan(0);
      inventory.questions+=added;
      inventory.levels[next.difficulty]+=added;
    }
    expect(inventory.levels).toEqual({easy:4,medium:3,hard:3});
    expect(inventory.questions).toBe(10);
  });
  it('visits distant parts before adjacent batches and visits every batch once',()=>{
    expect(spreadBatchOrder(9).slice(0,5)).toEqual([0,8,4,2,6]);
    for(let n=1;n<50;n++)expect([...spreadBatchOrder(n)].sort((a,b)=>a-b)).toEqual(Array.from({length:n},(_,i)=>i));
  });
});
