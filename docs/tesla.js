export const title = 'Tesla on Turo'
export const intro = 'Salem, NH · See what a second car adds to your budget after rentals, charging and gas savings.'

// Dealer asking prices include documentation fees. Original list prices are estimates for NH registration.
const listings = [
  [2024, 'Y', 52349, 34489, 48000, '7SAYGDEE3RA285723'],
  [2024, 'Y', 34121, 40998, 48000, '7SAYGAEE7RF041588'],
  [2027, 'Y L', 0, 65630, 63990],
  [2024, '3', 20118, 39344, 48000, '5yj3e1eb2rf792021'],
  [2021, '3', 49012, 26896, 47000, '5yj3e1eb6mf988049'],
  [2022, '3', 108996, 22092, 55000, '5yj3e1eb5nf313973'],
  [2021, 'Y', 80944, 26469, 52000, '5yjygaee3mf265317'],
  [2023, 'Y', 51110, 32727, 50000, '7saygdee8pf768947'],
  [2023, 'Y', 26139, 35896, 50000, '7saygdee2pa114846'],
]

export const controls = `
  <div class="goals" role="radiogroup" aria-label="Ownership goal">
    <label><input type="radio" name="profitMode" value="0" checked>Personal use</label>
    <label><input type="radio" name="profitMode" value="1">Rental profit</label>
  </div>
  <label class="budget">Target monthly budget
    <span class="input">$<input type="number" name="budget" value="500" min="0" max="10000000" step="0.01" required></span>
  </label>
  <div class="planner">
    <div class="row"><label for="planned">Planned rental days</label><output for="planned"></output></div>
    <div class="meter">
      <div class="bars" aria-hidden="true">${'<i></i>'.repeat(30)}<span class="goal"></span><span class="even"></span></div>
      <input type="range" id="planned" min="0" max="30" step="1" aria-describedby="thresholds">
    </div>
    <div class="row scale"><span>0 days</span><span>30 days</span></div>
    <div class="row" id="thresholds"><span class="goal"></span><span class="even"></span></div>
    <small id="trip-limit"></small>
    <div class="mobile-plans hero" aria-live="polite"></div>
  </div>
  <div class="premium">
    <div class="row"><label for="premium">Model Y L rental premium</label><output for="premium"></output></div>
    <input type="range" name="premium" id="premium" value="0" min="0" max="100" step="1">
    <small>0% to 100% above the base rate · Same booked days</small>
  </div>
  <label>Vehicle · 2024+ shortlist for FSD (Supervised)
    <select id="listing"><option value="">Custom vehicle</option>
      ${listings.map(([year, model, miles, price], i) => `<option value="${i}" ${year < 2024 ? 'hidden' : ''}>${year} Model ${model} AWD · ${miles ? miles.toLocaleString('en-US') + ' mi' : '6 seats'} · $${price.toLocaleString('en-US')}</option>`).join('')}
    </select>
  </label>
  <small id="source"></small>
  <small>Verify <a href="https://www.tesla.com/support/full-self-driving-subscriptions">FSD eligibility</a> under Controls → Upgrades. Year alone doesn’t guarantee support.</small>
  <label class="older"><input type="checkbox" id="older">Include older cars for hardware checks</label>`

