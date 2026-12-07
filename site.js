{
/* Cloudflare Worker that relays to Slack (see /worker). Empty = form shows a fallback, visits aren't logged. */
const API = 'https://nedim-site-api.nmemisevic1.workers.dev';
const S = {
  stages: [
    { when: '2016 – 2020', org: 'Faculty of Electrical Engineering', role: 'BSc, Computer Science · Sarajevo',
      pts: ['Graduated in Computer Science and Informatics.', 'Placed in the top 50 of 1,200 on a Codility challenge and attended the ASML Hackathon in Eindhoven (2018), winning second place.', 'Attended numerous local hackathons.'],
      tech: ['C++', 'Java', 'C#', 'Algorithms'], logo: 'etf', link: ['etf.unsa.ba', 'https://www.etf.unsa.ba/'] },
    { when: '2019 – 2021', org: 'Freelance', role: 'Junior Software Engineer',
      pts: ['Built a React.js e-commerce platform for Mivex Shop with role-based auth, product management and a real-time analytics dashboard.', 'Built a Python football match predictor using web scraping and regression, trained on 10,000+ historical matches.'],
      tech: ['React', 'Node.js', 'MongoDB', 'Python'], logo: 'verrin', link: ['mivexshop.ba', 'https://mivexshop.ba/'] },
    { when: 'Mar 2021 – Jan 2022', org: 'Lumitic', role: 'Software Engineer · Sarajevo',
      pts: ['Built a pose-detection ML algorithm for real-time human tracking.', 'Cut latency on critical paths by 30% in a real-time C++ Linux app and redesigned the UDP layer to stop packet loss.', 'Built remote management for Jetson TK1 boards and Art-Net control for synchronized LED displays.'],
      tech: ['C++', 'Computer vision', 'Linux', 'Jetson'], logo: 'lumitic', link: ['lumitic.com', 'https://lumitic.com/'] },
    { when: 'Jan 2022 – Jun 2024', org: 'Gate21', role: 'Senior Software Engineer · Sarajevo',
      pts: ['Core developer of Maestro Characters, a character-creation tool for Unreal Engine used in production on Gothic Remake and Alone in the Dark.', 'Built its real-time 3D texture-editing engine in C++/Qt with CUDA-accelerated brush, select and Bezier tools.', 'Wrote Maya and Unreal animation plugins, and data pipelines that cut data-prep time by about 60%.'],
      tech: ['C++', 'Qt', 'CUDA', 'Unreal', 'Python'], logo: 'gate21', link: ['maestrocharacters.com', 'https://maestrocharacters.com/'] },
    { when: 'Jun – Nov 2024', org: 'Verrin.ai', role: 'AI Engineer',
      pts: ['Built a React app with LLM agents that parses SBC documents into structured data, deployed on-premise for the client.', 'Replaced UI filters with LLM conversational search that turns natural language into MongoDB queries.', 'Built an AI video pipeline with LLM-written scripts and TTS voiceover.'],
      tech: ['LLMs', 'React', 'MongoDB', 'TTS'], logo: 'verrin', link: ['verrin.ai', 'https://verrin.ai/'] },
    { when: 'Nov 2024 – now', org: 'Fyberloom', role: 'Machine Learning Engineer',
      pts: ['Designs chained multi-agent workflows in LangGraph with memory and retrieval for document processing.', 'Builds production MCP servers with FastMCP, RAG pipelines on open-source LLMs, and WhatsApp/Telegram agents.', 'Built an NER pipeline (UniversalNER, GliNER, Memgraph) with 90%+ multilingual entity disambiguation, deployed on Kubernetes.'],
      tech: ['LangGraph', 'MCP', 'RAG', 'Qdrant', 'Kubernetes'], logo: 'fyberloom', link: ['fyberloom.ai', 'https://www.fyberloom.ai/'] }
  ],
  projects: [
    { t: 'Tennis match predictor', d: 'Scrapes live tennis data daily, retrains its model and serves predictions automatically.', tech: ['Python', 'ML', 'Scraping'] },
    { t: 'Betting whisperer', d: 'Football predictions from crawled league data and logistic regression; it called 18 of 20 test games.', tech: ['C#', 'Python', 'ML'] },
    /* under construction: shown with the floating builder instead of a screenshot */
    { t: 'Something really cool', soon: 'I can’t say much yet. It has a model in it, far too much coffee behind it, and one idea that really shouldn’t work. So far, it does. Check back soon.', tech: ['Classified', '???'] }
  ]
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chips = a => `<ul class="chips">${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
const N = S.stages.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* world layout (world px). pts = where the road touches each island */
const P = [[560, 1480], [980, 930], [1640, 640], [2380, 600], [2140, 1260], [2860, 1480]];
const ISL = 620;
const world = document.getElementById('world'), road = document.getElementById('road');
const sec = document.getElementById('journey'), card = document.getElementById('card'), dots = document.getElementById('dots');
const walker = document.getElementById('walker'), wimg = walker.firstElementChild;
const drop = document.getElementById('drop'), heroCl = document.querySelector('.peek .c');
let away = null;
/* between the hero and the journey the avatar pops up out of the hero clouds and falls onto the first island */
const fall = r => {
  const now = r.top > 1;
  if (away === true && !now && !reduce) land(0);
  away = now;
  walker.style.opacity = now && !reduce ? 0 : '';
  const t = Math.min(Math.max(1 - r.top / innerHeight, 0), 1);
  if (!now || reduce || t <= 0) { drop.style.opacity = 0; return; }
  const a = heroCl.getBoundingClientRect(), b = walker.getBoundingClientRect();
  const e = t * t * (3 - 2 * t), g = t * t;               // sideways: smooth; down: accelerating like a fall
  const w0 = b.width * .7, h0 = b.height * .7;
  const x0 = a.left + a.width * .5 - w0 / 2, y0 = a.top + a.height * .55 - h0 * .4;   // starts half-buried in the hero clouds
  const w = w0 + (b.width - w0) * e, h = h0 + (b.height - h0) * e;
  const pop = Math.sin(Math.PI * Math.min(t * 1.8, 1)) * Math.min(innerHeight * .28, 220);   // pops up out of the clouds first
  const x = x0 + (b.left - x0) * e, y = y0 + (b.top - y0) * g - pop;
  drop.style.opacity = Math.min(t * 12, 1);
  drop.style.width = w + 'px'; drop.style.height = h + 'px';
  const cut = t < .5 ? Math.max(0, y + h - (a.top + a.height * .55)) : 0;   // while rising, the part below the cloud line stays hidden
  drop.style.clipPath = cut ? `inset(0 0 ${Math.min(cut, h)}px 0)` : '';
  drop.style.transform = `translate(${x}px,${y}px) rotate(${(Math.sin(t * Math.PI * 3) * 14 * (1 - t)).toFixed(2)}deg)`;
};

world.insertAdjacentHTML('afterbegin', P.map(([x, y], i) =>
  `<img class="isl" id="isl${i}" src="assets/island-${i + 1}.webp" alt="" width="${ISL}" height="${ISL}" style="left:${x - ISL / 2}px;top:${y - ISL * .6}px;animation-delay:${-i * 1.3}s">`).join(''));
const isl = P.map((_, i) => document.getElementById('isl' + i));
world.insertAdjacentHTML('afterbegin', '<div id="isglow"></div>');
const isglow = document.getElementById('isglow'), cloudsEl = sec.querySelector('.clouds');

const NS = 'http://www.w3.org/2000/svg';
const segs = [];
for (let i = 0; i < N - 1; i++) {
  const [x0, y0] = P[i], [x1, y1] = P[i + 1], mx = (x0 + x1) / 2;
  const d = `M${x0} ${y0}C${mx} ${y0 - 160},${mx} ${y1 + 160},${x1} ${y1}`;
  const a = document.createElementNS(NS, 'path'); a.setAttribute('d', d); a.setAttribute('class', 'dash'); road.appendChild(a);
  const h = document.createElementNS(NS, 'path'); h.setAttribute('d', d); h.setAttribute('class', 'glow2'); road.appendChild(h);
  const b = document.createElementNS(NS, 'path'); b.setAttribute('d', d); b.setAttribute('class', 'glow'); road.appendChild(b);
  const len = b.getTotalLength();
  for (const e of [h, b]) { e.style.strokeDasharray = len; e.style.strokeDashoffset = len; }
  segs.push({ b, h, len, off: -1 });
}
road.insertAdjacentHTML('beforeend', P.map(([x, y], i) => `<circle class="pad" id="pad${i}" cx="${x}" cy="${y}" r="22"/>`).join(''));
const pads = P.map((_, i) => document.getElementById('pad' + i));

dots.innerHTML = S.stages.map((s, i) => `<button type="button" data-i="${i}" aria-label="Stage ${i + 1}: ${esc(s.org)}">${i + 1}</button>`).join('');
const goto = i => { const t = sec.offsetHeight - innerHeight; scrollTo({ top: sec.offsetTop + t * i / (N - 1) + 2, behavior: reduce ? 'auto' : 'smooth' }); };
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goto(+b.dataset.i); });

const fill = i => {
  const s = S.stages[i];
  const mark = s.logo ? `<img class="mini" src="assets/logo-${s.logo}.webp" alt="${esc(s.org)} logo" width="192" height="192">`
    : `<span class="mini mono" aria-hidden="true">${esc(s.mono || s.org[0])}</span>`;
  card.innerHTML = `<div class="cw"><img class="cbg" src="assets/job-${i + 1}.webp" alt="" width="960" height="540">
    <div class="hd"><div class="hl"><div class="ch">${mark}<div><h3>${esc(s.org)}</h3><div class="when">${esc(s.when)}</div></div></div>
      <span class="role">${esc(s.role)}</span>${s.link ? `<a class="lnk" href="${esc(s.link[1])}" target="_blank" rel="noopener">${esc(s.link[0])} ↗</a>` : ''}</div>
      <ul class="skb" aria-label="Skills">${s.tech.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="cb"><ul class="pts">${s.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div>`;
  card.scrollTop = 0;   // every job starts reading from the top
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  [...dots.children].forEach((b, k) => b.classList.toggle('on', k === i));
  isl.forEach((n, k) => { n.classList.toggle('on', k === i); n.classList.toggle('done', k < i); });
  pads.forEach((n, k) => n.classList.toggle('on', k <= i));
  isglow.style.transform = `translate(${P[i][0]}px,${P[i][1] - ISL * .12}px)`;
};

let cur = -1, cam = null, last = 0, was = null;
/* the avatar jumps when it lands on an island, then hops now and then while parked */
const land = k => {
  wimg.classList.remove('jump'); void wimg.offsetWidth; wimg.classList.add('jump');
  const pd = pads[k]; pd.classList.remove('land'); void pd.getBBox(); pd.classList.add('land');
};
wimg.addEventListener('animationend', e => { if (e.animationName === 'jump') wimg.classList.remove('jump'); });
const frame = () => {
  const total = sec.offsetHeight - innerHeight, r = sec.getBoundingClientRect();
  const raw = window.__raw ?? Math.min(Math.max(-r.top / total, 0), 1) * (N - 1);
  card.classList.toggle('away', r.top > 1);   // the job card shows only once the journey fills the screen
  const i = Math.min(Math.floor(raw), N - 2), f = raw - i;
  let g = Math.min(Math.max((f - .25) / .5, 0), 1); g = g * g * (3 - 2 * g);
  segs.forEach((s, k) => {
    const o = k < i ? 0 : k > i ? s.len : Math.round(s.len * (1 - g));
    if (o !== s.off) { s.off = o; s.b.style.strokeDashoffset = o; s.h.style.strokeDashoffset = o; }   // only touch the DOM when it changes
  });
  const p = segs[i].b.getPointAtLength(g * segs[i].len), q = segs[i].b.getPointAtLength(Math.min(g * segs[i].len + 4, segs[i].len));
  const flip = q.x < p.x - .5 ? -1 : 1;
  walker.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-96%)`;
  wimg.style.transform = `scaleX(${flip})`;
  const mv = g > 0 && g < 1;
  wimg.classList.toggle('moving', mv); wimg.classList.toggle('idle', !mv);
  if (was && !mv && !reduce) land(g >= 1 ? i + 1 : i);
  was = mv;
  const wide = innerWidth > 900, sc = Math.min(Math.max(innerWidth / (wide ? 2000 : 1300), .38), .85);
  const tx = innerWidth * (wide ? .64 : .5) - p.x * sc, ty = innerHeight * (wide ? .44 : .74) - p.y * sc;
  if (!cam || reduce) cam = { x: tx, y: ty, s: sc };
  else { cam.x += (tx - cam.x) * .12; cam.y += (ty - cam.y) * .12; cam.s += (sc - cam.s) * .12; }
  world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`;
  fall(r);
  cloudsEl.style.transform = `translate3d(${(-8 * raw / (N - 1)).toFixed(3)}%,0,0)`;   // parallax without restyling the whole page
  const a = g < .5 ? i : i + 1;
  if (a !== cur) { cur = a; fill(a); }
  const settled = Math.abs(tx - cam.x) < .3 && Math.abs(ty - cam.y) < .3;
  if (!settled) requestAnimationFrame(frame); else last = 0;
};
const ask = () => { if (!last) { last = 1; requestAnimationFrame(frame); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
last = 1; frame();

const HAT = '<svg class="hat" viewBox="0 0 100 62" aria-hidden="true"><path d="M13 46C13 20 30 7 50 7s37 13 37 39z" fill="#ffc21a"/><path d="M45 6h10v40H45z" fill="#ffe27a"/><path d="M24 22c5-7 12-10 18-11" stroke="#fff6" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="2" y="43" width="96" height="11" rx="5.5" fill="#e9a400"/></svg>';
const WRENCH = '<svg class="tool t1" viewBox="0 0 40 40" aria-hidden="true"><path d="M27 4a9 9 0 0 0-8 12L5 30a3.5 3.5 0 0 0 5 5l14-14a9 9 0 0 0 12-8l-6 3-4-1-1-4z" fill="#c9d2f5"/></svg>';
const BOLT = c => `<svg class="tool ${c}" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2h10l5 8-5 8H5L0 10z" fill="#8f9ac9"/><circle cx="10" cy="10" r="3.5" fill="#0d0f33"/></svg>`;
const BUILD = `<div class="build" role="img" aria-label="Cartoon Nedim in a hard hat floating in space: work in progress">
  ${WRENCH}${BOLT('t2')}${BOLT('t3')}
  <div class="astro"><img src="assets/walker.webp" alt="" loading="lazy" width="400" height="600">${HAT}</div>
  <div class="tape"><span>🚧 Work in progress 🚧</span></div></div>`;
document.getElementById('proj').innerHTML = S.projects.map((p, i) => p.soon
  ? `<article class="pc glass soon">${BUILD}<div class="pt"><h3>${esc(p.t)}</h3><p>${esc(p.soon)}</p>${chips(p.tech)}</div></article>`
  : `<article class="pc glass"><img class="thumb" src="assets/proj-${i + 1}.webp" alt="" loading="lazy" width="960" height="540"><div class="pt"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${chips(p.tech)}</div></article>`).join('');

/* hero parallax on the avatar frame */
const fr = document.getElementById('frame');
if (!reduce && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  fr.style.transform = `perspective(1200px) rotateY(${x * -6}deg) rotateX(${y * 5}deg)`;
});

/* visit ping (once per browser session) + contact form, both go through the worker */
if (API && !sessionStorage.getItem('v')) {
  sessionStorage.setItem('v', 1);
  fetch(API + '/visit', { method: 'POST', keepalive: true, headers: { 'content-type': 'text/plain' },
    body: JSON.stringify({ path: location.pathname + location.hash, ref: document.referrer }) }).catch(() => {});
}
{
  const f = document.getElementById('msg'), st = document.getElementById('msgst'), btn = f.querySelector('button');
  const say = (t, c = '') => { st.textContent = t; st.className = c; };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.name.trim() || !d.message.trim() || !f.email.checkValidity() || !d.email.trim()) return say('Please fill in your name, a valid email and a message.', 'err');
    if (!API) return say('The form is not connected yet. Please reach me on LinkedIn.', 'err');
    btn.disabled = true; say('Sending…');
    try {
      const r = await fetch(API + '/contact', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error);
      f.reset(); say('Thanks! Your message is on its way. I’ll get back to you soon.', 'ok');
    } catch (err) { say(err.message || 'Could not send right now. Please try LinkedIn instead.', 'err'); }
    btn.disabled = false;
  });
}

