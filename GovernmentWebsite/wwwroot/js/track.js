/* Track page: look up a request by reference code, show progress, edit details or withdraw it. */
(function () {
  'use strict';
  const { esc, $ } = Brgy;

  const result = $('#track-result');
  const input = $('#track-code');
  let current = null;

  // These rules are UI-level only (the API does not enforce them): once staff have decided, citizens can no longer edit.
  const canEdit = (d) => ['pending', 'docs'].includes(Brgy.status(d.status).key);
  const canWithdraw = (d) => Brgy.status(d.status).key !== 'approved';

  function skeleton() {
    result.innerHTML = '<div class="skeleton h-72"></div>';
  }

  function notFound(code) {
    result.innerHTML = `
      <div class="card p-8 text-center">
        <span class="material-symbols-outlined text-[32px] text-slate-300" aria-hidden="true">search_off</span>
        <h2 class="mt-2 text-base font-bold text-slate-900">No request found</h2>
        <p class="mx-auto mt-1 max-w-md text-sm text-slate-500">We have no record for <span class="ref-code text-slate-700">${esc(code)}</span>. Check the code for typos. It looks like GOV-20261120-ABC123. A request that was withdrawn is no longer available.</p>
      </div>`;
  }

  function render(d) {
    current = d;
    const s = Brgy.status(d.status);
    const title = Brgy.serviceTitle(d.formType);
    const def = Brgy.serviceByFormType(d.formType);
    const staffNote = d.reviewNotes
      ? `<div class="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><span class="font-semibold">Note from barangay staff:</span> ${esc(d.reviewNotes)}</div>`
      : '';
    const docsHint = s.key === 'docs'
      ? '<div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Staff need more information. Please update your details or visit the Barangay Hall with the documents they asked for.</div>'
      : '';
    const approvedHint = s.key === 'approved'
      ? `<div class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Approved. ${d.formType === 'DigitalId' ? 'Your Digital ID is now available on the Digital ID page.' : 'Claim it at the Barangay Hall and bring a valid ID.'}</div>`
      : '';

    const actions = [];
    if (s.key === 'approved') {
      actions.push(`<button type="button" class="btn btn-outline" id="act-qr"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">qr_code</span>Claim QR</button>`);
      if (d.formType === 'DigitalId') actions.push(`<a class="btn btn-primary" href="${Brgy.url('digital-id')}">Open Digital ID</a>`);
    }
    if (canEdit(d)) actions.push(`<button type="button" class="btn btn-outline" id="act-edit"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>Edit details</button>`);
    if (!Brgy.store.requests.has(d.referenceCode)) actions.push(`<button type="button" class="btn btn-ghost" id="act-save"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">bookmark_add</span>Add to my dashboard</button>`);
    if (canWithdraw(d)) actions.push(`<button type="button" class="btn btn-danger-outline sm:ml-auto" id="act-withdraw"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>Withdraw request</button>`);

    const updated = d.updatedAt ? `<span>Updated ${esc(Brgy.fmtDateTime(d.updatedAt))}</span>` : '';

    result.innerHTML = `
      <article class="card card-pad">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="ref-code rounded bg-slate-200/60 px-2 py-0.5 text-xs text-slate-700">${esc(d.referenceCode)}</span>
            ${Brgy.statusChip(d.status)}
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="act-copy"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">content_copy</span>Copy code</button>
        </div>
        <h2 class="mt-4 text-xl font-bold tracking-tight text-slate-900">${esc(title)}</h2>
        <p class="mt-1 flex flex-wrap gap-x-4 text-xs text-slate-400"><span>Submitted ${esc(Brgy.fmtDateTime(d.submittedAt))}</span>${updated}</p>
        <div class="mt-6 border-t border-slate-100 pt-5">${Brgy.stepperHtml(d.status)}</div>
        ${staffNote}${docsHint}${approvedHint}

        <h3 class="mt-8 text-xs font-semibold uppercase tracking-wider text-slate-500">Applicant</h3>
        <dl class="mt-2">
          ${Brgy.row('Name', d.applicantFullName)}
          ${Brgy.row('Email', d.email)}
          ${Brgy.row('Mobile', d.contactNumber)}
        </dl>
        <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">${esc(def ? 'Request details' : 'Details')}</h3>
        <dl class="mt-2">${Brgy.fieldRowsHtml(d.formType, d.fields)}</dl>

        ${actions.length ? `<div class="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">${actions.join('')}</div>` : ''}
      </article>`;

    $('#act-copy').addEventListener('click', () => Brgy.copy(d.referenceCode));
    const on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };
    on('#act-qr', () => Brgy.showQrDialog({ title: 'Claim code', subtitle: title + ' · show this at the Barangay Hall', code: d.referenceCode, value: d.referenceCode }));
    on('#act-edit', openEdit);
    on('#act-save', () => { Brgy.store.requests.add(d.referenceCode, d.formType, d.submittedAt); Brgy.toast('Added to your dashboard', 'emerald'); render(current); });
    on('#act-withdraw', withdraw);
  }

  async function lookup(rawCode) {
    const code = Brgy.normalizeCode(rawCode);
    if (!code) { input.focus(); return; }
    input.value = code;
    skeleton();
    const res = await Brgy.api.get(code);
    history.replaceState(null, '', Brgy.url('track/' + encodeURIComponent(code)));
    if (res.ok) render(res.data);
    else if (res.status === 404) { current = null; notFound(code); }
    else result.innerHTML = Brgy.alertHtml('error', res.error);
  }

  /* ---------- edit ---------- */
  const dlg = $('#edit-dialog');
  const editForm = $('#edit-form');
  let editDef = null;

  function openEdit() {
    const d = current;
    const def = Brgy.serviceByFormType(d.formType);
    editDef = def || Brgy.forms.definitionFromFields(d.fields);
    $('#edit-ref').textContent = d.referenceCode;
    $('#edit-fields').innerHTML = Brgy.forms.render(
      editDef,
      { fullName: d.applicantFullName, email: d.email, contactNumber: d.contactNumber || '', address: (d.fields || {}).address || '', fields: d.fields || {} },
      'e-'
    );
    $('#edit-alert').innerHTML = '';
    Brgy.dialog.open(dlg);
  }

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editForm.reportValidity()) return;
    const payload = Brgy.forms.collect(editForm, editDef);
    // Keep any saved fields this form does not know about (the API replaces the whole Fields object).
    const known = Brgy.forms.knownFieldNames(editDef);
    Object.entries(current.fields || {}).forEach(([k, v]) => { if (!known.has(k) && !(k in payload.fields)) payload.fields[k] = v; });

    const btn = $('#edit-save');
    Brgy.setBusy(btn, true, 'Saving…');
    const res = await Brgy.api.update(current.referenceCode, payload);
    Brgy.setBusy(btn, false);
    if (!res.ok) { $('#edit-alert').innerHTML = Brgy.alertHtml('error', res.error); return; }
    Brgy.dialog.close(dlg);
    Brgy.toast('Changes saved', 'emerald');
    render(res.data);
  });

  /* ---------- withdraw ---------- */
  async function withdraw() {
    const d = current;
    const ok = await Brgy.confirm({
      title: 'Withdraw this request?',
      message: `Request ${d.referenceCode} will be permanently deleted and cannot be recovered. You can file a new request at any time.`,
      confirmLabel: 'Withdraw request',
      tone: 'danger'
    });
    if (!ok) return;
    const res = await Brgy.api.remove(d.referenceCode);
    if (!res.ok) { Brgy.toast(res.error, 'rose'); return; }
    Brgy.store.requests.remove(d.referenceCode);
    current = null;
    result.innerHTML = `
      <div class="card p-8 text-center">
        <span class="material-symbols-outlined text-[32px] text-emerald-500" aria-hidden="true">task_alt</span>
        <h2 class="mt-2 text-base font-bold text-slate-900">Request withdrawn</h2>
        <p class="mx-auto mt-1 max-w-md text-sm text-slate-500"><span class="ref-code text-slate-700">${esc(d.referenceCode)}</span> was removed.</p>
        <a href="${Brgy.url('')}#services-catalog" class="btn btn-primary mt-5">Browse services</a>
      </div>`;
  }

  $('#track-form').addEventListener('submit', (e) => { e.preventDefault(); lookup(input.value); });
  if (input.value.trim()) lookup(input.value);
})();
