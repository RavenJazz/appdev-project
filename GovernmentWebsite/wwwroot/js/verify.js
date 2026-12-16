/* Public QR verification page: confirms a Digital ID reference code is real and approved. Shows minimal details only. */
(function () {
  'use strict';
  const { esc, $ } = Brgy;
  const out = $('#verify-result');
  const input = $('#verify-code');

  function card(tone, icon, title, body) {
    const styles = {
      emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      amber: 'border-amber-200 bg-amber-50 text-amber-700',
      rose: 'border-rose-200 bg-rose-50 text-rose-700'
    };
    out.innerHTML = `
      <div class="card overflow-hidden">
        <div class="flex items-center gap-3 border-b px-6 py-4 ${styles[tone]}">
          <span class="material-symbols-outlined icon-fill text-[28px]" aria-hidden="true">${icon}</span>
          <h2 class="font-display text-base font-bold">${esc(title)}</h2>
        </div>
        <div class="p-6">${body}</div>
      </div>`;
  }

  async function verify(raw) {
    const code = Brgy.normalizeCode(raw);
    if (!code) { input.focus(); return; }
    input.value = code;
    out.innerHTML = '<div class="skeleton h-40"></div>';
    const res = await Brgy.api.get(code);
    history.replaceState(null, '', Brgy.url('verify/' + encodeURIComponent(code)));

    if (res.status === 404) return card('rose', 'cancel', 'No matching ID found', '<p class="text-sm text-slate-600">This reference code is not in the barangay records. Treat this ID as <strong>not verified</strong>.</p>');
    if (!res.ok) return card('amber', 'error', 'Could not verify right now', `<p class="text-sm text-slate-600">${esc(res.error)}</p>`);

    const d = res.data;
    const s = Brgy.status(d.status);
    if (d.formType !== 'DigitalId') return card('rose', 'cancel', 'Not a Digital ID', '<p class="text-sm text-slate-600">This reference code belongs to a different kind of request.</p>');
    if (s.key !== 'approved') return card('amber', 'warning', 'ID not active', `<p class="text-sm text-slate-600">The ID exists but its status is <strong>${esc(s.label)}</strong>, so it is not valid for identification.</p>`);

    card('emerald', 'verified', 'Valid Barangay Digital ID', `
      <dl>
        ${Brgy.row('Name', d.applicantFullName)}
        ${Brgy.row('Barangay', 'Barangay ' + (Brgy.barangay.name || ''))}
        ${Brgy.row('Issued', Brgy.fmtDate(d.updatedAt || d.submittedAt))}
        ${Brgy.row('Reference', d.referenceCode)}
      </dl>
      <p class="mt-3 text-xs text-slate-400">Compare the name with the person's photo ID.</p>`);
  }

  $('#verify-form').addEventListener('submit', (e) => { e.preventDefault(); verify(input.value); });
  if (input.value.trim()) verify(input.value);
})();
