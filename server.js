// NoorZest Stories API — zero dependencies. Run: node server.js
const http = require('http'), fs = require('fs'), path = require('path');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'stories.json'), 'utf8'));
const PORT = process.env.PORT || 3000;
const send = (res, code, obj) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*'}); res.end(JSON.stringify(obj, null, 2)); };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (p[0] !== 'api') return send(res, 200, {name:'NoorZest Stories API', endpoints:['/api/stories','/api/stories/:slug','/api/search?q=','/api/random']});
  if (p[1] === 'stories' && !p[2]) return send(res, 200, {count:S.length, stories:S.map(({id,slug,title,words,sections})=>({id,slug,title,words,sections:sections.length}))});
  if (p[1] === 'stories') { const s = S.find(x => x.slug === p[2] || String(x.id) === p[2]); return s ? send(res, 200, s) : send(res, 404, {error:'Story not found'}); }
  if (p[1] === 'search') {
    const q = (u.searchParams.get('q') || '').toLowerCase().trim(), limit = Math.min(+u.searchParams.get('limit') || 30, 200), out = [];
    if (q.length >= 2) outer: for (const s of S) for (const x of s.sections) for (const t of x.paragraphs) {
      const i = t.toLowerCase().indexOf(q);
      if (i > -1) { out.push({slug:s.slug, title:s.title, section:x.heading, snippet:t.slice(Math.max(0,i-70), i+q.length+110)}); if (out.length >= limit) break outer; }
    }
    return send(res, 200, {query:q, count:out.length, results:out});
  }
  if (p[1] === 'random') { const s = S[Math.random()*S.length|0], x = s.sections[Math.random()*s.sections.length|0]; return send(res, 200, {slug:s.slug, title:s.title, section:x.heading, paragraphs:x.paragraphs}); }
  send(res, 404, {error:'Unknown endpoint'});
}).listen(PORT, () => console.log('NoorZest API on http://localhost:' + PORT));
