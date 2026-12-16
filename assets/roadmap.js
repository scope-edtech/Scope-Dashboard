// Keyword Roadmap: the planned keywords from data/plan.csv (none of the fields contain commas).
(async () => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const res = await fetch('data/plan.csv', { cache: 'no-cache' });
  if (!res.ok) { $('#plan-count').textContent = 'The keyword list could not load. Please reload.'; return; }
  const [head, ...lines] = (await res.text()).trim().split(/\r?\n/);
  const keys = head.split(',');
  const rows = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
  const STAGE = { TOFU: 'Learning', MOFU: 'Comparing', BOFU: 'Ready to join' };
  const action = (r) => r.page.includes('FAQ') ? 'Add an FAQ answer' : r.page.startsWith('/blog') ? 'Publish a blog post'
    : r.page.includes('placements') ? 'Build a placements page and collect reviews' : r.page === '/' ? 'Improve the home page' : 'Upgrade the course page';
  const count = (f) => rows.filter(f).length;
  $('#plan-kpis').innerHTML = [
    ['Keywords planned', rows.length, 'across courses and brand'],
    ['High priority', count((r) => r.priority === 'High'), 'worked on first'],
    ['Ready to join', count((r) => r.stage === 'BOFU'), 'searches closest to enquiry'],
    ['SEO + Ads', count((r) => r.channel.includes('Ads')), 'also supported by paid ads'],
  ].map(([l, v, s]) => `<div class="kpi"><span class="kpi-label">${l}</span><div class="kpi-value">${v}</div><div class="kpi-sub">${s}</div></div>`).join('');
  const sel = $('#plan-cluster');
  [...new Set(rows.map((r) => r.cluster))].forEach((c) => sel.add(new Option(c, c)));
  const draw = () => {
    const list = rows.filter((r) => (!sel.value || r.cluster === sel.value) && (!$('#plan-priority').value || r.priority === $('#plan-priority').value));
    $('#plan-count').textContent = `${list.length} of ${rows.length} keywords`;
    $('#tb-plan tbody').innerHTML = list.map((r) => `<tr><td class="muted">${esc(r.no)}</td><td><b>${esc(r.keyword)}</b></td><td>${esc(r.cluster)}</td><td>${STAGE[r.stage] || esc(r.stage)}</td><td class="muted">${esc(r.page)}</td><td>${action(r)}</td><td>${esc(r.priority)}</td><td>${esc(r.channel)}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">No keywords match.</td></tr>';
  };
  sel.addEventListener('change', draw);
  $('#plan-priority').addEventListener('change', draw);
  draw();
})();
