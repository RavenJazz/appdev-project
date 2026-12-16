/*
 * Renders application forms from the service catalog (Models/ServiceCatalog.cs) and turns them back into the
 * JSON the API expects:  { applicantFullName, email, contactNumber?, fields: { ... } }
 *
 * Used by the Apply page and by the "Edit details" dialog on the Track page.
 */
(function () {
  'use strict';
  const { esc } = Brgy;

  // [0-9 + - ( ) whitespace], written so it is valid for the browser's `v`-flag pattern engine.
  const PHONE_PATTERN = '[0-9+\\-\\s\\(\\)]{7,20}';
  const PHONE_HINT = 'Use digits, spaces, + or dashes, e.g. 0917 123 4567';

  const todayIso = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  function labelHtml(field, id) {
    const optional = field.required ? '' : ' <span class="font-normal text-slate-400">(optional)</span>';
    return `<label class="field-label" for="${id}">${esc(field.label)}${optional}</label>`;
  }

  function controlHtml(field, id, name, value) {
    const required = field.required ? ' required' : '';
    const placeholder = field.placeholder ? ` placeholder="${esc(field.placeholder)}"` : '';
    const max = field.maxLength ? ` maxlength="${field.maxLength}"` : '';
    const v = value == null ? '' : String(value);

    switch (field.type) {
      case 'textarea':
        return `<textarea class="field-input" id="${id}" name="${name}" rows="4"${max}${required}${placeholder}>${esc(v)}</textarea>`;

      case 'select': {
        const options = (field.options || []).slice();
        if (v && !options.includes(v)) options.push(v); // keep values saved before the option list changed
        const opts = options
          .map((o) => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(o)}</option>`)
          .join('');
        return `<select class="field-input" id="${id}" name="${name}"${required}><option value="">Select…</option>${opts}</select>`;
      }

      case 'date': {
        const bound = field.bound === 'past' ? ` max="${todayIso()}"` : field.bound === 'future' ? ` min="${todayIso()}"` : '';
        return `<input class="field-input" type="date" id="${id}" name="${name}" value="${esc(v)}"${bound}${required} />`;
      }

      case 'time':
        return `<input class="field-input" type="time" id="${id}" name="${name}" value="${esc(v)}"${required} />`;

      case 'number': {
        const range = field.bound === 'year' ? ` min="1900" max="${new Date().getFullYear()}"` : ' min="0"';
        return `<input class="field-input" type="number" inputmode="numeric" id="${id}" name="${name}" value="${esc(v)}"${range}${required}${placeholder} />`;
      }

      case 'tel':
        return `<input class="field-input" type="tel" inputmode="tel" id="${id}" name="${name}" value="${esc(v)}" pattern="${PHONE_PATTERN}" title="${PHONE_HINT}"${max}${required}${placeholder} />`;

      default:
        return `<input class="field-input" type="text" id="${id}" name="${name}" value="${esc(v)}"${max}${required}${placeholder} />`;
    }
  }

  function fieldHtml(field, value, idPrefix) {
    const id = idPrefix + field.name;
    const span = field.half ? 'sm:col-span-1' : 'sm:col-span-2';
    const hint = field.hint ? `<p class="field-hint">${esc(field.hint)}</p>` : '';
    return `<div class="${span}">${labelHtml(field, id)}${controlHtml(field, id, 'f.' + field.name, value)}${hint}</div>`;
  }

  function sectionHtml(title, description, innerHtml) {
    const desc = description ? `<p class="mt-1 text-sm text-slate-500">${esc(description)}</p>` : '';
    return `
      <fieldset class="min-w-0 border-0 p-0">
        <legend class="mb-4 w-full border-b border-slate-100 pb-3">
          <span class="form-section-title">${esc(title)}</span>${desc}
        </legend>
        <div class="grid gap-x-5 gap-y-5 sm:grid-cols-2">${innerHtml}</div>
      </fieldset>`;
  }

  // The four details every request needs (name / email / contact map to top-level API properties, address to fields.address).
  function applicantHtml(values, idPrefix) {
    const v = values || {};
    const p = idPrefix;
    const inner = `
      <div class="sm:col-span-2">
        <label class="field-label" for="${p}applicantFullName">Full name</label>
        <input class="field-input" type="text" id="${p}applicantFullName" name="applicantFullName" value="${esc(v.fullName)}" maxlength="150" autocomplete="name" required placeholder="e.g. Juan Dela Cruz" />
      </div>
      <div>
        <label class="field-label" for="${p}email">Email address</label>
        <input class="field-input" type="email" id="${p}email" name="email" value="${esc(v.email)}" maxlength="200" autocomplete="email" required placeholder="name@example.com" />
      </div>
      <div>
        <label class="field-label" for="${p}contactNumber">Mobile number <span class="font-normal text-slate-400">(optional)</span></label>
        <input class="field-input" type="tel" inputmode="tel" id="${p}contactNumber" name="contactNumber" value="${esc(v.contactNumber)}" maxlength="20" autocomplete="tel" pattern="${PHONE_PATTERN}" title="${PHONE_HINT}" placeholder="09XX XXX XXXX" />
      </div>
      <div class="sm:col-span-2">
        <label class="field-label" for="${p}address">Home address</label>
        <input class="field-input" type="text" id="${p}address" name="address" value="${esc(v.address)}" maxlength="200" autocomplete="street-address" required placeholder="House no., street, purok" />
      </div>`;
    return sectionHtml('Applicant details', null, inner);
  }

  // A definition for form types that are not in the catalog (e.g. records created by older versions of the app):
  // every saved field becomes an editable text box.
  function definitionFromFields(fields) {
    return {
      sections: [
        {
          title: 'Request details',
          description: null,
          fields: Object.keys(fields || {})
            .filter((k) => k !== 'address')
            .map((k) => ({ name: k, label: Brgy.humanize(k), type: 'text', required: false, half: false, maxLength: 500 }))
        }
      ]
    };
  }

  const Forms = {
    PHONE_PATTERN,

    // HTML for the applicant block plus every section of the service. `values` = { fullName, email, contactNumber, address, fields }.
    render(def, values = {}, idPrefix = 'f-') {
      const saved = values.fields || {};
      const sections = def.sections
        .map((s) =>
          sectionHtml(s.title, s.description, s.fields.map((f) => fieldHtml(f, saved[f.name], idPrefix)).join(''))
        )
        .join('');
      return `<div class="space-y-8">${applicantHtml(values, idPrefix)}${sections}</div>`;
    },

    definitionFromFields,

    // Reads the rendered form back into an API payload. Empty optional fields are omitted
    // (the API's [Phone] check rejects an empty contactNumber string).
    collect(form, def) {
      const get = (name) => (form.elements[name] ? form.elements[name].value.trim() : '');
      const fields = {};
      const address = get('address');
      if (address) fields.address = address;
      def.sections.forEach((s) =>
        s.fields.forEach((f) => {
          const v = get('f.' + f.name);
          if (v) fields[f.name] = v;
        })
      );
      const payload = { applicantFullName: get('applicantFullName'), email: get('email'), fields };
      const contact = get('contactNumber');
      if (contact) payload.contactNumber = contact;
      return payload;
    },

    // Names of every field this definition renders (used to keep unknown legacy fields when editing).
    knownFieldNames(def) {
      const names = new Set(['address']);
      def.sections.forEach((s) => s.fields.forEach((f) => names.add(f.name)));
      return names;
    }
  };

  Brgy.forms = Forms;
})();
