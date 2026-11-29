import {Platform} from 'react-native';

/**
 * De testmodus (alle 28 lessen open) is voor het testen van de app. Apple keurt verborgen functies af,
 * dus in de store-versie bestaat hij niet. Wel in ontwikkeling, in de webversie (?test=1) en in
 * testbuilds die met EXPO_PUBLIC_TEST_MODE=1 zijn gemaakt (het EAS-profiel "preview").
 */
export const testModeAllowed: boolean =
  (typeof __DEV__ !== 'undefined' && __DEV__) || Platform.OS === 'web' || process.env.EXPO_PUBLIC_TEST_MODE === '1';
