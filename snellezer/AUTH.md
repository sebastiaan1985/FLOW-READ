# Optioneel inloggen bij Snellezer

De gastversie opent zonder netwerkverzoek naar Auth. Het openen van de webapp, een les of de bibliotheek vereist geen account. Een volwassene kiest zelf **Mijn leesplek → Inloggen**. De knop blijft uit in de kindermodus, bij een kind- of tienerprofiel en in de testmodus. De leeftijdskeuze is geen leeftijdsverificatie. Het oude lokale profiel levert nooit een sessie op.

## Status bij oplevering

- De code is voorbereid voor Apple, Google, Facebook, X (OAuth 2.0) en e-mailcodes. De vrijgavelijst is standaard leeg. Er is geen testlogin ingebouwd.
- Het bestaande Supabase-project heeft al accounts. De eigenaar heeft bevestigd dat dit project alleen voor Snellezer is. Ook bestaande gebruikers moeten na activering een nieuwe OTP- of OAuth-sessie openen. Als andere producten dezelfde Auth gebruiken is een eigen project nodig. Verwijder of migreer bestaande accounts niet automatisch.
- De migratie is toegepast. De Nederlandse mails, acht cijfers, 600 seconden en de twee terugkeeradressen zijn ingesteld. De serverfunctie voor verwijdering is alleen lokaal gecontroleerd. EXPO_PUBLIC_SELF_DELETE blijft uit. Verwijderverzoeken lopen via e-mail.
- De openbare sleutel in de app is de publishable key. Een beheersleutel, Apple-sleutel of OAuth-geheim mag nooit in de app, EXPO_PUBLIC, een screenshot of een chat terechtkomen.

De webtest gebruikt EXPO_PUBLIC_LOGIN_METHODS=apple,google,facebook,x,team-email. Alleen de URL /?inlogtest=1 toont de optie voor teammail op het productiedomein. Dit is een openbare schermkeuze. Supabase controleert zelfstandig de ontvanger, de inlogcode en toegangsrechten. Zet team-email uit bij overgang op eigen SMTP.

## Controlelijst voor activering

