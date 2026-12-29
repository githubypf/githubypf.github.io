<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue'
import { ArrowLeft, Download } from 'lucide-vue-next'
import { prefs } from '../system'
import { wearingHat } from '../adventure'
import PetPicture from '../PetPicture.vue'
import StrawHat from '../StrawHat.vue'
import Puppy from './Puppy.vue'
import Sunset from './Sunset.vue'
import { trip, mountainComplete } from './trip'

const props = defineProps<{ collected: number; total: number }>()
defineEmits<{ back: [] }>()
const art = ref<HTMLDivElement>()
const photo = ref<HTMLCanvasElement>()
const sprites = shallowRef<HTMLImageElement[]>()
const failed = ref(false)
const caption = ref('')
const greeting = '今天的晚霞，是橘子味的。'
const date = new Date().toLocaleDateString('sv-SE').replaceAll('-', '.')

// Serialize only our own vector sprites. Names and captions stay plain canvas text.
async function sprite(el: SVGSVGElement) {
  const copy = el.cloneNode(true) as SVGSVGElement
  const box = el.viewBox.baseVal
  copy.setAttribute('width', String(box.width * 4))
  copy.setAttribute('height', String(box.height * 4))
  const image = new Image()
  const xml = new XMLSerializer().serializeToString(copy)
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  await image.decode()
  return image
}

watch(
  [art, () => trip.pupCoat],
  async ([assets], _, onCleanup) => {
    if (!assets) return
    let stale = false
    onCleanup(() => {
      stale = true
    })
    sprites.value = undefined
    failed.value = false
    try {
      const images = await Promise.all(
        ['.sky', '.dog', '.hat-art'].map((selector) =>
          sprite(assets.querySelector<SVGSVGElement>(selector)!),
        ),
      )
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
    () => prefs.coat,
    () => prefs.petName,
    () => trip.pupName,
    wearingHat,
    mountainComplete,
    () => props.collected,
  ],
  () => {
    if (!sprites.value || !photo.value || !art.value) return
    const [sky, dog, hat] = sprites.value
    const ctx = photo.value.getContext('2d')!
    const cat = art.value.querySelector('canvas')!
    // Keep the text sharp and the scene on the original 320 × 144 pixel grid.
    ctx.setTransform(4, 0, 0, 4, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#fffdf1'
    ctx.fillRect(0, 0, 336, 212)
    ctx.drawImage(sky, 8, 8, 320, 144)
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
    ctx.fillStyle = '#622d47'
    ctx.fillRect(22, 131, 41, 3)
    ctx.fillRect(76, 132, 43, 3)
    ctx.drawImage(cat, 19, 80, 50, 53)
    ctx.drawImage(dog, 72, 82, 52, 52)
    if (wearingHat.value) {
      ctx.drawImage(hat, 19, 70, 39, 17)
      ctx.drawImage(hat, 77, 74, 38, 17)
    }
    ctx.fillStyle = '#382845'
    ctx.font = 'bold 12px sans-serif'
    ctx.fillText(caption.value.trim() || greeting, 10, 175, 253)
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
        : mountainComplete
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
  const link = document.createElement('a')
  link.download = '山湖假日-' + date + '.png'
  link.href = photo.value!.toDataURL('image/png')
  link.click()
}
</script>
<template>
  <div class="postcard">
    <div hidden ref="art">
      <Sunset class="sky" />
      <Puppy class="dog" :coat="trip.pupCoat" />
      <PetPicture />
      <StrawHat class="hat-art" />
    </div>
    <div class="actions">
      <button @click="$emit('back')"><ArrowLeft :size="17" />回图鉴</button>
      <button class="save" :disabled="!sprites" @click="save">
        <Download :size="17" />保存合照
      </button>
    </div>
    <p v-if="failed" role="status">相机没准备好，回图鉴再试一次吧。</p>
    <canvas
      v-show="sprites"
      ref="photo"
      width="1344"
      height="848"
      aria-label="小猫和小狗在湖边看日落的合照"
      role="img"
    ></canvas>
    <label
      >写一句话
      <input v-model="caption" maxlength="22" :placeholder="greeting" />
    </label>
  </div>
</template>
<style scoped>
.postcard {
  width: min(100%, 600px);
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
  font-weight: bold;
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
  label {
    flex-direction: column;
    align-items: stretch;
  }
  input {
    width: 100%;
    font-size: 16px;
  }
}
</style>
