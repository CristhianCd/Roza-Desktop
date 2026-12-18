const select = selector => document.querySelector(selector)
const root = document.documentElement
const theme = select('.theme')
const pictures = document.querySelectorAll('[data-image]')

function updateTheme() {
  const dark = root.dataset.theme === 'oscuro'
  theme.setAttribute('aria-checked', String(dark))
  theme.title = dark ? 'Usar modo claro' : 'Usar modo nocturno'
  for (const link of pictures) {
    const path = 'public/capturas/' + link.dataset.image + (dark ? '-oscuro' : '') + '.webp'
    if (link.getAttribute('href') === path) continue
    link.href = path
    link.querySelector('img').src = path
  }
}
theme.hidden = false
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'oscuro' ? 'claro' : 'oscuro'
  updateTheme()
  try { localStorage.setItem('roza-web-tema', root.dataset.theme) } catch {}
}
updateTheme()

// Los títulos enlazan a su propio apartado, incluso si se abre el HTML como archivo local.
const chapters = select('#chapters')
const toggle = select('.toggle-index')
const header = select('.masthead')
const again = select('.search-again')
const lookup = select('.lookup')
const input = lookup.querySelector('input')
const matches = select('#matches')
const hits = select('.hits')
const sections = [...document.querySelectorAll('article section')]
const links = [...chapters.querySelectorAll('a')]
let active

function scrollIndex() {
  const item = active.getBoundingClientRect()
  const box = chapters.getBoundingClientRect()
  if (item.top < box.top || item.bottom > box.bottom) {
    chapters.scrollTop += item.top - box.top - box.height / 3
  }
}

function followReading() {
  header.classList.toggle('scrolled', scrollY > 24)
  again.hidden = lookup.getBoundingClientRect().bottom > header.offsetHeight
  const top = header.offsetHeight + toggle.offsetHeight + 50
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= top)
  const next = links[Math.max(0, current)]
  if (active === next) return
  active?.removeAttribute('aria-current')
  active = next
  active.setAttribute('aria-current', 'location')
  scrollIndex()
}

toggle.hidden = false
toggle.onclick = () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true'
  toggle.setAttribute('aria-expanded', String(open))
  if (open) {
    if (toggle.getBoundingClientRect().top > 80) toggle.closest('aside').scrollIntoView()
    scrollIndex()
  }
}
window.addEventListener('scroll', followReading, { passive: true })
window.addEventListener('resize', followReading)

// Índice de texto local. Una entrada cubre desde su título hasta el siguiente.
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const entries = [...document.querySelectorAll('article h2, article h3')].map(heading => {
  const chapter = heading.closest('section').querySelector('h2').textContent
  const title = heading.textContent
  let content = ''
  for (let el = heading.nextElementSibling; el && !el.matches('h3'); el = el.nextElementSibling) {
    content += ' ' + el.textContent
  }
  const text = content.trim().replace(/\s+/g, ' ')
  return { heading, chapter, title, key: normalize(title), text, body: normalize(text) }
})

for (const section of sections) {
  const topics = section.querySelectorAll('h3')
  if (topics.length < 3) continue
  const list = document.createElement('details')
  list.className = 'topics'
  const summary = document.createElement('summary')
  summary.textContent = 'En este capítulo (' + topics.length + ')'
  list.append(summary)
  for (const topic of topics) list.append(topic.querySelector('a').cloneNode(true))
  section.querySelector('h2').after(list)
}

