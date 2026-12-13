/* Staff console: list, filter, review (status + notes) and delete citizen submissions. */
(function () {
  'use strict';
  const { esc, $ } = Brgy;

  let all = [];
  let statusKey = ''; // '' = all, otherwise a Brgy.status key such as 'pending'
  let reviewing = null;

  const TILES = [
    { key: '', label: 'Total' },
    { key: 'pending', label: 'Pending review' },
    { key: 'review', label: 'Under review' },
    { key: 'docs', label: 'Documents needed' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' }
  ];

  /* ---------- filters ---------- */
  const typeSel = $('#type-filter');
  Brgy.catalog.forEach((s) => typeSel.insertAdjacentHTML('beforeend', `<option value="${esc(s.formType)}">${esc(s.title)}</option>`));
  const statusSel = $('#status-filter');
  Brgy.STATUS_OPTIONS.forEach((s) => statusSel.insertAdjacentHTML('beforeend', `<option value="${esc(s)}">${esc(s)}</option>`));
  const reviewSel = $('#review-status');
  Brgy.STATUS_OPTIONS.forEach((s) => reviewSel.insertAdjacentHTML('beforeend', `<option value="${esc(s)}">${esc(s)}</option>`));

  function renderTiles() {
    $('#stat-tiles').innerHTML = TILES.map((t) => {
      const n = t.key ? all.filter((i) => Brgy.status(i.status).key === t.key).length : all.length;
      const on = statusKey === t.key;
      return `<button type="button" data-tile="${t.key}" aria-pressed="${on}" class="rounded-xl border p-4 text-left transition ${on ? 'border-brand bg-brand text-white' : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-lift'}">
        <span class="block text-xs font-medium ${on ? 'text-slate-300' : 'text-slate-400'}">${esc(t.label)}</span>
        <span class="mt-1 block font-display text-2xl font-bold">${n}</span></button>`;
    }).join('');
  }

  function filtered() {
    const q = $('#search').value.trim().toLowerCase();
    const type = typeSel.value;
    const status = statusSel.value;
    return all.filter((i) => {
      if (statusKey && Brgy.status(i.status).key !== statusKey) return false;
      if (status && i.status !== status) return false;
      if (type && i.formType !== type) return false;
      if (!q) return true;
      return [i.referenceCode, i.applicantFullName, i.email, Brgy.serviceTitle(i.formType)].some((v) => String(v || '').toLowerCase().includes(q));
    });
  }

  function renderRows() {
    const rows = filtered();
    $('#count').textContent = String(rows.length);
    const tbody = $('#rows');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-10 text-center text-slate-400">${all.length ? 'No submissions match your filters.' : 'No submissions yet.'}</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map((i) => {
      const sub = Brgy.requestSubtitle(i);
      return `<tr class="hover:bg-slate-50/60">
        <td class="px-4 py-3 align-top"><span class="ref-code text-xs text-slate-700">${esc(i.referenceCode)}</span></td>
        <td class="px-4 py-3 align-top"><div class="font-medium text-slate-900">${esc(Brgy.serviceTitle(i.formType))}</div>${sub ? `<div class="text-xs text-slate-500">${esc(sub)}</div>` : ''}</td>
        <td class="px-4 py-3 align-top"><div class="text-slate-900">${esc(i.applicantFullName)}</div><div class="text-xs text-slate-500">${esc(i.email)}</div></td>
        <td class="px-4 py-3 align-top">${Brgy.statusChip(i.status)}${i.reviewNotes ? '<div class="mt-1 text-[11px] text-slate-400">Has note</div>' : ''}</td>
        <td class="hidden px-4 py-3 align-top text-xs text-slate-500 lg:table-cell">${esc(Brgy.fmtDateTime(i.submittedAt))}</td>
        <td class="px-4 py-3 text-right align-top"><button type="button" class="btn btn-outline btn-sm" data-review="${esc(i.referenceCode)}">Review</button></td>
      </tr>`;
    }).join('');
  }

  function render() { renderTiles(); renderRows(); }

  async function load() {
    $('#rows').innerHTML = '<tr><td colspan="6" class="px-4 py-10 text-center text-slate-400">Loading submissions…</td></tr>';
    const res = await Brgy.api.list();
    if (!res.ok) {
      $('#rows').innerHTML = `<tr><td colspan="6" class="px-4 py-10 text-center text-rose-700">${esc(res.error)}</td></tr>`;
      return;
    }
    all = res.data || [];
    render();
  }

  /* ---------- review dialog ---------- */
  const dlg = $('#review-dialog');

  function openReview(code) {
    const d = all.find((i) => i.referenceCode === code);
    if (!d) return;
    reviewing = d;
    $('#review-ref').textContent = d.referenceCode;
    $('#review-chip').innerHTML = Brgy.statusChip(d.status);
    $('#review-details').innerHTML = `
      <div class="rounded-xl bg-slate-50/70 px-4">
        <h3 class="pt-3 text-sm font-bold text-slate-900">${esc(Brgy.serviceTitle(d.formType))}</h3>
        <dl>
          ${Brgy.row('Applicant', d.applicantFullName)}
          ${Brgy.row('Email', d.email)}
          ${Brgy.row('Mobile', d.contactNumber)}
          ${Brgy.row('Submitted', Brgy.fmtDateTime(d.submittedAt))}
          ${d.updatedAt ? Brgy.row('Last updated', Brgy.fmtDateTime(d.updatedAt)) : ''}
          ${Brgy.fieldRowsHtml(d.formType, d.fields)}
        </dl>
      </div>`;
    const known = Brgy.STATUS_OPTIONS.includes(d.status);
    reviewSel.value = known ? d.status : Brgy.STATUS_OPTIONS[0];
    $('#review-notes').value = d.reviewNotes || '';
    $('#review-alert').innerHTML = '';
    Brgy.dialog.open(dlg);
  }

  $('#review-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#review-save');
    Brgy.setBusy(btn, true, 'Saving…');
    const res = await Brgy.api.setStatus(reviewing.referenceCode, { status: reviewSel.value, reviewNotes: $('#review-notes').value.trim() || null });
    Brgy.setBusy(btn, false);
    if (!res.ok) { $('#review-alert').innerHTML = Brgy.alertHtml('error', res.error); return; }
    all = all.map((i) => (i.referenceCode === res.data.referenceCode ? res.data : i));
    Brgy.dialog.close(dlg);
    Brgy.toast('Decision saved', 'emerald');
    render();
  });

  $('#review-delete').addEventListener('click', async () => {
    const code = reviewing.referenceCode;
    const ok = await Brgy.confirm({
      title: 'Delete this record?',
      message: `Submission ${code} will be permanently deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      tone: 'danger'
    });
    if (!ok) return;
    const res = await Brgy.api.remove(code);
    if (!res.ok) { $('#review-alert').innerHTML = Brgy.alertHtml('error', res.error); return; }
    all = all.filter((i) => i.referenceCode !== code);
    Brgy.dialog.close(dlg);
    Brgy.toast('Record deleted');
    render();
  });

  /* ---------- wiring ---------- */
  document.addEventListener('click', (e) => {
    const review = e.target.closest('[data-review]');
    if (review) return openReview(review.dataset.review);
    const tile = e.target.closest('[data-tile]');
    if (tile) { statusKey = tile.dataset.tile; render(); }
  });
  ['input', 'change'].forEach((ev) => {
    $('#search').addEventListener(ev, renderRows);
    typeSel.addEventListener(ev, renderRows);
    statusSel.addEventListener(ev, renderRows);
  });
  $('#refresh-btn').addEventListener('click', load);
  load();
})();
