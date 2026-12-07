/* Site API for nmemisevic1.github.io
   POST /visit    one per browser session: Slack gets city/country (from Cloudflare), page, referrer, device. No IP is sent or stored.
   POST /contact  the contact form: name, email, message -> Slack.
   The Slack webhook lives only in the SLACK_WEBHOOK secret. */

const MAX = { name: 100, email: 200, message: 4000, path: 300, ref: 300 };
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python|monitor/i;
const hits = new Map(); // best-effort per-isolate rate limit

const flag = cc => (cc && /^[A-Z]{2}$/.test(cc)) ? String.fromCodePoint(...[...cc].map(c => 0x1f1a5 + c.charCodeAt(0))) : '🌐';
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const slackEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function device(ua) {
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  return `${/Mobi|Android|iPhone/.test(ua) ? '📱' : '💻'} ${br} on ${os}`;
}

function limited(key, max, ms) {
  const now = Date.now(), a = (hits.get(key) || []).filter(t => now - t < ms);
  a.push(now); hits.set(key, a);
  if (hits.size > 5000) hits.clear();
  return a.length > max;
}

async function slack(env, body) {
  const r = await fetch(env.SLACK_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`slack ${r.status}`);
}

function where(cf = {}) {
  const place = [cf.city, cf.region, cf.country].filter(Boolean).join(', ') || 'Unknown location';
  return `${flag(cf.country)} ${place}`;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = { 'access-control-allow-origin': ok ? origin : 'null', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'origin' };
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'content-type': 'application/json' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405, { error: 'method' });
    if (!ok) return reply(403, { error: 'origin' });
    if (!env.SLACK_WEBHOOK) return reply(500, { error: 'not configured' });

    const path = new URL(req.url).pathname;
    const ua = req.headers.get('user-agent') || '';
    const ip = req.headers.get('cf-connecting-ip') || 'x'; // used only in memory for rate limiting, never sent anywhere
    let b;
    try { b = JSON.parse(await req.text() || '{}'); } catch { return reply(400, { error: 'json' }); }

    try {
      if (path === '/visit') {
        if (BOT.test(ua) || limited('v' + ip, 5, 3600e3)) return reply(200, { ok: true, skipped: true });
        let n = '';
        if (env.VISITS) {
          const c = (parseInt(await env.VISITS.get('count')) || 0) + 1;
          await env.VISITS.put('count', String(c));
          n = ` #${c}`;
        }
        const page = clean(b.path, MAX.path) || '/';
        const ref = clean(b.ref, MAX.ref);
        let from = 'direct';
        try { if (ref) from = new URL(ref).hostname; } catch {}
        await slack(env, { text: `👀 Visit${n} from ${where(req.cf)}  ·  ${slackEsc(page)}  ·  via ${slackEsc(from)}  ·  ${device(ua)}` });
        return reply(200, { ok: true });
      }

      if (path === '/contact') {
        if (b.website) return reply(200, { ok: true }); // honeypot: pretend success
        const name = clean(b.name, MAX.name), email = clean(b.email, MAX.email);
        const message = String(b.message ?? '').replace(/\r/g, '').trim().slice(0, MAX.message);
        if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, { error: 'Please fill in your name, a valid email and a message.' });
        if (limited('c' + ip, 3, 3600e3)) return reply(429, { error: 'Too many messages, please try again later.' });
        await slack(env, {
          text: `✉️ New message from ${name}`,
          blocks: [
            { type: 'header', text: { type: 'plain_text', text: '✉️ New message from the portfolio' } },
            { type: 'section', fields: [
              { type: 'mrkdwn', text: `*Name*\n${slackEsc(name)}` },
              { type: 'mrkdwn', text: `*Email*\n${slackEsc(email)}` } ] },
            { type: 'section', text: { type: 'mrkdwn', text: slackEsc(message) } },
            { type: 'context', elements: [{ type: 'mrkdwn', text: `${where(req.cf)}  ·  ${device(ua)}` }] }
          ]
        });
        return reply(200, { ok: true });
      }
      return reply(404, { error: 'not found' });
    } catch (e) {
      return reply(502, { error: 'Could not send right now. Please try LinkedIn instead.' });
    }
  }
};
