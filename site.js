'use strict'

const { phone, email, rates, discounts, extras } = window.cleaningSettings
const get = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const money = amount => '$' + amount.toFixed(2).replace(/\.00$/, '')

get('#year').textContent = new Date().getFullYear()
all('[data-phone]').forEach(link => {
  const digits = phone.replace(/[^\d+]/g, '').replace(/^0/, '+61')
  link.href = 'tel:' + digits
  link.querySelector('span').textContent = phone
})
all('[data-email]').forEach(link => {
  link.href = 'mailto:' + email
  const label = link.querySelector('span')
  if (label) label.textContent = email
})

// The service dropdown is also part of the collapsible menu on smaller screens.
const nav = get('#navigation')
const menuButton = get('#menu-toggle')
const serviceButton = get('#service-toggle')
const menuOpen = () => menuButton.getAttribute('aria-expanded') === 'true'
const serviceOpen = () => serviceButton.getAttribute('aria-expanded') === 'true'
function toggleServices(open) {
  serviceButton.setAttribute('aria-expanded', open)
  get('#service-menu').hidden = !open
}
function toggleMenu(open) {
  if (!open) toggleServices(false)
  nav.classList.toggle('open', open)
  menuButton.setAttribute('aria-expanded', open)
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}
menuButton.addEventListener('click', event => {
  toggleMenu(!menuOpen())
  if (menuOpen() && event.detail === 0) serviceButton.focus()
})
serviceButton.addEventListener('click', () => toggleServices(!serviceOpen()))
nav.addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false)
})
document.addEventListener('click', event => {
  if (!event.target.closest('.services-nav')) toggleServices(false)
  if (!event.target.closest('nav, #menu-toggle')) toggleMenu(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav, #menu-toggle')) toggleMenu(false)
  else if (!event.target.closest('.services-nav')) toggleServices(false)
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (serviceOpen()) {
    toggleServices(false)
    serviceButton.focus()
  } else if (menuOpen()) {
    toggleMenu(false)
    menuButton.focus()
  }
})
matchMedia('(max-width: 980px)').addEventListener('change', () => toggleMenu(false))

const details = get('#service-dialog')
const quote = get('#quote-dialog')
const estimate = get('#estimate')
const request = get('#request')
const service = get('#service')
const checklists = {
  regular: {
    items: [
      'Dust accessible furniture and surfaces',
      'Wipe the cooktop, benches and sink, and wash a small load of dishes',
      'Clean toilets, mirrors, basins and showers',
      'Vacuum carpets, mop hard floors and empty bins',
    ],
    note: 'Choose a one-off, weekly or fortnightly visit. Add the oven or fridge interior if needed.',
  },
  deep: {
    items: [
      'Everything in a regular clean',
      'Wipe door frames, light switches and skirting boards',
      'Scrub shower screens, tiles and bathroom fittings',
      'Degrease the splashback and kitchen cupboard fronts',
    ],
    note: 'A one-off clean for your home. Oven and fridge interiors are available as extras.',
  },
  lease: {
    items: [
      'Everything in a deep clean',
      'Clean inside empty wardrobes, cupboards and drawers',
      'Wipe accessible interior windows, sills and tracks',
      'Clean the inside of the oven, including the racks',
    ],
    note: 'For vacant homes. Tell us about any additional requirements on your agent’s checklist before booking. Carpet steam cleaning is excluded.',
  },
}
const serviceName = key => service.querySelector('[value="' + key + '"]').textContent
let selectedService

all('[data-service]').forEach(button => button.addEventListener('click', () => {
  selectedService = button.dataset.service
  if (menuOpen()) menuButton.focus()
  else if (serviceOpen()) serviceButton.focus()
  toggleMenu(false)
  const { items, note } = checklists[selectedService]
  get('#service-title').textContent = serviceName(selectedService)
  get('#service-list').replaceChildren(...items.map(item => {
    const row = document.createElement('li')
    row.textContent = item
    return row
  }))
  get('#service-note').textContent = note
  details.showModal()
}))
all('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
})