function search() {
  const query = normalize(input.value.trim())
  matches.hidden = !query
  hits.replaceChildren()
  if (!query) return
  const words = query.split(/\s+/)
  const results = entries.filter(({ key, body }) => words.every(word => key.includes(word) || body.includes(word)))
  const score = item => (item.key.includes(query) ? 5 : 0) + words.filter(word => item.key.includes(word)).length
    + (item.body.includes(query) ? .5 : 0)
  results.sort((a, b) => score(b) - score(a))
  matches.querySelector('p').textContent = results.length
    ? results.length + (results.length === 1 ? ' resultado' : ' resultados')
    : 'Sin resultados. Prueba con otra palabra, como «asiento» o «cierre».'
  for (const result of results) {
    const link = document.createElement('a')
    link.href = '#' + result.heading.id
    link.textContent = result.title
    if (result.title !== result.chapter) {
      const label = document.createElement('small')
      label.textContent = result.chapter
      link.append(label)
    }
    if (!result.key.includes(query)) {
      const word = words.find(word => !result.key.includes(word))
      if (word) {
        const start = Math.max(0, result.body.indexOf(word) - 38)
        const excerpt = document.createElement('small')
        excerpt.textContent = (start ? '…' : '') + result.text.slice(start, start + 112)
          + (start + 112 < result.text.length ? '…' : '')
        link.append(excerpt)
      }
    }
    hits.append(link)
  }
  hits.scrollTop = 0
}
function focusSearch() {
  window.scrollTo(0, 0)
  input.focus({ preventScroll: true })
  input.select()
  search()
}
lookup.hidden = false
again.onclick = focusSearch
input.oninput = search
input.onfocus = search
input.onclick = search
lookup.onfocusout = event => {
  if (!lookup.contains(event.relatedTarget)) matches.hidden = true
}
lookup.onkeydown = event => {
  if (matches.hidden) return
  if (event.key === 'Enter' && event.target === input) hits.firstElementChild?.click()
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const next = event.key === 'ArrowDown'
      ? (event.target === input ? hits.firstElementChild : event.target.nextElementSibling)
      : event.target.previousElementSibling
    if (next?.matches('a')) next.focus()
    else input.focus()
  }
}
document.addEventListener('click', event => {
  if (!again.contains(event.target) && (!lookup.contains(event.target) || event.target.closest('a'))) matches.hidden = true
  if (!toggle.contains(event.target)) toggle.setAttribute('aria-expanded', 'false')
})
document.addEventListener('keydown', event => {
  if (capture.open) return
  if (event.key === '/' && event.target !== input && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault()
    focusSearch()
  }
  if (event.key !== 'Escape') return
  if (toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false')
    toggle.focus()
  }
  if (!matches.hidden) {
    input.focus()
    matches.hidden = true
    event.preventDefault()
  }
})
followReading()

const capture = select('#capture')
const area = select('.image-area')
const image = area.querySelector('img')
const zoom = capture.querySelector('[aria-pressed]')
function setZoom(enlarge, x = .5, y = .5) {
  area.classList.toggle('zoomed', enlarge)
  zoom.setAttribute('aria-pressed', String(enlarge))
  zoom.setAttribute('aria-label', enlarge ? 'Reducir captura' : 'Ampliar captura')
  area.scrollLeft = enlarge ? x * area.scrollWidth - area.clientWidth / 2 : 0
  area.scrollTop = enlarge ? y * area.scrollHeight - area.clientHeight / 2 : 0
}
for (const link of pictures) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !capture.showModal) return
    event.preventDefault()
    const heading = document.getElementById(link.dataset.topic) || link.closest('section').querySelector('h2')
    select('#caption').textContent = heading.textContent
    image.alt = link.querySelector('img').alt
    image.src = link.href
    capture.showModal()
    setZoom(false)
  }
}
zoom.onclick = () => setZoom(!area.classList.contains('zoomed'))
image.onclick = event => setZoom(!area.classList.contains('zoomed'), event.offsetX / image.width, event.offsetY / image.height)
capture.querySelector('[aria-label="Cerrar"]').onclick = () => capture.close()
capture.onclick = event => { if (event.target === capture) capture.close() }

const print = select('.print')
print.hidden = false
print.onclick = async () => {
  await Promise.allSettled([...pictures].map(link => {
    const img = link.querySelector('img')
    img.loading = 'eager'
    return img.decode()
  }))
  window.print()
}
