import React from 'react';
import {Pressable, Text, View} from 'react-native';

/**
 * Vangnet: gaat er bij het tekenen van een scherm iets mis, dan zie je een rustige melding
 * in plaats van een wit scherm. Je voortgang staat al opgeslagen; opnieuw proberen begint bij Vandaag.
 */
export class ErrorBoundary extends React.Component<{children: React.ReactNode}, {failed: boolean; key: number}> {
  state = {failed: false, key: 0};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(error: unknown) { if (typeof console !== 'undefined') console.error('Snellezer: scherm kon niet worden getoond', error); }
  retry = () => this.setState(s => ({failed: false, key: s.key + 1}));
  render() {
    if (!this.state.failed) return <React.Fragment key={this.state.key}>{this.props.children}</React.Fragment>;
    return (
      <View accessibilityRole="alert" style={{flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16, backgroundColor: '#FAF8F2'}}>
        <Text style={{fontSize: 24, fontWeight: '600', color: '#14232B', textAlign: 'center'}}>Er ging iets mis</Text>
        <Text style={{fontSize: 16, lineHeight: 24, color: '#5C6B75', textAlign: 'center', maxWidth: 360}}>Dit scherm kon niet worden getoond. Je voortgang is bewaard.</Text>
        <Pressable accessibilityRole="button" onPress={this.retry} style={({pressed}) => ({minHeight: 52, paddingHorizontal: 28, borderRadius: 16, justifyContent: 'center', backgroundColor: '#086961', opacity: pressed ? 0.8 : 1})}>
          <Text style={{fontSize: 17, fontWeight: '600', color: '#FFFFFF'}}>Opnieuw proberen</Text>
        </Pressable>
      </View>
    );
  }
}
