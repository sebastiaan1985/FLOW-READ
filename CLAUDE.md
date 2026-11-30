# FLOW-READ / Snellezer

Nederlandstalige snelleesapp. Communiceer met de gebruiker in het Nederlands, in gewone taal.

## Wat staat waar

| Pad / branch | Inhoud |
|---|---|
| `snellezer/` op `design-snellezer` | **De app**: Expo SDK 57 / React Native 0.86, ook als webapp. Dit is waar je aan werkt. |
| `snellezer-site/` op `main` | **Promotiesite** snellezer.com: één `index.html` + `privacy.html`, geen build. |
| rest van `main` | De oude webapp (vanilla JS + Supabase). Niet aanraken. |

- Werk app-wijzigingen op een feature-branch en open een PR naar `design-snellezer`.
- Site-wijzigingen: branch vanaf `main`, PR naar `main` (alleen `snellezer-site/`).

## Vercel (team `sebastiaan1985s-projects`)

- `snel-lees-app`: de app als webversie.
- `flow-read-snellezer-site`: de site; Root Directory `snellezer-site`, productie vanaf `main`; domeinen `snellezer.com` (→ `www.snellezer.com`). Vercel Web Analytics staat aan.
- De MCP-koppeling kan projecten lezen en deployen, maar niet aanmaken of instellingen wijzigen.

## Supabase

Project `hmxrwvxfmhsfgfubcpwb` (EU). Tabel `public.waitlist` voor het aanmeldformulier van de site: alleen insert via de publieke sleutel (RLS + kolomrechten).

## App: belangrijkste onderdelen

- Toestand: `src/state/AppProvider.tsx`, `src/state/model.ts` (lokaal opgeslagen, geen server), regels in `src/state/rules.ts`.
- Leerweg: 28 lessen in `src/data/lessons.ts`; `pathProgress` opent één les per kalenderdag.
- **Testmodus**: 7× tikken op de voettekst van *Jouw leesplek*, of `?test=1` in de webversie. Dan staan alle 28 lessen open (knop *Start* per les) en kun je de leerweg resetten. Werkt alleen in ontwikkeling, op het web en in EAS-`preview`-builds (`src/state/testMode.ts`); niet in de store-build (Apple 2.3.1).
- Inloggen (`src/screens/SignInScreen.tsx`, `src/state/auth.ts`): Apple op iOS; Google alleen als `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` gezet is. Account blijft lokaal. Zie `snellezer/AUTH.md`.
- **Boeken** (eigen tab): `src/screens/BooksScreen.tsx`, een boekenkast met omslagen (`src/components/BookCover.tsx`; zonder plaatje een getekende omslag), verder lezen en een •••-menu. Omslag: uit de EPUB (`findCoverHref`, alleen dat plaatje uitgepakt, max 8 MB) of de eerste PDF-pagina (`renderCover` in `pdfParse.ts`), verkleind in `src/state/cover(.web).ts` en los bewaard (`saveBookCover`/`loadBookCover` in `bookStore.ts`). Importeren van EPUB/PDF zit in de hook `src/state/useBookImport.tsx` (ook gebruikt door de bibliotheek); lezen per boek in `BookScreen.tsx`; bladzijden via `pagesFor` in `src/state/books.ts`.
- Teksten toevoegen: `scripts/extra/*.json` + `node scripts/add-texts.mjs`.
- Rustig ritme: bladzijden met alinea's en koppen via `flowPages` in `src/components/trainingModel.ts`; de pagina wordt gemeten en krimpt alleen als tekst overloopt.
- Vangnet: `src/components/ErrorBoundary.tsx` rond de hele app.
- Tempo: één besluit `decideTempo` in `src/state/rules.ts` (grenzen in `TEMPO`); de melding én de volgende oefening gebruiken dat besluit. Tempo-push: `pushPlan` past de sprint aan op het gemeten effect.
- Tekstbibliotheek: `textPool`/`libraryFor` in `src/data/content.ts`; tekstkiezer `src/components/TextPicker.tsx` in elke oefening met tekst. Eigen teksten zonder vragen krijgen invulvragen (`src/state/questions.ts`).
- Voortgang en beloningen: `src/state/progress.ts` (dag 1 tegenover dag 28, records met begrip, levels, reeksniveaus, bonus-XP); vieringen in `src/components/Celebration.tsx`; uitdagingen in `src/data/challenges.ts`.
- Oogtraining: `src/components/EyeStage.tsx` (patronen, versnellen, focuswissel) en `RelaxStage.tsx` (20/20/20, palming). Perifeer zien: `PeripheralStage.tsx` + fixeren/flitsen/vragen in `TrainingScreen.tsx`.
- Oefenvoorkeuren (flitstijd, afstand, leestijd 1–100, streefdoel, `bookChecks`: aandachtchecks bij je eigen boek aan/uit) staan in `state.prefs`; gevierde mijlpalen in `state.celebrated`.
- Specificatie: *Snellezer Master Ontwikkelinstructies v1.1* (aangeleverd door de gebruiker); de traceability-lijst R01–R51 staat in de PR van oktober 2026.

## Beveiliging (audit november 2026)

- PDF's lezen met pdf.js ≥ 6.2.108 (GHSA-hq66-cqwq-w95j); opties `enableXfa: false`, `disableFontFace: true`. Houd `pdfjs-dist` actueel.
- EPUB: uitgepakte grenzen tegen zip-bommen (`MAX_EPUB_*` in `src/state/books.ts`).
- Artikel via link: alleen https naar openbare hosts (`src/state/url.ts`); paginatekst wordt geparsed, nooit uitgevoerd.
- Google-token wordt alleen lokaal gebruikt (iss/aud/exp gecontroleerd, géén handtekeningcontrole). Komt er ooit een server of sync, verifieer het token daar.
- Site: geen inline scripts (CSP `script-src 'self'`); scripts staan in `snellezer-site/js/`. Aanmeldformulier heeft een honeypot; de database begrenst het aantal aanmeldingen per tijdvak.
- `npm audit`: de resterende meldingen zitten in Expo-buildtools (niet in de app zelf) en verdwijnen met een volgende Expo-SDK.

## Controleren voor elke push (in `snellezer/`)

```
npx tsc --noEmit
npm test
npm run build:web
```

## Openstaand

- iOS/Android-builds via EAS (`eas.json` staat er); Apple Developer- en Google Play-account worden geregeld door de gebruiker.
- Store-materiaal staat klaar in `snellezer/store/` (ook iPad 13"); privacy-URL van de app: `https://snellezer.com/app-privacy` (`scripts/site-privacy.mjs`). Rest: invullen in App Store Connect (zie `snellezer/RELEASE.md`, *Voor het indienen*).
- Officiële store-badges op site en in de explainer-video zodra de app live is.
- Abonnement (~€2/maand) en *Aankopen herstellen*: gegevenslaag staat klaar in `src/state/entitlement.ts`, store-koppeling volgt als de accounts er zijn (zie `snellezer/RELEASE.md`).
