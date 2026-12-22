<template>
  <view class="sample">
    <view class="mast">
      <view class="hotel"><text class="sun"></text><text class="tower a"></text><text class="tower b"></text><text class="tower c"></text></view>
      <view class="eyeline">山岚民宿　/　模拟门店</view>
      <view class="name">房价房量日历</view>
      <button class="reset" @click="reset">重置示例</button>
      <view class="rooms">
        <button v-for="(room,i) in rooms" :key="room.id" :class="{on:index===i}" @click="switchRoom(i)">{{room.name}}</button>
      </view>
    </view>
    <view v-if="receipt" class="receipt">{{receipt}}</view>
    <shoubian-rates :demo="initial" :key="revision" :rows="rooms[index].rows" action="模拟保存" @change="save"/>
  </view>
</template>
<script setup>
import {ref} from 'vue'
import {example} from './sample.js'
import {apply} from '../../components/shoubian-rates/rules.js'
const initial=ref(true), index=ref(0), revision=ref(0), rooms=ref(example()), receipt=ref('')
function switchRoom(i){if(index.value!==i){initial.value=false;index.value=i;receipt.value='';revision.value++}}
function reset(){initial.value=true;rooms.value=example();index.value=0;receipt.value='';revision.value++}
function save(changes){
  const room=rooms.value[index.value]
  try {
    room.rows=apply(room.rows,changes)
    receipt.value='已在本页模拟保存 · '+room.name+' '+changes.length+' 天'
  } catch(e){receipt.value=e.message}
}
</script>
<style scoped>
.sample{margin:0 auto;max-width:470px;width:100%;border-radius:20px;background:white;overflow:hidden;box-shadow:0 15px 45px #17397218,0 0 0 1px #dfe6f4}
.mast{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(116deg,#102d6d,#2253c4 68%,#5586e6);color:#fff;padding:19px 19px 0;text-align:left}
.eyeline{font-size:11px;letter-spacing:1px;color:#d1e3ff}
.name{font-weight:700;font-size:24px;line-height:1.6;margin:2px 0 13px;letter-spacing:.7px}
.mast button{font-family:inherit;display:inline-block;border:0;outline-offset:-3px;margin:0;padding:0;text-align:center;line-height:1.4;cursor:pointer}
.mast button::after{border:none}
.mast .reset{position:absolute;right:13px;top:13px;border-radius:8px;padding:6px 9px;background:#ffffff20;color:white;font-size:12px}
.rooms{display:flex;gap:5px;position:relative}
.rooms button{flex:1;background:#133d8ded;font-size:14px;font-weight:500;color:#e3edff;padding:11px 0;border-radius:11px 11px 0 0}
.rooms button.on{background:white;color:#163f9a;font-weight:700}
.hotel{position:absolute;right:0;bottom:0;width:43%;height:100%;pointer-events:none}
.sun{position:absolute;left:29%;top:25%;width:22px;height:22px;border-radius:50%;background:#ffe2a3;box-shadow:0 0 22px #ffcd7970}
.tower{position:absolute;bottom:-6px;display:block;width:29%;background-color:#194aa5;background-image:radial-gradient(#c8e3ff 1.5px,transparent 1.7px);background-size:10px 11px;transform:skewY(-12deg);border-left:9px solid #123f93}
.a{height:42%;left:4%}.b{height:63%;left:43%}.c{height:52%;right:-9%;background-color:#103781}
.receipt{font-size:13px;color:#08644c;background:#eaf9f4;padding:11px 15px}
</style>
