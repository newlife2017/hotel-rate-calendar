# 酒店房价房量日历 · uni-app Vue 3

手边酒店的单店日历示例。假设民宿想把本周五和周六各涨 30 元，周日照旧。点一下就能看到两晚的新旧价格，还能核对每晚到底能订几间。

[在线试调两晚房价](https://www.shoubianjiudian.com/tool/hotel-rate-calendar/)

<img src="preview.png" width="360" alt="大床房周五 298 调到 328 元，周六 358 调到 388 元，实际可订一间">

## 先跑起来

解压后用 HBuilderX 导入含 `manifest.json` 的目录，运行到浏览器。示例从最近的周四开始排四周，跨月可以翻页。

1. 看庭院大床房。周五 298 → 328 元、周六 358 → 388 元，周日仍是 298 元。点「模拟保存」，再切到双床房，核对两种房价各自保留。
2. 切回大床房。只点周六，把余量设为 0，房价留空。会看到停售，周六的价格仍为 388 元。
3. 点「重置示例」还原。周六余量填了 3 间，假设总共 5 间已占 4 间，可售上限只有 1 间。

选过的日期可以逐个取消。点「增加」可轮换为「减少」或「设为」。切换房型前先保存，未保存的预览不会跟到另一个房型。刷新页面会还原全部模拟数据。

## 放进自己的页面

把 `components/shoubian-rates` 复制到项目的 `components`，CLI 项目放在 `src/components` 下。保留组件旁边的 `rules.js`。启用 easycom 后，下面的页面可以直接试。勾选日期，在下方填调整值。

```vue
<template>
  <shoubian-rates :rows="days" @change="save" />
</template>

<script setup>
import { ref } from 'vue'
import { apply } from '../../components/shoubian-rates/rules.js'
const days = ref([
  { date:'2027-01-01', weekday:5, price:29800, quota:4, capacity:4 },
  { date:'2027-01-02', weekday:6, price:35800, quota:3, capacity:1 }
])
function save(patch) {
  days.value = apply(days.value, patch)
}
</script>
```

上例页面放在 `pages/index/index.vue`。`rows` 传同一房型按日期升序排列的记录，日期唯一，`weekday` 按门店当地星期传值，周日为 0。单价 `price` 用整数分，日期余量 `quota` 和可售上限 `capacity` 用非负整数。实际可订取后二者中较小的数。组件每次显示七天，只调整当前页勾选的日期。

`action` 改按钮文字，`busy` 在提交中禁用确认。`demo` 只在示例首页开启，会预选周五、周六并填入加价 30 元。普通接入默认空白。`change` 只回传有变化的日期和字段。例如把周六余量设为 0，会收到下面这样的数组。

```json
[{"date":"2027-01-02","quota":{"before":3,"after":0,"capacity":1}}]
```

`apply` 只更新内存。业务接入要由服务端核对门店、房型、权限、价格和实时占用，保存成功后重新读取。演示不写业务数据，不锁房，不同步外部渠道。

## 验证与许可

Node.js 22.23 运行 `node tests/rates.mjs`。已编译 uni-app 5.34 H5、微信小程序，交互在浏览器中核对。微信真机未测。MIT 许可限本目录中的独立示例，不包含手边酒店商业系统。
