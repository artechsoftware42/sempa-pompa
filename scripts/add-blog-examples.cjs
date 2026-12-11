const fs = require('node:fs');
const assert = require('node:assert/strict');
const { buildSharedRequest } = require('./shared-list-test-client.cjs');
require('@next/env').loadEnvConfig(process.cwd());
const { extractMedia } = require('../src/lib/content/shared-media.ts');

const titles = {
  en: ['Choosing the Right Pump for Industrial Applications', 'Energy Efficiency in Pump Systems', 'Pump Maintenance and Long Service Life', 'Innovative Solutions in Fluid Transfer', 'Material Selection for Demanding Operating Conditions'],
  tr: ['Endüstriyel Uygulamalar İçin Doğru Pompa Seçimi', 'Pompa Sistemlerinde Enerji Verimliliği', 'Pompa Bakımı ve Uzun Kullanım Ömrü', 'Akışkan Transferinde Yenilikçi Çözümler', 'Zorlu Çalışma Koşullarında Malzeme Seçimi'],
  es: ['Elegir la Bomba Adecuada para Aplicaciones Industriales', 'Eficiencia Energética en Sistemas de Bombeo', 'Mantenimiento de Bombas y Larga Vida Útil', 'Soluciones Innovadoras en la Transferencia de Fluidos', 'Selección de Materiales para Condiciones Exigentes'],
  ru: ['Выбор Насоса для Промышленных Применений', 'Энергоэффективность Насосных Систем', 'Обслуживание Насосов и Долгий Срок Службы', 'Инновационные Решения для Перекачки Жидкостей', 'Выбор Материалов для Сложных Условий Работы'],
};

(async () => {
  const base = 'http://localhost:3000', url = base + '/api/admin/blog-records';
  const login = await fetch(base + '/api/admin/login', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD }) });
  assert.equal(login.status, 200, 'Admin authentication');
  const headers = { Origin: base, 'Content-Type': 'application/json', Cookie: login.headers.get('set-cookie').split(';')[0] };
  const response = await fetch(url, { headers });
  assert.equal(response.status, 200);
  const { records } = await response.json();
  const english = records.find(row => row.section === 'blog_articles' && row.locale === 'en');
  const sourceId = english.content.articles.find(article => article.id === 'corrosion-materials')?.id ?? english.content.articles[0]?.id;
  assert(sourceId, 'A source blog is required');
  const pending = Array.from({ length: 5 }, (_, index) => ({ index, id: 'sample-blog-' + (index + 1), slug: 'sample-blog-' + (index + 1) })).filter(item => !english.content.articles.some(article => article.id === item.id));
  if (!pending.length) { console.log('All five example blogs already exist; no duplicates added.'); return; }
  fs.mkdirSync('.tmp/blog', { recursive: true });
  fs.writeFileSync('.tmp/blog/before-examples-' + Date.now() + '.json', JSON.stringify(records, null, 2));
  const updates = ['en', 'tr', 'es', 'ru'].map(locale => {
    const row = structuredClone(records.find(item => item.section === 'blog_articles' && item.locale === locale));
    const source = row.content.articles.find(article => article.id === sourceId);
    const categories = records.find(item => item.section === 'blog_categories' && item.locale === locale).content.categories;
    assert(source && categories.length);
    for (const { index, id, slug } of pending) {
      assert(!row.content.articles.some(article => article.slug === slug), 'Example slug already in use');
      row.content.articles.push({ ...structuredClone(source), id, slug, title: titles[locale][index], categoryIds: [categories[index % categories.length].id], createdAt: '' });
      row.content.images[id] = structuredClone(row.content.images[sourceId]);
    }
    return row;
  });
  const body = buildSharedRequest('blog-records', records, { updates, mediaUpdates: [{ section: 'blog_articles', content: extractMedia(updates[0].content), revision: updates[0].mediaRevision }] });
  const saved = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(body) });
  const data = await saved.json();
  assert.equal(saved.status, 200, JSON.stringify(data));
  for (const locale of ['en', 'tr', 'es', 'ru']) {
    const row = data.records.find(item => item.section === 'blog_articles' && item.locale === locale);
    const source = row.content.articles.find(article => article.id === sourceId);
    for (const { index, id, slug } of pending) {
      const article = row.content.articles.find(item => item.id === id);
      assert.equal(article.title, titles[locale][index]);
      assert.deepEqual(article.sections, source.sections);
      assert.deepEqual(row.content.images[id], row.content.images[sourceId]);
      assert(article.createdAt && article.slug === slug);
    }
  }
  const page = await fetch(base + '/tr/yazilar');
  assert.equal(page.status, 200);
  const html = (await page.text()).replace(/<script[\s\S]*?<\/script>/g, '');
  assert.equal((html.match(/data-blog-id=/g) ?? []).length, 4);
  assert(html.includes('1/2'));
  for (const { slug } of pending) {
    const detail = await fetch(base + '/tr/yazi?slug=' + slug);
    assert.equal(detail.status, 200, slug);
  }
  console.log('Added ' + pending.length + ' example blogs in all four languages. Original content and images copied; translated titles, categories, pagination and all detail links verified.');
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
