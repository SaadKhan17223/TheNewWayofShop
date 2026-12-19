import '../core/base.js';
import { initChrome } from '../core/chrome.js';
import { $, esc, store } from '../core/util.js';
import { validate, liveFix } from '../core/forms.js';

initChrome('visit');

/* Open now? Worked out in Paris time. */
(function openNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday);
  const h = Number(parts.hour);
  const lateNight = h < 2 && [3, 4, 5, 6].includes(d); // Thursday to Sunday, before 2 am
  const evening = h >= 18 && d >= 2; // Wednesday to Sunday
  const el = $('.open-now');
  if (evening || lateNight) el.innerHTML = `<span class="dot-live"></span>Open now in Paris, until ${d === 6 && evening ? 'midnight' : '2 am'}`;
  else el.textContent = 'Closed right now. Doors open at 6 pm, Wednesday to Sunday.';
})();

/* Booking */
const form = $('.book-form');
const done = $('.book-done');
const dateIn = $('#b-date');
const today = new Date();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
dateIn.min = iso(today);
const max = new Date(today); max.setDate(max.getDate() + 90);
dateIn.max = iso(max);
liveFix(form);

function ics(b) {
  const [y, m, d] = b.date.split('-');
  const [hh, mm] = b.time.split(':');
  const end = new Date(+y, +m - 1, +d, +hh, +mm + 45);
  const fmt = (x) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}T${String(x.getHours()).padStart(2, '0')}${String(x.getMinutes()).padStart(2, '0')}00`;
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NOCTE//Consultation//EN', 'BEGIN:VEVENT',
    `UID:${Date.now()}@nocte.example`, `DTSTART;TZID=Europe/Paris:${y}${m}${d}T${hh}${mm}00`, `DTEND;TZID=Europe/Paris:${fmt(end)}`,
    'SUMMARY:Scent consultation at NOCTÉ', 'LOCATION:14 Rue des Lanternes\\, 75003 Paris', `DESCRIPTION:${b.guests} guest(s). Looking for: ${b.for}.`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = validate(form, (f, err) => {
    if (dateIn.value) {
      const day = new Date(dateIn.value + 'T12:00:00').getDay();
      if (day === 1 || day === 2) err(dateIn, 'We are closed on Mondays and Tuesdays. Choose Wednesday to Sunday.');
    }
  });
  if (!ok) return;
  const b = Object.fromEntries(new FormData(form));
  store.set('nocte-booking', b);
  const when = new Date(b.date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  done.innerHTML = `
    <h3>Your seat is requested.</h3>
    <p>${esc(b.name.split(' ')[0])}, we have you down for <b>${when} at ${b.time}</b>, ${b.guests === '1' ? 'just you' : `${b.guests} guests`}. We will confirm by email to ${esc(b.email)} within a few hours.</p>
    <div class="cta-actions"><a class="btn btn-primary" href="${ics(b)}" download="nocte-consultation.ics"><span>Add to calendar</span></a>
    <button type="button" class="btn btn-ghost" data-again><span>Book another time</span></button></div>
    <p class="muted">This is a concept site, so no email will actually be sent.</p>`;
  form.hidden = true;
  done.hidden = false;
  done.focus();
  done.querySelector('[data-again]').addEventListener('click', () => { form.reset(); done.hidden = true; form.hidden = false; form.querySelector('input').focus(); });
});
