import '../core/base.js';
import { initChrome } from '../core/chrome.js';
import { $, esc, money } from '../core/util.js';
import { byId, productUrl } from '../data/products.js';
import { ARTICLES, articleUrl, fmtDate } from '../data/journal.js';
import { bottleArt, onArt } from '../core/art.js';

initChrome('journal');

const slug = location.pathname.match(/\/journal\/([\w-]+)/)?.[1] || new URLSearchParams(location.search).get('slug');
const a = ARTICLES.find((x) => x.slug === slug);
const el = $('.article');

function rowHTML(x) {
  return `<li><a class="j-row" href="${articleUrl(x)}"><span class="j-art">${bottleArt(byId(x.product))}</span>
    <span class="j-text"><span class="j-meta">${x.tag}, ${fmtDate(x.date)}</span><b>${esc(x.title)}</b><span class="j-ex">${esc(x.excerpt)}</span></span>
    <span class="j-read">${x.read}</span></a></li>`;
}
function render() {
  if (!a) {
    el.innerHTML = `<section class="lost"><div class="lost-flame" aria-hidden="true"></div><h1>That article is not here.</h1><p>It may have moved. The rest of the journal is a click away.</p><div class="cta-actions"><a class="btn btn-primary" href="/journal"><span>Back to the journal</span></a></div></section>`;
    $('.article-more').hidden = true;
    return;
  }
  document.title = `${a.title} — NOCTÉ Journal`;
  $('meta[name="description"]')?.setAttribute('content', a.excerpt);
  const p = byId(a.product);
  el.innerHTML = `
    <header class="article-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Shop floor</a><span aria-hidden="true">/</span><a href="/journal">Journal</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.tag)}</span></nav>
      <p class="j-meta">${a.tag}, ${fmtDate(a.date)}, ${a.read}</p>
      <h1>${esc(a.title)}</h1>
      <p class="article-lede">${esc(a.excerpt)}</p>
    </header>
    <div class="article-body">
      ${a.body.map((t, i) => (t.startsWith('## ') ? `<h2>${esc(t.slice(3))}</h2>` : `<p${i === 0 ? ' class="dropcap"' : ''}>${esc(t)}</p>`)).join('')}
    </div>
    <aside class="article-product" aria-label="Mentioned in this article">
      <a href="${productUrl(p)}" class="mini"><span class="mini-art">${bottleArt(p)}</span><span><small>Mentioned in this piece</small><b>${esc(p.name)}</b><small>${p.kind}, ${money(p.price)}</small></span></a>
    </aside>`;
  $('.article-more .journal-list').innerHTML = ARTICLES.filter((x) => x !== a).slice(0, 3).map(rowHTML).join('');
}
render();
onArt(render);
