// Small, accessible form validation: inline messages under each field, focus on the first problem.
import { $$ } from './util.js';

function message(input) {
  const label = input.labels?.[0]?.childNodes[0]?.textContent.trim().toLowerCase() || 'this';
  const v = input.validity;
  if (v.valueMissing) return input.tagName === 'SELECT' ? `Choose a ${label}.` : `Enter ${label.startsWith('your') ? label : 'your ' + label}.`;
  if (v.typeMismatch && input.type === 'email') return 'Enter an email address like name@example.com.';
  if (v.patternMismatch) return input.dataset.pattern || 'Check the format of this field.';
  if (v.customError) return input.validationMessage;
  return 'Check this field.';
}
export function clearErrors(form) {
  $$('.field-error', form).forEach((e) => e.remove());
  $$('[aria-invalid]', form).forEach((i) => { i.removeAttribute('aria-invalid'); i.closest('.field')?.classList.remove('is-invalid'); });
}
export function showError(input, msg) {
  const field = input.closest('.field');
  field?.classList.add('is-invalid');
  input.setAttribute('aria-invalid', 'true');
  const id = `${input.id}-err`;
  let e = document.getElementById(id);
  if (!e) { e = document.createElement('small'); e.className = 'field-error'; e.id = id; (field || input.parentElement).appendChild(e); }
  e.textContent = msg;
  input.setAttribute('aria-describedby', id);
}
// returns true when valid; `extra(form)` can call showError for custom rules
export function validate(form, extra) {
  clearErrors(form);
  const bad = [];
  $$('input, select, textarea', form).forEach((i) => {
    if (i.disabled || i.closest('[hidden]')) return;
    if (!i.checkValidity()) { showError(i, message(i)); bad.push(i); }
  });
  extra?.(form, (i, m) => { showError(i, m); bad.push(i); });
  if (bad.length) { bad[0].focus(); return false; }
  return true;
}
// clear a field's error as soon as it is fixed
export function liveFix(form) {
  form.addEventListener('input', (e) => {
    const i = e.target;
    if (i.getAttribute('aria-invalid') && i.checkValidity()) {
      i.removeAttribute('aria-invalid');
      i.closest('.field')?.classList.remove('is-invalid');
      document.getElementById(`${i.id}-err`)?.remove();
    }
  });
}
