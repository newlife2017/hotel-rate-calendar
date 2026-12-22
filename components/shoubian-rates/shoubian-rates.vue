<template>
  <view class="rate">
    <view class="rbar">
      <button :disabled="offset===0" @click="turn(-7)" aria-label="上一周">‹</button>
      <text>{{ short(first) }} — {{ short(last) }}</text>
      <button :disabled="offset+7>=rows.length" @click="turn(7)" aria-label="下一周">›</button>
    </view>
    <view class="rtabs">
      <button v-for="(label,i) in groups" :key="label" :class="{active: preset===i}" @click="choose(i)">{{label}}</button>
    </view>
    <view class="line headings"><text>日期</text><text>房价 / 元</text><text>余量</text><text>可订</text></view>
    <button v-for="day in result.list" :key="day.date" :class="['line','day',day.picked?'picked':'']" @click="toggle(day.date)">
      <view class="rdate"><text class="square">{{day.picked?'✓':''}}</text><text>周{{'日一二三四五六'[day.weekday]}}</text><text class="small">{{short(day)}}</text></view>
      <view><text v-if="day.price!==day.nextPrice" class="old">{{money(day.price)}}</text><text :class="{blue:day.price!==day.nextPrice}">{{money(day.nextPrice)}}</text></view>
      <view><text v-if="day.quota!==day.nextQuota" class="old">{{day.quota}}</text><text :class="{blue:day.quota!==day.nextQuota}">{{day.nextQuota}}</text></view>
      <view><text :class="['count',day.actual===0?'zero':day.actual<day.nextQuota?'low':'']">{{day.actual || '停售'}}</text></view>
    </button>
    <view class="rcap">{{ note }}</view>
    <view class="rform">
      <view class="rpair" v-for="f in fields" :key="f.key">
        <text>{{f.label}}</text>
        <button :aria-label="'切换'+f.label+'操作'" @click="cycle(f.key)">{{labels[form[f.key+'Mode']]}} ⌄</button>
        <input type="text" :aria-label="f.label" :value="form[f.key]" placeholder="留空不改" :maxlength="9" @input="edit(f.key,$event)" />
        <text>{{f.unit}}</text>
      </view>
    </view>
    <view :class="['rhint', result.error?'bad':'']">{{result.error || ('已选 '+selected.length+' 天 · '+result.diff.length+' 天有变化')}}</view>
    <view class="actions">
      <button class="clear" @click="clear">清空</button>
      <button class="confirm" @click="confirm" :disabled="!result.diff.length || busy">{{busy?'处理中…':action}}</button>
    </view>
  </view>
