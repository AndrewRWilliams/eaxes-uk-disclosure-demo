'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const data = JSON.parse($('review-data').textContent);
  const commentary = JSON.parse($('score-commentary').textContent);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const principles = ['Ambition', 'Stringency', 'Implementation', 'Comprehensiveness'];
  const evidence = new Map(data.evidence.map(e => [e.id, e]));
  const criteria = new Map(data.criteria.map(c => [c.id, c]));
  const families = new Map(data.references.map(f => [f.id, f]));
  const scores = new Map(commentary.scores.map(s => [s.id, s]));
  const short = {463:'Financial Conduct Authority sourcebook',465:'Green Claims Code',467:'Pension Schemes Act',476:'Prudential Regulation Authority guidance',694:'UK Listing Rules',695:'Occupational pension regulations',696:'Energy Savings Opportunity Scheme',698:'Streamlined Energy and Carbon Reporting',699:'Companies climate-disclosure regulations'};
  let selected = 463;

  function action(kind, id, label) {
    return `<button class="reader-link" data-reader-open="${kind}" data-record-id="${esc(id)}">${esc(label)}</button>`;
  }
  function comments(title, values) {
    return `<div class="evidence-comments"><h4>${title}</h4><ul>${values.map(text => `<li>${esc(text)}</li>`).join('')}</ul></div>`;
  }
  function recordLinks(s) {
    return `<div class="reader-sources"><h4>Inspect the findings</h4><ul>${s.evidence_ids.map(id => {
      const e = evidence.get(id);
      return `<li>${action('evidence', id, e.title)}<span class="source-scope">${esc(id)} · ${esc(e.directness)} · ${esc(e.text_access)}${e.timing ? ' · '+esc(e.timing) : ''}</span></li>`;
    }).join('')}</ul>
    <details class="reader-provenance"><summary>Stored criteria and assessment records</summary><p class="small mute">These are the original records. Contextual comparisons do not validate a matched questionnaire answer.</p><ul>${s.criterion_ids.map(id => {
      const c = criteria.get(id);
      return `<li>${action('criterion', id, `${c.principle} · ${c.label} · ${c.datapoint}`)}</li>`;
    }).join('')}</ul><ul>${s.assessment_ids.map(id => `<li>${action('assessment', id, id)}</li>`).join('')}</ul></details>
    <details class="reader-provenance"><summary>Study families and source versions</summary><ul>${s.family_ids.map(id => `<li>${action('family', id, families.get(id).title)}</li>`).join('')}</ul><p class="small mute">Versions and overlapping policy populations are not independent replications.</p></details>
    <button class="btn" data-reader-open="records">Browse this policy and principle in the research view</button></div>`;
  }
  function score(s) {
    const source = window.SCORE_STATUS;
    return `<details class="score-detail" id="${esc(s.id)}" data-principle="${esc(s.principle)}">
      <summary><span class="score-heading"><span class="principle-name">${esc(s.principle)}</span><span class="original-score">${source.value(s.policy_id,s.principle)}</span></span><span class="score-commentary">${esc(s.commentary)}</span>${source.notice(s.policy_id,s.principle)}${s.appraisal_note ? `<span class="appraisal-note"><b>Appraisal incomplete:</b> ${esc(s.appraisal_note)}</span>` : ''}<span class="score-affordance">Evidence and interpretation</span></summary>
      <div class="score-explanation">${source.detail(s.policy_id,s.principle)}${/incomplete|unfinished|pending/i.test(s.status) ? `<p class="scope-note"><b>Research appraisal status:</b> ${esc(s.status)}</p>` : ''}
      <dl class="mechanism-chain">
        <div><dt>Policy requirement</dt><dd>${esc(s.requirement)}</dd></div>
        <div><dt>Expected mechanism</dt><dd>${esc(s.mechanism)}<p class="mechanism-status"><b>Mechanism status:</b> ${esc(s.mechanism_status)}</p></dd></div>
        <div><dt>Evidence</dt><dd>${comments('What the evidence backs', s.backs)}${comments('What needs qualification', s.qualifications)}${comments('Missing dimensions and unanswered questions', s.missing)}</dd></div>
        <div><dt>Score implication</dt><dd>${esc(s.score_implication)}</dd></div>
        <div><dt>Unresolved link</dt><dd>${esc(s.unresolved_link)}</dd></div>
      </dl>
      <p class="framework-note">The five-part chain uses the June 2025 IFRS Fellows framework to interpret evidence, not as independent empirical corroboration. ${action('framework', '', 'Read the framework and its limits')}</p>
      ${recordLinks(s)}
      </div>
    </details>`;
  }
  function render() {
    const p = data.policies.find(p => p.id === selected);
    const synthesis = commentary.policies.find(p => p.policy_id === selected);
    $('score-reader').innerHTML = `<article aria-labelledby="reader-policy-title"><div class="reader-policy-intro"><p class="eyebrow">Selected policy · Oxford record ${p.id} · archived 2025</p><h2 id="reader-policy-title">${esc(p.title)}</h2><p id="policy-introduction" class="policy-context">${esc(synthesis.introduction)}</p>${synthesis.terms ? `<p class="policy-terms">${esc(synthesis.terms)}</p>` : ''}<h3 class="research-adds-heading">What the research adds</h3><p id="policy-synthesis" class="policy-synthesis">${esc(synthesis.synthesis)}</p></div><h3 class="score-section-heading">Original principle records, with evidence commentary</h3><p class="principle-meanings"><b>Ambition:</b> disclosure content. <b>Stringency:</b> duties, exceptions and sanctions. <b>Implementation:</b> authority capacity, monitoring and enforcement evidence. <b>Comprehensiveness:</b> types of entities targeted.</p><p class="score-instruction">Open a score for the evidence and what it changes about interpretation.</p><div class="reader-scores">${principles.map(principle => score(scores.get(`score-${p.id}-${principle.toLowerCase()}`))).join('')}</div></article>`;
  }
  $('reader-policy').innerHTML = data.policies.map(p => `<option value="${p.id}">${esc(short[p.id])}</option>`).join('');
  $('reader-policy').value = String(selected);
  $('reader-policy').addEventListener('change', event => {
    selected = Number(event.target.value);
    render();
    window.REVIEW_NAV.context(selected);
  });
  $('score-reader').addEventListener('toggle', event => {
    if (event.target.matches('.score-detail') && event.target.open) {
      window.REVIEW_NAV.context(selected, event.target.dataset.principle);
    }
  }, true);
  $('score-reader').addEventListener('click', event => {
    const button = event.target.closest('[data-reader-open]');
    if (!button) return;
    if (button.dataset.readerOpen === 'framework') {
      $('research-view').open = true;
      $('bolton').setAttribute('tabindex', '-1');
      $('bolton').focus({preventScroll:true});
      $('bolton').scrollIntoView({behavior:'smooth', block:'start'});
      return;
    }
    window.REVIEW_NAV.navigate({kind:button.dataset.readerOpen, id:button.dataset.recordId, policyId:selected, principle:button.closest('.score-detail').dataset.principle});
  });
  render();
})();
