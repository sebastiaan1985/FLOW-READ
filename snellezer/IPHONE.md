# Snellezer voor iPhone

De gastversie heet Snellezer. De bundel-ID is `nl.slimwerken.snellezer`.
Controleer vóór de eerste ondertekende build of deze ID beschikbaar is in het juiste Apple-team.
Gebruik in de map `snellezer` Node 22 of 24, npm en een actuele EAS CLI.
De mappen ios en android zijn uitvoer van Expo. Pas de bronconfiguratie en plugins aan voor blijvende wijzigingen.

## Zelf testen op een telefoon

Gebruik een vertrouwd wifinetwerk en log op de Mac en in Expo Go op de iPhone in met hetzelfde Expo-account. De versie van Expo Go moet SDK 57 ondersteunen. Start met onderstaande opdracht en scan de QR-code. Stop de server met Control+C.

```sh
npm ci
EXPO_PUBLIC_GUEST_ONLY=1 EXPO_PUBLIC_TEST_MODE=0 npx expo start --go --lan --no-dev --minify
```

Expo Go heeft een eigen omgeving. Test meldingen, bestandsimport en gegevensbehoud nogmaals in TestFlight. Gegevens van de gastversie gaan niet vanzelf van browser of Expo Go naar de geïnstalleerde iPhone-app.

## Testen voor de App Store

```sh
npm run check
npx eas-cli build --platform ios --profile iphone-simulator
```

Deze build is voor de Apple Simulator op een Mac. De workflow in .github/workflows/iphone.yml kan zonder Apple-sleutels een eigen build maken en een schermafbeelding vastleggen. De plugin voor lokale herinneringen staat vóór expo-notifications omdat Expo deze wijzigingen in omgekeerde volgorde uitvoert. Bij externe iOS-push moet dit opnieuw beoordeeld worden.

## TestFlight

Pas na activering van het Apple Developer Program, verificatie van de bundel-ID en controle van de Apple-contracten:

```sh
npx eas-cli build --platform ios --profile iphone-guest
npx eas-cli submit --platform ios --id <id-van-de-gecontroleerde-ondertekende-build>
```

Kies het juiste Apple-team. Controleer in App Store Connect de app, productnaam, exportvragen, privacy en testinformatie. Geef eerst intern vrij. Voor externe testers kan een bèta-review nodig zijn. De testmodus met alle dagen open en de aanmeldopties blijven uit in dit profiel.

- Controleer een nieuwe installatie, lessen, leessnelheid, herstart en vliegtuigmodus.
- Test het plannen en stoppen van lokale meldingen, ook na geweigerde toestemming.
- Importeer een PDF en EPUB. Controleer grote letters, VoiceOver en de iPad-weergave.
- Controleer feedback, privacy en ondersteuning op een apparaat met en zonder Mail.
- Laat betalingen uit in de bèta. Bepaal prijs en aankoopvorm voor de betaalde versie en richt het betaalcontract, bank- en belastinggegevens in.
- Activeer accounts pas na echte tests van herstel, intrekken van sessies, accountverwijdering vanuit de app en controle van de privacygegevens. Beoordeel voor sociale login ook App Review 4.8.
