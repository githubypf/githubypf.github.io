<script setup lang="ts">
import { ref, onUnmounted, watch, computed } from 'vue'
import {
  Cookie,
  Moon,
  Heart,
  Pencil,
  Check,
  CircleDot,
  Palette,
  PaintRoller,
  Shirt,
} from 'lucide-vue-next'
import { prefs, localError, openApp } from '../system'
import {
  trip,
  buddyName,
  affection,
  rank,
  coats,
  shade,
  rename,
  chooseBuddy,
  bond,
  changeCoat,
  feed,
  isDog,
  type Species,
} from './trip'
import Room from './Room.vue'
import DecorPanel from './DecorPanel.vue'
import Buddy from './Buddy.vue'
import { useMotion } from '../pets/useMotion'
import { pose, type Action } from '../pets/motion'
const props = defineProps<{ active: boolean }>()
const friends = ['cat', 'dog'] as const
const sittingCat = pose('idle', 0, false, 'cookie')
const editing = ref(false)
const arranging = ref(false)
const preview = ref<number[]>()
function finishDecor() {
  arranging.value = false
  preview.value = undefined
}
const name = ref('')
const reaction = ref('')
const {
  action: mood,
  motion,
  start: animate,
} = useMotion(() => props.active, 'cookie')
const level = computed(() => [6, 20, 50].find((n) => n > affection.value))
let timer: number
function settle() {
  clearTimeout(timer)
  reaction.value = ''
}
watch(
  () => trip.buddy,
  () => {
    settle()
    editing.value = false
  },
  { flush: 'sync' },
)
onUnmounted(settle)
watch(() => mood.value === 'sleep', settle, { flush: 'sync' })
function react(action: Action | undefined, text: string) {
  clearTimeout(timer)
  if (action) animate(action)
  reaction.value = text
  timer = window.setTimeout(settle, action === 'eat' ? 3100 : 2100)
}
function toggleNap() {
  if (mood.value === 'sleep')
    react('wake', isDog.value ? '醒啦！要出门吗？' : '伸个懒腰，喵～')
  else
    react(
      'sleep',
      isDog.value ? '在梦里追一会儿球……' : '把尾巴盖好，呼噜呼噜……',
    )
}
function pat(id: Species) {
  if (trip.buddy !== id) {
    chooseBuddy(id)
    react('pet', '这次带我去玩吧！')
  } else if (mood.value === 'sleep') {
    toggleNap()
  } else {
    bond()
    react('pet', isDog.value ? '再挠挠耳朵嘛！' : '呼噜噜，手别停呀。')
  }
}
function snack() {
  if (mood.value === 'eat') return
  if (!feed())
    return react(undefined, '钓到鱼、登顶或水漂达到 5 跳都能领饼干。')
  react('eat', isDog.value ? '咔嚓！连碎屑也要吃掉。' : '咔嚓！再来一小块？')
}
function play() {
  if (mood.value === 'play') return
  bond(2)
  react(
    'play',
    isDog.value ? '叼回来了！再丢远点儿。' : '扑到了！这颗球归我啦。',
  )
}
function editName() {
  name.value = buddyName.value
  editing.value = true
}
function saveName() {
  if (!name.value.trim()) return
  rename(name.value)
  editing.value = false
  react('pet', '以后就这么叫我！')
}
</script>
<template>
  <div class="cabin">
    <div class="room">
      <Room class="room-art" :decor="preview ?? trip.decor" />
      <button
        v-for="id in friends"
        :key="id"
        class="friend"
        :class="[id, trip.buddy === id ? mood : '']"
        :aria-pressed="trip.buddy === id"
        :aria-label="
          (trip.buddy !== id ? '选择' : mood === 'sleep' ? '叫醒' : '摸摸') +
          (id === 'cat' ? prefs.petName : trip.pupName)
        "
        @click="pat(id)"
      >
        <Buddy
          :species="id"
          :motion="
            trip.buddy === id ? motion : id === 'cat' ? sittingCat : undefined
          "
        />
        <b
          ><Check v-if="trip.buddy === id" :size="14" :stroke-width="3" />{{
            id === 'cat' ? prefs.petName : trip.pupName
          }}</b
        >
      </button>
      <i v-if="mood !== 'play'" class="ball"></i>
    </div>
    <DecorPanel
      v-if="arranging"
      @preview="preview = $event"
      @done="finishDecor"
    />
    <template v-else>
      <div class="bio">
        <form v-if="editing" @submit.prevent="saveName">
          <input
            v-model="name"
            maxlength="8"
            aria-label="伙伴名字"
            @keydown.esc="editing = false"
          />
          <button type="submit" :disabled="!name.trim()">保存</button
          ><button type="button" @click="editing = false">取消</button>
        </form>
        <button
          v-else
          class="nickname"
          aria-label="修改伙伴名字"
          @click="editName"
        >
          {{ buddyName }} <Pencil :size="15" />
        </button>
        <label
          ><Palette :size="16" />
          <select
            aria-label="换毛色"
            :value="shade"
            @change="
              changeCoat(Number(($event.target as HTMLSelectElement).value))
            "
          >
            <option v-for="(c, i) in coats" :key="c" :value="i">{{ c }}</option>
          </select>
        </label>
        <button class="dress" @click="arranging = true">
          <PaintRoller :size="16" />布置小屋
        </button>
        <button class="dress attire" @click="openApp('wardrobe')">
          <Shirt :size="16" />萌宠衣柜
        </button>
        <span
          class="bond"
          :title="
            level ? '亲密度达到 ' + level + ' 时升级' : '已经是最好的朋友啦'
          "
        >
          <Heart fill="#ff7c84" color="#a83449" :size="18" /> {{ affection
          }}{{ level ? ' / ' + level : '' }} · {{ rank }}
        </span>
      </div>
      <div class="care">
        <button @click="pat(trip.buddy)"><Heart :size="17" />摸一摸</button>
        <button @click="play" :disabled="mood === 'play'">
          <CircleDot :size="17" />玩球
        </button>
        <button @click="toggleNap">
          <Moon :size="17" />{{ mood === 'sleep' ? '叫醒' : '打个盹' }}
        </button>
        <button @click="snack" :disabled="mood === 'eat'">
          <Cookie :size="17" />喂饼干 × {{ trip.treats }}
        </button>
      </div>
      <div class="words" role="status">
        {{
          reaction ||
          (mood === 'sleep'
            ? '嘘，' + buddyName + '睡着了。轻轻点一下就能叫醒。'
            : prefs.pet
              ? '点猫狗换个出游伙伴，回到桌面也有它陪你。'
              : '桌宠已隐藏，依然可以一起出游。')
        }}
        <button v-if="!prefs.pet" @click="prefs.pet = true">显示桌宠</button>
      </div>
      <div v-if="localError" role="status">外观设置未能保存。</div>
    </template>
  </div>
