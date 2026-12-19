import type {Passage} from '../types';

/** De lezer kiest een kop en vindt de zin met het belangrijkste bewijs.
 * De titel in de lezer verraadt de oplossing niet. */
function article(id:string, title:string, paragraphs:string[], headlines:string[], evidence:string[], why:string, detail:[string,string,string]) {
  const passage:Passage = {
    id:'kern-'+id, title, text:paragraphs.join('\n\n'),
    questions:[
      {question:'Welke kop vat het hele bericht het beste samen?',options:headlines,answer:0},
      {question:'Welke zin uit het bericht vertelt het belangrijkste nieuws?',options:evidence,answer:0},
    ],
  };
  return {passage,why,detail};
}
export const ARTICLES = [
  article('buurt','Nieuws uit de wijk',[
    'Sinds de buurtwinkel sloot, moesten veel bewoners ver reizen voor hun boodschappen. Vooral wie geen auto heeft, was lang onderweg.',
    'Een bus met verse producten stopt daarom nu elke week op het plein. Op woensdag gaat de deur om tien uur open.',
    'Bewoners kunnen weer vlak bij huis boodschappen doen. In de bus liggen onder meer brood en appels.',
  ],['Winkelbus brengt boodschappen terug in de wijk','Buurtwinkel opent op woensdag weer de deuren','Brood en appels deze week in de aanbieding'],
    ['Een bus met verse producten stopt daarom nu elke week op het plein.','In de bus liggen onder meer brood en appels.','Op woensdag gaat de deur om tien uur open.'],
    'Het probleem was de afstand tot de winkel. De bus brengt de winkel naar de bewoners.',
    ['Wanneer komt de bus?','Woensdag','Zaterdag']),
  article('licht','Langs de rivier',[
    'Vleermuizen mijden het fel verlichte pad langs de rivier. Juist daar vliegen in de avond veel insecten.',
    'De gemeente dimt de lampen om de route weer aantrekkelijk te maken voor vleermuizen. Een sensor laat het licht tijdelijk feller branden als er iemand fietst.',
    'Deze zomer gaan vrijwilligers tellen hoeveel dieren terugkomen. Ze staan daarvoor op drie bruggen.',
  ],['Minder fel licht moet vleermuizen teruglokken','Vleermuizen keren massaal terug naar de rivier','Fietspad langs rivier sluit in de avond'],
    ['De gemeente dimt de lampen om de route weer aantrekkelijk te maken voor vleermuizen.','Ze staan daarvoor op drie bruggen.','Juist daar vliegen in de avond veel insecten.'],
    'Het doel is dat de dieren terugkomen. De telling moet nog plaatsvinden, dus de uitkomst is nog onbekend.',
    ['Op hoeveel bruggen staan de tellers?','Drie','Vier']),
  article('school','Op het schoolplein',[
    'Op warme dagen blijven veel kinderen binnen tijdens de pauze. De tegels op het schoolplein worden heet en er is weinig schaduw.',
    'De school vervangt een deel van de tegels door bomen om het plein koeler te maken. Ouders helpen zaterdag met graven.',
    'Onder de bomen komen banken waar kinderen straks buiten kunnen lezen. De banken worden blauw.',
  ],['School plant bomen voor een koeler plein','School houdt kinderen voortaan binnen','Ouders kiezen nieuwe kleur voor schoolgebouw'],
    ['De school vervangt een deel van de tegels door bomen om het plein koeler te maken.','De banken worden blauw.','Ouders helpen zaterdag met graven.'],
    'De bomen zijn de oplossing voor de hitte. Het graven en de banken zijn bijkomende details.',
    ['Welke kleur krijgen de banken?','Blauw','Groen']),
  article('trein','Op het station',[
    'Reizigers die laat klaar zijn met werken, missen geregeld de laatste trein. Vooral medewerkers van het ziekenhuis komen dan moeilijk thuis.',
    'Er rijdt daarom drie maanden lang een extra late trein als proef. De trein vertrekt op werkdagen om half één.',
    'Daarna bekijkt de vervoerder of er genoeg mensen meerijden. Pas dan valt het besluit over een vaste dienst.',
  ],['Vervoerder test latere trein voor avondwerkers','Nieuwe nachttrein rijdt voortaan elke dag','Laatste trein verdwijnt na drie maanden'],
    ['Er rijdt daarom drie maanden lang een extra late trein als proef.','De trein vertrekt op werkdagen om half één.','Vooral medewerkers van het ziekenhuis komen dan moeilijk thuis.'],
    'Het nieuws is de proef. Of de trein blijft rijden staat nog open.',
    ['Hoe lang duurt de proef?','Drie maanden','Zes maanden']),
  article('boeken','In de bibliotheek',[
    'Studenten zoeken in de tentamenweek vaak tevergeefs naar een rustige plek. Alle tafels zijn dan al vroeg bezet.',
    'De bibliotheek maakt tijdens de tentamens extra studieplekken vrij in de leeszaal. De tijdschriften verhuizen tijdelijk naar de hal.',
    'Na de laatste toets krijgt de zaal haar oude indeling terug. De openingstijden blijven gelijk.',
  ],['Tijdelijk meer studieruimte tijdens tentamens','Bibliotheek verruimt openingstijden voor studenten','Tijdschriften verdwijnen voorgoed uit de bibliotheek'],
    ['De bibliotheek maakt tijdens de tentamens extra studieplekken vrij in de leeszaal.','De tijdschriften verhuizen tijdelijk naar de hal.','De openingstijden blijven gelijk.'],
    'De extra plekken lossen een tijdelijk tekort op. De verhuizing van de tijdschriften maakt ruimte.',
    ['Waar liggen de tijdschriften tijdelijk?','In de hal','In de kelder']),
  article('plein','Op de markt',[
    'Aan het eind van de marktdag bleven er vaak dozen groente over. De kramen sluiten om vier uur.',
    'Marktkooplieden geven hun overschotten nu aan de buurtkeuken om verspilling tegen te gaan. Vrijwilligers halen de dozen met een bakfiets op.',
    'De keuken maakt van de groente soep voor de buurt. Vorige week stond er preisoep op het menu.',
  ],['Buurtkeuken redt groente van de markt','Markt sluit eerder vanwege tekort aan groente','Vrijwilligers beginnen eigen groentekraam'],
    ['Marktkooplieden geven hun overschotten nu aan de buurtkeuken om verspilling tegen te gaan.','De kramen sluiten om vier uur.','Vorige week stond er preisoep op het menu.'],
    'De markt houdt groente over en de keuken gebruikt die. Die samenwerking is de kern.',
    ['Hoe halen de vrijwilligers de dozen op?','Met de bakfiets','Met de auto']),
];
export const SKIM_TEXTS=ARTICLES.map(a=>a.passage);
export const hasParagraphs=(p:Passage)=>p.text.split(/\n\s*\n/).filter(s=>s.trim()).length>=3;

