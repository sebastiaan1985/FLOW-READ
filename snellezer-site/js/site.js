/* Snellezer · promotiepagina. Los bestand zodat de Content-Security-Policy geen inline scripts hoeft toe te staan. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kop: een zachte markering loopt per zinsdeel mee, zoals in de leesvorm Rustig ritme. */
  var phs = document.querySelectorAll('#headline .ph'), i = 0;
  if (!reduce && phs.length) {
    setInterval(function(){ phs.forEach(function(p){ p.classList.remove('on'); }); phs[i % phs.length].classList.add('on'); i++; }, 1100);
  }

  /* Rekenvoorbeeld */
  var range = document.getElementById('minutes'), mOut = document.getElementById('minutesOut'), hOut = document.getElementById('hoursOut');
  function calc(){
    var m = +range.value, saved = m * (1 - 1/1.2) * 365 / 60;
    mOut.textContent = m + ' min';
    hOut.textContent = Math.round(saved) + ' uur';
  }
  range.addEventListener('input', calc); calc();

  /* Leestest */
  var sheet = document.getElementById('sheet'), side = document.getElementById('side'), clock = document.getElementById('clock'), status = document.getElementById('status'), start = document.getElementById('startBtn');
  var words = document.getElementById('passage').innerText.trim().split(/\s+/).length;
  var t0 = 0, timer = null, secs = 0, wpm = 0;
  var questions = [
    {q:'Wat doen goede lezers volgens de tekst?', o:['Ze slaan kleine woorden bewust over','Ze maken minder stops per regel','Ze lezen elke zin twee keer rustig','Ze houden hun ogen stil in het midden'], a:1},
    {q:'Wanneer verhoog je het tempo het best?', o:['Zodra het lezen je makkelijk afgaat','Als je begrip op peil blijft','Elke dag een klein beetje','Als je de tekst al eens hebt gezien'], a:1}
  ];
  var answers = [];

  function fmt(s){ var m = Math.floor(s/60), r = Math.floor(s%60); return m + ':' + (r < 10 ? '0' : '') + r; }

  start.addEventListener('click', function(){
    sheet.classList.remove('blurred');
    t0 = performance.now();
    status.textContent = 'Lees op je gewone tempo. Klik op klaar als je alles hebt gelezen.';
    start.textContent = 'Klaar met lezen';
    start.onclick = finish;
    start.addEventListener('click', finish, {once:true});
    timer = setInterval(function(){ clock.textContent = fmt((performance.now() - t0) / 1000); }, 250);
    document.getElementById('passage').setAttribute('tabindex','-1');
    document.getElementById('passage').focus({preventScroll:true});
  }, {once:true});

  function finish(){
    secs = (performance.now() - t0) / 1000;
    if (secs < 8) { status.textContent = 'Dat ging erg snel. Lees de tekst echt uit, dan meten we eerlijk.'; start.addEventListener('click', finish, {once:true}); return; }
    clearInterval(timer);
    wpm = Math.round(words / secs * 60);
    clock.textContent = fmt(secs);
    status.textContent = 'Gemeten. Nu twee korte vragen.';
    start.hidden = true;
    renderQuestions();
  }

  function renderQuestions(){
    var html = '';
    questions.forEach(function(x, qi){
      html += '<div class="q"><h3 id="q' + qi + '">' + x.q + '</h3><div class="opts" role="group" aria-labelledby="q' + qi + '">';
      x.o.forEach(function(o, oi){ html += '<button class="opt" type="button" aria-pressed="false" data-q="' + qi + '" data-o="' + oi + '">' + o + '</button>'; });
      html += '</div></div>';
    });
    sheet.innerHTML = html;
    sheet.querySelectorAll('.opt').forEach(function(b){
      b.addEventListener('click', function(){
        var q = +b.dataset.q; answers[q] = +b.dataset.o;
        sheet.querySelectorAll('.opt[data-q="' + q + '"]').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (answers.filter(function(v){ return v !== undefined; }).length === questions.length) setTimeout(showResult, 350);
      });
    });
    sheet.querySelector('.opt').focus({preventScroll:true});
  }

  function showResult(){
    var right = questions.reduce(function(n, x, qi){ return n + (answers[qi] === x.a ? 1 : 0); }, 0);
    var grip = Math.round(right / questions.length * 100), eff = Math.round(wpm * grip / 100);
    try { localStorage.setItem('snellezer-test', JSON.stringify({wpm:wpm, grip:grip, date:new Date().toISOString()})); } catch (e) {}
    var verdict = grip === 100 ? 'Mooi: je begreep alles. Dit is een sterk vertrekpunt.' : grip === 50 ? 'Je miste één vraag. In de app ga je dan eerst voor begrip, daarna voor tempo.' : 'Je tempo lag hoger dan je begrip. Precies daar begint de leerweg: eerst rustig, dan sneller.';
    sheet.innerHTML = '<div class="result">' +
      '<p class="eyebrow">Jouw leestempo</p>' +
      '<div><span class="big">' + wpm + '</span> <span class="muted">woorden per minuut</span></div>' +
      '<div class="pair"><div><b>' + grip + '%</b><span>begrip</span></div><div><b>' + eff + '</b><span>effectief tempo</span></div></div>' +
      '<p>' + verdict + '</p>' +
      '<div class="day1"><svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="19" cy="19" r="15" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="' + (94.2 * (1 - 1/28)).toFixed(1) + '" transform="rotate(-90 19 19)"/></svg><span>Dag 1 van 28 heb je hiermee al een beetje gedaan. Nog 27 te gaan.</span></div>' +
      '<p class="note">Dit is een korte proef met één tekst. De app meet met langere teksten en vijf vragen.</p>' +
      '</div>';
    status.textContent = 'Bewaar je score: zet je op de lijst, dan kun je bij de lancering verder vanaf dag 1.';
    var go = document.createElement('a'); go.className = 'btn btn-sun'; go.href = '#aanmelden'; go.textContent = 'Zet me op de lijst';
    side.appendChild(go);
    document.getElementById('email').placeholder = 'naam@voorbeeld.nl';
    joinScore = {wpm:wpm, grip:grip};
  }

  /* Aanmelden: de lijst staat in Supabase (EU). De publieke sleutel mag alleen toevoegen, niet lezen (RLS). */
  var WAITLIST_ENDPOINT = 'https://hmxrwvxfmhsfgfubcpwb.supabase.co/rest/v1/waitlist';
  var WAITLIST_KEY = 'sb_publishable_Y9vjJKGjZhTa6EYWAHX3YA_jllf9Q9E';
  var joinScore = null;
  var form = document.getElementById('joinForm'), email = document.getElementById('email'), err = document.getElementById('emailErr');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = email.value.trim();
    var trap = document.getElementById('website');
    if (trap && trap.value) { form.reset(); err.textContent = ''; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = 'Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.'; email.focus(); return; }
    err.textContent = '';
    var payload = {email:v, tester:document.getElementById('tester').checked, score:joinScore};
    var done = function(sent){
      document.getElementById('joinBox').innerHTML = '<div class="done" role="status">' +
        '<p class="eyebrow">Je staat op de lijst</p>' +
        '<h3 style="font-size:28px">Tot binnenkort.</h3>' +
        '<p class="muted">We mailen naar <b style="color:var(--ink)">' + v.replace(/[<>&"]/g, '') + '</b> zodra Snellezer in de App Store en Google Play staat.' + (payload.tester ? ' Je krijgt ook bericht als de testversie klaarstaat.' : '') + '</p>' +
        (joinScore ? '<p class="muted">Je begintempo van vandaag: <b style="color:var(--ink)">' + joinScore.wpm + ' woorden per minuut</b>. Kijk op dag 28 wat ervan geworden is.</p>' : '') +
        (sent ? '' : '<p class="note">Voorbeeldweergave: deze pagina is nog niet gekoppeld aan een aanmeldlijst, je adres is niet verstuurd.</p>') +
        '</div>';
    };
    if (!WAITLIST_ENDPOINT) { done(false); return; }
    var row = {email:v, tester:payload.tester, score_wpm:joinScore && joinScore.wpm >= 30 && joinScore.wpm <= 2000 ? Math.round(joinScore.wpm) : null, score_grip:joinScore ? Math.round(joinScore.grip) : null};
    var button = form.querySelector('button[type=submit]'); button.disabled = true;
    fetch(WAITLIST_ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json', 'apikey':WAITLIST_KEY, 'Prefer':'return=minimal'}, body:JSON.stringify(row)})
      /* 409: dit adres staat er al op. Voor de bezoeker is dat gewoon "je staat op de lijst". */
      .then(function(r){ if (!r.ok && r.status !== 409) throw 0; done(true); })
      .catch(function(){ button.disabled = false; err.textContent = 'Aanmelden lukte niet. Probeer het over een minuut opnieuw.'; });
  });
})();