export function setup(form) {
  const { price, modelYear, msrp, stateFee, start, included } = form.elements
  const { premium, rate } = form.elements
  function showPremium() {
    const label = `+${premium.value}% · ${money(longRate(+rate.value, +premium.value))}/day`
    form.querySelector('.premium output').value = label
    premium.setAttribute('aria-valuetext', label)
  }
  premium.oninput = rate.oninput = showPremium
  showPremium()
  const picker = form.querySelector('#listing')
  const source = form.querySelector('#source')
  const older = form.querySelector('#older')
  older.checked = +modelYear.value < 2024
  older.onchange = () => {
    for (const [i, [year]] of listings.entries()) picker.options[i + 1].hidden = year < 2024 && !older.checked
    if (picker.selectedOptions[0]?.hidden) {
      picker.value = '0'
      picker.dispatchEvent(new Event('change'))
    }
  }
  function match() {
    const index = listings.findIndex(([year, , , cost]) => year === +modelYear.value && cost === +price.value)
    picker.value = index < 0 ? '' : String(index)
    if (index < 0) {
      source.textContent = 'Check the original list price and state fee for your vehicle.'
      return
    }
    const [year, model, , , , vin] = listings[index]
    if (model === 'Y L') {
      source.innerHTML = `<a href="https://electrek.co/2026/12/14/tesla-model-y-l-price-64000-wait-spring-2027/">Launch Series ↗</a> · April 2027 scenario, not a Salem delivery quote. Includes order and destination fees. Check the 12-month FSD offer.`
      return
    }
    if (year === 2024 && model === 'Y') {
      source.innerHTML = `<a href="https://www.capitalone.com/cars/vehicle-details/2024/Tesla/Model+Y/Long+Range/${vin}">${index === 0 ? 'Wakefield Auto Gallery' : 'CarMax Danvers'} ↗</a> · Long Range · Dec 28, 2026. Verify price and availability.`
      return
    }
    const slug = `tesla-model-${model.toLowerCase()}-long-range`
    source.innerHTML = `<a href="https://myecoauto.com/for-sale/used-${slug}-north-boston-ma/${year}-${slug}-${vin}" target="_blank" rel="noopener">Eco Auto ↗</a> · Dec 28, 2026 · Includes $899 doc fee. Verify availability and original MSRP.`
  }
  picker.onchange = () => {
    if (!picker.value) {
      source.textContent = 'Enter your price and registration details below.'
      return
    }
    const [year, model, , cost, list] = listings[picker.value]
    price.value = cost
    modelYear.value = year
    msrp.value = list
    stateFee.value = model === '3' ? 48 : 66
    start.value = Math.max(year, new Date().getFullYear())
    included.value = model === 'Y L' ? 12 : 0
    price.dispatchEvent(new Event('input', { bubbles: true }))
  }
  price.oninput = modelYear.oninput = match
  match()
  older.onchange()
  const { days, airport, mht, planned } = form.elements
  planned.oninput = () => {
    days.value = Math.max(+planned.value, +airport.value + +mht.value)
  }
  return ({ budgetDays, fullDays, plans, cleaningSummary, error }) => {
    form.querySelector('#cleaning-summary').innerHTML = cleaningSummary || ''
    planned.value = days.value
    const trips = +airport.value + +mht.value
    form.querySelector('#trip-limit').textContent = trips ? `Minimum ${target(trips)} for airport trips. Targets use your average earnings per booked day.` : ''
    form.querySelector('.mobile-plans').innerHTML = plans || ''
    form.querySelector('.planner output').value = `${planned.value} / 30`
    form.querySelectorAll('.bars i').forEach((bar, i) => bar.classList.toggle('filled', i < +planned.value))
    for (const [name, label, count] of [['goal', 'Budget', budgetDays], ['even', 'Break-even', fullDays]]) {
      const marker = form.querySelector(`.bars .${name}`)
      marker.hidden = !!error || count > 30
      if (!marker.hidden) marker.style.left = `${count / 30 * 100}%`
      form.querySelector(`#thresholds .${name}`).textContent = `${label}: ${error ? '—' : target(count)}`
    }
  }
}