export type PhraseRound = {shown:string; prompt:string; options:string[]};
function phrase(shown:string,prompt:string,...options:string[]):PhraseRound { return {shown,prompt,options}; }
/** Elke reeks gaat van herkennen naar toepassen. Eerste optie is juist vóór het schudden. */
export const PHRASES:Record<number,PhraseRound[]>={
  8:[
    phrase('de laatste trein','Welk zinsdeel zag je?','de laatste trein','de late trein','de eerste trein'),
    phrase('onder de brug','Welk zinsdeel zag je?','onder de brug','over de brug','onder de bank'),
    phrase('een zachte stem','Welk zinsdeel zag je?','een zachte stem','een zware stem','een zachte stap'),
    phrase('naast de rode deur','Waar wacht je?','Naast de deur','Voor de deur','Achter de deur'),
    phrase('voor de lunch','Wanneer begin je?','Vóór het eten','Tijdens het eten','Na het eten'),
  ],
  11:[
    phrase('vandaag niet open','Is de winkel vandaag open?','Nee','Ja'),
    phrase('pas na zes uur','Kun je om vijf uur terecht?','Nee','Ja'),
    phrase('alleen op vrijdag','Welke dag kan het?','Vrijdag','Elke werkdag','Elke dag behalve vrijdag'),
    phrase('ook voor gasten','Mogen gasten meedoen?','Ja','Nee'),
    phrase('tenzij het regent','Wanneer gaat het niet door?','Bij regen','Bij zon','Bij droog weer'),
  ],
  12:[
    phrase('een sleutel in het gras','Wat lag in het gras?','Een sleutel','Een munt','Een ring'),
    phrase('een boot in de mist','Waar was de boot?','In de mist','In het ijs','In de regen'),
    phrase('de hond onder tafel','Waar zat de hond?','Onder de tafel','Naast de tafel','Op de tafel'),
    phrase('een gele paraplu','Welke kleur zag je?','Geel','Rood','Blauw'),
    phrase('de kat op de vensterbank','Wat zag je voor je?','Een kat bij het raam','Een kat op de mat','Een kat op bed'),
  ],
  13:[
    phrase('de haven is dicht','Wat is gesloten?','De haven','De hoven','De hal'),
    phrase('de jas hangt klaar','Wat hangt er?','Een jas','Een tas','Een das'),
    phrase('het slot van de deur','Welk woord stond er?','slot','slok','sloot'),
    phrase('de boot vaart weg','Wat vaart weg?','De boot','De boei','De bootjes'),
    phrase('de mist trekt op','Wat verdwijnt er?','De mist','De mest','De vorst'),
  ],
  19:[
    phrase('Delft om 14.15 uur','Wanneer vertrekt de trein naar Delft?','14.15 uur','14.50 uur','15.14 uur'),
    phrase('Utrecht vanaf spoor 4','Welk spoor zoek je?','Spoor 4','Spoor 5','Spoor 14'),
    phrase('inloop 8 uur, start 9 uur','Hoe laat begint het?','9 uur','8 uur'),
    phrase('zaal 2, derde verdieping','Op welke verdieping is de zaal?','De derde','De tweede'),
    phrase('vrijdag dicht na 13 uur','Kun je vrijdag om 14 uur terecht?','Nee','Ja'),
  ],
};
