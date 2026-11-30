/* YeneLijoch — app logic: routing, story reader, quiz, words, fidel, game. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const bubble = $('#bubble');

  /* ---------- Saved progress (stars) ---------- */
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('yenelijoch') || '{}'); } catch { return {}; } },
    set(v) { try { localStorage.setItem('yenelijoch', JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const getStars = id => (store.get().stars || {})[id] || 0;
  function saveStars(id, n) {
    const d = store.get(); d.stars = d.stars || {};
    d.stars[id] = Math.max(d.stars[id] || 0, n); store.set(d);
  }
  const starRow = (n, max = 3) => Array.from({ length: max }, (_, i) => `<span class="${i < n ? 'on' : ''}">★</span>`).join('');

  /* ---------- Voice ---------- */
  let voices = [];
  const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, lang = 'en') {
    if (!window.speechSynthesis || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lang));
    if (v) u.voice = v;
    u.lang = lang === 'am' ? 'am-ET' : 'en-US';
    u.rate = lang === 'en' ? 0.92 : 0.75;
    u.pitch = 1.1;
    speechSynthesis.speak(u);
  }
  /* Amharic: use a real Amharic voice when the device has one,
     otherwise read the simple pronunciation guide. */
  function sayWord(key) {
    const w = WORDS[key]; if (!w) return;
    const hasAm = voices.some(v => v.lang && v.lang.toLowerCase().startsWith('am'));
    if (hasAm) speak(w.am, 'am');
    else speak(w.tr.replace(/-/g, ' ').toLowerCase() + '. ' + w.en, 'en');
  }

  const iconFor = key => (ICONS[key] ? ICONS[key]() : `<span class="big">${(WORDS[key]?.am || '?').slice(0, 2)}</span>`);

  /* ---------- Word bubble ---------- */
  let bubbleTimer;
  function showWord(key) {
    const w = WORDS[key]; if (!w) return;
    bubble.innerHTML = `<button class="x" aria-label="Close">✕</button>
      <div class="ic">${iconFor(key)}</div>
      <div><div class="am">${w.am}<button class="say" aria-label="Say it again">🔊</button></div>
      <div class="tr">"${w.tr}"</div><div class="en">${w.en}</div>${w.fact ? `<div class="fact">${w.fact}</div>` : ''}</div>`;
    bubble.hidden = false;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    bubble.querySelector('.x').onclick = hideWord;
    bubble.querySelector('.say').onclick = () => sayWord(key);
    sayWord(key);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hideWord, 9000);
  }
  function hideWord() { bubble.hidden = true; }

  function confetti(n = 70) {
    const box = $('#confetti');
    const cols = ['#2f8f5b', '#f5c542', '#d9473c', '#3a7bd5', '#ff8fb1'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.animationDelay = Math.random() * 0.6 + 's';
      c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      box.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }

  const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#2f8f5b"/><circle cx="50" cy="50" r="36" fill="#f5c542"/><circle cx="50" cy="50" r="24" fill="#d9473c"/>${Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="22" rx="5" ry="10" fill="#fffdf5" transform="rotate(${i * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="10" fill="#c98a12"/></svg>`;

  function tabs(on) {
    const t = [['#/', '📚', 'Stories', 'home'], ['#/words', '🗣️', 'Words', 'words'], ['#/fidel', 'ሀ', 'Fidel', 'fidel'], ['#/play', '🎲', 'Play', 'play']];
    return `<nav class="tabs" aria-label="Sections">${t.map(([h, i, l, k]) => `<a href="${h}" class="${on === k ? 'on' : ''}"><span class="i ${k === 'fidel' ? 'eth' : ''}">${i}</span>${l}</a>`).join('')}</nav>`;
  }
  function hero(sub) {
    return `<header class="hero"><div class="logo">${LOGO}<h1>YeneLijoch<span class="eth">የኔ ልጆች</span></h1></div><p>${sub}</p></header>`;
  }

  /* ---------- Home ---------- */
  function home() {
    document.title = 'YeneLijoch · የኔ ልጆች';
    app.innerHTML = `<div class="tibeb"></div><div class="wrap">
      ${hero('Swipe through picture stories about Ethiopia. Tap things in the pictures to learn Amharic words!')}
      <div class="section-title">Picture Stories <small>ታሪኮች</small></div>
      <div class="grid">${STORIES.map(s => `
        <a class="story-card" href="#/story/${s.id}" style="--c:${s.color};text-decoration:none;color:inherit">
          <div class="pic">${s.cover()}</div>
          <div class="info"><h3>${s.title}</h3><div class="am">${s.am}</div>
          <div class="stars" aria-label="${getStars(s.id)} of 3 stars">${starRow(getStars(s.id))}</div></div>
        </a>`).join('')}</div>
    </div>${tabs('home')}`;
  }

  /* ---------- Story reader ---------- */
  let cleanup = null;
  function story(id, start = 0) {
    const s = STORIES.find(x => x.id === id);
    if (!s) return home();
    document.title = s.title + ' · YeneLijoch';
    const total = s.slides.length + 1; // + quiz
    let idx = Math.min(start, total - 1);
    let autoRead = false;

    app.innerHTML = `<div class="reader">
      <div class="topbar">
        <a class="round" href="#/" aria-label="Back to stories">←</a>
        <div class="title">${s.title}<span class="eth">${s.am}</span></div>
        <button class="round" id="readBtn" aria-label="Read this page aloud" title="Read aloud">🔊</button>
        <button class="round" id="autoBtn" aria-label="Read every page automatically" title="Read every page">▶</button>
      </div>
      <div class="viewport" id="vp">
        <button class="nav-arrow prev" aria-label="Previous page">‹</button>
        <button class="nav-arrow next" aria-label="Next page">›</button>
        <div class="track" id="track">
          ${s.slides.map((sl, i) => {
            const w = WORDS[sl.say];
            return `<section class="slide" aria-roledescription="slide" aria-label="Page ${i + 1} of ${total}">
              <div class="picture">${sl.art()}${i === 0 ? '<div class="hint">👆 Tap things in the picture · Swipe to turn ➜</div>' : ''}</div>
              <div class="page"><p>${sl.text}</p>
                ${w ? `<button class="word-chip" data-w="${sl.say}"><div class="am">${w.am}</div><div><div class="tr">"${w.tr}"</div><div class="en">${w.en} 🔊</div></div></button>` : ''}
              </div></section>`;
          }).join('')}
          <section class="slide" aria-label="Quiz"><div class="quiz" id="quiz"></div></section>
        </div>
      </div>
      <div class="dots" id="dots">${Array.from({ length: total }, (_, i) => `<button aria-label="Go to page ${i + 1}"></button>`).join('')}</div>
    </div>`;

    const track = $('#track'), vp = $('#vp');
    const prev = $('.prev', vp), next = $('.next', vp);
    const dots = [...$('#dots').children];
    const slides = [...track.children];
    const marked = new Set();

    function addMarkers(i) {
      if (marked.has(i) || i >= s.slides.length) return;
      const svg = slides[i].querySelector('svg'); if (!svg) return;
      const inv = svg.getScreenCTM()?.inverse(); if (!inv) return;
      marked.add(i);
      const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('class', 'markers');
      svg.querySelectorAll('.hot').forEach((h, n) => {
        const r = h.getBoundingClientRect();
        if (!r.width) return;
        const p = new DOMPoint(r.right - Math.min(r.width * 0.15, 24), r.top + Math.min(r.height * 0.15, 24)).matrixTransform(inv);
        h.dataset.m = n;
        layer.insertAdjacentHTML('beforeend', `<g class="marker" data-m="${n}" transform="translate(${p.x} ${p.y})"><circle r="10" fill="#fff" opacity=".9"/><circle r="7" fill="#f5c542" stroke="#fff" stroke-width="3"/></g>`);
      });
      svg.appendChild(layer);
    }

    function readPage() {
      if (idx < s.slides.length) speak(s.slides[idx].text, 'en');
    }

    function go(i, fromAuto) {
      idx = Math.max(0, Math.min(total - 1, i));
      track.style.transform = `translateX(${-idx * 100}%)`;
      dots.forEach((d, n) => d.classList.toggle('on', n === idx));
      prev.disabled = idx === 0;
      next.disabled = idx === total - 1;
      next.classList.toggle('nudge', idx === 0);
      hideWord();
      history.replaceState(null, '', `#/story/${id}/${idx + 1}`);
      if (window.speechSynthesis) speechSynthesis.cancel();
      requestAnimationFrame(() => setTimeout(() => addMarkers(idx), 480));
      if (idx === s.slides.length) runQuiz(s, $('#quiz'));
      if (autoRead && !fromAuto) readPage();
      else if (autoRead) readPage();
    }

    prev.onclick = () => go(idx - 1);
    next.onclick = () => go(idx + 1);
    dots.forEach((d, n) => (d.onclick = () => go(n)));
    $('#readBtn').onclick = readPage;
    $('#autoBtn').onclick = e => {
      autoRead = !autoRead;
      e.currentTarget.classList.toggle('on', autoRead);
      e.currentTarget.textContent = autoRead ? '⏸' : '▶';
      if (autoRead) readPage(); else speechSynthesis?.cancel();
    };

    /* Swipe / drag */
    let sx = 0, sy = 0, dx = 0, dragging = false, down = false, moved = false;
    vp.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.nav-arrow')) return;
      down = true; dragging = false; moved = false; sx = e.clientX; sy = e.clientY; dx = 0;
    });
    vp.addEventListener('pointermove', e => {
      if (!down) return;
      dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!dragging && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        dragging = true; moved = true; track.classList.add('dragging');
        try { vp.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
      if (dragging) {
        const edge = (idx === 0 && dx > 0) || (idx === total - 1 && dx < 0) ? 0.3 : 1;
        track.style.transform = `translateX(calc(${-idx * 100}% + ${dx * edge}px))`;
      }
    });
    const end = () => {
      if (!down) return;
      down = false;
      if (dragging) {
        track.classList.remove('dragging');
        const th = Math.min(90, vp.clientWidth * 0.18);
        if (dx < -th) go(idx + 1); else if (dx > th) go(idx - 1); else go(idx);
      }
      dragging = false;
    };
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', end);

    /* Tapping things in the pictures */
    vp.addEventListener('click', e => {
      if (moved) { moved = false; return; }
      const chip = e.target.closest('.word-chip');
      if (chip) return showWord(chip.dataset.w);
      const h = e.target.closest('.hot');
      if (!h) return;
      const svg = h.ownerSVGElement;
      h.classList.remove('boing'); void h.getBoundingClientRect(); h.classList.add('boing');
      svg.querySelector(`.marker[data-m="${h.dataset.m}"]`)?.remove();
      if (h.dataset.w === 'fire') sparks(h);
      if (h.dataset.w === 'gursha') { svg.classList.remove('go'); void svg.getBoundingClientRect(); svg.classList.add('go'); }
      showWord(h.dataset.w === 'fire' ? 'isat' : h.dataset.w);
    });

    const onKey = e => {
      if (e.key === 'ArrowRight') go(idx + 1);
      else if (e.key === 'ArrowLeft') go(idx - 1);
      else if (e.key === 'Escape') location.hash = '#/';
    };
    document.addEventListener('keydown', onKey);
    const onResize = () => { marked.clear(); slides.forEach(sl => sl.querySelector('.markers')?.remove()); addMarkers(idx); };
    window.addEventListener('resize', onResize);
    cleanup = () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); speechSynthesis?.cancel(); };

    track.style.transition = 'none';
    go(idx);
    requestAnimationFrame(() => (track.style.transition = ''));
  }

  function sparks(fireGroup) {
    const layer = fireGroup.querySelector('.sparks'); if (!layer) return;
    const cols = ['#ffd23a', '#ff8a1a', '#fff1a8', '#ff5a1a'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', (Math.random() - 0.5) * 80);
      c.setAttribute('cy', -150 - Math.random() * 80);
      c.setAttribute('r', 3 + Math.random() * 4);
      c.setAttribute('fill', cols[i % 4]);
      c.setAttribute('class', 'spark');
      c.style.setProperty('--dx', (Math.random() - 0.5) * 320 + 'px');
      c.style.setProperty('--dy', -60 - Math.random() * 220 + 'px');
      layer.appendChild(c);
      setTimeout(() => c.remove(), 1100);
    }
  }

  /* ---------- Quiz ---------- */
  function runQuiz(s, box) {
    let q = 0, score = 0, firstTry = true;
    const render = () => {
      if (q >= s.quiz.length) return finish();
      const item = s.quiz[q];
      firstTry = true;
      box.innerHTML = `<div class="count">Question ${q + 1} of ${s.quiz.length}</div><h2>${item.q}</h2>
        <div class="options">${item.options.map((k, i) => {
          const w = WORDS[k];
          if (item.custom) return `<button class="opt" data-i="${i}"><span class="txt">${item.custom[i]}</span>${w ? `<span class="am">${w.am}</span>` : ''}</button>`;
          return `<button class="opt" data-i="${i}"><span class="ic">${iconFor(k)}</span><span><span class="am">${w.am}</span><br><span class="tr">${w.tr} · ${w.en}</span></span></button>`;
        }).join('')}</div>`;
      box.querySelectorAll('.opt').forEach(b => (b.onclick = () => {
        const i = +b.dataset.i;
        if (i === item.a) {
          b.classList.add('right');
          if (firstTry) score++;
          speak(['Great job!', 'Yes! Well done!', 'Gobez! Clever!'][q % 3]);
          box.querySelectorAll('.opt').forEach(o => (o.disabled = true));
          setTimeout(() => { q++; render(); }, 1300);
        } else {
          firstTry = false;
          b.classList.add('wrong');
          speak('Try again!');
        }
      }));
    };
    const finish = () => {
      const stars = Math.max(1, Math.round((score / s.quiz.length) * 3));
      saveStars(s.id, stars);
      confetti();
      speak(stars === 3 ? 'Amazing! Three stars!' : 'Well done! You finished the story!');
      const nextStory = STORIES[(STORIES.indexOf(s) + 1) % STORIES.length];
      box.innerHTML = `<h2>Gobez! ጎበዝ!<br><small style="font-weight:600;color:var(--muted)">That means "Clever!"</small></h2>
        <div class="big-stars">${Array.from({ length: 3 }, (_, i) => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>
        <p style="margin:0;font-size:1.1rem">You got ${score} of ${s.quiz.length} right on the first try.</p>
        <div class="row"><button class="btn alt" id="again">↺ Read again</button><a class="btn" href="#/story/${nextStory.id}">Next story ➜</a></div>`;
      $('#again', box).onclick = () => { location.hash = `#/story/${s.id}/1`; };
    };
    render();
  }

  /* ---------- Words ---------- */
  const WORD_GROUPS = [
    ['Hello & Family', 'ሰላምታና ቤተሰብ', ['selam', 'ameseginalehu', 'ayat', 'enat', 'abat', 'lij', 'bet', 'gojo']],
    ['Coffee Time', 'የቡና ሰዓት', ['buna', 'jebena', 'sini', 'rekebot', 'fendisha', 'etan', 'mukecha', 'ketema']],
    ['Food', 'ምግብ', ['injera', 'tef', 'mesob', 'wot', 'shiro', 'gomen', 'dabo', 'gursha', 'wuha']],
    ['Holidays', 'በዓላት', ['enkutatash', 'adey', 'abebayehosh', 'sel', 'meskel', 'demera', 'shama', 'isat']],
    ['Nature & Animals', 'ተፈጥሮና እንስሳት', ['tsehay', 'zinab', 'kestedemena', 'terara', 'chilada', 'walia', 'kebero', 'tisisat']],
  ];
  function words() {
    document.title = 'Words · YeneLijoch';
    app.innerHTML = `<div class="tibeb"></div><div class="wrap">${hero('Tap a card to hear the word. How many can you remember?')}
      ${WORD_GROUPS.map(([t, am, keys]) => `<div class="section-title">${t} <small>${am}</small></div>
        <div class="word-grid">${keys.map(k => { const w = WORDS[k]; return `<button class="wcard" data-w="${k}"><div class="ic">${iconFor(k)}</div><div class="am">${w.am}</div><div class="tr">${w.tr}</div><div class="en">${w.en}</div></button>`; }).join('')}</div>`).join('')}
    </div>${tabs('words')}`;
    app.querySelectorAll('.wcard').forEach(c => (c.onclick = () => {
      app.querySelectorAll('.wcard.playing').forEach(x => x.classList.remove('playing'));
      c.classList.add('playing');
      showWord(c.dataset.w);
    }));
  }

  /* ---------- Fidel (Ge'ez alphabet) ---------- */
  const FIDEL = [
    ['h', 0x1200], ['l', 0x1208], ['ḥ', 0x1210], ['m', 0x1218], ['r', 0x1228], ['s', 0x1230], ['sh', 0x1238], ['q', 0x1240],
    ['b', 0x1260], ['v', 0x1268], ['t', 0x1270], ['ch', 0x1278], ['n', 0x1290], ['ny', 0x1298], ['ʾ', 0x12A0], ['k', 0x12A8],
    ['w', 0x12C8], ['z', 0x12D8], ['zh', 0x12E0], ['y', 0x12E8], ['d', 0x12F0], ['j', 0x1300], ['g', 0x1308], ['ṭ', 0x1320],
    ['ch’', 0x1328], ['p’', 0x1330], ['ts', 0x1338], ['f', 0x1348], ['p', 0x1350],
  ];
  const VOWELS = ['ä', 'u', 'i', 'a', 'e', 'ə', 'o'];
  const SAY_V = ['eh', 'oo', 'ee', 'ah', 'ay', 'ih', 'oh'];
  const EXAMPLES = { 0x1208: 'ልጅ (lij) — child', 0x1260: 'ቡና (buna) — coffee', 0x1230: 'ሰላም (selam) — hello', 0x1218: 'መስቀል (meskel)', 0x12A0: 'አበባ (abeba) — flower', 0x1300: 'ጀበና (jebena) — coffee pot', 0x12F0: 'ዳቦ (dabo) — bread', 0x1270: 'ተራራ (terara) — mountain', 0x1308: 'ጎጆ (gojo) — hut', 0x12C8: 'ውሃ (wuha) — water', 0x1290: 'ነብር (nebir) — leopard', 0x1348: 'ፈንዲሻ (fendisha) — popcorn', 0x1238: 'ሽሮ (shiro)', 0x1240: 'ቀስተ ደመና — rainbow', 0x1328: 'ጭላዳ (chilada) — gelada', 0x1320: 'ጤፍ (teff)', 0x1210: 'ሐምሌ — a month' };
  function fidel(sel) {
    document.title = 'Fidel · YeneLijoch';
    const cur = FIDEL.find(f => f[1] === sel) || FIDEL[0];
    const [c, base] = cur;
    const cs = c === 'ʾ' ? '' : c;
    const ex = EXAMPLES[base];
    app.innerHTML = `<div class="tibeb"></div><div class="wrap">${hero('Amharic is written with the Fidel. Each letter changes shape for 7 different sounds. Tap a letter!')}
      <div class="family" aria-live="polite">
        <div class="forms">${VOWELS.map((v, i) => `<button data-s="${cs}${SAY_V[i]}">${String.fromCodePoint(base + i)}<small>${cs}${v}</small></button>`).join('')}</div>
        <p>${ex ? `Example: <span class="eth" style="font-size:1.2rem;color:var(--ink)">${ex}</span>` : 'Notice the little marks that change each sound!'}</p>
      </div>
      <div class="fidel-grid">${FIDEL.map(([l, b]) => `<button data-b="${b}" class="${b === base ? 'on' : ''}" aria-label="Letter ${l}">${String.fromCodePoint(b)}<small>${l === 'ʾ' ? 'a' : l}ä</small></button>`).join('')}</div>
    </div>${tabs('fidel')}`;
    app.querySelectorAll('.forms button').forEach(b => (b.onclick = () => speak(b.dataset.s || 'ah', 'en')));
    app.querySelectorAll('.fidel-grid button').forEach(b => (b.onclick = () => {
      history.replaceState(null, '', '#/fidel/' + b.dataset.b);
      fidel(+b.dataset.b);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
  }

  /* ---------- Play: picture-word match ---------- */
  function play() {
    document.title = 'Play · YeneLijoch';
    const pool = Object.keys(ICONS).filter(k => WORDS[k]);
    const ROUNDS = 8;
    let round = 0, score = 0, used = [];
    app.innerHTML = `<div class="tibeb"></div><div class="wrap">${hero('Look at the picture and find the right Amharic word!')}<div class="game" id="game"></div></div>${tabs('play')}`;
    const box = $('#game');
    const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    const render = () => {
      if (round >= ROUNDS) {
        confetti();
        speak(`You got ${score} out of ${ROUNDS}! Gobez!`);
        box.innerHTML = `<h2 style="margin:0">ጎበዝ! Gobez!</h2><div class="big-stars">${starRow(Math.round((score / ROUNDS) * 3))}</div><p style="margin:0;font-size:1.2rem">${score} of ${ROUNDS} right first time</p><button class="btn" id="again">↺ Play again</button>`;
        $('#again').onclick = play;
        return;
      }
      const answer = shuffle(pool.filter(k => !used.includes(k)))[0];
      used.push(answer);
      const opts = shuffle([answer, ...shuffle(pool.filter(k => k !== answer)).slice(0, 2)]);
      let first = true;
      box.innerHTML = `<div class="meter"><i style="width:${(round / ROUNDS) * 100}%"></i></div>
        <div class="count">Round ${round + 1} of ${ROUNDS} · ⭐ ${score}</div>
        <div class="pic">${ICONS[answer]()}</div><h2 style="margin:0">What is this in Amharic?</h2>
        <div class="options">${opts.map(k => `<button class="opt" data-k="${k}"><span class="am">${WORDS[k].am}</span><span class="tr">"${WORDS[k].tr}"</span></button>`).join('')}</div>`;
      box.querySelectorAll('.opt').forEach(b => (b.onclick = () => {
        if (b.dataset.k === answer) {
          b.classList.add('right');
          if (first) score++;
          box.querySelectorAll('.opt').forEach(o => (o.disabled = true));
          sayWord(answer);
          setTimeout(() => { round++; render(); }, 1500);
        } else {
          first = false;
          b.classList.add('wrong');
          speak('Try again!');
        }
      }));
    };
    render();
  }

  /* ---------- Router ---------- */
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    hideWord();
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    if (parts[0] === 'story') story(parts[1], Math.max(0, (parseInt(parts[2], 10) || 1) - 1));
    else if (parts[0] === 'words') words();
    else if (parts[0] === 'fidel') fidel(parseInt(parts[1], 10));
    else if (parts[0] === 'play') play();
    else home();
    if (parts[0] !== 'story') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
