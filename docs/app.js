import * as tesla from './tesla.js'

const calculators = { tesla }
const menu = document.querySelector('select')
const form = document.querySelector('form')
const results = document.querySelector('section')
for (const [id, calculator] of Object.entries(calculators)) {
  menu.add(new Option(calculator.title, id))
}
menu.onchange = () => location.hash = menu.value
window.onhashchange = load
form.onsubmit = event => event.preventDefault()

function load() {
  const id = location.hash.slice(1)
  menu.value = Object.hasOwn(calculators, id) ? id : 'tesla'
  const { title, intro, groups, render, controls = '', groupControls = {}, setup } = calculators[menu.value]
  document.title = `${title} | Figurebook`
  document.querySelector('h1').textContent = title
  document.querySelector('#intro').textContent = intro
  const key = `figurebook:${menu.value}`
  const status = document.querySelector('#storage')
  let saved
  try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
  document.querySelector('#fields').innerHTML = controls + Object.entries(groups).map(([name, fields], index) => `
    <fieldset><legend><span>0${index + 1}</span>${name}</legend>
      ${fields.map(([key, label, unit, value, max = 10000000, step = 0.01, min = 0]) => `
        <label>${label}<span class="input">${unit === '$' ? '$' : ''}
          <input type="number" required name="${key}" value="${value}" min="${min}" max="${max}" step="${step}">
          ${unit === '$' ? '' : unit}</span></label>`).join('')}
      ${groupControls[name] || ''}
    </fieldset>`).join('')
  for (const input of form.querySelectorAll('input')) {
    if (typeof saved?.[input.name] !== 'number') continue
    if (input.type === 'radio') input.checked = Number(input.value) === saved[input.name]
    else input.value = saved[input.name]
  }
  let updateControls = setup?.(form)
  function update(reset = false) {
    const values = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, Number(value)]))
    const invalid = form.querySelector('input:invalid')
    const output = invalid ? { error: invalid.validationMessage } : render(values)
    updateControls?.(output)
    document.querySelector('#error').textContent = output.error || ''
    results.innerHTML = output.html || `<div class="card">${output.error}</div>`
    if (!output.html) {
      status.textContent = 'Changes not saved'
      return
    }
    try {
      if (reset) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(values))
      status.textContent = reset ? 'Example values' : '✓ Saved in this browser'
    } catch { status.textContent = 'Browser storage unavailable' }
  }
  form.oninput = () => update()
  form.onreset = event => {
    event.preventDefault()
    for (const input of form.querySelectorAll('input')) {
      if (input.type === 'radio') input.checked = input.defaultChecked
      else input.value = input.defaultValue
    }
    updateControls = setup?.(form)
    update(true)
  }
  update(!saved)
}
load()