// All displayed totals, summaries and email drafts use this same calculation.
const frequencyLabels = { once: 'One-off', weekly: 'Weekly', fortnightly: 'Fortnightly' }
function calculate() {
  const key = service.value
  const rule = rates[key]
  const bedrooms = Number(get('#bedrooms').value)
  const bathrooms = Number(get('#bathrooms').value)
  const frequency = key === 'regular' ? estimate.elements.frequency.value : 'once'
  const rooms = rule.base + (bedrooms - 1) * rule.bedroom + (bathrooms - 1) * rule.bathroom
  let price = rooms * (100 - discounts[frequency]) / 100
  const added = []
  if (key !== 'lease' && estimate.elements.oven.checked) {
    price += extras.oven
    added.push('Inside oven')
  }
  if (estimate.elements.fridge.checked) {
    price += extras.fridge
    added.push('Inside fridge')
  }
  const lines = [
    serviceName(key) + ' · ' + frequencyLabels[frequency],
    bedrooms + (bedrooms === 1 ? ' bedroom' : ' bedrooms') + ' · ' +
    bathrooms + (bathrooms === 1 ? ' bathroom' : ' bathrooms'),
  ]
  if (added.length) lines.push('Extras: ' + added.join(', '))
  lines.push('Estimate: ' + money(price) + ' AUD per clean')
  return { price, lines }
}

function refreshEstimate() {
  const lease = service.value === 'lease'
  get('#frequency-options').hidden = service.value !== 'regular'
  estimate.elements.oven.disabled = lease
  estimate.elements.oven.checked = lease || ovenSelected
  get('#oven-price').textContent = lease ? 'Included' : '+' + money(extras.oven)
  all('[data-delta]').forEach(button => {
    const rooms = Number(button.parentElement.querySelector('output').value)
    button.disabled = Number(button.dataset.delta) === 1 ? rooms >= 10 : rooms <= 1
  })
  get('#amount').value = money(calculate().price)
}

let ovenSelected = false
for (const frequency of ['weekly', 'fortnightly']) {
  const saving = discounts[frequency]
  get('#' + frequency + '-saving').textContent = saving ? 'Save ' + saving + '%' : ''
}
get('#fridge-price').textContent = '+' + money(extras.fridge)
estimate.addEventListener('change', event => {
  if (event.target === estimate.elements.oven) ovenSelected = event.target.checked
  refreshEstimate()
})
all('[data-delta]').forEach(button => button.addEventListener('click', () => {
  const counter = button.parentElement.querySelector('output')
  counter.value = Number(counter.value) + Number(button.dataset.delta)
  refreshEstimate()
}))

function showStep(second) {
  estimate.hidden = second
  request.hidden = !second
  get('#quote-step').textContent = second ? 'Step 2 of 2' : 'Step 1 of 2'
  get('#quote-title').textContent = second ? 'Plan your visit' : 'Get a free quote'
  clearStatus()
  quote.scrollTop = 0
  if (quote.open) get('#quote-title').focus({ preventScroll: true })
}
function openQuote(key) {
  toggleMenu(false)
  if (key) service.value = key
  refreshEstimate()
  showStep(false)
  quote.showModal()
}
all('[data-quote]').forEach(button => button.addEventListener('click', () => openQuote()))
get('#price-service').addEventListener('click', () => {
  details.close()
  openQuote(selectedService)
})
get('#edit').addEventListener('click', () => showStep(false))
estimate.addEventListener('submit', event => {
  event.preventDefault()
  get('#summary').textContent = calculate().lines.join('\n')
  get('#day').min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Australia/Melbourne' }).format(new Date())
  showStep(true)
})

const statusLine = get('#request-status')
const fallback = request.querySelector('textarea')
function clearStatus() {
  statusLine.textContent = ''
  fallback.hidden = true
}
function draft() {
  const day = get('#day').value
  const lines = [
    'Hello Brightly,', '',
    'Could you confirm the price and availability for this clean?', '',
    ...calculate().lines, 'Suburb: ' + get('#suburb').value.trim(),
  ]
  if (day) lines.push('Preferred date: ' + day.split('-').reverse().join('/'))
  return lines.concat('', 'Thank you!').join('\r\n')
}
request.addEventListener('input', clearStatus)
function emailDraftUrl() {
  const subject = 'Cleaning enquiry — ' + serviceName(service.value)
  return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(draft())
}
request.addEventListener('submit', event => {
  event.preventDefault()
  window.location.href = emailDraftUrl()
  statusLine.textContent = 'No email app? Copy the request and send it to the address below.'
})
get('#copy').addEventListener('click', async () => {
  if (!request.reportValidity()) return
  const text = draft()
  try {
    await navigator.clipboard.writeText(text)
    statusLine.textContent = 'Request copied. Send it to the address below.'
  } catch {
    fallback.value = text
    fallback.hidden = false
    fallback.select()
    statusLine.textContent = 'Copy the text below and email it to us.'
  }
})
