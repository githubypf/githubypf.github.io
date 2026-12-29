import { computed } from 'vue'
import { openApp } from './system'
import { goOut, trip } from './outing/trip'
import { visitFlowers } from './adventure'
import { timer } from './focus/timer'
import { book } from './kitchen/store'
import { birdCount } from './outing/birds/album'
import { butterflyCount } from './games/flowers/garden'
import { finished, visitFair } from './fair/ticket'
import { wonAll, visitEvent } from './games/rally'

// Derive unlocks from existing saves so returning players get their gifts too.
export const rewards = computed(() => [
  {
    id: 'bow',
    name: '蝴蝶结',
    hint: '初见礼物',
    unlocked: true,
    go: () => goOut('cabin'),
  },
  {
    id: 'scarf',
    name: '格子围巾',
    hint: '初见礼物',
    unlocked: true,
    go: () => goOut('cabin'),
  },
  {
    id: 'flower',
    name: '春日花环',
    hint: '在蝴蝶花圃拍到一只蝴蝶',
    unlocked: butterflyCount.value > 0,
    go: visitFlowers,
  },
  {
    id: 'bird',
    name: '小鸟伙伴',
    hint: '在观鸟小径拍到一只小鸟',
    unlocked: birdCount.value > 0,
    go: () => goOut('birds'),
  },
  {
    id: 'fish',
    name: '小鱼吊坠',
    hint: '在湖边钓起一条鱼',
    unlocked: trip.catches.some(Boolean),
    go: () => goOut('lake'),
  },
  {
    id: 'chef',
    name: '厨师巾',
    hint: '在菜园厨房做一道菜并上桌',
    unlocked: book.value.meals > 0,
    go: () => openApp('kitchen'),
  },
  {
    id: 'star',
    name: '星光发夹',
    hint: '完成一轮正式专注，最短 1 分钟',
    unlocked: timer.rounds > 0,
    go: () => openApp('focus'),
  },
  {
    id: 'post',
    name: '邮差挎包',
    hint: '在旅行邮局拆开一封来信',
    unlocked: trip.letters.some(Boolean),
    go: () => goOut('mail'),
  },
  {
    id: 'lantern',
    name: '月兔灯',
    hint: '集齐山湖夜市的三个印章',
    unlocked: finished.value,
    go: () => visitFair(),
  },
  {
    id: 'frog',
    name: '小蛙发夹',
    hint: '集齐游园会的三枚奖章',
    unlocked: wonAll.value,
    go: () => visitEvent(),
  },
])
