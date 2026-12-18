const select = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const root = document.documentElement
const themeControls = all('[role="switch"]')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const source = key => 'public/capturas/' + key + (root.dataset.theme === 'oscuro' ? '-oscuro' : '') + '.webp'

function updateTheme() {
  const dark = root.dataset.theme === 'oscuro'
  for (const control of themeControls) {
    control.setAttribute('aria-checked', String(dark))
    control.title = dark ? 'Usar modo claro' : 'Usar modo nocturno'
  }
  select('.tour-theme use').setAttribute('href', dark ? '#sun' : '#moon')
  if (tour.open) select('.viewport img').src = source(activeSlides[index][0])
  for (const item of all('[data-slide] img')) {
    const src = source(item.closest('[data-slide]').dataset.slide)
    if (src !== item.getAttribute('src')) item.src = src
  }
}
for (const control of themeControls) control.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'oscuro' ? 'claro' : 'oscuro'
  updateTheme()
  try { localStorage.setItem('roza-web-tema', root.dataset.theme) } catch {}
}

const masthead = select('.masthead')
function syncHeader() {
  masthead.classList.toggle('scrolled', window.scrollY > 24)
}
window.addEventListener('scroll', syncHeader, {passive: true})
syncHeader()

const hero = select('.hero')
const aura = select('.aura')
hero.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return
  aura.style.transform = 'translate3d(' + event.pageX + 'px,' + event.pageY + 'px,0)'
}, {passive: true})

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('entered')
      reveal.unobserve(entry.target)
    }
  }, {rootMargin: '0px 0px -6% 0px'})
  for (const element of all('main section:not(.hero), .plans article, .stage, .transfer, .showcase, .compare table, .entry-demo, .devices')) {
    reveal.observe(element)
  }
}

const entryToggle = select('.entry-toggle')
const destinationRows = select('#destino-filas')
entryToggle.onclick = () => {
  const show = destinationRows.hidden
  destinationRows.hidden = !show
  entryToggle.setAttribute('aria-expanded', String(show))
  entryToggle.textContent = show ? 'Quitar destino' : 'Generar asiento de destino'
  for (const total of all('.entry-card tfoot td')) total.textContent = show ? '41,519.87' : '22,474.06'
  if (show && entryToggle.getBoundingClientRect().bottom > window.innerHeight - 12) {
    select('.entry-card').scrollIntoView({block: 'center'})
  }
}

for (const button of all('.filters button')) {
  button.onclick = () => {
    for (const filter of all('.filters button')) {
      filter.setAttribute('aria-pressed', String(button === filter))
      document.getElementById(filter.getAttribute('aria-controls')).hidden = button !== filter
    }
  }
}

const menu = select('.menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  select('nav').classList.toggle('open', open)
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})

function compare(view) {
  for (const button of all('[data-view]')) {
    const active = button.dataset.view === view
    button.setAttribute('aria-pressed', String(active))
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active
  }
}
function followAnchor() {
  if (location.hash === '#tecnologia') {
    compare('tecnica')
  } else if (location.hash === '#comparativa') {
    compare('practica')
  }
}
for (const button of all('[data-view]')) {
  button.onclick = () => {
    compare(button.dataset.view)
    const hash = button.dataset.view === 'tecnica' ? '#tecnologia' : '#comparativa'
    history.replaceState(null, '', hash)
  }
}
window.addEventListener('hashchange', followAnchor)
followAnchor()

const slides = [
  ['inicio', 'Inicio', 'Elige una empresa y un período. El panel reúne los comprobantes del mes, los terceros y las cuentas disponibles.'],
  ['documentos', 'Documentos tributarios', 'De las 124 compras del ejemplo, 12 aún no tienen asiento. Filtra las pendientes y revisa sus sustentos antes de contabilizar.'],
  ['lote', 'Asientos por lote', 'La regla de compras asignó una plantilla a las 12 facturas pendientes. Revisa las partidas y el total de S/ 20,562.68 antes de confirmar el lote.'],
  ['comprobantes', 'Comprobantes', 'Después de contabilizar un lote, busca una factura por RUC, cuenta o glosa y despliega el asiento para revisar las partidas.'],
  ['cartera', 'Cuentas por cobrar y pagar', 'Al 30 de septiembre, S/ 7,080.00 de los S/ 23,600.00 pendientes ya vencieron. Selecciona Vencido en Roza para identificar a los tres clientes.'],
  ['reportes', 'Reportes', 'Revisa el Debe y el Haber de cada operación en el Libro Diario. Exporta el informe a Excel o PDF desde la misma pantalla.'],
  ['graficos', 'Gráficos', 'Observa qué días concentraron los mayores importes y cómo se distribuyen los 486 comprobantes del ejemplo entre los subdiarios.'],
  ['respaldos', 'Respaldos y restauración', 'Programa las copias del servidor o elige empresas concretas. Comprueba la última ejecución y verifica el archivo antes de restaurar.'],
  ['migracion', 'Migración desde MasterCont', 'Elige la empresa de origen y marca los ejercicios que quieres traer. Revisa los totales y las observaciones antes de confirmar la importación.']
]