</template>
<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { preview } from './rules.js'
const props = defineProps({
  rows:{type:Array,required:true}, demo:Boolean, busy:Boolean, action:{type:String,default:'确认调整'}
})
const emit=defineEmits(['change'])
const groups=['周五、周六','周六、周日','整周','清除日期']
const labels={add:'增加',subtract:'减少',set:'设为'}
const fields=[{key:'price',label:'房价',unit:'元'},{key:'quota',label:'余量',unit:'间'}]
const form=reactive({priceMode:'add',price:props.demo?'30':'',quotaMode:'set',quota:''})
const selected=ref([]), preset=ref(0), offset=ref(0)
const week=computed(()=>props.rows.slice(offset.value,offset.value+7))
const first=computed(()=>week.value[0]), last=computed(()=>week.value[week.value.length-1])
const money=cents=>String(cents/100)
const short=day=>day ? day.date.slice(5).replace('-','/') : ''
const result=computed(()=>{
  try{return preview(week.value,selected.value,form)}
  catch(e){
    try{return {...preview(week.value,selected.value,{}), error:e.message}}
    catch{return {list:[],diff:[],error:e.message}}
  }
})
const note=computed(()=>{
  const row=result.value.list.find(r=>r.actual<r.nextQuota)
  return row ? short(row)+' 余量填 '+row.nextQuota+' 间，受占用限制，实际可订 '+row.actual+' 间。' : '余量留空不改，选「设为」填 0 可暂停该晚销售。'
})
function choose(i) {
  preset.value=i
  selected.value=week.value.filter(d=>i===2 || (i===0 && [5,6].includes(d.weekday)) || (i===1 && [6,0].includes(d.weekday))).map(d=>d.date)
}
function toggle(date) {
  preset.value=-1
  selected.value=selected.value.includes(date) ? selected.value.filter(d=>d!==date) : [...selected.value,date]
}
function edit(key,e) { form[key]=e.detail?.value ?? e.target.value }
function cycle(key) {
  const field=key+'Mode'
  form[field]={add:'subtract',subtract:'set',set:'add'}[form[field]]
}
function clear() {form.price='';form.quota='';choose(3)}
function turn(delta) {offset.value+=delta;choose(preset.value<0?3:preset.value)}
watch(()=>props.rows,()=>{if(offset.value>=props.rows.length)offset.value=0;choose(3);form.price='';form.quota=''})
function confirm() {
  if (!props.busy && result.value.diff.length) emit('change',result.value.diff)
}
choose(props.demo?0:3)
</script>
<style scoped>
.rate{background:#fff;color:#182f51;padding:12px 16px 17px;font-size:14px;font-weight:500;font-variant-numeric:tabular-nums;text-align:left}
.rate button{font:inherit;box-sizing:border-box;margin:0;padding:0;appearance:none;background:none;color:inherit;line-height:1.35;border:0;border-radius:8px;cursor:pointer;text-align:center;min-width:0}
.rate button::after{border:0}
.rate button[disabled]{opacity:.4;cursor:default}
.rbar,.rtabs,.rdate,.rform,.rpair,.actions{display:flex;align-items:center}
.rbar{justify-content:space-between;font-weight:700;font-size:17px}
.rbar button{background:#f1f5fb;color:#2d55ac;font-size:23px;width:34px;height:32px}
.rtabs{margin:13px 0 10px;gap:5px}
.rtabs button{font-size:12px;background:#f4f6fa;color:#4c5f79;flex:1;min-height:33px}
.rtabs button.active{background:#204ed9;color:white}
.line{display:grid!important;grid-template-columns:35% 32% 15% 18%;align-items:center;width:100%;text-align:center}
.headings{font-size:12px;color:#6a7990;height:26px}
.headings>text:first-child,.headings>span:first-child,.headings>uni-text:first-child{text-align:left;padding-left:6px}
.rate .day{margin:2px 0;font-weight:600;min-height:40px}
.rdate{gap:5px;padding-left:6px;font-size:13px;flex-wrap:wrap}
.rdate .small{font-size:11px;color:#647a9c;font-weight:400}
.square{box-sizing:border-box;border:1px solid #ccd6e3;display:inline-block;width:16px;height:16px;line-height:14px;border-radius:5px;font-size:12px}
.rate .picked{background:#edf3ff;color:#113a8b}
.picked .square,.rate button.confirm{background:#204ed9;color:white;border-color:#204ed9}
.old{text-decoration:line-through;color:#7182a0;font-weight:400;margin-right:6px;display:inline-block;font-size:11px}
.blue{display:inline-block;color:#124dda;font-weight:700}
.count{display:inline-block;min-width:31px;padding:3px 4px;border-radius:6px;background:#e8f9f4;color:#00775b;font-size:13px}
.low{background:#ffebcc;color:#974600}
.zero{background:#fce9ed;color:#a82446;font-size:12px}
.rcap{margin:9px 0 14px;border-radius:8px;background:#fff7e7;padding:9px 10px;color:#875011;font-size:12px;line-height:1.5}
.rform{flex-direction:column;gap:8px}
.rpair{box-sizing:border-box;width:100%;gap:10px;color:#495f7c;font-size:13px}
.rpair button{width:78px;height:36px;background:#edf2fb;color:#174394}
.rpair input,.rpair uni-input{margin:0;line-height:36px;box-sizing:border-box;min-width:0;width:60px;flex:1;border:1px solid #d4dfed;height:36px;padding:0 9px;border-radius:8px;color:#102c4f;background:white;font-size:14px}
.rhint{font-size:12px;color:#586d88;margin:13px 0 9px}
.bad{color:#a82446}
.actions{gap:9px}
.rate .actions button{height:43px;font-size:15px;font-weight:600;border-radius:10px}
.rate .clear{width:25%;color:#324666;background:#edf1f7}
.rate .confirm{flex:1}
@media(max-width:365px){.rate{padding:10px 9px}.rdate{gap:3px;padding-left:3px;font-size:12px}.rtabs button{font-size:11px}.old{margin-right:3px}.rate .day{font-size:13px}}
</style>
