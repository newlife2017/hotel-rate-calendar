export function example(start = new Date()) {
  const pad = n => String(n).padStart(2, '0')
  // 从下一个周四（含当天）排出四周，便于对比周五、周六、周日。
  return ['庭院大床房','露台双床房'].map((name, i) => ({
    id: 'type-' + i, name,
    rows:Array.from({length:28}, (_, n) => {
      const d = new Date(start.getFullYear(),start.getMonth(),start.getDate()+(4-start.getDay()+7)%7+n,12)
      const weekday = d.getDay()
      const date = [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join('-')
      return {date, weekday, price: (weekday === 6 ? 35800 : 29800)+i*4000,
        quota: weekday===6 ? 3 : 4, capacity: weekday===6 ? 1+i : 4 }
    })
  }))
}
