// "Listen" button for articles. The visitor's own device reads the text aloud, so nothing is sent anywhere.
(() => {
  const art = document.querySelector('.art'), synth = window.speechSynthesis;
  if (!art || !synth || !window.SpeechSynthesisUtterance) return;
  const bar = document.createElement('div'), play = document.createElement('button'), stop = document.createElement('button'), note = document.createElement('span');
  bar.className = 'listen'; play.type = stop.type = 'button'; stop.textContent = 'Stop'; note.setAttribute('role', 'status');
  bar.append(play, stop, note);
  art.querySelector('.date').before(bar);

  let parts = [], at = 0, run = 0, on = false, now; // `now` keeps the utterance alive: Chrome drops its end event otherwise
  const tags = 'h1, h2, .stand, p, li, blockquote';
  const collect = () => [...art.querySelectorAll(tags)].filter(e => {
    if (e.querySelector(tags) || e.closest('.fineprint')) return false;
    const links = [...e.querySelectorAll('a')].map(a => a.textContent).join('');
    return e.textContent.trim() && links.replace(/\s/g, '') !== e.textContent.replace(/\s/g, ''); // not "Download PDF" or "All posts"
  }).flatMap(e => (e.textContent.replace(/\s+/g, ' ').trim().match(/.+?(?:[.!?]["')\u201d\u2019]*(?= )|$)/g) || [])
    .map(t => ({e, t: t.trim()})).filter(x => x.t)); // one sentence at a time: long texts are cut off by some browsers
  const show = () => {
    play.textContent = on ? 'Pause' : at ? 'Continue' : 'Listen to this article';
    play.setAttribute('aria-pressed', on); stop.hidden = !on && !at;
    art.querySelector('.reading')?.classList.remove('reading');
    if (on || at) parts[at]?.e.classList.add('reading');
  };
  const halt = () => { run++; on = false; synth.cancel(); };
  const speak = () => {
    if (at >= parts.length) { halt(); at = 0; return show(); }
    const mine = ++run;
    now = new SpeechSynthesisUtterance(parts[at].t); now.lang = document.documentElement.lang === 'en' ? 'en-GB' : document.documentElement.lang;
    now.onend = () => { if (mine === run) { at++; speak(); } };
    now.onerror = () => { if (mine === run) { halt(); show(); note.textContent = 'This browser could not read the article aloud.'; } };
    on = true; synth.speak(now); show();
  };
  play.addEventListener('click', () => {
    note.textContent = '';
    if (on) { halt(); return show(); }
    if (!at) parts = collect();
    synth.cancel(); speak();
  });
  stop.addEventListener('click', () => { halt(); at = 0; show(); play.focus(); });
  addEventListener('pagehide', halt);
  show();
})();
