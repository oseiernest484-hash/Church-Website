/**
 * Runs after `vite build`.
 *
 * GitHub Pages only serves files that exist. This script writes an index.html
 * for every page, hymn and Bible chapter, each with its own title, description
 * and sharing details, so links open directly and look right in WhatsApp and
 * search results. It also writes 404.html, sitemap.xml and robots.txt.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const dist = 'dist'
const json = (f) => JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8'))
const base = `/${(process.env.VITE_BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
/** For example https://name.github.io, without the repository path. */
const origin = (process.env.SITE_ORIGIN ?? '').replace(/\/+$/, '')

const template = readFileSync(join(dist, 'index.html'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/\s+/g, ' ').trim()
const shorten = (s, n = 180) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1))}…`)

const pages = new Map()
const add = (path, title, description, indexed = true) => pages.set(path, { title: title.includes('SDA Church – Santasi') ? title : `${title} | SDA Church – Santasi`, description: shorten(description), indexed })

for (const [path, [title, description]] of Object.entries(json('seo'))) add(path, title, description)
const records = [['ministries', 'name', 'summary'], ['sermons', 'title', 'description'], ['chorals', 'title', 'description'], ['events', 'title', 'description'], ['news', 'headline', 'excerpt']]
for (const [file, title, text] of records) for (const r of json(file)) if (r.status === 'published') add(`/${file}/${r.slug}`, file === 'sermons' ? `${r[title]}, ${new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}` : r[title], r[text], !r.isSample)
const sections = json('hymnSections')
for (const [n, title] of json('hymnIndex')) add(`/hymns/${n}`, `${n}. ${title}, SDA Hymnal`, `Hymn ${n} in the Seventh-day Adventist Hymnal: ${title}. Section: ${sections.find((s) => n >= s.from && n <= s.to).name}.`)
for (const b of json('bibleBooks')) {
  const label = b.slug === 'psalms' ? 'Psalm' : b.name
  const text = JSON.parse(readFileSync(`public/bible/kjv/${b.slug}.json`, 'utf8')).chapters
  text.forEach((verses, i) => add(`/online-bible/${b.slug}/${i + 1}`, `${label} ${i + 1}, Online Bible`, verses.slice(0, 3).join(' ')))
}
const admin = ['', 'church-information', 'ministries', 'sermons', 'bible-resources', 'hymns', 'chorals', 'events', 'news', 'gallery', 'prayer-requests', 'visitor-information', 'contact-information', 'settings']
for (const s of admin) add(`/admin${s && `/${s}`}`, 'Dashboard demo', 'A demonstration of how church administrators could manage this website.', false)

const url = (path) => `${origin}${base}${path === '/' ? '' : `${path.slice(1)}/`}`
const swap = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`index.html no longer matches ${pattern}`)
  return html.replace(pattern, () => value)
}
function render({ title, description, indexed }, path) {
  let h = template
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  h = swap(h, /(<meta name="description" content=")[^"]*"/, `<meta name="description" content="${esc(description)}"`)
  h = swap(h, /(<meta property="og:title" content=")[^"]*"/, `<meta property="og:title" content="${esc(title)}"`)
  h = swap(h, /(<meta property="og:description" content=")[^"]*"/, `<meta property="og:description" content="${esc(description)}"`)
  h = swap(h, /(<meta property="og:image" content=")[^"]*"/, `<meta property="og:image" content="${origin}${base}social-card.png"`)
  const extra = [
    indexed ? '' : '<meta name="robots" content="noindex" />',
    origin && path ? `<link rel="canonical" href="${url(path)}" />\n    <meta property="og:url" content="${url(path)}" />` : '',
  ].filter(Boolean).join('\n    ')
  return h.replace('</head>', () => `  ${extra}\n  </head>`)
}

for (const [path, page] of pages) {
  const file = join(dist, path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, render(page, path))
}
// Unknown addresses load the app, which shows its own "not found" page.
writeFileSync(join(dist, '404.html'), render({ title: 'Page not found | SDA Church – Santasi', description: 'That page could not be found.', indexed: false }, null))
writeFileSync(join(dist, '.nojekyll'), '')

if (origin) {
  const urls = [...pages].filter(([, p]) => p.indexed).map(([p]) => `  <url><loc>${url(p)}</loc></url>`)
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
}
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${base}admin/\n${origin ? `\nSitemap: ${origin}${base}sitemap.xml\n` : ''}`)
console.log(`Prepared ${pages.size.toLocaleString('en-GB')} pages at ${origin || '(no SITE_ORIGIN set)'}${base}`)
