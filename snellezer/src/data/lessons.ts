/** Het 28-dagencurriculum. Elke les stelt de oefening in die de techniek afdwingt. */
export type LessonParams = {
  /** Woorden per keer bij tempo-oefeningen. */
  chunk?: number;
  /** Oefentempo als factor van je huidige doeltempo. */
  tempoFactor?: number;
  /** Perifere breedte in % van het scherm. */
  spread?: number;
  /** Perifere flitstijd in milliseconden. */
  flashMs?: number;
  /** Leesgids loopt vanzelf mee. */
  guideAuto?: boolean;
  /** Patroon voor de oogtraining. */
  eyeMode?: 'lr' | 'zigzag' | 'expand' | 'sprint';
  /** Gebruik je eigen laatst bewaarde tekst als die er is. */
  ownText?: boolean;
  /** Variant van de oefening, zoals previewing of skimmen. */
  variant?: string;
  /** Tempo-push: eerst een sprint boven je oefentempo, daarna terug. De intensiteit past zich aan op het effect. */
  push?: boolean;
};
export type Lesson = {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: string;
  what: string;
  why: string;
  how: string;
  /** Eén rustige zin die tijdens de oefening onderin staat. */
  hint: string;
  exerciseId: string;
  params: LessonParams;
  /** Tweede oefening van de dag, om de techniek nog eens toe te passen. */
  support: string;
  /** Hoe deze dag wordt beoordeeld. */
  measure: 'wpm' | 'begrip' | 'effectief' | 'herkenning' | 'rust';
};

export const RETEST_DAYS = [7, 14, 21, 28];

