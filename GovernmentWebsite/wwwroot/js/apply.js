/* Application page: renders the service form, submits it, and shows the reference code. */
(function () {
  'use strict';
  const { esc, $ } = Brgy;

  const form = $('#apply-form');
  const def = Brgy.serviceBySlug(form.dataset.slug);
  if (!def) return;

  const profile = Brgy.store.profile.get() || {};
  $('#form-fields').innerHTML = Brgy.forms.render(def, profile);
  if (profile.fullName) $('#remember').checked = true; // they already chose to keep a profile on this device

  function showSuccess(data) {
    const card = $('#apply-success');
    const code = data.referenceCode;
    card.innerHTML = `
      <div class="text-center">
        <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <span class="material-symbols-outlined icon-fill text-[32px]" aria-hidden="true">check_circle</span>
        </span>
        <h2 class="mt-4 text-2xl font-bold tracking-tight text-slate-900">Request submitted</h2>
        <p class="mx-auto mt-1 max-w-md text-sm text-slate-500">${esc(def.title)} for <strong class="text-slate-700">${esc(data.applicantFullName)}</strong> was received. Keep this reference code to track it.</p>
        <div class="mx-auto mt-6 max-w-md rounded-xl border border-slate-200 bg-slate-50 p-5">
          <span class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">Reference code</span>
          <span class="ref-code mt-1 block break-all text-xl text-slate-900" id="success-code">${esc(code)}</span>
          <div class="mt-3 flex items-center justify-center gap-3">
            ${Brgy.statusChip(data.status)}
            <button type="button" class="btn btn-outline btn-sm" id="copy-code"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">content_copy</span>Copy</button>
          </div>
        </div>
        <p class="mt-4 text-xs text-slate-400">Submitted ${esc(Brgy.fmtDateTime(data.submittedAt))}</p>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a class="btn btn-primary" href="${Brgy.url('track/' + encodeURIComponent(code))}">Track this request</a>
          <a class="btn btn-secondary" href="${Brgy.url('')}#services-catalog">File another request</a>
          <a class="btn btn-ghost" href="${Brgy.url('')}">Back to dashboard</a>
        </div>
      </div>`;
    $('#apply-card').classList.add('hidden');
    card.classList.remove('hidden');
    $('#copy-code').addEventListener('click', () => Brgy.copy(code));
    card.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const alertBox = $('#form-alert');
    alertBox.innerHTML = '';
    if (!form.reportValidity()) return;

    const btn = $('#submit-btn');
    Brgy.setBusy(btn, true, 'Submitting…');
    const payload = { formType: def.formType, ...Brgy.forms.collect(form, def) };
    const res = await Brgy.api.create(payload);
    Brgy.setBusy(btn, false);

    if (!res.ok) {
      alertBox.innerHTML = Brgy.alertHtml('error', res.error);
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    Brgy.store.requests.add(res.data.referenceCode, def.formType, res.data.submittedAt);
    if ($('#remember').checked) {
      Brgy.store.profile.set({
        fullName: payload.applicantFullName,
        email: payload.email,
        contactNumber: payload.contactNumber || '',
        address: payload.fields.address || ''
      });
    }
    showSuccess(res.data);
  });
})();
