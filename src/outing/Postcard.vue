<script setup lang="ts">
import { sprite, download } from './print'
import { ref, shallowRef, watch } from 'vue'
import {
  ArrowLeft,
  Download,
  Shirt,
  Sunset as Dusk,
  Bird,
  Tent,
} from 'lucide-vue-next'
import { openApp, prefs } from '../system'
import { wearingHat } from '../adventure'
import { looks } from '../wardrobe/outfit'
import { portrait, type Portrait } from './photo/portrait'
import Buddy from './Buddy.vue'
import Sunset from './Sunset.vue'
import Grove from './birds/Grove.vue'
import Feathers from './birds/Feathers.vue'
import CampArt from './CampArt.vue'
import { trip, mountainComplete } from './trip'

const props = defineProps<{ collected: number; total: number }>()
defineEmits<{ back: [] }>()
const art = ref<HTMLDivElement>()
const photo = ref<HTMLCanvasElement>()
const sprites = shallowRef<[HTMLImageElement, Portrait, Portrait]>()
const failed = ref(false)
const caption = ref('')
const scenes = [
  { name: '湖畔晚霞', icon: Dusk, greeting: '今天的晚霞，是橘子味的。' },
  { name: '观鸟小径', icon: Bird, greeting: '快看，枝头也有小家伙在摆姿势！' },
  { name: '星夜营地', icon: Tent, greeting: '数到第七颗星星，你就睡着啦。' },
]
const scene = ref(0)
const date = new Date().toLocaleDateString('sv-SE').replaceAll('-', '.')

watch(
  [
    art,
    scene,
    () => trip.pupCoat,
    () => prefs.coat,
    wearingHat,
    () => looks.cat,
    () => looks.dog,
  ],
  async ([assets], _, onCleanup) => {
    if (!assets) return
    let stale = false
    onCleanup(() => {
      stale = true
    })
    sprites.value = undefined
    failed.value = false
    try {
      const images = await Promise.all([
        sprite(assets.querySelector<SVGSVGElement>('.sky')!),
        portrait(assets.querySelector<HTMLElement>('.cat')!),
        portrait(assets.querySelector<HTMLElement>('.dog')!),
      ])
      if (!stale) sprites.value = images
    } catch {
      if (!stale) failed.value = true
    }
  },
  { flush: 'post' },
)

