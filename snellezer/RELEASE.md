# Snellezer — release

Lokale gastversie, 17 december 2026, branch `design-snellezer`. Klaar voor de eerste TestFlight-build; wat nog moet staat onder *Voor het indienen*.

## Wat er in de MVP zit

| Onderdeel | Stand |
|---|---|
| Dagelijkse lus | Elke dag één les (wat, waarom, hoe) die de oefening zelf instelt, een hint tijdens de oefening en terugkoppeling op je resultaat |
| Curriculum | 28 lessen in 4 weken (`src/data/lessons.ts`), hermetingen op dag 7, 14, 21 en 28, eindmeting tegen dag 1. Na dag 28 herhaal je de lessen |
| Oefeningen | 21 oefeningen, waaronder Rustig ritme (een gewone bladzijde met een zachte markering per zinsdeel op jouw tempo, ook voor eigen tekst en boeken), Innerlijke stem (een lichtere binnenstem op een metronoom of met nadruk op kernwoorden) en Skimmen & previewing. Chunks, fixatie, vooruit lezen en woord voor woord hebben elk een eigen weergave. Woordgroepen worden per zinsdeel geknipt (de oude man | liep langzaam | naar de haven), niet per vast aantal woorden. Bij lange teksten en boeken vraagt de app om de 75 seconden of je er nog bij was, en laat na afloop zien hoe vaak je afdwaalde. Oogbeweging, Leesritme en Oogontspanning staan apart onder Extra. Lange teksten groeien mee van Starter via Gevorderd naar Expert |
| Leesinstellingen | Dyslexielettertype (OpenDyslexic), lettergrootte, letter-, woord- en regelafstand, achtergrond, kleurfilter, woordbegin benadrukken, woorddelen in kleur en regelgids. Voor de hele app |
| Inhoud | Ruim 450 teksten (sinds de ontwikkelinstructie v1.1 kwamen er 104 bij). Basis: 220 korte teksten voor volwassenen en tieners, 30 lange teksten (10 per niveau), 10 meetteksten en 91 kinderteksten, allemaal met begripsvragen. De meetteksten voor begintest en hermetingen zijn gelijkwaardig: 400 tot 500 woorden, vergelijkbare zins- en woordlengte, 5 vragen en een onderwerp dat niet ook als oefentekst voorkomt. Een test bewaakt dat. Een tekst komt pas terug als je de rest hebt gelezen. Met Andere tekst wissel je tijdens een oefening van tekst; de ronde begint dan opnieuw en telt niet mee |
| Onderbouwd | De lessen volgen het leesonderzoek: je binnenstem wordt lichter, niet stil; alleen onnodig terugspringen wordt afgeleerd; perifeer zien wordt eerlijk uitgelegd; in plaats van het S-patroon leer je drie versnellingen (tempo per doel) |
| Eerlijk meten | Te snelle metingen worden geweigerd. Een begintest met minder dan 60% begrip telt pas na één rustigere herkansing, zodat je vertrekpunt klopt. Volledige XP, lessen en records pas vanaf 67% begrip. Herlezen op dezelfde dag levert minder op. Het doeltempo gaat omlaag onder 70% begrip en omhoog na twee keer minstens 80%. De antwoorden worden per tekst gehusseld en het goede antwoord valt niet op door zijn lengte; tests bewaken dat. Dwaal je bij de aandachtchecks vaker af dan je meeleest, dan gaat het tempo een stap omlaag. Na elke ronde staat in één zin wat er met je tempo gebeurde en waarom |
| Voortgang | Effectief leestempo (tempo × begrip) met je nulmeting als stippellijn, meetmomenten, en in gewone taal wat je groei betekent (tempo en begrip los) |
| Gewoonte | Reeks met één rustdag per week, daguitdaging, tip van de dag, 12 mijlpalen, een persoonlijke top 3 van technieken (vanaf week 4), deel je groei, een installatiehint voor het beginscherm en een dagelijkse herinnering (alleen in de app). Elke lesdag sluit af met een eigen scherm: voortgang over 28 dagen, wat je oefende en wat morgen komt. De begintest uit de onboarding telt als les 1 |
| Boeken en PDF's | Op Vandaag staat elke dag je boek klaar: na de oefeningen lees je tien minuten verder in de leesvorm die bij de les past (nooit woord voor woord). Zonder boek nodigt de app uit er een toe te voegen. Importeer een e-book (EPUB) of PDF. De tekst wordt op het apparaat uitgelezen, met hoofdstukken (uit de EPUB, de PDF-inhoudsopgave of koppen in grote letters). Je leest in porties van 5 tot 20 minuten in elke leesvorm, en een bladwijzer houdt bij waar je bent. E-books met DRM en gescande PDF's (alleen afbeeldingen) worden geweigerd met uitleg. PDF en EPUB werken in de webversie en in de app. In de app leest een onzichtbare webview met dezelfde PDF-lezer (pdf.js) de PDF uit, tot 30 MB |
| Eigen tekst | Plakken, .txt-bestand of een link (alleen openbare https-pagina's), met eigen begripsvragen. Op Android kun je een artikel via Delen rechtstreeks naar de geïnstalleerde webapp sturen |
| Toegankelijkheid | Leesinstellingen voor dyslexie, donkere modus (automatisch, licht of donker), reduce-motion bij alle animaties, tekst die meeschaalt met de lettergrootte van het apparaat, labels op alle bediening, zachte trillingen als bevestiging (alleen in de app). Een axe-scan (WCAG 2.1 AA) vindt niets op de hoofdschermen, in licht en donker |
| Privacy | Geen login of cloudsynchronisatie. Geen tracking. Privacyverklaring in de app en openbaar op `https://snellezer.com/app-privacy` (gemaakt met `node scripts/site-privacy.mjs <pad naar snellezer-site>`) |
| Kwaliteit | Typecheck schoon, 73 unit tests, een vangnet dat bij een fout in een scherm een melding met *Opnieuw proberen* toont in plaats van een wit scherm, de iOS- en Android-bundels bouwen (`npx expo export --platform ios --platform android`), `expo prebuild` maakt de native projecten zonder fouten, CI op elke wijziging, en in de browser doorlopen: onboarding, begintest, een volledige lesdag, dag 3–26 en de kindermodus |

## Web — publiceren

**Nu:** het bestaande Vercel-project `snel-lees-app` bouwt van deze branch automatisch een preview. De `vercel.json` in de hoofdmap zorgt dat die preview de nieuwe app is. De vaste link is `snel-lees-app-git-design-snellezer-sebastiaan1985s-projects.vercel.app`; daarvoor moet je bij Vercel ingelogd zijn. Productie op `main` verandert niet.

**Voor een eigen, openbaar adres:**

1. Maak in Vercel een project op deze repository en zet **Root Directory** op `snellezer`.
2. De rest leest Vercel uit `snellezer/vercel.json`: `npm ci`, `npm run build:web` en uitvoer in `dist`, met CSP- en beveiligingsheaders.
3. Controleer na de eerste deploy:
   - `/` opent;
   - `/privacy.html` opent;
   - "Zet op beginscherm" in Safari geeft het groene icoon;
   - na één bezoek opent de app ook in vliegtuigmodus.

Pas je iets aan in de privacytekst of de iconen, draai dan eerst `npm run web:extras`. Die opdracht vult `public/` opnieuw.

Nieuwe teksten schrijf je in `scripts/extra/*.json`. Daarna controleert en bundelt `node scripts/add-texts.mjs` ze in `src/data/library-extra.json`. Het script weigert dubbele titels, ontbrekende antwoorden en te korte teksten.

## Testmodus

Met de testmodus staan alle 28 lessen open. Hij werkt alleen in ontwikkeling (`npx expo start`), in de webversie (`?test=1`) en in testbuilds van het EAS-profiel `preview` (dat zet `EXPO_PUBLIC_TEST_MODE=1`). In de store-build (`production`) bestaat hij niet, omdat Apple verborgen functies afkeurt (richtlijn 2.3.1). Zie `src/state/testMode.ts`.

## Voor het indienen

1. Apple Developer-account, `eas init`, `eas build -p ios --profile preview` en op een echte iPhone testen: PDF en EPUB importeren, herinnering, profielfoto, een hele lesdag.
2. Daarna `eas build -p ios --profile production` en `eas submit -p ios`.
3. App Store Connect invullen met `store/STORE.md`: privacylabel, leeftijd, categorie Onderwijs (niet de Kids-categorie), screenshots iPhone en iPad, en de notitie voor de controleur.

## iPhone en Android — publiceren

Nodig: een Expo-account (gratis), een Apple Developer-account (€99 per jaar) en een Google Play Console-account (eenmalig $25).

```bash
cd snellezer
npm install -g eas-cli
eas login
eas init                                 # koppelt het project en zet het projectId in app.json
eas build -p ios --profile preview       # interne ad-hocbuild, geen TestFlight
eas build -p android --profile preview   # APK om zelf te installeren
eas build -p all --profile production    # store-builds; buildnummers lopen automatisch op
eas submit -p ios                        # naar App Store Connect
eas submit -p android                    # naar Google Play
```

Voor alleen zelf testen op je iPhone is er Expo Go: `npx expo start` en de QR-code scannen.

**Bundle-ID.** De app gebruikt `nl.slimwerken.snellezer`. De oude versie op `main` gebruikte `nl.snellees.trainer`. Heb je die al vastgelegd in App Store Connect of Play Console, zet dan hetzelfde ID in `app.json` voordat je de eerste store-build maakt.

## Storeformulieren

- **Apple, privacylabel:** "Data Not Collected". Er is geen tracking, dus App Tracking Transparency is niet nodig.
- **Google Play** Vul het formulier in op basis van de definitieve gastbuild en gebruikte SDK’s.
- **Privacy-URL:** `https://snellezer.com/app-privacy`.
- **Leeftijd** Beantwoord de actuele vragenlijsten, ook over de kindermodus.
- **Teksten, screenshots en feature graphic:** opnieuw vastleggen zonder oude Leeslab-beelden. Vorige versie in `store/` (zie `store/STORE.md`): naam, subtitel, trefwoorden, korte en lange beschrijving, 7 screenshots voor iPhone 6,7" (1290 × 2796) en Android (1080 × 1920), met en zonder kop, 5 screenshots voor iPad 13" (2064 × 2752), en de Google Play feature graphic (1024 × 500).

## Abonnement (voorbereid, nog niet actief)

- **Richting:** een abonnement van ongeveer € 2 per maand via de App Store en Google Play. Productcodes staan in `src/state/entitlement.ts` (`snellezer.maand` / `snellezer_maand`); pas ze aan als je de producten aanmaakt.
- **Gescheiden van de leesgegevens:** de abonnementsstatus staat onder een eigen sleutel (`snellezer.entitlement`), los van teksten, boeken en voortgang (`snellezer.v1`). Voortgang wissen raakt het abonnement niet, en een verlopen abonnement wist niets.
- **Nog te bouwen zodra de accounts er zijn:** de store-koppeling (bijvoorbeeld `react-native-iap` of RevenueCat, vraagt een nieuwe EAS-build), een knop *Aankopen herstellen* in Jouw leesplek (verplicht voor Apple), en wat er onder het abonnement valt. Tot die tijd toont de app niets over betalen, zodat er niets wordt beloofd wat nog niet werkt.
- **Storeformulieren:** pas bij het aanzetten van het abonnement "geen aankopen" aan.

## Wat bewust (nog) niet in de MVP zit

- **Accounts en synchronisatie tussen apparaten.** Nieuw contract voor voortgang en instellingen nodig, inclusief verwijderen en nieuwe privacyverklaring.
- **Een kindversie van de 28 lessen.** De kindermodus heeft een eigen speelse dagtraining en 111 teksten.
- **Meerdere profielen met avatars en het kinderavontuur** (werelden, sterren, levels). De app is voor één lezer per apparaat.
- **Emoji en de verrassingsbonus.** Vieringen zijn er sinds versie 1.1 wel (confetti, sterren, ballonnen, vuurwerk), maar kort, zonder blokkeren en uit bij "beweging verminderen".

Wel overgenomen uit `main`, zonder account:
- de doneerlink naar Stichting Lezen & Schrijven;
- deel je groei;
- de persoonlijke top 3;
- de leesinstellingen voor dyslexie;
- Innerlijke stem;
- Skimmen & previewing;
- adaptieve lange teksten;
- delen naar de app;
- de snelkoppeling "Les van vandaag".

## Webapp en meldingen

De webapp draait op https://snel-lees-app.vercel.app vanaf design-snellezer. De site heeft een eigen project vanaf main. Verander het webadres niet zonder migratieplan voor lokale opslag. Open /?actie=animatie voor de zonsopkomst of /?actie=herinnering voor de instellingen.

De optionele webmelding gebruikt de Supabase-functie snellezer-push en de cronjob snellezer-webpush. De eenmalige installatie staat in supabase/reminders.sql en is al uitgevoerd. De functie controleert de apparaatsleutel of de interne verzendsleutel zelf. Publiceer nooit de inhoud van de config- of devices-tabel. Een wijziging van het appdomein vereist ook aanpassing van de toegestane oorsprong in client en functie.

Test op een fysieke iPhone vanaf iOS 16.4 via het beginscherm. Kies een tijd enkele minuten vooruit, sluit de app en controleer de echte bezorging. De testknop toont alleen een lokale melding. Controleer vervolgens een afgeronde les, tijd wijzigen en uitzetten. Test ook in Android Chrome. Houd rekening met netwerkvertragingen, Focus en systeeminstellingen. De server probeert eenmaal binnen een venster van 15 minuten en bewaart geen logboek met leesinhoud.
