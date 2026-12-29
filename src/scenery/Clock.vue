<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Check, Wallpaper, X, Sun, Moon, Eclipse } from 'lucide-vue-next'
import {
  byTime,
  landscapes,
  clockOpen,
  sceneProgress,
  nextScene,
} from './index'
import { localError, prefs } from '../system'
import { focusBadge } from '../focus/timer'
import Buddy from '../outing/Buddy.vue'
import { buddyName } from '../outing/trip'

defineProps<{ time: string; date: string; suffix: string; moving: boolean }>()
const dialog = ref<HTMLDialogElement>()
const quiet = ref(false)
const choice = computed(() => {
  const id = prefs.clockScene || prefs.wall
  return id === 4 || id === 5 ? id : 6
})
const view = computed(() =>
  landscapes.find((s) => s.id === byTime(choice.value))!,
)
const buttons = [
  { title: '花田', icon: Sun, id: 4 },
  { title: '海湾', icon: Moon, id: 5 },
  { title: '昼夜', icon: Eclipse, id: 6 },
]
const phrases = [
  [
    '云朵好像一团刚洗好的棉花。',
    '风车又转了一圈。',
    '蝴蝶停在你肩上啦。',
    '慢慢来，花开也要等一会儿。',
  ],
  [
    '你看，灯塔又亮起来了。',
    '要不要一起数星星？',
    '把烦心事写在沙滩上，等涨潮。',
    '晚安，明天也一起散步吧。',
  ],
]
let index = 0
const speech = ref('')
let rest: number, clear: number
function speak() {
  speech.value = phrases[view.value.id - 4][index++ % phrases[0].length]
  clearTimeout(clear)
  clear = window.setTimeout(() => (speech.value = ''), 3200)
}
watch(view, () => {
  index = 0
  clearTimeout(clear)
  speech.value = ''
})
function select(id: number) {
  prefs.clockScene = id
  speech.value = ''
  wake()
}
function wake() {
  quiet.value = false
  clearTimeout(rest)
  rest = window.setTimeout(() => (quiet.value = true), 4300)
}
onMounted(() => {
  dialog.value?.showModal()
  wake()
})
onUnmounted(() => {
  if (location.hash === '#/app/scenery')
    history.replaceState(null, '', location.pathname + location.search)
  clearTimeout(rest)
  clearTimeout(clear)
})
</script>
<template>
  <dialog
    ref="dialog"
    class="view-clock"
    :class="{ quiet, dark: view.id === 5 }"
    aria-label="风景时钟"
    @close="clockOpen = false"
    @pointermove="wake"
    @pointerdown="wake"
    @keydown="wake"
    @focusin="wake"
  >
    <component
      :is="view.art"
      :progress="choice === 6 ? sceneProgress : undefined"
      :moving="moving"
      class="scene"
      aria-hidden="true"
    />
    <section>
      <time
        >{{ time }}<small>{{ suffix }}</small></time
      >
      <div>{{ date }}</div>
      <p v-if="focusBadge"><Pixel name="focus" />{{ focusBadge }}</p>
    </section>
    <div role="status" class="mode">
      <component
        :is="view.id === 5 ? Moon : Sun"
        :size="17"
        aria-hidden="true"
      />
      <strong>{{ choice === 6 ? '昼夜' : '固定' }} · {{ view.title }}</strong>
      <span v-if="choice === 6">{{ nextScene }}</span>
    </div>
    <button
      v-if="prefs.pet"
      class="buddy-stop"
      :class="{ afloat: moving && view.id === 5 }"
      :aria-label="'和' + buddyName + '聊天'"
      @click="speak"
    >
      <span v-if="speech" role="status">{{ speech }}</span>
      <Buddy />
      <svg
        v-if="view.id === 5"
        class="skiff"
        viewBox="0 0 64 16"
        shape-rendering="crispEdges"
        aria-hidden="true"
      >
        <path
          fill="#171933"
          d="M1 0h8v2h46V0h8v5h-3v3h-4v3h-4v2H12v-2H8V8H4V5H1Z"
        />
        <path
          fill="#b75640"
          d="M3 2h4v2h50V2h4v2h-3v3h-4v2h-4v2H14V9h-4V7H6V4H3Z"
        />
        <path fill="#ffcc84" d="M3 2h4v2h50V2h4v2h-3v2H6V4H3Z" />
        <path fill="#a5d6e5" d="M5 12h8v1H5Zm8 2h23v1H13Zm31 0h15v1H44Z" />
      </svg>
    </button>
    <button
      aria-label="退出风景时钟"
      title="退出风景时钟 (Esc)"
      class="exit"
      @click="dialog?.close()"
    >
      <X :size="21" />
    </button>
    <nav aria-label="选择风景">
      <button
        v-for="b in buttons"
        :key="b.id"
        :aria-pressed="choice === b.id"
        :title="
          b.id === 6 ? '跟随本地时间，' + nextScene : '固定显示' + b.title
        "
        @click="select(b.id)"
      >
        <component :is="b.icon" :size="17" />{{ b.title }}
      </button>
      <button
        @click="prefs.wall = choice"
        class="apply"
        :disabled="choice === prefs.wall"
      >
        <template v-if="choice === prefs.wall"
          ><Check :size="17" />{{
            localError ? '本页生效' : '已应用'
          }}</template
        >
        <template v-else><Wallpaper :size="17" />设为壁纸</template>
      </button>
    </nav>
  </dialog>