const phoneSlides = [
  ['movil-graficos', 'Gráficos', 'Vista ilustrativa en celular del Debe diario y los comprobantes por subdiario.'],
  ['movil-cartera', 'Cartera', 'Vista ilustrativa en celular de los saldos por cobrar y el importe vencido.'],
  ['movil-inicio', 'Inicio', 'Vista ilustrativa en celular del resumen mensual de la empresa.']
]
const scenes = {
  resumen: ['inicio', 'documentos', 'movil-graficos'],
  operaciones: ['lote', 'comprobantes', 'movil-cartera'],
  reportes: ['graficos', 'reportes', 'movil-inicio']
}
const devices = all('.devices button')
for (const tab of all('[data-scene]')) {
  tab.onclick = () => {
    if (tab.getAttribute('aria-pressed') === 'true') return
    for (const option of all('[data-scene]')) option.setAttribute('aria-pressed', String(option === tab))
    devices.forEach((device, i) => {
      const key = scenes[tab.dataset.scene][i]
      const title = [...slides, ...phoneSlides].find(slide => slide[0] === key)[1]
      const format = ['computadora', 'laptop', 'celular (vista ilustrativa)'][i]
      device.dataset.slide = key
      changeScreen(device.querySelector('img'), key, title + ' en ' + format)
    })
  }
}

function changeScreen(image, key, alt) {
  image.alt = alt
  image.src = source(key)
  if (!reducedMotion.matches) image.animate([
    { opacity: .4, transform: 'translateY(7px)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 300, easing: 'ease-out' })
}

for (const button of all('[data-feature]')) {
  button.onclick = () => {
    const expand = button.getAttribute('aria-expanded') !== 'true'
    for (const item of all('[data-feature]')) {
      const active = expand && item === button
      item.setAttribute('aria-expanded', String(active))
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active
    }
    const key = button.dataset.feature
    select('.screen').dataset.slide = key
    changeScreen(select('.screen img'), key, slides.find(slide => slide[0] === key)[1])
  }
}

const demo = select('#demo')
const tour = select('#tour')
const viewport = select('.viewport')
const zoom = select('.zoom')
let index = 0
let activeSlides = slides
updateTheme()

function setZoom(active, x = 0.5, y = 0.5) {
  zoom.setAttribute('aria-pressed', String(active))
  zoom.setAttribute('aria-label', active ? 'Reducir captura' : 'Ampliar captura')
  viewport.classList.toggle('zoomed', active)
  viewport.scrollLeft = active ? x * viewport.scrollWidth - viewport.clientWidth / 2 : 0
  viewport.scrollTop = active ? y * viewport.scrollHeight - viewport.clientHeight / 2 : 0
}
zoom.onclick = () => setZoom(!viewport.classList.contains('zoomed'))
select('.viewport img').onclick = event => {
  const rect = event.currentTarget.getBoundingClientRect()
  setZoom(!viewport.classList.contains('zoomed'), event.offsetX / rect.width, event.offsetY / rect.height)
}

function showSlide(next) {
  index = (next + activeSlides.length) % activeSlides.length
  const [key, title, text] = activeSlides[index]
  setZoom(false)
  select('#position').textContent = (index + 1) + ' / ' + activeSlides.length
  select('#slide-title').textContent = title
  select('#description').textContent = text
  changeScreen(select('.viewport img'), key, title + ' de Roza con datos de ejemplo')
}
select('.prev').onclick = () => showSlide(index - 1)
select('.next').onclick = () => showSlide(index + 1)
tour.addEventListener('keydown', event => {
  if (viewport.classList.contains('zoomed')) return
  if (event.key === 'ArrowLeft') showSlide(index - 1)
  if (event.key === 'ArrowRight') showSlide(index + 1)
})
for (const button of all('[data-slide], [data-tour]')) {
  button.onclick = () => {
    if (demo.open) demo.close()
    const portrait = button.classList.contains('phone')
    activeSlides = portrait ? phoneSlides : slides
    tour.classList.toggle('portrait', portrait)
    const image = select('.viewport img')
    image.width = portrait ? 804 : 2100
    image.height = portrait ? 1716 : 1365
    showSlide(activeSlides.findIndex(slide => slide[0] === (button.dataset.slide || 'inicio')))
    tour.showModal()
  }
}
for (const button of all('[data-demo]')) button.onclick = () => demo.showModal()
for (const dialog of [tour, demo]) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}
