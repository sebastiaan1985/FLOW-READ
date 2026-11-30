import React, {useEffect, useState} from 'react';
import {Image, Platform, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import {fonts} from '../design';
import {loadBookCover} from '../state/bookStore';

/** Omslagen die al geladen zijn, zodat de boekenkast niet bij elk bezoek opnieuw knippert. */
const cache = new Map<string, string | null>();

/** Vaste kleuren voor een getekende omslag; per boek altijd dezelfde. */
const PALETTE: [string, string][] = [
  ['#143E35', '#FDC64B'], ['#7A2E2E', '#F7E3C8'], ['#2B3A67', '#E8ECF7'], ['#5B3F8C', '#F4D35E'],
  ['#D9A441', '#2B2118'], ['#1F6F78', '#F1F7ED'], ['#F2E8CF', '#3D405B'], ['#2D2D2A', '#E9C46A'],
];
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

/** De omslag van een boek, in de verhouding van een echt boek (2 : 3), met een zachte schaduw. */
export function BookCover({id, title, author, width, style}: {id: string; title: string; author?: string; width: number; style?: StyleProp<ViewStyle>}) {
  const [uri, setUri] = useState<string | null | undefined>(cache.get(id));
  useEffect(() => {
    if (cache.has(id)) { setUri(cache.get(id)); return; }
    let live = true;
    loadBookCover(id).then(v => { cache.set(id, v); if (live) setUri(v); });
    return () => { live = false; };
  }, [id]);
  const height = Math.round(width * 1.5);
  const shadow = Platform.OS === 'web'
    ? ({boxShadow: '0 6px 18px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.12)'} as any)
    : {shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: {width: 0, height: 5}, elevation: 6};
  const [bg, ink] = PALETTE[hash(title) % PALETTE.length];
  return (
    <View style={[{width, height, borderRadius: 4, backgroundColor: uri ? '#FFFFFF' : bg}, shadow, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {uri ? <Image source={{uri}} style={{width, height, borderRadius: 4}} resizeMode="cover"/>
      : <View style={{flex: 1, padding: Math.max(8, width * 0.09), justifyContent: 'space-between', overflow: 'hidden', borderRadius: 4}}>
          <Text numberOfLines={5} style={{fontFamily: fonts.heading, color: ink, fontSize: Math.max(12, width * 0.11), lineHeight: Math.max(15, width * 0.135)}}>{title}</Text>
          {!!author && <Text numberOfLines={2} style={{fontFamily: fonts.strong, color: ink, opacity: 0.85, fontSize: Math.max(9, width * 0.062), letterSpacing: 0.6}}>{author.toLocaleUpperCase('nl')}</Text>}
        </View>}
      {/* De rug van het boek: een smalle schaduwstreep links, zoals bij een gedrukt boek. */}
      <View pointerEvents="none" style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(3, width * 0.03), backgroundColor: 'rgba(0,0,0,0.12)', borderTopLeftRadius: 4, borderBottomLeftRadius: 4}}/>
    </View>
  );
}

/** Vergeet een omslag uit het geheugen, bijvoorbeeld na het verwijderen van een boek. */
export function forgetCover(id: string) { cache.delete(id); }
