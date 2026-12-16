/* Dashboard: hero greeting, request tracker, stats, Digital ID panel and catalog filter. */
(function () {
  'use strict';
  const { esc, $, $$ } = Brgy;

  /* ---------- catalog filter ---------- */
  const pills = $$('[data-filter]');
  pills.forEach((pill) =>
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
      const wanted = pill.dataset.filter;
      $$('#catalog-grid [data-category]').forEach((card) => {
        card.classList.toggle('hidden', Boolean(wanted) && card.dataset.category !== wanted);
      });
    })
  );

  /* ---------- hero ---------- */
  function renderHero(items) {
    const profile = Brgy.store.profile.get();
    const idDetail = items.find((i) => i.formType === 'DigitalId' && Brgy.status(i.status).key === 'approved');
    const title = $('#hero-title');
    const sub = $('#hero-sub');
    const badge = $('#hero-badge');
    const dot = $('#hero-dot');

    if (profile && profile.fullName) {
      title.textContent = `Mabuhay, ${profile.fullName}`;
      sub.textContent = profile.address
        ? `${profile.address} · Resident profile saved on this device.`
        : 'Resident profile saved on this device.';
    } else {
      title.textContent = 'Mabuhay!';
      sub.textContent = 'Request barangay documents, file reports and track every request online, without the long lines at the Barangay Hall.';
    }

    if (idDetail) {
      badge.textContent = `Digital ID active · ${idDetail.referenceCode}`;
      dot.className = 'h-2 w-2 rounded-full bg-emerald-500';
    } else {
      badge.textContent = profile && profile.fullName ? 'Resident profile' : 'Welcome to e-Barangay';
      dot.className = 'h-2 w-2 rounded-full bg-slate-400';
    }
  }

  /* ---------- stats ---------- */
  function renderStats(items) {
    const active = items.filter((i) => !Brgy.status(i.status).final);
    const approved = items.filter((i) => Brgy.status(i.status).key === 'approved').length;
    $('#stat-active').textContent = String(active.length);
    const note = $('#stat-active-note');
    note.classList.toggle('hidden', approved === 0);
    note.textContent = `${approved} approved`;

    const ids = items.filter((i) => i.formType === 'DigitalId');
    const idEl = $('#stat-id');
    if (ids.some((i) => Brgy.status(i.status).key === 'approved')) {
      idEl.className = 'mt-1 flex items-center gap-1 font-display text-sm font-semibold text-emerald-700';
      idEl.innerHTML = '<span class="material-symbols-outlined text-[16px] text-emerald-600" aria-hidden="true">check_circle</span>Active';
    } else if (ids.length) {
      idEl.className = 'mt-1 flex items-center gap-1 font-display text-sm font-semibold text-amber-700';
      idEl.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">hourglass_top</span>Application in progress';
    } else {
      idEl.className = 'mt-1 flex items-center gap-1 font-display text-sm font-semibold text-slate-500';
      idEl.textContent = 'Not yet applied';
    }

    const pets = items.filter((i) => i.formType === 'PetRegistration');
    $('#stat-pets').textContent = String(pets.length);
    const names = pets.map((p) => (p.fields || {}).petName).filter(Boolean);
    $('#stat-pets-note').textContent = names.slice(0, 2).join(', ');

    $('#stat-reports').textContent = String(items.filter((i) => i.formType === 'Blotter' || i.formType === 'Complaint').length);
  }

  /* ---------- tracker ---------- */
  function requestCard(item) {
    const title = Brgy.serviceTitle(item.formType);
    const sub = Brgy.requestSubtitle(item);
    const isApproved = Brgy.status(item.status).key === 'approved';
    const note = item.reviewNotes
      ? `<p class="mt-0.5 text-xs text-slate-500">Staff note: <strong class="font-medium text-slate-700">${esc(item.reviewNotes)}</strong></p>`
      : '';
    const claim = isApproved
      ? `<button type="button" class="btn btn-outline btn-sm" data-claim="${esc(item.referenceCode)}" data-title="${esc(title)}"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">qr_code</span>Claim QR</button>`
      : '';
    return `
      <article class="rounded-xl border border-slate-200/70 bg-slate-50/40 p-5 transition hover:bg-white hover:shadow-sm">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="ref-code rounded bg-slate-200/60 px-2 py-0.5 text-xs text-slate-700">${esc(item.referenceCode)}</span>
            ${Brgy.statusChip(item.status)}
          </div>
          <span class="text-xs text-slate-400">${esc(Brgy.fmtDateTime(item.submittedAt))}</span>
        </div>
        <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div class="min-w-0">
            <h3 class="font-display text-sm font-semibold text-slate-900">${esc(title)}${sub ? ` <span class="font-normal text-slate-500">(${esc(sub)})</span>` : ''}</h3>
            ${note}
          </div>
          <div class="flex shrink-0 items-center gap-2">
            ${claim}
            <a class="btn btn-outline btn-sm" href="${Brgy.url('track/' + encodeURIComponent(item.referenceCode))}">View details</a>
          </div>
        </div>
        <div class="mt-4 border-t border-slate-100 pt-4">${Brgy.stepperHtml(item.status)}</div>
      </article>`;
  }

  function compactRow(item) {
    return `
      <div class="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/30 px-4 py-3 text-xs text-slate-500">
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span class="ref-code text-[11px] text-slate-400">${esc(item.referenceCode)}</span>
          <span class="font-medium text-slate-700">${esc(Brgy.serviceTitle(item.formType))}</span>
          ${Brgy.statusChip(item.status)}
        </div>
        <a class="shrink-0 text-slate-600 underline hover:text-slate-900" href="${Brgy.url('track/' + encodeURIComponent(item.referenceCode))}">View</a>
      </div>`;
  }

  function renderTracker(state) {
    const list = $('#tracker-list');
    if (state.error) {
      list.innerHTML = Brgy.alertHtml('warn', state.error);
      return;
    }
    if (!state.items.length) {
      list.innerHTML = `
        <div class="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center">
          <span class="material-symbols-outlined text-[32px] text-slate-300" aria-hidden="true">inbox</span>
          <h3 class="mt-2 font-display text-sm font-semibold text-slate-900">No requests on this device yet</h3>
          <p class="mx-auto mt-1 max-w-sm text-sm text-slate-500">Requests you submit here appear with their live status. Submitted from another device? Use the reference code to track it.</p>
          <div class="mt-4 flex flex-wrap justify-center gap-2">
            <a href="#services-catalog" class="btn btn-primary btn-sm">Browse services</a>
            <a href="${Brgy.url('track')}" class="btn btn-outline btn-sm">Track by code</a>
          </div>
        </div>`;
      return;
    }
    const full = state.items.slice(0, 3).map(requestCard).join('');
    const rest = state.items.slice(3, 13).map(compactRow).join('');
    const warn = state.unreachable
      ? Brgy.alertHtml('warn', `${state.unreachable} request(s) could not be refreshed right now. Showing the rest.`)
      : '';
    list.innerHTML = warn + full + rest;
  }

  /* ---------- Digital ID panel ---------- */
  function renderIdPanel(items) {
    const panel = $('#id-panel');
    const idItems = items.filter((i) => i.formType === 'DigitalId');
    const approved = idItems.find((i) => Brgy.status(i.status).key === 'approved');
    if (approved) {
      panel.innerHTML = `${Brgy.idCardHtml(approved)}
        <a href="${Brgy.url('digital-id')}" class="btn btn-outline mt-3 w-full">Open my Digital ID</a>`;
      return;
    }
    const pending = idItems[0];
    const body = pending
      ? `<p class="mt-3 text-sm text-slate-300">Your application is <strong class="text-white">${esc(Brgy.status(pending.status).label.toLowerCase())}</strong>. Your ID appears here once it is approved.</p>
         <a href="${Brgy.url('track/' + encodeURIComponent(pending.referenceCode))}" class="btn mt-4 w-full bg-white text-slate-900 hover:bg-slate-100">Track application</a>`
      : `<p class="mt-3 text-sm text-slate-300">Get a digital resident ID with a QR code that barangay staff and offices can verify.</p>
         <a href="${Brgy.url('apply/digital-id')}" class="btn mt-4 w-full bg-white text-slate-900 hover:bg-slate-100">Apply for Digital ID</a>`;
    panel.innerHTML = `
      <div class="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-800 p-6 text-white shadow-sm">
        <div class="flex items-start justify-between">
          <div>
            <span class="block font-mono text-[10px] uppercase tracking-widest text-slate-400">Republic of the Philippines</span>
            <span class="font-display text-sm font-semibold text-white">Barangay ${esc(Brgy.barangay.name)}</span>
            <span class="mt-0.5 block text-[11px] text-slate-400">Resident Digital Credential</span>
          </div>
          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">badge</span></div>
        </div>
        ${body}
      </div>`;
  }

  /* ---------- load ---------- */
  let loading = 0;
  async function refresh() {
    const token = ++loading;
    const { items, unreachable } = await Brgy.loadMine();
    if (token !== loading) return; // a newer refresh is running
    const error = unreachable && !items.length ? 'We could not reach the server to refresh your requests. Please try again shortly.' : null;
    renderHero(items);
    renderStats(items);
    renderTracker({ items, unreachable, error });
    renderIdPanel(items);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-claim]');
    if (!btn) return;
    Brgy.showQrDialog({
      title: 'Claim code',
      subtitle: btn.dataset.title + ' · show this at the Barangay Hall',
      code: btn.dataset.claim,
      value: btn.dataset.claim
    });
  });

  document.addEventListener('brgy:profile', refresh);
  document.addEventListener('brgy:requests', refresh);
  refresh();
})();
