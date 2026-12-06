{
const S = {
  stages: [
    { when: '2016 – 2020', org: 'Faculty of Electrical Engineering', role: 'BSc, Computer Science · Sarajevo',
      pts: ['Graduated in Computer Science and Informatics.', 'Placed in the top 50 of 1,200 on a Codility challenge and was invited to the ASML Hackathon in Eindhoven (2018).', 'Built a mobile app with AI chatbots at the JP EP BiH power-utility hackathon (2018).'],
      tech: ['C++', 'Java', 'C#', 'Algorithms'], link: ['etf.unsa.ba', 'https://www.etf.unsa.ba/'] },
    { when: '2019 – 2021', org: 'Freelance', role: 'Junior Software Engineer',
      pts: ['Built a React.js e-commerce platform for Mivex Shop with role-based auth, product management and a real-time analytics dashboard.', 'Built a Python football match predictor using web scraping and regression, trained on 10,000+ historical matches.'],
      tech: ['React', 'Node.js', 'MongoDB', 'Python'], link: ['mivexshop.ba', 'https://mivexshop.ba/'] },
    { when: 'Mar 2021 – Jan 2022', org: 'Lumitic', role: 'Software Engineer · Sarajevo',
      pts: ['Built a pose-detection ML algorithm for real-time human tracking.', 'Cut latency on critical paths by 30% in a real-time C++ Linux app and redesigned the UDP layer to stop packet loss.', 'Built remote management for Jetson TK1 boards and Art-Net control for synchronized LED displays.'],
      tech: ['C++', 'Computer vision', 'Linux', 'Jetson'], link: ['lumitic.com', 'https://lumitic.com/'] },
    { when: 'Jan 2022 – Jun 2024', org: 'Gate21', role: 'Senior Software Engineer · Sarajevo',
      pts: ['Core developer of Maestro Characters, a character-creation tool for Unreal Engine used in production on Gothic Remake and Alone in the Dark.', 'Built its real-time 3D texture-editing engine in C++/Qt with CUDA-accelerated brush, select and Bezier tools.', 'Wrote Maya and Unreal animation plugins, and data pipelines that cut data-prep time by about 60%.'],
      tech: ['C++', 'Qt', 'CUDA', 'Unreal', 'Python'], link: ['maestrocharacters.com', 'https://maestrocharacters.com/'] },
    { when: 'Jun – Nov 2024', org: 'Freelance', role: 'AI Engineer',
      pts: ['Built a React app with LLM agents that parses SBC documents into structured data, deployed on-premise for the client.', 'Replaced UI filters with LLM conversational search that turns natural language into MongoDB queries.', 'Built an AI video pipeline with LLM-written scripts and TTS voiceover.'],
      tech: ['LLMs', 'React', 'MongoDB', 'TTS'] },
    { when: 'Nov 2024 – now', org: 'Fyberloom', role: 'Machine Learning Engineer',
      pts: ['Designs chained multi-agent workflows in LangGraph with memory and retrieval for document processing.', 'Builds production MCP servers with FastMCP, RAG pipelines on open-source LLMs, and WhatsApp/Telegram agents.', 'Built an NER pipeline (UniversalNER, GliNER, Memgraph) with 90%+ multilingual entity disambiguation, deployed on Kubernetes.'],
      tech: ['LangGraph', 'MCP', 'RAG', 'Qdrant', 'Kubernetes'], link: ['fyberloom.ai', 'https://www.fyberloom.ai/'] }
  ],
  projects: [
    { t: 'Tennis match predictor', d: 'Scrapes live tennis data daily, retrains its model and serves predictions automatically.', tech: ['Python', 'ML', 'Scraping'] },
    { t: 'Betting whisperer', d: 'Football predictions from crawled league data and logistic regression; it called 18 of 20 test games.', tech: ['C#', 'Python', 'ML'] },
    { t: 'KENO lottery analyzer', d: 'Statistics over billions of number combinations in seconds, for a client in Croatia.', tech: ['C++'] },
    { t: 'Quizzy', d: 'Android quiz app with categories and real-time rankings that works online and offline.', tech: ['Java', 'Firebase'] },
    { t: 'Secret Santa', d: 'Web app for building gift lists and drawing pairs.', tech: ['React', 'Firebase'] },
    { t: 'ETF Administration System', d: 'Team-built web app for faculty administration.', tech: ['React', 'Node.js'] }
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
const walker = document.getElementById('walker');

world.insertAdjacentHTML('afterbegin', P.map(([x, y], i) =>
  `<img class="isl" id="isl${i}" src="assets/island-${i + 1}.webp" alt="" width="${ISL}" height="${ISL}" style="left:${x - ISL / 2}px;top:${y - ISL * .6}px;animation-delay:${-i * 1.3}s">`).join(''));
const isl = P.map((_, i) => document.getElementById('isl' + i));

const NS = 'http://www.w3.org/2000/svg';
const segs = [];
for (let i = 0; i < N - 1; i++) {
  const [x0, y0] = P[i], [x1, y1] = P[i + 1], mx = (x0 + x1) / 2;
  const d = `M${x0} ${y0}C${mx} ${y0 - 160},${mx} ${y1 + 160},${x1} ${y1}`;
  const a = document.createElementNS(NS, 'path'); a.setAttribute('d', d); a.setAttribute('class', 'dash'); road.appendChild(a);
  const b = document.createElementNS(NS, 'path'); b.setAttribute('d', d); b.setAttribute('class', 'glow'); road.appendChild(b);
  const len = b.getTotalLength(); b.style.strokeDasharray = len; b.style.strokeDashoffset = len;
  segs.push({ b, len });
}
road.insertAdjacentHTML('beforeend', P.map(([x, y], i) => `<circle class="pad" id="pad${i}" cx="${x}" cy="${y}" r="22"/>`).join(''));
const pads = P.map((_, i) => document.getElementById('pad' + i));

dots.innerHTML = S.stages.map((s, i) => `<button type="button" data-i="${i}" aria-label="Stage ${i + 1}: ${esc(s.org)}">${i + 1}</button>`).join('');
const goto = i => { const t = sec.offsetHeight - innerHeight; scrollTo({ top: sec.offsetTop + t * i / (N - 1) + 2, behavior: reduce ? 'auto' : 'smooth' }); };
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goto(+b.dataset.i); });

const fill = i => {
  const s = S.stages[i];
  card.innerHTML = `<div class="ch"><img class="mini" src="assets/avatar-face.webp" alt=""><div><h3>${esc(s.org)}</h3><div class="when">${esc(s.when)}</div><span class="role">${esc(s.role)}</span></div></div>
    <img class="thumb" src="assets/job-${i + 1}.webp" alt="" width="960" height="540">
    <ul class="pts">${s.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${chips(s.tech)}
    ${s.link ? `<a class="lnk" href="${esc(s.link[1])}" target="_blank" rel="noopener">${esc(s.link[0])} ↗</a>` : ''}`;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  [...dots.children].forEach((b, k) => b.classList.toggle('on', k === i));
  isl.forEach((n, k) => { n.classList.toggle('on', k === i); n.classList.toggle('done', k < i); });
  pads.forEach((n, k) => n.classList.toggle('on', k <= i));
};

let cur = -1, cam = null, last = 0;
const frame = () => {
  const total = sec.offsetHeight - innerHeight, r = sec.getBoundingClientRect();
  const raw = Math.min(Math.max(-r.top / total, 0), 1) * (N - 1);
  const i = Math.min(Math.floor(raw), N - 2), f = raw - i;
  let g = Math.min(Math.max((f - .25) / .5, 0), 1); g = g * g * (3 - 2 * g);
  segs.forEach((s, k) => s.b.style.strokeDashoffset = k < i ? 0 : k > i ? s.len : s.len * (1 - g));
  const p = segs[i].b.getPointAtLength(g * segs[i].len), q = segs[i].b.getPointAtLength(Math.min(g * segs[i].len + 4, segs[i].len));
  const flip = q.x < p.x - .5 ? -1 : 1;
  walker.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-96%) scaleX(${flip})`;
  walker.classList.toggle('moving', g > 0 && g < 1);
  const wide = innerWidth > 900, sc = Math.min(Math.max(innerWidth / (wide ? 2000 : 1300), .38), .85);
  const tx = innerWidth * (wide ? .64 : .5) - p.x * sc, ty = innerHeight * (wide ? .5 : .34) - p.y * sc;
  if (!cam || reduce) cam = { x: tx, y: ty, s: sc };
  else { cam.x += (tx - cam.x) * .12; cam.y += (ty - cam.y) * .12; cam.s += (sc - cam.s) * .12; }
  world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`;
  document.documentElement.style.setProperty('--par', (raw / (N - 1)).toFixed(4));
  const a = g < .5 ? i : i + 1;
  if (a !== cur) { cur = a; fill(a); }
  const settled = Math.abs(tx - cam.x) < .3 && Math.abs(ty - cam.y) < .3;
  if (!settled) requestAnimationFrame(frame); else last = 0;
};
const ask = () => { if (!last) { last = 1; requestAnimationFrame(frame); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
last = 1; frame();

document.getElementById('proj').innerHTML = S.projects.map((p, i) =>
  `<article class="pc glass"><img class="thumb" src="assets/proj-${i + 1}.webp" alt="" loading="lazy" width="960" height="540"><div class="pt"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${chips(p.tech)}</div></article>`).join('');

/* hero parallax on the avatar frame */
const fr = document.getElementById('frame');
if (!reduce && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  fr.style.transform = `perspective(1200px) rotateY(${x * -6}deg) rotateX(${y * 5}deg)`;
});
}
