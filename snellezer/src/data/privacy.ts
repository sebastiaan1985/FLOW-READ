/** De gastversie gebruikt dezelfde verklaring in de app, de webapp en op de site. */
export const PRIVACY_UPDATED = '29 december 2026';
export const PRIVACY_CONTACT = 'info@elev8solutions.nl';
export const PRIVACY_SECTIONS: {title: string; body: string[]}[] = [
  {title:'Wie maakt Snellezer?',body:[
    'Sebastiaan van der Meer, handelend onder de naam Elev8 Solutions in Almelo, biedt Snellezer aan en is verantwoordelijk voor de verwerking van persoonsgegevens in de app. Je bereikt ons via '+PRIVACY_CONTACT+'. Je kunt Snellezer altijd als gast gebruiken.',
  ]},
  {title:'Je leesplek',body:[
    'Als gast oefen je zonder account. Je voorkeuren, eventuele voornaam en profielfoto, leeftijdsgroep, leesdoel, herinnering, resultaten, antwoordenreeksen, voortgang en bladwijzers staan in de app op je apparaat of in je browser. Zo kun je verder lezen, je resultaten terugzien en oefeningen op jouw tempo doen.',
    'De app verwerkt eigen teksten, vragen, boeken, omslagen en pdf’s op je apparaat. De app stuurt deze inhoud niet mee met een online kopie. Er zijn geen advertenties, advertentietrackers of analysetools in de mobiele app. Andere gebruikers van hetzelfde apparaat kunnen je leesplek zien.',
    'Je apparaat of browser kan zelf een reservekopie maken. Controleer de instellingen van je apparaat. Als gast kun je je voortgang niet via Snellezer herstellen.',
  ]},
  {title:'Als je kiest voor een account',body:[
    'Alleen in versies waarin Inloggen beschikbaar is, kun je een account aanmaken. Bij het openen van Inloggen controleert de app bij Supabase welke methoden werken. Je apparaat maakt dan verbinding met Supabase. Deze dienst verwerkt onder meer je IP-adres, aanmeldgegevens, sessiegegevens en technische loggegevens.',
    'Als je inlogt via een externe aanbieder, bijvoorbeeld Google of Facebook, verwerkt die aanbieder ook je aanmelding. Afhankelijk van de aanbieder ontvangt Supabase een gebruikersnummer, e-mailadres en soms naam of profielafbeelding. Bij inloggen via e-mail verwerkt ook de maildienst je adres en een eenmalige code. Deel die code met niemand.',
    'Om de door jou gevraagde accountdienst te leveren bewaren we een online kopie bij Supabase als je daar zelf voor kiest. Deze bevat de nummers van afgeronde lesdagen en je leesinstellingen. Boeken, titels, eigen teksten, bladwijzers, antwoorden, testresultaten en je lokale profielfoto gaan niet mee. De kopie staat los van de wachtlijst en webmeldingen.',
    'Je online kopie blijft bewaard totdat je die vervangt of je account laat verwijderen. Vraag verwijdering aan via Mijn account of mail ons vanaf je accountadres. Stuur nooit een code of wachtwoord mee. Uitloggen verwijdert de lokale leesplek niet. Zet een kopie daarom alleen terug op een eigen apparaat. Voor vragen over verwijderen kun je ons mailen.',
  ]},
  {title:'Wat kun je zelf kiezen?',body:[
    'Als je een profielfoto kiest, bewaart de app een verkleinde versie. Met Verwijder foto verwijder je die versie. Je originele foto blijft in je fotobibliotheek. De iPhone- en Android-app plannen herinneringen op het apparaat zelf. Bij ontspanningsoefeningen kan de spraakfunctie van je apparaat vaste aanwijzingen voorlezen.',
    'Bij het ophalen van een artikel maakt je apparaat rechtstreeks verbinding met de gekozen website. Die ontvangt het opgevraagde adres, je IP-adres en technische verbindingsgegevens. Gebruik geen privélinks. Je kunt ook tekst plakken.',
    'Delen opent het deelmenu. Je kiest zelf de ontvanger. De doneerknop opent de website van Stichting Lezen & Schrijven. Bij je bezoek gelden de voorwaarden van die website. Wij verwerken geen donaties.',
  ]},
  {title:'Herinneringen in de webapp',body:[
    'Alleen als je toestemming geeft, sturen we een dagelijkse webmelding. Supabase bewaart in de EU het meldingsadres van je browser, de bijbehorende technische sleutels, een controlewaarde voor dit apparaat, het tijdstip, je tijdzone en de laatste contact- en verzenddatum. Om een melding na je dagles over te slaan geven we voor die dag een signaal door. Geen naam, e-mailadres, boek, tekst, antwoord of score gaat mee.',
    'Supabase en de pushdienst van je browser of apparaat verwerken bij de bezorging ook technische verbindingsgegevens, zoals je IP-adres. Afhankelijk van de aanbieder kan verwerking buiten de Europese Economische Ruimte plaatsvinden. De melding kan op je vergrendelde scherm staan.',
    'Trek je toestemming in via Jouw leesplek en Herinnering uitzetten. Bij bevestiging verwijderen we de registratie. Doe dit vóór je de websitegegevens wist. Verlopen adressen verwijderen we bij een definitieve fout van de pushdienst. Registraties vervallen na 90 dagen zonder contact met de webapp. Je kunt ook meldingen blokkeren in de instellingen van je apparaat.',
  ]},
  {title:'Hoe gebruiken we AI?',body:[
    'AI hielp bij ontwerp, programmeren, testen en het maken van oefenteksten en vragen. Elev8 Solutions kiest en beheert de inhoud. Een fout gevonden? Mail ons de titel en de vraag, zonder je eigen documenten mee te sturen.',
    'Tijdens het oefenen berekent de app je tempo en feedback met vaste regels. Invulvragen bij eigen tekst worden op je apparaat samengesteld. De app stuurt je gegevens, boeken, teksten of resultaten niet naar generatieve AI. Wij gebruiken ze niet om modellen te trainen.',
  ]},
  {title:'Kinderen',body:[
    'Ook in de kindermodus is er geen account. Gebruik de app samen met een ouder of verzorger. Vul geen volledige naam in en vraag hulp voordat je iets deelt of een externe website bezoekt.',
  ]},
  {title:'Bewaren en wissen',body:[
    'In Jouw leesplek kun je je voornaam leegmaken, de foto verwijderen en je oefenvoortgang opnieuw beginnen. Bij een nieuwe start blijven boeken, bladwijzers, instellingen en eigen teksten bewaard. Verwijder een boek via Boeken en een tekst via je bibliotheek.',
    'Lokale gegevens blijven staan totdat je ze verwijdert of de lokale opslag wordt gewist. Verwijder de app met de appgegevens of wis de websitegegevens in je browser om de lokale opslag te wissen. Eventuele systeemkopieën beheer je apart.',
  ]},
  {title:'Webversie, website en contact',body:[
    'Bij gebruik van de webversie verwerkt Vercel verbindingsgegevens zoals je IP-adres om de pagina te leveren en te beveiligen. De promotiesite en aanmeldlijst staan los van de app. Op snellezer.com/privacy vind je uitleg over de website, dienstverleners en bezoekersstatistieken.',
    'Als je mailt, gebruiken we je adres en bericht om je vraag af te handelen. Ons gerechtvaardigd belang is ondersteuning bieden en onze diensten veilig houden. We bewaren je bericht zolang dat nodig is om je vraag af te handelen of om aan een wettelijke plicht te voldoen.',
  ]},
  {title:'Je rechten',body:[
    'Je kunt ons vragen om inzage, correctie, verwijdering, beperking en waar van toepassing overdracht van gegevens die wij verwerken. Je kunt bezwaar maken tegen verwerking op basis van gerechtvaardigd belang. Mail naar '+PRIVACY_CONTACT+'. We kunnen de lokale inhoud van je apparaat niet inzien. Je kunt een klacht indienen bij de Autoriteit Persoonsgegevens.',
  ]},
];
