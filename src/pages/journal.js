import '../core/base.js';
import { initChrome } from '../core/chrome.js';
import { $, esc } from '../core/util.js';
import { byId } from '../data/products.js';
import { ARTICLES, articleUrl, fmtDate } from '../data/journal.js';
import { bottleArt, onArt } from '../core/art.js';

initChrome('journal');

export function row(a) {
  return `<li><a class="j-row" href="${articleUrl(a)}">
    <span class="j-art">${bottleArt(byId(a.product))}</span>
    <span class="j-text"><span class="j-meta">${a.tag}, ${fmtDate(a.date)}</span><b>${esc(a.title)}</b><span class="j-ex">${esc(a.excerpt)}</span></span>
    <span class="j-read">${a.read}</span></a></li>`;
}
function render() {
  const [lead, ...rest] = ARTICLES;
  $('.journal-lead').innerHTML = `<a class="j-lead" href="${articleUrl(lead)}">
    <div class="j-lead-stage"><div class="card-light"></div><div class="j-lead-art">${bottleArt(byId(lead.product))}</div><div class="card-coaster"></div></div>
    <div class="j-lead-text"><p class="j-meta">${lead.tag}, ${fmtDate(lead.date)}, ${lead.read}</p><h2>${esc(lead.title)}</h2><p>${esc(lead.excerpt)}</p><span class="text-link">Read the article</span></div></a>`;
  $('.journal-list').innerHTML = rest.map(row).join('');
}
render();
onArt(render);