export const LESSONS: Lesson[] = [
  // Week 1 — Fundament
  {day:1,week:1,title:'Jouw vertrekpunt',what:'Vandaag meet je hoe je nu leest: je tempo en hoeveel je van de tekst begrijpt.',why:'Bewaar je eerste meting als vergelijkingspunt. Hoeveel kun je na het lezen in je eigen woorden vertellen?',how:'Lees op je gewone tempo, niet sneller dan anders. Daarna volgen een paar vragen.',hint:'Lees zoals je altijd leest.',exerciseId:'baseline',params:{},support:'rhythm',measure:'effectief'},
  {day:2,week:1,title:'Een lichtere binnenstem',what:'Bijna iedereen hoort woorden in gedachten. Dat heet subvocalisatie, en het is normaal.',why:'Lees straks één zin in gedachten. Waar leg je vanzelf een beetje nadruk?',how:'De woorden komen iets sneller dan je gewend bent. Laat je stem meelopen als een fluistering, met de nadruk op de woorden die ertoe doen.',hint:'Geef je binnenstem een rustig ritme.',exerciseId:'rsvp',params:{chunk:1,tempoFactor:1.15},support:'innerstem',measure:'begrip'},
  {day:3,week:1,title:'Minder onnodig terugspringen',what:'Je ogen springen vaak terug naar een woord dat je al had. Een deel daarvan is nodig, een deel is gewoonte.',why:'Ga bij twijfel even na wat je mist. Soms geeft de volgende zin al antwoord en soms helpt gericht teruglezen.',how:'Gelezen woorden verdwijnen achter de markering. Zo merk je hoeveel je bij de eerste keer al meeneemt.',hint:'Lees door zolang je de draad hebt.',exerciseId:'forward',params:{chunk:2,tempoFactor:1},support:'paper',measure:'begrip'},
  {day:4,week:1,title:'Je ogen springen, ze glijden niet',what:'Lezen gaat in sprongetjes. Tussen twee sprongen staan je ogen even stil: een fixatie.',why:'Pak een gewone regel tekst. Waar houdt je blik vanzelf even stil?',how:'Elke regel heeft vaste punten. Laat je blik daar landen en merk hoe weinig blikken je eigenlijk nodig hebt.',hint:'Rustige, vaste blikken.',exerciseId:'fixation',params:{chunk:2,tempoFactor:1},support:'eye',measure:'begrip'},
  {day:5,week:1,title:'De gidsmethode',what:'Een vinger, pen of cursor onder de regel geeft je ogen een tempo om te volgen.',why:'Vergelijk twee regels met en twee regels zonder gids. Waar kon je de draad het makkelijkst vasthouden?',how:'De gids loopt vanzelf mee. Houd je blik op de gemarkeerde regel en laat je meenemen.',hint:'Volg de gids. Hij bepaalt het tempo.',exerciseId:'paper',params:{guideAuto:true},support:'reading',measure:'wpm'},
  {day:6,week:1,title:'Even wegkijken en verder lezen',what:'Kies een prettige houding en oefen om na een korte pauze je plek terug te vinden.',why:'Probeer straks tijdens het lezen even weg te kijken. Welke gedachte wil je bij terugkomst weer oppakken?',how:'Zit rechtop, houd het scherm op een armlengte en volg rustig het punt. Knipper gewoon.',hint:'Schouders omlaag. Adem rustig.',exerciseId:'eye',params:{eyeMode:'lr'},support:'reading',measure:'rust'},
  {day:7,week:1,title:'Hermeting week 1',what:'Na een week meet je opnieuw, met een tekst van vergelijkbare lengte.',why:'Bekijk je goede antwoorden naast je tempo. Welke van de twee wil je komende week vasthouden?',how:'Lees op een tempo waarop je de inhoud nog goed meeneemt. Begrip telt net zo zwaar als snelheid.',hint:'Tempo en begrip, allebei.',exerciseId:'retest',params:{},support:'chunks',measure:'effectief'},
  // Week 2 — Blikveld
  {day:8,week:2,title:'Woorden in groepjes',what:'Chunking betekent dat je woorden in groepjes leest in plaats van één voor één.',why:'Lees een kop uit het nieuws. Welke woorden horen voor jou bij elkaar?',how:'Je ziet steeds een kort zinsdeel, meestal twee woorden. Kijk naar het midden van de groep en neem hem in één keer op.',hint:'Kijk naar het midden van de groep.',exerciseId:'chunks',params:{chunk:2,tempoFactor:1},support:'groups',measure:'begrip'},
  {day:9,week:2,title:'Grotere groepjes',what:'Vandaag vergroot je de groep naar drie woorden.',why:'Zoek in een bericht drie woorden die samen een plek beschrijven, zoals ‘naast het station’.',how:'De zinsdelen worden langer, meestal drie woorden. Houd je blik op het gekleurde woord in het midden; de rest vang je vanzelf op.',hint:'Het middelste woord is je anker.',exerciseId:'chunks',params:{chunk:3,tempoFactor:1},support:'fixation',measure:'begrip'},
  {day:10,week:2,title:'Perifeer zien',what:'Naast het punt waar je naar kijkt, zie je meer dan je denkt. Dat is je perifere zicht.',why:'De score vertelt hoeveel paren je herkende. Of je ook meer uit een tekst haalt, kun je bij de volgende leestest bekijken.',how:'Houd je blik op het stipje. De woorden links en rechts flitsen kort. Kijk er niet naartoe.',hint:'Blijf bij het stipje.',exerciseId:'peripheral',params:{spread:30,flashMs:400},support:'chunks',measure:'herkenning'},
  {day:11,week:2,title:'Een klein woord kan veel veranderen',what:'Ook korte woorden kunnen de betekenis van een hele zin bepalen.',why:'Let in je volgende bericht op een kort woord als ‘niet’ of ‘pas’. Wat verandert er als je het weglaat?',how:'De tekst staat in stukjes met een markering. Gebruik de markering als houvast. Lees korte woorden zoals ‘niet’ en ‘pas’ bewust mee.',hint:'Kijk naar de woorden die ertoe doen.',exerciseId:'fixation',params:{chunk:3,tempoFactor:1},support:'peripheral',measure:'begrip'},
  {day:12,week:2,title:'Woordgroepen als één beeld',what:'Bekende woordcombinaties herken je als geheel, zoals je een gezicht herkent.',why:'Kun je nog één woordpaar terughalen? Probeer het eens met een beeld dat de twee woorden verbindt.',how:'Kijk kort naar de woordgroep en kies daarna wat je zag.',hint:'Zie het geheel, niet de letters.',exerciseId:'groups',params:{},support:'chunks',measure:'herkenning'},
  {day:13,week:2,title:'Aandacht voor de rand',what:'Let bij elke flits op de volgorde van de woorden aan de rand.',why:'Welke kant miste je het vaakst? Geef jezelf de volgende keer zo nodig wat meer flitstijd.',how:'Houd je blik in het midden. Het mag lastig voelen; dat is de oefening.',hint:'Stil in het midden, wijd om je heen.',exerciseId:'peripheral',params:{spread:50,flashMs:320},support:'fixation',measure:'herkenning'},
  {day:14,week:2,title:'Hermeting week 2',what:'Twee weken verder. Tijd voor een nieuwe meting.',why:'Denk terug aan de tekst zonder markeringen. Welke woorden vormden voor jou samen één gedachte?',how:'Lees in woordgroepen, zoals je deze week oefende, en beantwoord daarna de vragen.',hint:'Lees in groepjes.',exerciseId:'retest',params:{},support:'chunks',measure:'effectief'},
  // Week 3 — Snelheid met begrip
  {day:15,week:3,title:'Tempo-push',what:'Je leest bewust even sneller dan comfortabel en gaat daarna terug naar je gewone tempo.',why:'Vergelijk de sprint met de tekst die je zelf las. Op welk moment kon je de inhoud beter volgen?',how:'Het eerste deel van de tekst komt in sprinttempo. Houd vol, ook als je niet alles meekrijgt. Daarna zakt het tempo terug naar jouw oefentempo. Lees daarna de volgende tekst in je eigen tempo.',hint:'De sprint mag te snel voelen. Daarna lees je weer rustig.',exerciseId:'push',params:{chunk:2,push:true},support:'reading',measure:'wpm'},
  {day:16,week:3,title:'Een anker voor begrip',what:'Na elke alinea vat je in gedachten de kern samen in één zin.',why:'Vertel de kern van je volgende alinea in één zin. Welk detail kun je weglaten?',how:'Lees de tekst op je eigen tempo. Stop kort na elke alinea en noem de kern voor jezelf.',hint:'Wat was de kern van deze alinea?',exerciseId:'reading',params:{},support:'chunks',measure:'effectief'},
  {day:17,week:3,title:'Eerst verkennen',what:'Bij previewing kijk je eerst naar titel, eerste zinnen en opvallende woorden, en pas dan lees je.',why:'Kijk straks alleen naar een kop en de eerste zin. Lees dan verder en controleer of je verwachting klopte.',how:'Je ziet eerst maximaal 30 seconden alleen de titel en de eerste zin van elke alinea. Daarna lees je de hele tekst.',hint:'Eerst het overzicht, dan de details.',exerciseId:'skim',params:{variant:'previewing'},support:'scan',measure:'effectief'},
  {day:18,week:3,title:'Skimmen',what:'Skimmen is snel door een tekst gaan om de hoofdgedachte te vangen.',why:'Maak een eigen kop bij een artikel. Past die ook bij de laatste alinea?',how:'De kernzinnen zijn gemarkeerd. Je hebt 30 seconden om de hoofdgedachte te vangen, zonder alles te lezen.',hint:'Wat is de hoofdgedachte?',exerciseId:'skim',params:{variant:'skimmen'},support:'push',measure:'begrip'},
  {day:19,week:3,title:'Scannen',what:'Scannen is gericht zoeken naar één woord of gegeven, zonder de tekst te lezen.',why:'Zoek in een uitnodiging de tijd. Controleer daarna in de zin of het om de inloop of de start gaat.',how:'Onthoud het zoekwoord en laat je blik in brede banen over de tekst gaan.',hint:'Zoek de vorm van het woord.',exerciseId:'scan',params:{},support:'peripheral',measure:'herkenning'},
  {day:20,week:3,title:'Drie versnellingen',what:'Goede lezers lezen niet altijd snel. Ze kiezen hun tempo bij hun doel: studeren, gewoon lezen of verkennen.',why:'Bedenk waar je in een lang bericht kunt versnellen. Lees een uitzondering of voorwaarde extra precies.',how:'Lees deze lange tekst in je middelste versnelling: vlot, zonder bij elk detail stil te staan. Vraag je daarna af welke versnelling deze tekst eigenlijk verdiende.',hint:'Welke versnelling past hier?',exerciseId:'long',params:{},support:'skim',measure:'effectief'},
  {day:21,week:3,title:'Hermeting week 3',what:'Drie weken verder. Je meet opnieuw.',why:'Een meting is een momentopname. Kijk ook of je een dag later de kern van de tekst nog weet.',how:'Lees vlot, maar niet sneller dan je begrip toelaat.',hint:'Vlot en begrepen.',exerciseId:'retest',params:{},support:'chunks',measure:'effectief'},
  // Week 4 — In je eigen leven
  {day:22,week:4,title:'Doelgericht lezen',what:'Voor je begint, bepaal je wat je uit de tekst wilt halen.',why:'Wat wilde je vooraf te weten komen? Welke zin hielp je daar het meest bij?',how:'Stel jezelf vóór het lezen één vraag die de tekst moet beantwoorden.',hint:'Wat wil je weten?',exerciseId:'reading',params:{},support:'push',measure:'effectief'},
  {day:23,week:4,title:'Slim lezen en onthouden',what:'Bij studeren gaat het niet om het hoogste tempo, maar om snel lezen én onthouden. Daarvoor gebruik je vijf stappen: verkennen, vragen stellen, lezen, navertellen en herhalen. In het Engels heet dat SQ3R.',why:'Probeer je eigen vraag morgen opnieuw te beantwoorden zonder terug te kijken. Welke informatie mis je nog?',how:'De app leidt je door de vijf stappen. Eerst 30 seconden verkennen, dan bedenk je een vraag, je leest de hele tekst, je vertelt in een paar woorden na wat je las en je herhaalt met de vragen.',hint:'Verkennen, vragen, lezen, navertellen, herhalen.',exerciseId:'sq3r',params:{variant:'sq3r'},support:'relax',measure:'effectief'},
  {day:24,week:4,title:'Lang volhouden',what:'Een lange tekst vraagt om een ander ritme dan een korte.',why:'Haal de laatste gedachte terug die je nog goed kon volgen. Dat is een handig punt om na een pauze verder te gaan.',how:'Lees in woordgroepen. Merk je dat je afdwaalt? Pauzeer even en ga daarna verder.',hint:'Afgedwaald? Pauzeer, adem, ga door.',exerciseId:'chunks',params:{chunk:3,tempoFactor:1.1},support:'long',measure:'begrip'},
  {day:25,week:4,title:'Scherm en papier',what:'Op een scherm lezen we vaak vluchtiger dan op papier.',why:'Probeer op papier en op je scherm eens dezelfde zin met een vinger te volgen. Waar helpt het je?',how:'Gebruik de leesgids en zet het tempo zo dat het rustig maar vlot voelt.',hint:'Eén regel tegelijk.',exerciseId:'paper',params:{guideAuto:true},support:'reading',measure:'wpm'},
  {day:26,week:4,title:'Je eigen tekst',what:'Vandaag pas je alles toe op iets wat je zelf wilt lezen.',why:'Kies voor morgen één tekst uit je eigen dag. Wat wil je na het lezen kunnen doen?',how:'Kies ‘Eigen tekst’ of ‘Mijn teksten’. Je kunt ook oefenen met de tekst uit de bibliotheek. Lees in groepjes en kies één idee om mee te nemen.',hint:'Verbind de groepjes tot één gedachte.',exerciseId:'chunks',params:{chunk:3,tempoFactor:1,ownText:true},support:'reading',measure:'begrip'},
  {day:27,week:4,title:'Een gewoonte die blijft',what:'Een paar minuten per dag houdt je vaardigheid op peil.',why:'Maak de zin af. Als ik morgen …, lees ik één alinea.',how:'Kies een moment dat bij je past, bijvoorbeeld bij je koffie. Vandaag oefen je in woordgroepen.',hint:'Zo voelt jouw dagelijkse minuut.',exerciseId:'chunks',params:{chunk:3,tempoFactor:1.1},support:'push',measure:'begrip'},
  {day:28,week:4,title:'Eindmeting',what:'De laatste meting van je leerweg. Daarna vergelijk je met dag 1.',why:'Kies één techniek die je wilt blijven gebruiken en bedenk bij welke tekst je die morgen gaat proberen.',how:'Lees zoals je nu gewend bent, met aandacht voor de inhoud.',hint:'Alles wat je hebt geleerd, samen.',exerciseId:'retest',params:{},support:'relax',measure:'effectief'},
];

export function lessonForDay(day: number): Lesson {
  return LESSONS[Math.max(1, Math.min(28, Math.round(day))) - 1];
}