1. Controleer in [Supabase Auth](https://supabase.com/dashboard/project/hmxrwvxfmhsfgfubcpwb/auth/providers) welke gebruikers, aanmeldmethoden, automatische accountkoppelingen, mailinstellingen en omleidingen bij dit project horen. Test eerst op een apart testproject als het project gedeeld is. Pas de project-URL en publishable key in src/account/client.ts dan aan. Beperk ook de toegestane oorsprong van de verwijderfunctie.
2. Voer de migratie in supabase/migrations uit op de bedoelde omgeving. Publiceer de Edge Function snellezer-account-verwijderen met servergeheimen in Supabase. Deze controleert de sessie bij Auth en in PostgreSQL, accepteert alleen de ingelogde identiteit en vereist een sessie van hoogstens vijf minuten. Controleer de gateway-instelling voor het gebruikte type JWT. Sla de eigen validatie nooit over. Voer de beveiligingsadviezen opnieuw uit en test met twee wegwerpaccounts.
3. Gebruik als exacte terugkeeradressen https://snel-lees-app.vercel.app/ en nl.slimwerken.snellezer://auth/callback. Voeg geen wildcard voor previewdomeinen toe. Een aparte testomgeving heeft haar eigen expliciete oorsprong nodig. Geef elke aanbieder als callback https://hmxrwvxfmhsfgfubcpwb.supabase.co/auth/v1/callback bij gebruik van dit project. Registreer de app bij elke aanbieder met minimale rechten. Gebruik de X-provider en laat de oude Twitter-koppeling uit.
4. Houd automatische bevestiging van e-mail uit. Configureer [eigen SMTP](https://supabase.com/docs/guides/auth/auth-smtp) met afzenderverificatie. Gebruik de bestanden in supabase/templates voor Confirm sign up en Magic link or OTP. Kies acht cijfers en 600 seconden. Gebruik de onderwerpen “Bevestig je e-mailadres voor Snellezer” en “Je inlogcode voor Snellezer”. Test een nieuw en een bestaand adres, korte geldigheid, limieten en misbruikpreventie. De app biedt geen wachtwoord aan. Controleer beschikbare alternatieve Auth-methoden op de server, inclusief de waarschuwing over gelekte wachtwoorden. Clientknoppen bepalen geen serverrechten.
5. Controleer de wettelijke verantwoordelijke, ontvangers, verwerkers, log- en back-uptermijnen, grondslag, rechten, klachtenroute en eventuele doorgiften. Werk ook de website, de formulieren van Apple en Google en de openbare verwijderroute bij vóór de eerste live accounts. Een mailadres van een inlogaanbieder kan afgeschermd zijn. Koppel nooit zelf op basis van een getoond adres. Test ook het gedrag van automatische koppeling bij overeenkomende adressen.
6. Zet EXPO_PUBLIC_LOGIN_METHODS op de geteste selectie, bijvoorbeeld email of apple,google,facebook,x,email. Bouw de app opnieuw. De app toont alleen methoden die ook op de server actief zijn. Controleer eerst de productieconfiguratie in een testbuild op een echt toestel. Laat de variabele leeg voor de gastrelease. Om aanmeldingen serverbreed te stoppen moet je ook de desbetreffende Auth-aanbieders uitschakelen na controle van andere gebruikers op hetzelfde project.

## Wat de app bewaart

De lezer geeft expliciet opdracht voor een kopie. Alleen de nummers van afgeronde lesdagen en de toegestane leesinstellingen gaan in reader_backups met gebruikers-ID en revisie. Bij een inmiddels gewijzigde kopie mislukt de update. Bij herstel blijven lokale lesdagen staan en worden leesinstellingen vervangen. Er worden geen fictieve metingen, scores, XP, reeksen of datums aangemaakt. Boeken, titels, eigen teksten, bladwijzers, antwoorden, profielfoto en herinneringen blijven buiten de kopie. Uitloggen wist de lokale leesplek niet. De app heeft één lokale leesplek per installatie of browser, ook bij een gedeeld toestel.

Tokens blijven in het geheugen. Voor de terugkeer via een externe aanbieder bewaart het web tijdelijk een PKCE-verificatiecode in de huidige browsertab. De callback moet bij dezelfde tab en de gestarte poging horen. De app ruimt de gegevens bij terugkeer op en weigert pogingen ouder dan tien minuten. De sessie stopt na maximaal dertig minuten of herladen. De database controleert los hiervan de actieve sessie en de eigenaar. Bij verbindingsverlies kan serverafmelding mislukken. Het toestel vergeet dan de sessie, maar beveiliging op de server blijft nodig.

Onderstaande functie is nog niet gepubliceerd. Verwijderen vereist expliciete bevestiging. De functie meldt alle sessies af en verwijdert vervolgens de Auth-identiteit. De kopie verdwijnt via de foreign key. Als de provider geen bruikbaar Apple-token levert, krijgt de lezer instructies om de koppeling zelf in te trekken. Controleer bij de echte Apple-koppeling of er een revocatietoken beschikbaar is en implementeer in dat geval ook de serveraanroep voor intrekking vóór vrijgave. Zie [Apple TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple).

## Herhaalbare controles

Voer deze opdrachten uit in de map snellezer. De browserproef gebruikt Chrome met onderschepte verkeerstoegang en fictieve gebruikers. PostgreSQL draait lokaal met testtabellen die de relevante velden van Supabase Auth nabootsen.

```sh
npm run check
npm ci --prefix scripts/account-tests
node scripts/account-tests/rls.mjs
EXPO_PUBLIC_LOGIN_METHODS=apple,google,facebook,x,team-email npm run build:web
node scripts/account-tests/flow.cjs
```

Herhaal vóór vrijgave met echte testaccounts per aanbieder. Controleer terugkeer na annuleren, eenmalig gebruik van de code, uitloggen, ingetrokken en verlopen sessies, een gedeeld toestel, herstel op een tweede toestel, gelijktijdige updates, afgebroken netwerk, gegevensverwijdering en Apple-intrekking. Controleer dat gastgebruik offline blijft werken en dat het wisselen van account nooit automatisch een kopie uploadt.
