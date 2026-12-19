import React, {useEffect, useRef} from 'react';
import {AppState} from 'react-native';
import {useKeepAwake} from 'expo-keep-awake';
import {feel} from '../state/feedback';
import {BREATH_SECOND_TAP_MS, breathingCue, breathingPhaseIndex} from './breathingModel';

function KeepBreathingScreenAwake() {
  useKeepAwake('snellezer-breathing', {suppressDeactivateWarnings:true});
  return null;
}

export function BreathingHaptics({seconds, paused, limit}: {seconds:number; paused:boolean; limit:number}) {
  const phase = breathingPhaseIndex(seconds);
  const finished = seconds >= limit;
  const previous = useRef(-1);

  useEffect(() => {
    const cue = breathingCue(previous.current, phase, paused, finished);
    if (!cue || (AppState.currentState && AppState.currentState !== 'active')) return;
    previous.current = phase;
    feel.tap();
    if (cue !== 'exhale') return;
    const secondTap = setTimeout(() => {
      if (!AppState.currentState || AppState.currentState === 'active') feel.tap();
    }, BREATH_SECOND_TAP_MS);
    return () => clearTimeout(secondTap);
  }, [phase, paused, finished]);

  return !paused && !finished ? <KeepBreathingScreenAwake/> : null;
}
