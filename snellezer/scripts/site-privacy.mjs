// Maakt de openbare privacyverklaring van de app voor de promotiesite (snellezer.com/app-privacy).
// De tekst komt uit src/data/privacy.ts, dezelfde bron als in de app. Apple en Google vragen deze link.
// Gebruik: node scripts/site-privacy.mjs <pad naar snellezer-site>   (snellezer-site staat op de branch main)
import fs from 'node:fs';
import path from 'node:path';
import {PRIVACY_SECTIONS, PRIVACY_UPDATED, PRIVACY_CONTACT} from '../src/data/privacy.ts';

const site = process.argv[2];
if (!site || !fs.existsSync(path.join(site, 'privacy.html'))) { console.error('Geef het pad naar snellezer-site mee.'); process.exit(1); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const linkMail = s => esc(s).replace(esc(PRIVACY_CONTACT), `<a href="mailto:${PRIVACY_CONTACT}">${PRIVACY_CONTACT}</a>`);

// Kop en opmaak nemen we over van de privacypagina van de site, zodat beide pagina's er hetzelfde uitzien.
const base = fs.readFileSync(path.join(site, 'privacy.html'), 'utf8');
const head = base.slice(0, base.indexOf('</head>'))
  .replace(/Privacy en AI · Snellezer/g, 'Privacy in de app · Snellezer')
  .replace(/Hoe Snellezer omgaat met je e-mailadres op de aanmeldlijst, en hoe we AI hebben gebruikt bij het maken van de app\./g, 'Privacy in Snellezer. Lees hoe gastgebruik en optionele accounts werken en hoe je gegevens verwijdert.')
  .replace(/https:\/\/snellezer\.com\/privacy"/g, 'https://snellezer.com/app-privacy"');

const sections = PRIVACY_SECTIONS.map(s => `    <h2>${esc(s.title)}</h2>\n${s.body.map(p => `    <p>${linkMail(p)}</p>`).join('\n')}`).join('\n\n');

fs.writeFileSync(path.join(site, 'app-privacy.html'), `${head}</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="/">snellezer<span>.</span></a>
    <a class="back" href="/">← Terug naar de site</a>
  </header>

  <main>
    <h1>Privacy in de app</h1>
    <p class="lead">Je kunt altijd als gast lezen. Boeken en eigen teksten blijven op je apparaat. Hier lees je wat er gebeurt als je een account gebruikt, je voortgang bewaart of contact opneemt.</p>
    <p class="meta">Laatst bijgewerkt: ${esc(PRIVACY_UPDATED)}</p>

${sections}

    <p style="margin-top:44px">Over deze website en de aanmeldlijst gaat een aparte verklaring: <a href="/privacy">Privacy en AI</a>. Daar lees je ook hoe we AI hebben gebruikt bij het maken van de app.</p>
  </main>

  <footer>Snellezer · Elev8 Solutions · <a href="/">Terug naar de site</a></footer>
</div>
</body>
</html>
`);
console.log('Geschreven: app-privacy.html');
