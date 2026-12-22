// 金额以分为单位，日期采用门店本地日历日。可售上限由调用方给出。
export function readRule(input, money) {
  const raw = String(input ?? '').trim()
  if (raw === '') return null
  if (!(money ? /^\d{1,5}(?:\.\d{1,2})?$/ : /^\d{1,5}$/).test(raw))
    throw Error(money ? '房价请填非负数，最多两位小数' : '余量请填非负整数')
  return money ? Math.round(Number(raw) * 100) : Number(raw)
}

function change(before, amount, mode, max) {
  if (amount === null) return before
  const next = mode === 'set' ? amount : mode === 'add' ? before + amount : Math.max(0, before - amount)
  if (next > max) throw Error('调整后超过上限，请检查数值')
  return next
}

export function preview(rows, selected, form) {
  const price = readRule(form.price, true)
  const quota = readRule(form.quota, false)
  const days = new Set(selected)
  const diff = []
  const list = rows.map(row => {
    if (![row.price, row.quota, row.capacity].every(v => Number.isSafeInteger(v) && v >= 0))
      throw Error('房价或库存数据不完整')
    const picked = days.has(row.date)
    const p = picked ? change(row.price, price, form.priceMode, 9999999) : row.price
    const q = picked ? change(row.quota, quota, form.quotaMode, 99999) : row.quota
    const patch = { date: row.date }
    if (p !== row.price) patch.price = { before: row.price, after: p }
    if (q !== row.quota) patch.quota = { before: row.quota, after: q, capacity: row.capacity }
    if (patch.price || patch.quota) diff.push(patch)
    return { ...row, picked, nextPrice:p, nextQuota:q, actual:Math.min(q,row.capacity) }
  })
  return { list, diff }
}

export function apply(rows, diff) {
  const byDate = new Map(rows.map(row => [row.date,row]))
  for (const {date,price,quota} of diff) {
    const now = byDate.get(date)
    if (!now || (price && now.price !== price.before) ||
        (quota && (now.quota !== quota.before || now.capacity !== quota.capacity)))
      throw Error(date + ' 数据有变，请重新预览')
  }
  const changes = new Map(diff.map(item => [item.date,item]))
  return rows.map(row => {
    const item = changes.get(row.date)
    return item ? { ...row, price:item.price?.after ?? row.price, quota:item.quota?.after ?? row.quota } : row
  })
}
