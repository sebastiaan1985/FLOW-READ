import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LESSONS, RETEST_DAYS, lessonForDay} from '../src/data/lessons.ts';
import {PRACTICE, practiceStep} from '../src/data/lessonPractice.ts';
import {lessonFeedback, lessonPlanIds} from '../src/state/rules.ts';

test('each lesson has a distinct practice, two options, an explanation and a transfer cue',()=>{
  assert.deepEqual(Object.keys(PRACTICE).map(Number),LESSONS.map(l=>l.day));
  for (const field of ['title','idea','sample','prompt','explain','next'] as const) {
    const values=Object.values(PRACTICE).map(p=>p[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size,28);
  }
  for(const p of Object.values(PRACTICE)){
    assert.equal(new Set(p.options).size,2);
    assert.ok(p.options[p.correct].trim());
  }
});

test('measure first on baseline and retest days, otherwise practice before the first exercise',()=>{
  for(const l of LESSONS){
    const step=practiceStep(l.exerciseId);
    assert.equal(step,[1,...RETEST_DAYS].includes(l.day)?1:0);
    assert.ok(lessonPlanIds(l)[step]);
  }
});

test('word recognition and scanning get different feedback',()=>{
  const result={wpm:0,comprehension:null};
  assert.match(lessonFeedback(lessonForDay(19),result),/zoekwoord/);
  assert.match(lessonFeedback(lessonForDay(10),{...result,score:4}),/4 van de 10.*kijktijd/);
});