watch(
  [
    sprites,
    caption,
    () => prefs.petName,
    () => trip.pupName,
    mountainComplete,
    () => props.collected,
    () => props.total,
  ],
  () => {
    if (!sprites.value || !photo.value) return
    const [sky, cat, dog] = sprites.value
    const ctx = photo.value.getContext('2d')!
    // Keep the text sharp and the scene on the original 320 × 144 pixel grid.
    ctx.setTransform(4, 0, 0, 4, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#fffdf1'
    ctx.fillRect(0, 0, 336, 212)
    ctx.drawImage(sky, 8, 8, 320, 144)
    const camping = scene.value === 2
    if (!camping) {
      ctx.fillStyle = '#362848'
      ctx.fillRect(8, 124, 122, 28)
      for (let row = 0; row < 3; row++) {
        const y = 126 + row * 9
        ctx.fillStyle = ['#cd805a', '#b4614a', '#88445a'][row]
        ctx.fillRect(8, y, 120, 7)
        ctx.fillStyle = '#ffb968'
        ctx.fillRect(8, y, 120, 1)
        ctx.fillStyle = '#5d354a'
        ctx.fillRect(124, y + 3, 2, 2)
      }
    }
    ctx.save()
    if (camping) ctx.translate(194, 4)
    ctx.fillStyle = camping ? '#15293d' : '#622d47'
    ctx.fillRect(22, 131, 41, 3)
    ctx.fillRect(76, 132, 43, 3)
    cat(ctx, 19, 80, 50)
    dog(ctx, 72, 79, 52)
    ctx.restore()
    ctx.fillStyle = '#382845'
    ctx.font = 'bold 12px sans-serif'
    ctx.fillText(
      caption.value.trim() || scenes[scene.value].greeting,
      10,
      175,
      253,
    )
    ctx.fillStyle = '#80566a'
    ctx.font = 'bold 8px sans-serif'
    ctx.fillText(
      prefs.petName + ' & ' + trip.pupName + '    /    ' + date,
      10,
      196,
      253,
    )
    ctx.save()
    ctx.translate(297, 182)
    ctx.rotate(-0.09)
    ctx.strokeStyle = ctx.fillStyle = mountainComplete.value
      ? '#b07012'
      : '#bc5056'
    ctx.lineWidth = 0.7
    ctx.setLineDash([2, 1])
    ctx.strokeRect(-27, -17, 54, 34)
    ctx.textAlign = 'center'
    ctx.font = 'bold 10px sans-serif'
    ctx.fillText('山湖假日', 0, -2)
    ctx.font = 'bold 8px sans-serif'
    ctx.fillText(
      props.collected === props.total
        ? '★ 全收集 ★'
        : mountainComplete.value
          ? '★ 山湖篇 ★'
          : '图鉴 ' + props.collected + ' / ' + props.total,
      0,
      10,
    )
    ctx.restore()
  },
  { flush: 'post' },
)
function save() {
  if (photo.value) download(photo.value, '山湖假日-' + date)
}
</script>
<template>
  <div class="postcard">
    <Teleport to="body">
      <div class="assets" ref="art" aria-hidden="true">
        <Sunset v-if="scene === 0" class="sky" />
        <svg v-else-if="scene === 1" class="sky" viewBox="0 0 320 140">
          <Grove :light="0" width="320" height="140" />
          <Feathers :i="2" x="77" y="45" width="24" height="20" />
          <g transform="translate(320 0) scale(-1 1)">
            <Feathers :i="0" x="79" y="44" width="24" height="20" />
            <Feathers :i="4" x="124" y="79" width="24" height="20" />
          </g>
        </svg>
        <CampArt v-else class="sky" :light="5" :toasted="0" :roast="false" />
        <Buddy class="cat" species="cat" />
        <Buddy class="dog" species="dog" />
      </div>
    </Teleport>
    <div class="actions">
      <button @click="$emit('back')"><ArrowLeft :size="17" />回图鉴</button>
      <button @click="openApp('wardrobe')"><Shirt :size="17" />换装</button>
      <button class="save" :disabled="!sprites" @click="save">
        <Download :size="17" />保存合照
      </button>
    </div>
    <div class="scenes" role="group" aria-label="合照风景">
      <button
        v-for="(item, i) of scenes"
        :key="item.name"
        :aria-pressed="scene === i"
        @click="scene = i"
      >
        <component :is="item.icon" :size="16" />{{ item.name }}
      </button>
    </div>
    <p v-if="failed" role="status">相机没准备好，回图鉴再试一次吧。</p>
    <canvas
      ref="photo"
      width="1344"
      height="848"
      :aria-label="'小猫和小狗的合照 · ' + scenes[scene].name"
      role="img"
    ></canvas>
    <label
      >写一句话
      <input
        v-model="caption"
        maxlength="22"
        :placeholder="scenes[scene].greeting"
      />
    </label>
  </div>
</template>
<style scoped>
.assets {
  position: fixed;
  inset: 0 auto auto 0;
  width: 1px;
  height: 1px;
  visibility: hidden;
  overflow: hidden;
  pointer-events: none;
}
.assets .buddy {
  width: 124px;
}
.postcard {
  width: min(100%, 600px);
}
.scenes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 10px;
}
.scenes button,
.actions button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-weight: bold;
}
.scenes button {
  padding: 6px 0;
  font-size: 13px;
  background: #fffdf6;
  border: 2px solid #e6d9c4;
  border-radius: 8px;
}
.scenes button:hover,
.scenes button[aria-pressed='true'] {
  border-color: #293447;
}
.scenes button[aria-pressed='true'] {
  background: #ffda96;
  box-shadow: 0 2px #293447;
}
.scenes button:nth-child(2)[aria-pressed='true'] {
  background: #a9edce;
}
.scenes button:nth-child(3)[aria-pressed='true'] {
  background: #d3cbff;
}
.actions,
label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: bold;
  font-size: 14px;
  gap: 8px;
}
.actions button {
  padding: 8px 4px;
}
.actions .save {
  background: #d3efaa;
  padding: 8px 14px;
  border: 2px solid #293447;
  box-shadow: 0 2px #293447;
  border-radius: 9px;
}
.save:hover {
  background: #bded85;
}
.postcard > canvas {
  width: 100%;
  display: block;
  border: 1px solid #d5c6b0;
  box-shadow:
    0 4px 0 #e1d5bc,
    0 6px 12px #73461f20;
  margin: 15px 0 20px;
}
input {
  flex: 1;
  width: 0;
  padding: 9px;
  color: #293447;
  background: #fff;
  border: 1px solid #bba78e;
  border-radius: 8px;
  user-select: text;
}
@container (max-width: 470px) {
  .actions .save {
    padding: 8px;
  }
  label {
    flex-direction: column;
    align-items: stretch;
  }
  input {
    width: 100%;
    font-size: 16px;
  }
}
@container (max-width: 300px) {
  .scenes button svg,
  .actions button svg {
    display: none;
  }
}
</style>
