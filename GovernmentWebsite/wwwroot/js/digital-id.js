/* Digital ID page: shows the resident's approved ID card, or the application status / apply call-to-action. */
(function () {
  'use strict';
  const { esc, $ } = Brgy;
  const view = $('#id-view');

  function benefits() {
    return `
      <ul class="mt-4 space-y-2 text-sm text-slate-600">
        <li class="flex gap-2"><span class="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">check_circle</span>Prove you are a resident when requesting barangay documents</li>
        <li class="flex gap-2"><span class="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">check_circle</span>QR code that staff and partner offices can verify online</li>
        <li class="flex gap-2"><span class="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">check_circle</span>Always on your phone, with no card to lose</li>
      </ul>`;
  }

  function showApproved(d) {
    view.innerHTML = `
      <div class="grid items-start gap-8 md:grid-cols-2">
        <div>${Brgy.idCardHtml(d, { large: true })}</div>
        <div class="card space-y-4 p-6">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-500">ID details</h2>
          <dl>
            ${Brgy.row('Name', d.applicantFullName)}
            ${Brgy.row('Date of birth', Brgy.fmtDate((d.fields || {}).birthDate))}
            ${Brgy.row('Address', (d.fields || {}).address)}
            ${Brgy.row('Issued', Brgy.fmtDate(d.updatedAt || d.submittedAt))}
          </dl>
          <div class="flex flex-col gap-2 sm:flex-row">
            <a class="btn btn-outline flex-1" href="${Brgy.url('verify/' + encodeURIComponent(d.referenceCode))}">Open verification page</a>
            <button type="button" class="btn btn-secondary flex-1" id="copy-verify">Copy verify link</button>
          </div>
          <p class="text-xs text-slate-400">Tip: screenshot your ID so it is available offline.</p>
        </div>
      </div>`;
    $('#copy-verify').addEventListener('click', () => Brgy.copy(Brgy.absoluteUrl('verify/' + d.referenceCode)));
  }

  function showPending(d) {
    const s = Brgy.status(d.status);
    const rejected = s.key === 'rejected';
    view.innerHTML = `
      <div class="card card-pad">
        <div class="flex flex-wrap items-center gap-2"><span class="ref-code rounded bg-slate-200/60 px-2 py-0.5 text-xs text-slate-700">${esc(d.referenceCode)}</span>${Brgy.statusChip(d.status)}</div>
        <h2 class="mt-4 text-lg font-bold text-slate-900">${rejected ? 'Your Digital ID application was not approved' : 'Your Digital ID application is in progress'}</h2>
        <p class="mt-1 text-sm text-slate-500">${d.reviewNotes ? 'Note from staff: ' + esc(d.reviewNotes) : 'Your ID will appear here as soon as barangay staff approve it.'}</p>
        <div class="mt-5 border-t border-slate-100 pt-5">${Brgy.stepperHtml(d.status)}</div>
        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
          <a class="btn btn-primary" href="${Brgy.url('track/' + encodeURIComponent(d.referenceCode))}">View application</a>
          ${rejected ? `<a class="btn btn-secondary" href="${Brgy.url('apply/digital-id')}">Apply again</a>` : ''}
        </div>
      </div>`;
  }

  function showApply() {
    view.innerHTML = `
      <div class="grid items-center gap-8 md:grid-cols-2">
        <div class="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-800 p-6 text-white shadow-sm">
          <span class="block font-mono text-[10px] uppercase tracking-widest text-slate-400">Republic of the Philippines</span>
          <span class="font-display text-sm font-semibold">Barangay ${esc(Brgy.barangay.name)}</span>
          <span class="mt-0.5 block text-[11px] text-slate-400">Resident Digital Credential</span>
          <div class="mt-8 flex items-center gap-4 opacity-60">
            <div class="h-24 w-20 rounded-lg bg-white/10 ring-1 ring-white/20"></div>
            <div class="space-y-2"><div class="h-3 w-32 rounded bg-white/20"></div><div class="h-2.5 w-24 rounded bg-white/10"></div><div class="h-2.5 w-20 rounded bg-white/10"></div></div>
          </div>
        </div>
        <div class="card p-6 sm:p-8">
          <h2 class="text-lg font-bold text-slate-900">You don't have a Digital ID yet</h2>
          <p class="mt-1 text-sm text-slate-500">Apply online. Photo and signature are captured at the Barangay Hall when you claim it.</p>
          ${benefits()}
          <a class="btn btn-primary mt-6 w-full sm:w-auto" href="${Brgy.url('apply/digital-id')}">Apply for Digital ID</a>
        </div>
      </div>`;
  }

  function showFor(items) {
    const ids = items.filter((i) => i.formType === 'DigitalId');
    const approved = ids.find((i) => Brgy.status(i.status).key === 'approved');
    if (approved) return showApproved(approved);
    const open = ids[0];
    if (open) return showPending(open);
    return showApply();
  }

  async function load() {
    const { items, unreachable } = await Brgy.loadMine();
    if (unreachable && !items.length) {
      view.innerHTML = Brgy.alertHtml('warn', 'We could not reach the server. Please try again shortly.');
      return;
    }
    showFor(items);
  }

  $('#id-lookup').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = Brgy.normalizeCode($('#id-code').value);
    if (!code) return;
    const res = await Brgy.api.get(code);
    if (!res.ok) { Brgy.toast(res.status === 404 ? 'No Digital ID request found for that code' : res.error, 'rose'); return; }
    if (res.data.formType !== 'DigitalId') { Brgy.toast('That reference code is not for a Digital ID', 'rose'); return; }
    Brgy.store.requests.add(res.data.referenceCode, res.data.formType, res.data.submittedAt);
    showFor([res.data]);
  });

  load();
})();
