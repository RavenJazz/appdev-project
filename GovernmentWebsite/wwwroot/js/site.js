/*
 * e-Barangay portal - shared front-end helpers.
 * Exposes a single global, `Brgy`, used by the page scripts (home.js, apply.js, track.js, ...).
 *
 * NOTE: Tailwind finds class names by scanning this file, so classes are always written out in full
 * (never built by string concatenation).
 */
(function () {
  'use strict';

  const Brgy = (window.Brgy = {});

  /* ------------------------------------------------------------------ data from the server */
  const dataEl = document.getElementById('brgy-data');
  const DATA = dataEl ? JSON.parse(dataEl.textContent) : { barangay: {}, catalog: [] };
  Brgy.barangay = DATA.barangay || {};
  Brgy.catalog = DATA.catalog || [];

  const ROOT = (document.querySelector('base')?.getAttribute('href') || '/').replace(/\/?$/, '/');
  Brgy.url = (path) => ROOT + String(path).replace(/^\//, '');
  Brgy.absoluteUrl = (path) => new URL(Brgy.url(path), window.location.origin).href;

  /* ------------------------------------------------------------------ small helpers */
  const esc = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  Brgy.esc = esc;
  Brgy.$ = (selector, root = document) => root.querySelector(selector);
  Brgy.$$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  Brgy.humanize = (key) =>
    String(key).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());

  const parseDateOnly = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : new Date(value));
  Brgy.fmtDate = (iso) =>
    iso ? parseDateOnly(iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
  Brgy.fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' }) : '');
  Brgy.fmtDateTime = (iso) => (iso ? `${Brgy.fmtDate(iso)} · ${Brgy.fmtTime(iso)}` : '');
  Brgy.fmtClock = (hhmm) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || '');
    if (!m) return hhmm || '';
    const d = new Date(2000, 0, 1, Number(m[1]), Number(m[2]));
    return d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
  };

  Brgy.firstName = (full) => String(full || '').trim().split(/\s+/)[0] || '';
  Brgy.initials = (full) => {
    const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  };

  Brgy.normalizeCode = (value) => String(value || '').trim().toUpperCase().replace(/\s+/g, '');

  /* ------------------------------------------------------------------ service catalog lookups */
  Brgy.serviceByFormType = (formType) =>
    Brgy.catalog.find((s) => s.formType.toLowerCase() === String(formType || '').toLowerCase()) || null;
  Brgy.serviceBySlug = (slug) => Brgy.catalog.find((s) => s.slug === slug) || null;
  Brgy.serviceTitle = (formType) => Brgy.serviceByFormType(formType)?.title || Brgy.humanize(formType || 'Request');

  // Short descriptor used in lists, e.g. the purpose, business name or pet name.
  Brgy.requestSubtitle = (detail) => {
    const def = Brgy.serviceByFormType(detail.formType);
    return def && def.summaryField ? (detail.fields || {})[def.summaryField] || '' : '';
  };

  function fieldMeta(def, key) {
    if (key === 'address') return { label: 'Home address', type: 'text' };
    if (def) {
      for (const section of def.sections) {
        const hit = section.fields.find((f) => f.name === key);
        if (hit) return { label: hit.label, type: hit.type };
      }
    }
    return { label: Brgy.humanize(key), type: 'text' };
  }

  function formatFieldValue(type, value) {
    if (type === 'date') return Brgy.fmtDate(value);
    if (type === 'time') return Brgy.fmtClock(value);
    return value;
  }

  Brgy.row = (label, value) =>
    value ? `<div class="detail-row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>` : '';

  // Renders the submitted form fields as <div class="detail-row"> rows, in the catalog's order.
  Brgy.fieldRowsHtml = (formType, fields) => {
    const def = Brgy.serviceByFormType(formType);
    const data = fields || {};
    const ordered = ['address'];
    if (def) def.sections.forEach((s) => s.fields.forEach((f) => ordered.push(f.name)));
    Object.keys(data).forEach((k) => { if (!ordered.includes(k)) ordered.push(k); });
    return ordered
      .filter((k) => data[k])
      .map((k) => {
        const meta = fieldMeta(def, k);
        return Brgy.row(meta.label, formatFieldValue(meta.type, data[k]));
      })
      .join('');
  };

  /* ------------------------------------------------------------------ status model */
  // Status strings are free text in the database; these are the ones the Staff console offers.
  const TONES = {
    emerald: { chip: 'chip-emerald', dot: 'bg-emerald-500', bar: 'bg-emerald-500', text: 'text-emerald-700', soft: 'bg-emerald-100 text-emerald-800' },
    amber: { chip: 'chip-amber', dot: 'bg-amber-500', bar: 'bg-amber-500', text: 'text-amber-700', soft: 'bg-amber-100 text-amber-800' },
    rose: { chip: 'chip-rose', dot: 'bg-rose-500', bar: 'bg-rose-500', text: 'text-rose-700', soft: 'bg-rose-100 text-rose-800' },
    sky: { chip: 'chip-sky', dot: 'bg-sky-500', bar: 'bg-sky-500', text: 'text-sky-700', soft: 'bg-sky-100 text-sky-800' },
    slate: { chip: 'chip-slate', dot: 'bg-slate-400', bar: 'bg-slate-400', text: 'text-slate-600', soft: 'bg-slate-100 text-slate-600' }
  };

  const STATUSES = {
    'submitted - pending review': { key: 'pending', label: 'Pending review', tone: 'amber', pulse: true, progress: 33 },
    'under review': { key: 'review', label: 'Under review', tone: 'amber', pulse: true, progress: 66 },
    'requires additional documents': { key: 'docs', label: 'Documents needed', tone: 'amber', pulse: false, progress: 50 },
    approved: { key: 'approved', label: 'Approved', tone: 'emerald', pulse: false, progress: 100, final: true },
    rejected: { key: 'rejected', label: 'Rejected', tone: 'rose', pulse: false, progress: 100, final: true },
    cancelled: { key: 'cancelled', label: 'Cancelled', tone: 'slate', pulse: false, progress: 100, final: true }
  };

  Brgy.STATUS_OPTIONS = [
    'Submitted - Pending Review',
    'Under Review',
    'Requires Additional Documents',
    'Approved',
    'Rejected',
    'Cancelled'
  ];

  Brgy.status = (raw) => {
    const known = STATUSES[String(raw || '').trim().toLowerCase()];
    const base = known || { key: 'other', label: raw || 'Unknown', tone: 'slate', pulse: false, progress: 33 };
    return { ...base, raw, classes: TONES[base.tone] };
  };

  Brgy.statusChip = (raw) => {
    const s = Brgy.status(raw);
    const dot = `<span class="h-1.5 w-1.5 rounded-full ${s.classes.dot}${s.pulse ? ' animate-pulse' : ''}"></span>`;
    return `<span class="chip ${s.classes.chip}">${dot}${esc(s.label)}</span>`;
  };

  // Three-step progress strip (Submitted -> Review -> Decision) with a thin progress bar, as in the Stitch tracker.
  Brgy.stepperHtml = (raw) => {
    const s = Brgy.status(raw);
    let states = ['done', 'current', 'todo'];
    const labels = ['Submitted', 'Under review', 'Decision'];
    switch (s.key) {
      case 'pending': labels[1] = 'Awaiting review'; break;
      case 'docs': labels[1] = 'Documents needed'; break;
      case 'approved': states = ['done', 'done', 'done']; labels[2] = 'Approved'; break;
      case 'rejected': states = ['done', 'done', 'stopped']; labels[2] = 'Rejected'; break;
      case 'cancelled': states = ['done', 'todo', 'stopped']; labels[2] = 'Cancelled'; break;
      default: break;
    }
    const finalTone = s.key === 'rejected' ? 'rose' : 'slate';
    const step = (state, label, index) => {
      if (state === 'done') {
        return `<div class="flex items-center gap-1.5 font-medium text-emerald-700"><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] text-emerald-800">✓</span><span>${esc(label)}</span></div>`;
      }
      if (state === 'current') {
        return `<div class="flex items-center gap-1.5 font-medium text-amber-700"><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[10px] text-amber-800">•</span><span>${esc(label)}</span></div>`;
      }
      if (state === 'stopped') {
        return `<div class="flex items-center gap-1.5 font-medium ${TONES[finalTone].text}"><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${TONES[finalTone].soft} text-[10px]">✕</span><span>${esc(label)}</span></div>`;
      }
      return `<div class="flex items-center gap-1.5 text-slate-400"><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] text-slate-400">${index + 1}</span><span>${esc(label)}</span></div>`;
    };
    return `
      <div class="grid grid-cols-3 gap-2 text-[11px]">${states.map((st, i) => step(st, labels[i], i)).join('')}</div>
      <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-100"><div class="h-full ${s.classes.bar}" style="width:${s.progress}%"></div></div>`;
  };

  /* ------------------------------------------------------------------ local storage (profile + "my requests") */
  const KEYS = { profile: 'brgy.profile.v1', requests: 'brgy.requests.v1' };
  const read = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const write = (key, value) => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  };
  const remove = (key) => { try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ } };
  const emit = (name) => document.dispatchEvent(new CustomEvent(name));

  // There is no login yet, so this device remembers the reference codes it has submitted and (optionally) the
  // resident's details. The server only ever receives what the resident explicitly submits.
  Brgy.store = {
    profile: {
      get: () => read(KEYS.profile, null),
      set: (profile) => { write(KEYS.profile, profile); emit('brgy:profile'); },
      clear: () => { remove(KEYS.profile); emit('brgy:profile'); }
    },
    requests: {
      list: () => read(KEYS.requests, []),
      has: (code) => read(KEYS.requests, []).some((r) => r.code === code),
      add: (code, formType, submittedAt) => {
        const list = read(KEYS.requests, []).filter((r) => r.code !== code);
        list.unshift({ code, formType, submittedAt });
        write(KEYS.requests, list.slice(0, 25));
        emit('brgy:requests');
      },
      remove: (code) => {
        write(KEYS.requests, read(KEYS.requests, []).filter((r) => r.code !== code));
        emit('brgy:requests');
      },
      clear: () => { remove(KEYS.requests); emit('brgy:requests'); }
    }
  };

  /* ------------------------------------------------------------------ REST API client */
  const API = Brgy.url('api/forms/submissions');

  function errorMessage(status, data) {
    if (data && data.errors && typeof data.errors === 'object') {
      const messages = Object.values(data.errors).flat().filter(Boolean);
      if (messages.length) return messages.join(' ');
    }
    if (data && data.message) return data.message;
    if (status === 404) return 'We could not find that record.';
    if (status >= 500) return 'The server ran into a problem. Please try again in a moment.';
    if (data && data.title) return data.title;
    return 'Something went wrong. Please try again.';
  }

  async function call(method, url, body) {
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
      });
      let data = null;
      if (res.status !== 204) {
        const text = await res.text();
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      }
      return { ok: res.ok, status: res.status, data, error: res.ok ? null : errorMessage(res.status, data) };
    } catch (e) {
      return { ok: false, status: 0, data: null, error: 'Cannot reach the server. Check your connection and try again.' };
    }
  }

  Brgy.api = {
    list: () => call('GET', API),
    get: (code) => call('GET', `${API}/${encodeURIComponent(code)}`),
    create: (payload) => call('POST', API, payload),
    update: (code, payload) => call('PUT', `${API}/${encodeURIComponent(code)}`, payload),
    setStatus: (code, payload) => call('PATCH', `${API}/${encodeURIComponent(code)}/status`, payload),
    remove: (code) => call('DELETE', `${API}/${encodeURIComponent(code)}`)
  };

  // Loads the live record for every reference code saved on this device (newest first).
  // Codes the server no longer knows (withdrawn / deleted by staff) are dropped from the device list.
  Brgy.loadMine = async () => {
    const saved = Brgy.store.requests.list();
    const results = await Promise.all(saved.map(async (s) => ({ s, res: await Brgy.api.get(s.code) })));
    const items = [];
    let unreachable = 0;
    let pruned = false;
    for (const { s, res } of results) {
      if (res.ok) items.push(res.data);
      else if (res.status === 404) {
        pruned = true;
        write(KEYS.requests, Brgy.store.requests.list().filter((r) => r.code !== s.code));
      } else unreachable += 1;
    }
    items.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    return { items, unreachable, pruned };
  };

  /* ------------------------------------------------------------------ UI helpers */
  Brgy.alertHtml = (tone, message) => {
    const styles = {
      error: 'border-rose-200 bg-rose-50 text-rose-800',
      warn: 'border-amber-200 bg-amber-50 text-amber-900',
      success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      info: 'border-slate-200 bg-slate-50 text-slate-700'
    };
    return `<div role="${tone === 'error' ? 'alert' : 'status'}" class="rounded-xl border px-4 py-3 text-sm ${styles[tone] || styles.info}">${esc(message)}</div>`;
  };

  Brgy.toast = (message, tone = 'slate') => {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const styles = { slate: 'bg-slate-900', emerald: 'bg-emerald-700', rose: 'bg-rose-700' };
    const el = document.createElement('div');
    el.className = `pointer-events-auto max-w-md rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-overlay ${styles[tone] || styles.slate}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  };

  Brgy.setBusy = (button, busy, busyLabel) => {
    if (!button) return;
    if (busy) {
      button.dataset.label = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">progress_activity</span>${esc(busyLabel || 'Please wait…')}`;
    } else {
      button.disabled = false;
      if (button.dataset.label) button.innerHTML = button.dataset.label;
    }
  };

  Brgy.copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) { /* ignore */ }
      ta.remove();
    }
    Brgy.toast('Copied to clipboard');
  };

  Brgy.qr = (text) => {
    if (typeof window.qrcode !== 'function') return '';
    const q = window.qrcode(0, 'M');
    q.addData(String(text));
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })
      .replace('<svg', '<svg class="h-full w-full" role="img" aria-label="QR code"');
  };

  // Native <dialog> helpers: [data-dialog-close] buttons and clicks on the backdrop close the dialog.
  Brgy.dialog = {
    open: (el) => { if (el && !el.open) el.showModal(); },
    close: (el) => { if (el && el.open) el.close(); }
  };
  document.addEventListener('click', (e) => {
    const closer = e.target.closest && e.target.closest('[data-dialog-close]');
    if (closer) {
      const dlg = closer.closest('dialog');
      if (dlg) dlg.close();
      return;
    }
    if (e.target instanceof HTMLDialogElement && e.target.open && e.target.hasAttribute('data-backdrop-close')) {
      e.target.close();
    }
  });

  Brgy.confirm = ({ title, message, confirmLabel = 'Confirm', tone = 'primary' }) =>
    new Promise((resolve) => {
      const dlg = document.createElement('dialog');
      dlg.className = 'modal max-w-md';
      dlg.setAttribute('data-backdrop-close', '');
      dlg.setAttribute('aria-labelledby', 'confirm-title');
      const btn = tone === 'danger' ? 'btn-danger' : 'btn-primary';
      dlg.innerHTML = `
        <div class="p-6 sm:p-7">
          <h2 id="confirm-title" class="font-display text-lg font-bold text-slate-900">${esc(title)}</h2>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">${esc(message)}</p>
          <div class="mt-6 flex justify-end gap-3">
            <button type="button" class="btn btn-ghost" data-dialog-close>Cancel</button>
            <button type="button" class="btn ${btn}" data-confirm>${esc(confirmLabel)}</button>
          </div>
        </div>`;
      document.body.appendChild(dlg);
      dlg.querySelector('[data-confirm]').addEventListener('click', () => dlg.close('confirm'));
      dlg.addEventListener('close', () => { resolve(dlg.returnValue === 'confirm'); dlg.remove(); });
      dlg.showModal();
    });

  Brgy.showQrDialog = ({ title, subtitle, code, value }) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal max-w-sm';
    dlg.setAttribute('data-backdrop-close', '');
    dlg.setAttribute('aria-labelledby', 'qr-title');
    dlg.innerHTML = `
      <div class="p-6 text-center">
        <div class="flex justify-end">
          <button type="button" class="btn btn-ghost btn-sm !px-2" data-dialog-close aria-label="Close"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span></button>
        </div>
        <h2 id="qr-title" class="font-display text-base font-bold text-slate-900">${esc(title)}</h2>
        <p class="mt-0.5 text-xs text-slate-500">${esc(subtitle || '')}</p>
        <div class="mx-auto mt-4 h-48 w-48 rounded-xl border border-slate-200/70 bg-white p-3">${Brgy.qr(value || code)}</div>
        <div class="ref-code mt-3 text-sm text-slate-700">${esc(code)}</div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal();
  };

  /* ------------------------------------------------------------------ Barangay Digital ID card (Stitch "resident credential") */
  Brgy.idCardHtml = (detail, { large = false } = {}) => {
    const f = detail.fields || {};
    const name = String(detail.applicantFullName || '').toUpperCase();
    const dob = f.birthDate ? Brgy.fmtDate(f.birthDate).toUpperCase() : '—';
    const issued = Brgy.fmtDate(detail.updatedAt || detail.submittedAt).toUpperCase();
    const qrSize = large ? 'h-20 w-20' : 'h-12 w-12';
    const avatar = large ? 'h-24 w-20 text-2xl' : 'h-16 w-14 text-lg';
    const verify = Brgy.absoluteUrl('verify/' + detail.referenceCode);
    return `
      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 to-slate-800 p-6 text-white shadow-sm">
        <div class="flex items-start justify-between">
          <div>
            <span class="block font-mono text-[10px] uppercase tracking-widest text-slate-400">Republic of the Philippines</span>
            <span class="font-display text-sm font-semibold tracking-tight text-white">Barangay ${esc(Brgy.barangay.name || '')}</span>
            <span class="mt-0.5 block text-[11px] text-slate-400">Resident Digital Credential</span>
          </div>
          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">shield</span></div>
        </div>
        <div class="mt-6 flex items-center gap-4">
          <div class="${avatar} flex shrink-0 items-center justify-center rounded-lg bg-white/10 font-display font-bold text-slate-200 ring-1 ring-white/20" aria-hidden="true">${esc(Brgy.initials(detail.applicantFullName))}</div>
          <div class="min-w-0">
            <div class="break-words font-display text-sm font-semibold text-white">${esc(name)}</div>
            <div class="mt-0.5 font-mono text-[11px] text-slate-400">DOB: ${esc(dob)}</div>
            <span class="mt-1.5 inline-block rounded border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">ACTIVE RESIDENT</span>
          </div>
        </div>
        <div class="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          <div class="min-w-0">
            <span class="block text-[10px] text-slate-400">ID REFERENCE</span>
            <span class="ref-code block break-all text-[11px] text-slate-200">${esc(detail.referenceCode)}</span>
            <span class="mt-1 block text-[10px] text-slate-400">ISSUED ${esc(issued)}</span>
          </div>
          <div class="${qrSize} shrink-0 rounded bg-white p-1 text-slate-900">${Brgy.qr(verify)}</div>
        </div>
      </div>`;
  };

  /* ------------------------------------------------------------------ header: mobile menu + resident profile */
  function initNav() {
    const catalog = document.getElementById('services-catalog');
    if (!catalog) return;

    const syncActiveNav = () => {
      const activeKey = window.location.hash === '#services-catalog' ? 'services' : 'home';
      document.querySelectorAll('[data-nav-key]').forEach((link) => {
        const active = link.dataset.navKey === activeKey;
        const mobile = link.closest('#mobile-nav');
        const stateClasses = mobile
          ? {
              'bg-slate-100': active,
              'font-semibold': active,
              'text-slate-900': active,
              'font-medium': !active,
              'text-slate-600': !active,
              'hover:bg-slate-50': !active,
              'hover:text-slate-900': !active
            }
          : {
              'bg-white': active,
              'font-semibold': active,
              'text-slate-900': active,
              'shadow-sm': active,
              'font-medium': !active,
              'text-slate-600': !active,
              'hover:text-slate-900': !active
            };

        Object.entries(stateClasses).forEach(([className, enabled]) => {
          link.classList.toggle(className, enabled);
        });
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };

    syncActiveNav();
    window.addEventListener('hashchange', syncActiveNav);
  }

  function initMenu() {
    const btn = document.getElementById('menu-btn');
    const panel = document.getElementById('mobile-nav');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const open = panel.classList.toggle('hidden') === false;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }

  function renderProfileChip() {
    const avatar = document.getElementById('profile-avatar');
    if (!avatar) return;
    const name = document.getElementById('profile-name');
    const sub = document.getElementById('profile-sub');
    const p = Brgy.store.profile.get();
    if (p && p.fullName) {
      avatar.textContent = Brgy.initials(p.fullName);
      name.textContent = p.fullName;
      sub.textContent = 'Saved on this device';
    } else {
      avatar.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>';
      name.textContent = 'Resident profile';
      sub.textContent = 'Set up on this device';
    }
  }

  function initProfile() {
    const btn = document.getElementById('profile-btn');
    const dlg = document.getElementById('profile-dialog');
    if (!btn || !dlg) return;
    const form = document.getElementById('profile-form');

    btn.addEventListener('click', () => {
      const p = Brgy.store.profile.get() || {};
      form.elements.fullName.value = p.fullName || '';
      form.elements.email.value = p.email || '';
      form.elements.contactNumber.value = p.contactNumber || '';
      form.elements.address.value = p.address || '';
      Brgy.dialog.open(dlg);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (name) => form.elements[name].value.trim();
      Brgy.store.profile.set({ fullName: v('fullName'), email: v('email'), contactNumber: v('contactNumber'), address: v('address') });
      Brgy.dialog.close(dlg);
      Brgy.toast('Profile saved on this device', 'emerald');
    });

    document.getElementById('profile-clear').addEventListener('click', async () => {
      const ok = await Brgy.confirm({
        title: 'Remove data from this device?',
        message: 'Your saved profile and the list of reference codes on this device will be deleted. Requests you already submitted stay with the barangay, and you can still track them with their reference codes.',
        confirmLabel: 'Remove',
        tone: 'danger'
      });
      if (!ok) return;
      Brgy.store.profile.clear();
      Brgy.store.requests.clear();
      Brgy.dialog.close(dlg);
      Brgy.toast('Removed from this device');
    });

    document.addEventListener('brgy:profile', renderProfileChip);
    renderProfileChip();
  }

  initNav();
  initMenu();
  initProfile();
})();
