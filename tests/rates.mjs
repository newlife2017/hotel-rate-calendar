import assert from 'node:assert/strict'
import { preview, apply } from '../components/shoubian-rates/rules.js'
import { example } from '../pages/index/sample.js'
const [a,b] = example(new Date(2026,11,31,22))
const [thu,fri,sat,sun] = a.rows
assert.equal(fri.date, '2027-01-01')
const selected = [fri.date,sat.date,sat.date]
const rule = {priceMode:'add',price:'30',quotaMode:'set',quota:''}
const {list,diff} = preview(a.rows,selected,rule)
assert.deepEqual(list.slice(0,4).map(d=>d.nextPrice),[29800,32800,38800,29800])
assert.equal(list[2].actual,1)
assert.equal(diff.length,2)
assert.ok(!diff[0].quota)
const after = apply(a.rows,diff)
assert.equal(after[3],sun)
assert.equal(b.rows[1].price,33800)
assert.equal(fri.price,29800)
assert.throws(()=>apply(after,diff),/重新预览/)
const close=preview(after,[sat.date],{...rule,price:'',quota:'0'})
assert.equal(close.list[2].actual,0)
assert.equal(apply(after,close.diff)[2].quota,0)
assert.throws(()=>apply(after.map(r=>({...r,capacity:0})),close.diff), /数据有变/)
assert.throws(()=>preview(a.rows,selected,{...rule,quota:'1.5'}), /整数/)
assert.equal(preview(a.rows,[thu.date],{...rule,price:'0.09'}).list[0].nextPrice,29809)
console.log('通过：跨年日期、重复日期只加一次、周日与另一房型不变、余量留空和清零、可订上限、输入校验、过期修改、金额精度')