export const groups = {
  'Purchase & financing': [
    ['price', 'Purchase incl. dealer fees', '$', listings[0][3]],
    ['down', 'Down payment', '$', 5000],
    ['apr', 'Interest rate (APR)', '%', 6, 100],
    ['term', 'Loan term', 'mo', 60, 120, 1, 1],
  ],
  'Turo rentals': [
    ['rate', 'Base daily rental rate', '$', 85],
    ['days', 'Days rented / month', 'days', 8, 30, 1],
    ['fee', 'Turo’s share', '%', 20, 100],
    ['daily', 'Daily costs excl. cleaning', '$', 10],
  ],
  'Washing & detailing': [
    ['tripDays', 'Days per rental', 'days', 4, 30, 1, 1],
    ['detail', 'Interior detail / visit', '$', 99],
    ['wash', 'Single wash', '$', 12],
    ['membership', 'Wash pass / month', '$', 22],
  ],
  'Airport delivery from Salem': [
    ['airport', 'Logan trips / month', 'trips', 0, 30, 1],
    ['mht', 'MHT trips / month', 'trips', 0, 30, 1],
    ['busHome', 'Logan bus home', '$', 13],
    ['busBack', 'Bus back to Logan', '$', 13],
    ['mhtCost', 'MHT travel & parking / trip', '$', 30],
    ['delivery', 'Delivery charged / trip', '$', 0],
  ],
  'Personal driving · monthly': [
    ['miles', 'Tesla miles', 'mi', 600, 20000, 1],
    ['displaced', 'Replacing gas driving', '%', 75, 100],
    ['mpg', 'Gas car efficiency', 'mpg', 25, 300, 0.1, 1],
    ['gas', 'Gas per gallon', '$', 3.25, 30, 0.001],
    ['energy', 'Wall kWh / 100 mi', 'kWh', 32, 150, 0.1, 1],
    ['electric', 'All-in price / kWh', '¢', 25, 500],
  ],
  'Monthly expenses': [
    ['fsd', 'FSD (Supervised)', '$', 99],
    ['included', 'FSD months included', 'mo', 0, 12, 1],
    ['insurance', 'Insurance', '$', 200],
    ['other', 'Other fixed costs', '$', 50],
  ],
  'NH registration': [
    ['modelYear', 'Model year', '', listings[0][0], 2100, 1, 2008],
    ['start', 'Registration year', '', new Date().getFullYear(), 2100, 1, 2008],
    ['msrp', 'Original MSRP (est.)', '$', listings[0][4]],
    ['stateFee', 'State weight fee / year', '$', 66],
    ['local', 'Other town fees / year', '$', 0],
    ['upfront', 'Title, plates & extras', '$', 43],
  ],
  'Five-year resale estimates': [
    ['sale', 'Model Y AWD', '$', 15000],
    ['saleL', 'Model Y L AWD', '$', 30000],
  ],
  'Selected vehicle sale': [
    ['years', 'Years before sale', 'yr', 5, 30, 1, 1],
    ['customSale', 'Other year or vehicle', '$', 15000],
  ],
}

