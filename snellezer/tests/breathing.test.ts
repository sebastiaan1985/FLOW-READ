import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {breathingCue, breathingPhaseIndex} from '../src/components/breathingModel.ts';

test('breath cues follow the displayed four-second inhale/exhale phases', () => {
  assert.deepEqual([0, 3.99, 4, 7.99, 8, 12].map(breathingPhaseIndex), [0, 0, 1, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map(phase => breathingCue(phase - 1, phase, false, false)), ['inhale', 'exhale', 'inhale', 'exhale']);
});

test('paused, repeated or completed phases do not produce extra cues', () => {
  assert.equal(breathingCue(0, 1, true, false), null);
  assert.equal(breathingCue(1, 1, false, false), null);
  assert.equal(breathingCue(14, breathingPhaseIndex(60), false, true), null);
});
