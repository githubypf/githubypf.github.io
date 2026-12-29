<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, LockKeyhole } from 'lucide-vue-next'
import DecorArt from './DecorArt.vue'
import { trip, decorate, collected } from './trip'

const emit = defineEmits<{ preview: [value: number[] | undefined]; done: [] }>()
const category = ref(0)
const preview = ref<number>()
const sets = [
  {
    label: '墙纸',
    names: ['奶油糖', '薄荷叶', '桃心', '晴空', '星河'],
    album: 2,
    hearts: 8,
    rare: 12,
  },
  {
    label: '地毯',
    names: ['鼠尾草', '焦糖', '海盐', '草莓', '葡萄'],
    album: 1,
    hearts: 5,
    rare: 8,
  },
  {
    label: '盆栽',
    names: ['青芽', '山茶', '金桔', '薰衣草', '蘑菇'],
    album: 3,
    hearts: 12,
    rare: 15,
  },
  {
    label: '挂画',
    names: ['晴山', '白帆', '锦鲤', '篝火', '月兔'],
    album: 4,
    hearts: 16,
    rare: 17,
  },
]
const current = computed(() => sets[category.value])
const hearts = computed(() => trip.cat + trip.dog)
const choices = computed(() =>
  current.value.names.map((name, i) => {
    const required = [
      0,
      0,
      current.value.album,
      current.value.hearts,
      current.value.rare,
    ][i]
    const amount = i === 3 ? hearts.value : collected.value
    const label = i === 3 ? '总亲密' : '图鉴'
    return {
      name,
      locked: required > amount,
      condition: label + ' ' + required,
      progress: label + ' ' + amount + ' / ' + required,
    }
  }),
)
function tryOn(index?: number) {
  preview.value = index
  emit(
    'preview',
    index === undefined
      ? undefined
      : trip.decor.map((value, i) => (i === category.value ? index : value)),
  )
}
function select(i: number) {
  category.value = i
  tryOn()
}
function choose(i: number) {
  if (choices.value[i].locked) return tryOn(preview.value === i ? undefined : i)
  tryOn()
  decorate(category.value, i)
}
</script>
<template>
  <div class="decor">
    <div class="tabs">
      <button
        v-for="(set, i) in sets"
        :key="set.label"
        :aria-pressed="category === i"
        @click="select(i)"
      >
        {{ set.label }}
      </button>
      <button class="done" @click="emit('done')">
        <Check :size="16" />完成
      </button>
    </div>
    <div class="styles">
      <button
        v-for="(style, i) in choices"
        :key="style.name"
        :aria-pressed="trip.decor[category] === i"
        :class="{ viewing: preview === i }"
        :title="
          style.locked
            ? '点击预览，解锁条件为' + style.condition
            : '换上' + style.name
        "
        @click="choose(i)"
      >
        <DecorArt class="swatch" thumbnail :category="category" :variant="i" />
        <b>{{ style.name }}</b>
        <small v-if="style.locked"
          ><LockKeyhole :size="12" />{{ style.condition }}</small
        >
        <small v-else-if="trip.decor[category] === i"
          ><Check :size="13" />使用中</small
        >
        <small v-else>换上</small>
      </button>
    </div>
    <div class="tip" role="status">
      <template v-if="preview !== undefined">
        试摆中 · {{ choices[preview].progress }}
        <button @click="tryOn()">取消预览</button>
      </template>
      <template v-else
        >图鉴 {{ collected }} 种 · 猫狗总亲密 {{ hearts }} ·
        带锁可试摆</template
      >
    </div>
  </div>
</template>
<style scoped>
.decor {
  margin-top: 16px;
}
.tabs,
.styles {
  display: flex;
  gap: clamp(4px, 1.3cqw, 10px);
}
.tabs button {
  padding: 0 12px;
  min-height: 36px;
  font-weight: bold;
  border-radius: 8px;
}
.tabs button[aria-pressed='true'] {
  background: #774c35;
  color: white;
}
.tabs .done {
  margin-left: auto;
  background: #d3efaa;
  border: 2px solid #554033;
  gap: 3px;
}
.styles {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin-top: 10px;
}
.styles button {
  flex-direction: column;
  gap: 1px;
  border: 2px solid #d5bd98;
  border-radius: 10px;
  font-size: 14px;
  padding: 4px;
  background: #fffef9;
}
.styles button[aria-pressed='true'] {
  background: #e8f7cf;
  border-color: #487332;
}
.styles button.viewing {
  background: #ffedc5;
  border-color: #cf7b24;
}
.styles button:hover {
  border-color: #70563c;
}
.swatch {
  width: 100%;
  height: 44px;
  overflow: hidden;
  border-radius: 5px;
}
small {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
}
.tip {
  font-size: 13px;
  text-align: center;
  margin-top: 8px;
  color: #664534;
}
.tip button {
  color: #18598b;
  font-weight: bold;
  padding: 6px;
}
@container (max-width:540px) {
  .tabs button {
    flex: 1;
    padding: 0;
    min-height: 40px;
    font-size: 13px;
  }
  .tabs .done {
    flex: 1.3;
  }
  .styles button {
    font-size: 13px;
    padding: 4px 0;
  }
  .swatch {
    height: 36px;
    width: 94%;
  }
  small {
    font-size: 11px;
    gap: 0;
  }
  .tip {
    font-size: 12px;
  }
}
@container (max-width:405px) {
  .styles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