export const groupControls = {
  'Washing & detailing': `<div class="cleaning">
    <small>At least once a month, even with no rentals. A return counts toward that minimum. Remove any cleaning already in daily costs.</small>
    ${[['detailEach', 'Interior detail', 'Monthly', 'Each return', 0], ['washEach', 'Exterior wash', 'Monthly', 'Each return', 1], ['usePass', 'Wash billing', 'Per wash', 'Monthly pass', 0]].map(([name, label, first, second, initial]) => `
      <div class="cleaning-choice"><b>${label}</b><div class="goals" role="radiogroup" aria-label="${label}">
        ${[first, second].map((text, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === initial ? 'checked' : ''}>${text}</label>`).join('')}
      </div></div>`).join('')}
    <div id="cleaning-summary" aria-live="polite"></div>
    <small>Local examples · Dec 2026. <a href="https://www.klemmsexpress.com/detailing/">Klemm’s Haverhill</a> Express Interior starts at $99. <a href="https://scrubadub.com/salem-car-wash/">ScrubaDub Salem</a> Superior touch-free with underwash: $12 or $22/month. <a href="https://scrubadub.com/faq/">Pass rules</a>: one personal vehicle, one wash/day at that site. Confirm Turo eligibility and pricing first.</small>
  </div>`,
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const money = n => usd.format(Math.abs(n) < 0.005 ? 0 : n)
const target = n => n === Infinity ? 'Unreachable' : n > 30 ? 'Over 30 days' : `${n} ${n === 1 ? 'day' : 'days'}`
const longRate = (rate, premium) => Math.round(Math.round(rate * 100) * (100 + premium) / 100) / 100
const row = (label, value) => `<div class="row"><span>${label}</span><b>${money(value)}</b></div>`

export function render({ profitMode, budget = 500, premium = 0, price, down, apr, term, rate, days, fee, daily, tripDays, detail, wash, membership, detailEach = 0, washEach = 1, usePass = 0, airport, busHome, busBack, mht, mhtCost, delivery, miles, displaced, mpg, gas, electric, energy, fsd, included, insurance, other, modelYear, start, msrp, stateFee, local, upfront, years, sale, saleL, customSale }) {
  if (down > price) return { error: 'Down payment cannot exceed the purchase price.' }
  if (airport + mht > days) return { error: 'Combined Logan and MHT trips cannot exceed rented days.' }
  if (modelYear > start + 1) return { error: 'Check the model and registration years.' }
  const interest = apr / 1200
  const annuity = months => interest ? -Math.expm1(-months * Math.log1p(interest)) / interest : months
  const charging = miles * energy * electric / 10000
  const gasSaved = miles * displaced / 100 / mpg * gas
  const driving = profitMode ? 0 : charging - gasSaved
  // Keep the airport share used by the day targets, with at least one return per airport trip.
  const returns = n => Math.max(Math.ceil(n / tripDays), days ? Math.ceil(n * (airport + mht) / days) : 0)
  const trips = returns(days)
  const washes = washEach ? Math.max(1, trips) : 1
  const details = detailEach ? Math.max(1, trips) : 1
  const washCost = usePass ? membership : wash * washes
  const detailCost = detail * details
  const minimum = detail + (usePass ? membership : wash)
  const extraPerTrip = (detailEach ? detail : 0) + (washEach && !usePass ? wash : 0)
  const extra = n => Math.max(0, returns(n) - 1) * extraPerTrip
  const fixed = insurance + other + fsd + minimum
  const savings = Math.round(wash * 100) * washes - Math.round(membership * 100)
  const threshold = Math.floor(Math.round(membership * 100) / Math.round(wash * 100)) + 1
  const cleaningSummary = `
    <div class="row"><b>Cleaning / month</b><b>${money(washCost + detailCost)}</b></div>
    <small>${trips} ${trips === 1 ? 'return' : 'returns'} · ${details} ${details === 1 ? 'detail' : 'details'} · ${washes} ${washes === 1 ? 'wash' : 'washes'}</small>
    <small>${money(wash * washes)} individually vs. ${money(membership)} for the pass. ${savings === 0 ? 'Same price.' : `${savings > 0 ? 'The pass saves' : 'Single washes save'} ${money(Math.abs(savings) / 100)}/mo.`} ${threshold <= 30 ? `The pass costs less at ${threshold}+ washes/month.` : 'The pass won’t save money within 30 washes.'}</small>`
  const loganCost = airport * (15 + busHome + busBack)
  const airportCost = loganCost + mht * mhtCost
  const deliveryIncome = delivery * (airport + mht)
  function ownership(model, price, modelYear, msrp, start, stateFee, included) {
    const dailyRate = model === 'Y L' ? longRate(rate, premium) : rate
    const gross = dailyRate * days + deliveryIncome
    const perDay = dailyRate * (1 - fee / 100) - daily + (days ? (deliveryIncome * (1 - fee / 100) - airportCost) / days : 0)
    const earnings = n => n * perDay - extra(n)
    const netRent = earnings(days)
    function needed(cost) {
      // A new booking can cost more to clean than its first day earns.
      for (let n = 0; n <= 30; n++) if (earnings(n) >= cost - 1e-9) return n
      return perDay <= 0 ? Infinity : 31
    }
    const deposit = Math.min(price, down)
    const payment = (price - deposit) / annuity(term)
    const registration = Array.from({length: Math.max(years, 5)}, (_, i) => {
      const age = Math.max(0, start + i - modelYear)
      const mills = Math.max(3, 18 - 3 * age)
      const town = Math.max(5, Math.round(Math.round(msrp / 100) * mills / 10))
      return town + stateFee + 100 + local
    })
    const baseline = fixed + payment + registration[0] / 12 + driving - fsd * included / 12
    function projection(duration) {
      const months = duration * 12
      const paid = Math.min(term, months)
      const balance = payment * annuity(term - paid)
      const totalRegistration = registration.slice(0, duration).reduce((sum, amount) => sum + amount, 0)
      const resale = duration !== 5 ? customSale : model === 'Y L' ? saleL : model === 'Y' ? sale : customSale
      const cash = (netRent - fixed - driving) * months + fsd * included - payment * paid - totalRegistration
      const profit = cash + resale - balance - deposit - upfront
      const outlay = deposit + upfront + payment * paid + (fixed + daily * days + airportCost + extra(days)) * months - fsd * included + balance + totalRegistration
      return { totalRegistration, balance, cash, profit, outlay, resale, purchase: deposit + upfront + payment * paid }
    }
    return { price, modelYear, payment, registration, baseline, included, dailyRate, gross, netRent, perDay, earnings, needed, projection }
  }
  const currentModel = listings.find(([year, , , cost]) => year === modelYear && cost === price)?.[1]
  const selected = ownership(currentModel, price, modelYear, msrp, start, stateFee, included)
  const { payment, registration, baseline, dailyRate, gross, netRent, perDay, needed } = selected
  const { totalRegistration, balance, cash, profit, outlay, resale } = selected.projection(years)
  const loanDays = needed(payment)
  const fullDays = needed(baseline)
  const monthly = netRent - baseline
  const budgetDays = needed(baseline - budget)
  const targetMonthly = budgetDays <= 30 ? selected.earnings(budgetDays) - baseline : null
  const comparison = [listings[0], listings[2]].map(([year, model, , cost, list]) => {
    const car = currentModel === model ? selected : ownership(model, cost, year, list, Math.max(new Date().getFullYear(), year), 66, model === 'Y' ? 0 : 12)
    const rentals = car.needed(car.baseline - budget)
    const shortfall = car.baseline - car.netRent - budget
    const requiredGross = car.baseline - budget + airportCost + daily * days + extra(days) - deliveryIncome * (1 - fee / 100)
    const requiredRate = requiredGross <= 0 ? 0 : days && fee < 100 ? Math.ceil(requiredGross / (days * (1 - fee / 100)) * 100 - 1e-9) / 100 : Infinity
    return { ...car, model, rentals, shortfall, requiredRate, five: car.projection(5) }
  })
  const compare = (label, value) => `<tr><th scope="row">${label}</th>${comparison.map(car => `<td>${value(car)}</td>`).join('')}</tr>`
  const headings = `<thead><tr><th scope="col">AWD</th>${comparison.map(car => `<th scope="col">Model ${car.model}<small>${car.modelYear}</small></th>`).join('')}</tr></thead>`
  const difference = comparison[0].five.profit - comparison[1].five.profit
  const tone = value => value < -0.005 ? 'loss' : 'gain'
  const amount = value => value === null ? '—' : `${value >= 0.005 ? '+' : ''}${money(profitMode ? value : Math.abs(value))}`
  const metric = value => profitMode ? 'Monthly cash flow' : value >= 0.005 ? 'Monthly surplus' : 'Monthly cost'
  let note = 'Your current plan meets your budget.'
  if (targetMonthly === null) note = 'This budget is out of reach in 30 days.'
  else if (!budgetDays) note = 'No rentals needed to meet your budget.'
  else if (days < budgetDays) note = `Rent ${target(budgetDays - days)} more to meet your budget.`
  else if (-monthly > budget + 1e-9) note = 'This plan exceeds your budget. Fewer returns can reduce cleaning costs.'
  const plans = `
      <div class="plans">
        ${[['Current', days, monthly], ['Target', budgetDays, targetMonthly]].map(([label, count, value]) => `
          <div><b>${label} plan</b><small>${metric(value)}</small>
            <div class="amount ${profitMode ? tone(value) : 'gain'}">${amount(value)}</div>
            <b>${target(count)}${value === null ? '' : ' rented'}</b>
            <small>${value === null ? 'Outside this month' : `${target(30 - count)} ${profitMode ? 'unbooked' : 'for personal use'}`}</small>
          </div>`).join('')}
      </div>
      <p class="budget-note">${note}</p>`
  return { budgetDays, fullDays, plans, cleaningSummary, html: `
    <article class="hero card">
      <div class="row"><h2>Monthly plans</h2><span class="badge">${money(budget)} budget</span></div>
      ${plans}
      <p>First-year averages${included ? ` · ${included} months of FSD included` : ''}. ${profitMode ? `Current net rental income: ${money(netRent)} before ownership costs.` : `${money(baseline)} without Turo · ${money(netRent)} net from current rentals. Days left exclude turnaround time.`}</p>
      <div class="targets">
        <div>Cover loan payment<b>${target(loanDays)}</b></div>
        <div>Cover all monthly costs<b>${target(fullDays)}</b></div>
      </div>
      ${perDay <= 0 ? '<p>Rentals earn nothing after fees and daily costs. Raise the rate or reduce costs.</p>' : ''}
    </article>
    <article class="card comparison">
      <h2>Model Y comparison</h2>
      <p>First year · ${money(budget)}/mo budget · Y L premium +${premium}%</p>
      <table>
        ${headings}
        <tbody>
          ${compare('Daily rate', car => money(car.dailyRate))}
          ${compare('Purchase price', car => money(car.price))}
          ${compare('Loan / mo', car => money(car.payment))}
          ${compare('FSD included', car => `${car.included} mo`)}
          ${compare(`Cost at ${days} days`, car => money(car.baseline - car.netRent))}
          ${compare('Vs. budget', car => Math.abs(car.shortfall) < 0.005 ? 'On target' : `${money(Math.abs(car.shortfall))} ${car.shortfall > 0 ? 'over' : 'under'}`)}
          ${compare('Rent to hit target', car => `<strong>${target(car.rentals)}</strong>`)}
          ${compare('Days left at target', car => car.rentals > 30 ? '—' : 30 - car.rentals)}
          ${compare(`Min. rate at ${days} days`, car => Number.isFinite(car.requiredRate) ? money(car.requiredRate) : 'Not possible')}
        </tbody>
      </table>
      <p>${currentModel === 'Y' || currentModel === 'Y L' ? 'Uses your selected listing and the other model’s preset.' : 'Uses the Wakefield and Launch Series presets, separate from your selection.'} Both share your financing terms, rental mix and ${profitMode ? 'rental-only costs' : 'personal driving'}. ${comparison.some(car => car.price < down) ? 'Down payment capped at purchase price.' : ''}</p>
      <p>Minimum rates are before Turo fees. Negative cost means a surplus. Days left exclude turnaround time.</p>
    </article>
    <article class="card comparison five">
      <h2>Five-year ownership</h2>
      <p>${days} rental days/month · Y L premium +${premium}%</p>
      <p class="difference">${Math.abs(difference) < 0.005 ? 'Both cars cost the same after resale.' : `The Y L costs ${money(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} after resale.`}</p>
      <table>
        ${headings}
        <tbody>
          ${compare('Down, fees & payments', car => money(car.five.purchase))}
          ${compare('Loan payoff', car => money(car.five.balance))}
          ${compare('NH registration', car => money(car.five.totalRegistration))}
          ${compare('FSD', car => money(fsd * (60 - car.included)))}
          ${compare('Insurance & other', () => money((insurance + other) * 60))}
          ${profitMode ? '' : compare('Charging less gas', () => money(driving * 60))}
          ${compare('Washes & detailing', () => money((washCost + detailCost) * 60))}
          ${compare('Rentals before cleaning', car => money(-(car.netRent + extra(days)) * 60))}
          ${compare('Resale credit', car => money(-car.five.resale))}
          ${compare('Net cost', car => `<strong>${money(-car.five.profit)}</strong>`)}
          ${compare('Average / mo', car => money(-car.five.profit / 60))}
        </tbody>
      </table>
      <p>Credits reduce cost. Resale values are editable examples, not market forecasts.</p>
    </article>
    <article class="card ledger"><h2>Monthly breakdown</h2>
      ${row('Gross rental income', dailyRate * days)}
      ${deliveryIncome ? row('Delivery revenue', deliveryIncome) : ''}
      ${row('Turo fees', -gross * fee / 100)}
      ${row('Rental day costs', -daily * days)}
      ${row(`Interior detailing × ${details}`, -detailCost)}
      ${row(usePass ? 'Monthly wash pass' : `Car washes × ${washes}`, -washCost)}
      ${airport ? row('Logan access & buses', -loganCost) : ''}
      ${mht ? row('MHT travel & parking', -mht * mhtCost) : ''}
      ${row('FSD (Supervised)', -fsd * (12 - included) / 12)}
      ${profitMode ? '' : row('Personal charging', -charging) + row('Gas avoided', gasSaved)}
      ${row('Insurance & other fixed costs', -insurance - other)}
      ${row('NH registration (year 1 ÷ 12)', -registration[0] / 12)}
      ${row('Loan payment', -payment)}
      ${row(profitMode ? 'Net cash flow' : 'Monthly budget impact', monthly)}
      ${included ? `<p>After the offer, FSD costs ${money(fsd)} per month. The projection includes paid months only.</p>` : ''}
    </article>
    <article class="card ledger"><h2>Driving from Salem</h2>
      ${profitMode ? '<p>Rental profit excludes personal charging and avoided gas. Switch to Personal use to see the household impact.</p>' : `
        ${row('Gas avoided on ' + (miles * displaced / 100).toLocaleString('en-US') + ' mi', gasSaved)}
        ${row('Charging for ' + miles.toLocaleString('en-US') + ' mi', -charging)}
        ${row('Monthly fuel savings', -driving)}
        <p>Your existing car stays in the budget. Only miles moved from that car save gas. Use electricity at the wall, including charging losses.</p>`}
      <p>Local pickup has no delivery costs. <a href="https://help.turo.com/boston-logan-international-airport-bos-hosts-B1U2OFQ9o">BOS</a>: $15 access plus both fares (${money(15 + busHome + busBack)} total). <a href="https://turo.com/us/en/car-rental/united-states/mht">MHT</a>: ${money(mhtCost)} per trip is your estimate. Include delivery charging in travel or rental costs. No charge for your time.</p>
    </article>
    <article class="card ledger"><h2>${years}-year ${profitMode ? 'return' : 'ownership'}</h2>
      ${row('Cash flow before sale', cash)}
      ${row('Down payment', -down)}
      ${row('Title, plates & extras', -upfront)}
      ${row('Net sale price', resale)}
      ${row('Loan payoff at sale', -balance)}
      ${profitMode || profit > 0 ? row('Total profit before tax', profit) : row('Total cost after resale', -profit)}
      <p>${profitMode ? `Return on total cash spent: <b>${outlay ? (100 * profit / outlay).toFixed(1) + '%' : 'N/A'}</b>` : `Net rental contribution over ${years} years: <b>${money(netRent * years * 12)}</b>.`}</p>
    </article>
    <article class="card ledger"><h2>NH registration estimate</h2>
      ${row('First annual town permit', registration[0] - stateFee - local - 100)}
      ${row('State fee, EV surcharge & extras', stateFee + 100 + local)}
      ${row('First full year', registration[0])}
      <p>${money(totalRegistration)} over ${years} years. The <a href="https://gc.nh.gov/rsa/html/XXI/261/261-153.htm">town rate</a> drops from $18 to $3 per $1,000 of original list price as the car ages. Includes $100/year for an EV. Confirm the weight fee and first partial year with <a href="https://services.dos.nh.gov/mos/vfchk">NH DMV</a>.</p>
      <p>Assumes NH delivery and registration. No MA tax, registration or excise included. Add any delivery costs or applicable tax to your price.</p>
    </article>
    <details class="card"><summary>How these estimates work</summary>
      <p>Rates, days, energy, MSRP, financing, insurance and resale are examples. Enter the host’s daily price before Turo’s share, excluding guest fees. The <a href="https://help.turo.com/en_us/earnings-plans-in-brief-us-hosts-ryy_U4gE9">Balanced plan</a> example applies the same share to airport delivery charges. Targets hold personal driving and the airport mix per booked day constant.</p>
      <p>Each booked day adds ${money(perDay)} before cleaning. We round trips up from booked days divided by days per rental, counting at least the airport trips. The first wash and detail are monthly costs; extra visits reduce rental earnings. The budget and break-even markers show the first qualifying days in a 30-day month. Another return can push costs back up.</p>
      <p>Monthly cash flow includes the loan until it ends. The projection holds rates, bookings and costs constant, then adds resale proceeds less any remaining debt. Enter sale proceeds after selling costs, before loan payoff. Resale already reflects depreciation.</p>
      <p>Return divides profit by the down payment, loan payments, payoff and operating expenses combined, after treating Turo fees as reduced revenue. It is not annualized. Figures exclude income taxes and are illustrative, not quotes.</p>
    </details>` }
}
