export const BREATH_PHASE_SECONDS = 4;
export const BREATH_SECOND_TAP_MS = 220;

export function breathingPhaseIndex(seconds: number) {
  return Math.floor(seconds / BREATH_PHASE_SECONDS);
}

/** No cue while paused or at the end, and never replay a phase on a rerender or resume. */
export function breathingCue(previous: number, phase: number, paused: boolean, finished: boolean) {
  if (paused || finished || phase <= previous) return null;
  return phase % 2 === 0 ? 'inhale' : 'exhale';
}