</template>
<style scoped>
.room {
  position: relative;
  overflow: hidden;
  border: 2px solid #402e26;
  border-radius: 14px;
  box-shadow: 0 3px #442d28;
  aspect-ratio: 5 / 2;
  background: #ffe9b8;
}
.room-art {
  position: absolute;
  height: 100%;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
}
.friend {
  position: absolute;
  bottom: 18%;
  width: 21%;
  display: block;
}
.friend.cat {
  left: 24%;
}
.friend.dog {
  right: 24%;
}
.friend .buddy {
  width: 100%;
  filter: drop-shadow(0 3px #67311d52);
  transition: transform 0.2s;
}
.friend:not(.sleep):hover .buddy {
  transform: translateY(-3%);
}
.friend b {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  left: 50%;
  transform: translateX(-50%);
  top: 102%;
  font-size: clamp(11px, 2.1cqw, 15px);
  white-space: nowrap;
  line-height: 1.55;
  border: 2px solid #58331d;
  background: #fff2c7;
  color: #58331d;
  border-radius: 24px;
  padding: 1px 10px;
}
.friend[aria-pressed='true'] b {
  background: #ffcf56;
  box-shadow: 0 2px #58331d;
}
.ball {
  position: absolute;
  bottom: 16%;
  left: 47%;
  width: 5%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid #632e32;
  background: linear-gradient(45deg, #f65c47 35%, #fff5bf 35% 50%, #f65c47 50%);
  box-shadow:
    inset -3px -4px #a5323847,
    0 3px #63312444;
  pointer-events: none;
}
.bio,
.bio label,
.bond,
form,
.care {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.bio {
  margin: 20px 0 14px;
  gap: 10px 18px;
  font-size: 14px;
}
.nickname {
  font-size: 18px;
  font-weight: bold;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.dress {
  min-height: 36px;
  padding: 3px 10px;
  border: 2px solid #554033;
  border-radius: 9px;
  background: #d3efaa;
  box-shadow: 0 2px #554033;
  font-weight: bold;
}
.dress:hover {
  background: #e2ffc5;
}
.dress.attire {
  background: #ffd1d5;
}
.dress.attire:hover {
  background: #ffe2e7;
}
.bio select,
.bio input {
  padding: 5px;
  border: 1.5px solid #a48a61;
  border-radius: 7px;
  background: #fffef6;
  font: inherit;
  width: auto;
  color: inherit;
}
.bio input {
  width: 9em;
}
form button,
.words button {
  color: #18598b;
  font-weight: bold;
  min-height: 32px;
}
.bond {
  margin-left: auto;
  color: #923844;
  font-weight: bold;
}
.care {
  display: grid;
  grid-template-columns: 1fr 0.9fr 1fr 1.25fr;
  gap: 12px;
}
.care button {
  font-weight: bold;
  min-height: 44px;
  background: #ffcdd7;
  border: 2px solid #283244;
  border-radius: 10px;
  box-shadow: 0 3px #283244;
}
.care button:nth-child(2) {
  background: #b3e4ff;
}
.care button:nth-child(3) {
  background: #e3d7ff;
}
.care button:last-child {
  background: #ffdd85;
}
.care button:active {
  transform: translateY(2px);
  box-shadow: none;
}
.words {
  font-size: 14px;
  color: #664534;
  text-align: center;
  padding: 17px 0 4px;
}
@container (max-width:540px) {
  .room {
    aspect-ratio: 1.93;
  }
  .friend {
    width: 31%;
    bottom: 21%;
  }
  .friend.cat {
    left: 14%;
  }
  .friend.dog {
    right: 14%;
  }
  .friend b {
    padding: 1px 6px;
    max-width: 120%;
    overflow: hidden;
    justify-content: safe center;
  }
  .care {
    gap: 6px;
    grid-template-columns: 1fr 1fr;
  }
  .care button {
    gap: 3px;
    font-size: 13px;
  }
  .bio {
    justify-content: space-between;
    gap: 10px 6px;
  }
  .bond {
    margin-left: 0;
    font-size: 13px;
  }
  .words {
    font-size: 13px;
  }
}
</style>