/* animated starfield behind the whole page.
   Stars are pre-rendered into three depth layers once; each frame only blits those layers (scroll parallax)
   and redraws a handful of twinkling stars and the odd shooting star, at ~30fps. */
{
  const cv = document.getElementById('stars'), cx = cv.getContext('2d');
  const tint = ['255,255,255', '255,255,255', '190,245,255', '255,200,245', '255,230,200'];
  const sprite = c => {
    const s = document.createElement('canvas'); s.width = s.height = 32;
    const x = s.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.18, `rgba(${c},.85)`); g.addColorStop(.45, `rgba(${c},.18)`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return s;
  };
  const spr = tint.map(sprite), SPEED = [.04, .09, .15];
  let W, H, dpr, layers = [], tw = [], shots = [], nextShot = 0, lastT = -1e9;
  const seed = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layers = SPEED.map(() => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, x }; });
    tw = [];
    const n = Math.round(Math.min(W * H / 2600, 650));
    for (let k = 0; k < n; k++) {
      const z = Math.random() ** 2, L = z < .33 ? 0 : z < .7 ? 1 : 2;
      const st = { x: Math.random() * W, y: Math.random() * H, L, r: 1.2 + z * 5.5 + (Math.random() < .03 ? 5 : 0), a: .35 + z * .55,
        sp: .6 + Math.random() * 2.2, ph: Math.random() * 6.3, c: spr[(Math.random() * spr.length) | 0] };
      if (!reduce && Math.random() < .1) tw.push(st);
      else { const x = layers[L].x; x.globalAlpha = st.a * .8; x.drawImage(st.c, st.x - st.r, st.y - st.r, st.r * 2, st.r * 2); }
    }
    lastT = -1e9;
  };
  const draw = t => {
    cx.clearRect(0, 0, W, H); cx.globalAlpha = 1;
    const sy = scrollY;
    layers.forEach((l, k) => {
      const o = ((sy * SPEED[k]) % H + H) % H;
      cx.drawImage(l.c, 0, -o, W, H); cx.drawImage(l.c, 0, H - o, W, H);
    });
    for (const s of tw) {
      const y = ((s.y - sy * SPEED[s.L]) % H + H) % H;
      cx.globalAlpha = s.a * (.5 + .5 * Math.sin(t * .001 * s.sp + s.ph));
      cx.drawImage(s.c, s.x - s.r, y - s.r, s.r * 2, s.r * 2);
    }
    if (!reduce) {
      if (t > nextShot) {
        nextShot = t + 3500 + Math.random() * 6000;
        const a = Math.PI * (.12 + Math.random() * .16);
        shots.push({ x: Math.random() * W * .8, y: Math.random() * H * .45, vx: Math.cos(a) * .9, vy: Math.sin(a) * .9, t0: t, life: 900 + Math.random() * 500 });
      }
      shots = shots.filter(s => t - s.t0 < s.life);
      for (const s of shots) {
        const k = (t - s.t0) / s.life, d = t - s.t0, hx = s.x + s.vx * d, hy = s.y + s.vy * d, L = 160;
        const g = cx.createLinearGradient(hx, hy, hx - s.vx * L, hy - s.vy * L);
        g.addColorStop(0, 'rgba(220,250,255,.95)'); g.addColorStop(1, 'rgba(34,230,255,0)');
        cx.globalAlpha = Math.sin(Math.PI * k); cx.strokeStyle = g; cx.lineWidth = 2; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(hx - s.vx * L, hy - s.vy * L); cx.stroke();
        cx.drawImage(spr[2], hx - 6, hy - 6, 12, 12);
      }
    }
    cx.globalAlpha = 1;
  };
  let sy0 = -1;
  const loop = t => {
    // ~30fps for twinkles; redraw at once when the page scrolls so the parallax stays smooth
    if (t - lastT > 33 || scrollY !== sy0) { lastT = t; sy0 = scrollY; draw(t); }
    requestAnimationFrame(loop);
  };
  seed();
  if (reduce) { draw(0); addEventListener('scroll', () => draw(0), { passive: true }); }
  else requestAnimationFrame(loop);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { seed(); if (reduce) draw(0); }, 150); });
}

}