</template>
<style scoped>
.view-clock {
  padding: 0;
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  border: 0;
  background: #94dafe;
  color: #fff;
  overflow: hidden;
  user-select: none;
  touch-action: manipulation;
}
.view-clock.dark {
  background: #15174b;
}
.scene {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
section {
  position: absolute;
  top: 8%;
  width: 100%;
  text-align: center;
  letter-spacing: 0.14em;
  font-size: clamp(15px, 2.1vw, 30px);
  text-shadow: 0 2px 6px #072856bb;
  font-weight: 700;
  pointer-events: none;
}
time {
  display: block;
  font: clamp(30px, min(14vw, 14vh), 156px)/1.5 var(--pixel);
  letter-spacing: -0.07em;
  text-shadow:
    0 0.065em #19386855,
    0 0.02em 0.18em #132e4f36;
}
time small {
  position: absolute;
  margin: 0.94em 0 0 0.75em;
  font-size: 0.23em;
  letter-spacing: 0;
}
p {
  display: inline-flex;
  gap: 9px;
  align-items: center;
  background: #0b285783;
  border-radius: 20px;
  font-size: 16px;
  padding: 4px 13px;
  font-variant-numeric: tabular-nums;
}
.mode,
.exit,
nav {
  position: absolute;
  background: #172649dd;
  border: 1px solid #fff9;
  border-radius: 18px;
  box-shadow: 0 4px 0 #111b3b44;
  transition: opacity 0.2s;
}
.mode {
  top: max(14px, env(safe-area-inset-top));
  left: max(14px, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 14px;
  height: 42px;
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
}
.mode svg {
  color: #ffe487;
  fill: #ffcd56;
}
.mode span {
  border-left: 1px solid #fff5;
  padding-left: 9px;
  font-variant-numeric: tabular-nums;
  color: #b5efff;
}
.exit {
  right: max(14px, env(safe-area-inset-right));
  top: max(14px, env(safe-area-inset-top));
  width: 42px;
  height: 42px;
}
nav {
  display: flex;
  gap: 3px;
  left: 50%;
  transform: translateX(-50%);
  bottom: max(5%, env(safe-area-inset-bottom));
  padding: 5px;
}
nav button {
  white-space: nowrap;
  padding: 0 clamp(6px, 1vw, 16px);
  min-height: 40px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
}
nav button:hover,
.exit:hover {
  background: #466088;
}
nav button[aria-pressed='true'] {
  background: #fff0b0;
  color: #4e2f21;
}
nav button.apply {
  color: #b5efff;
}
nav button:disabled {
  opacity: 1;
}
.quiet:not(:has(nav :focus-visible)) .mode,
.quiet nav:not(:has(:focus-visible)) {
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.32s,
    visibility 0s 0.32s;
}
@media (hover: hover) {
  .quiet:has(nav:hover) .mode,
  .quiet nav:hover {
    visibility: visible;
    opacity: 1;
  }
}
.quiet .exit:not(:focus-visible) {
  opacity: 0.28;
  pointer-events: auto;
}
.buddy-stop {
  position: absolute;
  left: calc(50% - min(31vw, 30vh));
  bottom: 18%;
  width: clamp(66px, 12vmin, 180px);
}
.buddy {
  width: 100%;
  filter: drop-shadow(0 5px 1px #0f173a55);
}
.skiff {
  position: absolute;
  width: 165%;
  bottom: -14%;
}
.dark .buddy-stop {
  left: calc(50% - min(20vw, 16vh));
}
.afloat {
  animation: drift 4s ease-in-out infinite;
}
@keyframes drift {
  50% {
    transform: translate(5px, -4px) rotate(2deg);
  }
}
.buddy-stop [role='status'] {
  position: absolute;
  bottom: 112%;
  left: -5px;
  border: 2px solid #233755;
  background: #fff9de;
  color: #2a3848;
  box-shadow: 0 3px #293447;
  font-size: 14px;
  font-weight: 600;
  padding: 8px 13px;
  border-radius: 12px 12px 12px 3px;
  width: max-content;
  max-width: 68vw;
}
@media (max-aspect-ratio: 4/5) {
  section {
    top: 15%;
  }
}
@media (max-width: 430px) {
  .mode {
    font-size: 12px;
    padding: 0 9px;
    gap: 5px;
  }
  nav button {
    gap: 3px;
    font-size: 13px;
  }
  nav button.apply svg {
    display: none;
  }
}
@media (max-height: 570px) {
  section {
    top: max(56px, env(safe-area-inset-top) + 42px);
  }
}
@media (max-height: 570px) and (min-width: 540px) and (min-aspect-ratio: 3/2) {
  section {
    top: 4%;
  }
  .mode {
    flex-wrap: wrap;
    width: 125px;
    height: auto;
    gap: 4px;
    border-radius: 12px;
    padding: 7px 9px;
    font-size: 12px;
  }
  .mode span {
    border: 0;
    padding-left: 21px;
  }
}
@media (max-height: 490px) {
  .buddy-stop,
  .dark .buddy-stop {
    bottom: 26%;
    left: 11%;
  }
}
</style>
