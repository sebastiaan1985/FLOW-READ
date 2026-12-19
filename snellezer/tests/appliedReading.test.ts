import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARTICLES,PHRASES,hasParagraphs} from '../src/data/appliedReading.ts';
import {lessonForDay,LESSONS} from '../src/data/lessons.ts';
import {nextDailyStep} from '../src/components/trainingModel.ts';
import {planForDate,lessonPlanIds,lessonFeedback,shuffleQuestions} from '../src/state/rules.ts';
import {pathReport,readingSummary} from '../src/state/progress.ts';
import {hydrate,READING_MOMENTS} from '../src/state/model.ts';
import type {SessionResult} from '../src/types.ts';

const session=(exerciseId:string,wpm=210,comprehension=100):SessionResult=>({
  id:exerciseId,exerciseId,skill:'begrip',date:'2026-12-19T10:00:00Z',dailyId:'today',xp:20,wpm,comprehension,words:200,durationSeconds:60,
});

test('one choice per daily relaxation slot, including the slot before rhythm',()=>{
  for(const l of LESSONS){
    const plan=lessonPlanIds(l).map(id=>({id}));
    const start=plan.findIndex(e=>e.id==='relax');
    assert.ok(start>0);
    const earlier=plan.slice(0,start).map(e=>session(e.id));
    assert.equal(nextDailyStep(plan,[...earlier,session('recall')],'today'),start+1);
    assert.equal(nextDailyStep(plan,[...earlier,session('relax')],'today'),start+1);
    assert.equal(nextDailyStep(plan,[...earlier,{...session('recall'),dailyId:'yesterday'}],'today'),start);
  }
  assert.equal(nextDailyStep([{id:'eye'}],[session('recall')],'today'),0);
});

test('updated lessons can resume on the old plan and switch the following day',()=>{
  const plan=(d:number,ids:string[],today='today')=>planForDate(lessonForDay(d),ids.map(id=>session(id)),today);
  assert.deepEqual(plan(6,['eye']),['eye','reading','relax']);
  assert.deepEqual(plan(6,['eye'],'tomorrow'),['reading','chunks','relax']);
  assert.deepEqual(plan(13,['peripheral']),['peripheral','fixation','relax']);
  assert.deepEqual(plan(19,['scan','peripheral']),['scan','peripheral','relax']);
  assert.deepEqual(plan(11,[]),['fixation','groups','relax']);
});

test('the skimming score depends on the headline and supporting sentence, never the bonus',()=>{
  assert.equal(new Set(ARTICLES.map(a=>a.passage.id)).size,6);
  for(const {passage,detail} of ARTICLES){
    assert.ok(hasParagraphs(passage));
    assert.equal(passage.questions.length,2);
    const [headline,proof]=shuffleQuestions(passage).questions;
    assert.equal(headline.options[headline.answer],passage.questions[0].options[0]);
    assert.notEqual(headline.options[headline.answer],passage.title);
    for(const sentence of proof.options)assert.ok(passage.text.includes(sentence),sentence);
    assert.equal(proof.options[proof.answer],passage.questions[1].options[0]);
    assert.notEqual(detail[1],detail[2]);
    assert.ok(passage.questions.every(q=>q.question!==detail[0]));
  }
});

test('every word-group exercise uses five contextual rounds with distinct alternatives',()=>{
  for(const l of LESSONS.filter(l=>lessonPlanIds(l).includes('groups'))){
    const rounds=PHRASES[l.day];
    assert.equal(rounds.length,5);
    for(const r of rounds){
      assert.ok(r.shown.includes(' '));
      assert.ok(r.options.length>=2);
      assert.equal(new Set(r.options).size,r.options.length);
    }
  }
  assert.match(lessonFeedback(lessonForDay(12),{rounds:5,score:4,wpm:0,comprehension:null}),/4 van de 5/);
});

test('a saved reading cue is local, independent of notifications, and restricted to given options',()=>{
  const load=(readingMoment:string)=>hydrate(JSON.stringify({prefs:{readingMoment}}));
  assert.equal(load(READING_MOMENTS[0]).prefs.readingMoment,READING_MOMENTS[0]);
  assert.equal(load('arbitrary text').prefs.readingMoment,undefined);
  assert.equal(load(READING_MOMENTS[0]).reminder.enabled,false);
});

test('the summary flags conflicting trends and avoids a conclusion before a retest',()=>{
  const sessions=[session('baseline'),session('reading'),session('reading'),session('reading',170),session('reading',160)];
  assert.equal(readingSummary(pathReport({sessions,baseline:null})),null);
  const summary=readingSummary(pathReport({sessions:[...sessions,session('retest',240,80)],baseline:null}))!;
  assert.match(summary.comparison,/sneller.*kleiner deel/);
  assert.match(summary.context!,/210 naar 170/);
  assert.match(summary.next,/op je gemak/);
});
