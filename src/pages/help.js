import '../core/base.js';
import { initChrome } from '../core/chrome.js';
import { $, $$, esc } from '../core/util.js';
import { validate, liveFix } from '../core/forms.js';

initChrome('help');

// open the matching answer group when arriving on a #hash
const openHash = () => { const s = location.hash ? document.querySelector(location.hash) : null; s?.querySelector('details')?.setAttribute('open', ''); };
openHash();
addEventListener('hashchange', openHash);

// highlight the topic being read
const links = $$('.help-nav a');
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${e.target.id}`));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('.help-body > section').forEach((s) => io.observe(s));

const form = $('.contact-form');
liveFix(form);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate(form)) return;
  const d = Object.fromEntries(new FormData(form));
  const done = $('.contact-done');
  done.innerHTML = `<h3>Thank you, ${esc(d.name.split(' ')[0])}.</h3><p>Your message about “${esc(d.topic.toLowerCase())}” is with the atelier. We reply to ${esc(d.email)} within one working day.</p><p class="muted">This is a concept site, so the message was not actually sent.</p>`;
  form.hidden = true;
  done.hidden = false;
  done.focus();
});
