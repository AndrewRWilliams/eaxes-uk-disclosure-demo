'use strict';
(() => {
  const read = id => JSON.parse(document.getElementById(id).textContent);
  const audit = read('score-status');
  const corrections = read('presentation-corrections');
  const rows = new Map(audit.rows.map(row => [`${row.policy_id}:${row.principle}`, row]));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function row(policy, principle) { return rows.get(`${policy}:${principle}`); }
  function value(policy, principle) {
    const s = row(policy, principle);
    return s.classification === 'not_scored' ? 'Not scored' : `${esc(s.stored_value)}<span class="score-denominator"> / 100</span>`;
  }
  function notice(policy, principle) {
    const s = row(policy, principle);
    if (s.classification === 'not_scored') return '<span class="score-source-note">No weighted assessment recorded. The archive does not establish why.</span>';
    if (s.source_quality === 'requires_reconciliation') return '<span class="score-source-note">Source scoring issue: recorded answers and awarded points conflict. This numerical score requires reconciliation.</span>';
    return '';
  }
  function detail(policy, principle) {
    const s = row(policy, principle), e = s.flagged_evaluations[0];
    return `<details class="score-audit"><summary>Archived value and source-status details</summary><p>Archived numeric value: <b>${esc(s.stored_value)}</b>. ${s.classification === 'not_scored' ? 'Retained as provenance, not displayed as a substantive 0/100 rating. No explicit N/A reason is established.' : 'Original value retained; no replacement score is calculated.'}</p><p>${s.active_variables} positive-weight parent variables; ${s.evaluations} evaluations across ${s.criterion_blocks} criterion blocks. Parent weights: ${esc(Object.entries(s.variable_weights).map(([k,v]) => `${k}: ${v}`).join('; '))}.</p><p>Applicability flags retained: ${s.applies_true} true, ${s.applies_false} false. These flags alone do not determine whether an aggregate was assessed.</p>${e ? `<h4>Example from this policy’s pinned 2025 record</h4><p>Scored question: ${esc(e.question_id)}. Referenced answers: <b>${esc(e.answers.join('; '))}</b>.</p><p><b>Recorded rule:</b> <code>${esc(e.rule)}</code></p><p>Recorded pass: ${esc(e.passed)}; awarded evaluation points: ${esc(e.evaluation_score)}. Subvariable weight: ${esc(e.subvariable_weight)}; parent weight: ${esc(e.parent_variable_weight)}.</p><p>The record awards positive points for a Recommended/Required condition while a referenced answer says “Neither recommended nor required”. This source-output contradiction needs reconciliation; it does not establish how the backend was implemented or describe the current website.</p><button class="study-link" data-open-criterion="${esc(e.criterion_id)}" data-criterion-policy="${s.policy_id}">Inspect the actual stored answer, rule and points</button>` : ''}<p><a href="review/score-status.json">All 36 derived audit rows</a> · <a href="policy-facts.json">Unchanged original policy records</a></p></details>`;
  }
  function apply(data) {
    const view = {...data};
    for (const c of corrections.corrections) {
      if (view[c.collection] === data[c.collection]) view[c.collection] = [...data[c.collection]];
      const index = view[c.collection].findIndex(item => item[c.id_field] === c.id);
      if (index < 0) throw Error(`Unresolved presentation correction: ${c.collection}/${c.id}`);
      view[c.collection][index] = {...view[c.collection][index], ...c.fields, presentation_notice:c.notice};
    }
    return view;
  }
  function superseded(item) {
    return item.presentation_notice ? `<p class="source-correction"><b>Interpretation corrected:</b> ${esc(item.presentation_notice)} <a href="review/presentation-corrections.json">Correction record</a>; frozen appraisals remain historical source records.</p>` : '';
  }
  window.SCORE_STATUS = {row, value, notice, detail, apply, superseded};
})();
