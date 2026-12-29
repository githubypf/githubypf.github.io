<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ImagePlus, Download, Wallpaper, Pencil, Image } from 'lucide-vue-next'
import Draw from '../draw/Draw.vue'
import { drawRequest } from '../system'
import Pixelit from '../vendor/pixelit'
import { setWallpaper } from '../wallpaper'
import { toast } from '../context'
defineProps<{ active: boolean }>()
const drawing = ref(false)
watch(
  drawRequest,
  (open) => {
    if (open) {
      drawing.value = true
      drawRequest.value = false
    }
  },
  { immediate: true },
)
const palettes = [
  { label: '原色', colors: [] },
  { label: '掌机绿', colors: ['142c2a', '33664c', '88ae54', 'deeb89'] },
  {
    label: '落日',
    colors: [
      '26183f',
      '533970',
      '953c79',
      'e25b70',
      'ff9562',
      'ffdd98',
      'fff4da',
    ],
  },
  {
    label: '海盐',
    colors: ['112345', '224b72', '287f99', '5bc2c3', 'aae4d6', 'fff8d6'],
  },
  {
    label: '复古 16 色',
    colors: [
      '1a1c2c',
      '5d275d',
      'b13e53',
      'ef7d57',
      'ffcd75',
      'a7f070',
      '38b764',
      '257179',
      '29366f',
      '3b5dc9',
      '41a6f6',
      '73eff7',
      'f4f4f4',
      '94b0c2',
      '566c86',
      '333c57',
    ],
  },
]
const size = ref(8),
  palette = ref(0),
  preview = ref<HTMLCanvasElement>(),
  ready = ref(false),
  busy = ref(false),
  compare = ref(false),
  dimensions = ref('')
const source = document.createElement('canvas'),
  tiny = document.createElement('canvas')
const sample = tiny.getContext('2d', { willReadFrequently: true })!
let sequence = 0,
  frame = 0
async function load(file?: File) {
  if (
    file &&
    (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 15 * 1024 * 1024)
  ) {
    toast('请选择 15 MB 以内的 PNG、JPG 或 WebP')
    return
  }
  const current = ++sequence
  busy.value = true
  try {
    const img = await createImageBitmap(
      file || (await (await fetch('./meadow.png')).blob()),
    )
    if (sequence !== current) {
      img.close()
      return
    }
    const scale = Math.min(1, 1920 / Math.max(img.width, img.height))
    source.width = Math.max(1, Math.round(img.width * scale))
    source.height = Math.max(1, Math.round(img.height * scale))
    source.getContext('2d')!.drawImage(img, 0, 0, source.width, source.height)
    img.close()
    dimensions.value = source.width + ' × ' + source.height
    compare.value = false
    ready.value = true
    render()
  } catch {
    toast('图片读取失败，请换一张试试')
  } finally {
    if (sequence === current) busy.value = false
  }
}
function select(e: Event) {
  const input = e.target as HTMLInputElement
  if (input.files?.[0]) load(input.files[0])
  input.value = ''
}
function render() {
  const canvas = preview.value
  if (!canvas || !ready.value) return
  canvas.width = source.width
  canvas.height = source.height
  const ctx = canvas.getContext('2d')!
  if (compare.value) {
    ctx.drawImage(source, 0, 0)
    return
  }
  // Quantize only the small grid, then upscale once without interpolation.
  tiny.width = Math.max(1, Math.round(source.width / size.value))
  tiny.height = Math.max(1, Math.round(source.height / size.value))
  sample.drawImage(source, 0, 0, tiny.width, tiny.height)
  const colors = palettes[palette.value].colors
  if (colors.length) {
    const rgb = colors.map((hex) =>
      hex.match(/../g)!.map((x) => parseInt(x, 16)),
    )
    new Pixelit({
      from: source,
      to: tiny,
      palette: rgb,
      scale: 10,
    }).convertPalette()
  }
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(tiny, 0, 0, canvas.width, canvas.height)
}
watch([size, palette], () => {
  compare.value = false
})
watch([size, palette, compare], () => {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(render)
})
function save(wall = false) {
  render()
  preview.value?.toBlob(async (blob) => {
    if (!blob) {
      toast('输出失败')
      return
    }
    if (wall) {
      try {
        await setWallpaper(blob)
        toast('已设置为桌面壁纸')
      } catch {
        toast('无法保存，请检查浏览器存储空间')
      }
    } else {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'ypf-pixel.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }
  })
}
onMounted(() => load())
onUnmounted(() => {
  sequence++
  cancelAnimationFrame(frame)
})
</script>
<template>
  <div
    class="studio"
    @dragover.prevent
    @drop.prevent="!drawing && load($event.dataTransfer?.files[0])"
  >
    <div class="modes" role="group" aria-label="工坊模式">
      <button :aria-pressed="!drawing" @click="drawing = false">
        <Image :size="17" />照片像素化
      </button>
      <button :aria-pressed="drawing" @click="drawing = true">
        <Pencil :size="17" />像素手绘
      </button>
    </div>
    <Draw v-show="drawing" :active="active && drawing" />
    <div v-show="!drawing" class="tools">
      <label class="btn primary"
        ><ImagePlus :size="17" />选择图片<input
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp"
          @change="select"
      /></label>
      <button class="btn" @click="load()">示例</button>
      <button class="btn" @click="compare = !compare">
        {{ compare ? '返回效果' : '查看原图' }}
      </button>
    </div>
    <div v-show="!drawing" class="stage">
      <canvas ref="preview"></canvas
      ><small>{{ busy ? '处理中…' : dimensions }}</small>
    </div>
    <label v-show="!drawing" class="range"
      >像素大小<input
        aria-label="像素大小"
        v-model.number="size"
        type="range"
        min="2"
        max="40"
      /><b>{{ size }} px</b></label
    >
    <div v-show="!drawing" class="palettes">
      <button
        v-for="(p, i) in palettes"
        :key="p.label"
        :aria-pressed="palette === i"
        @click="palette = i"
      >
        <span v-if="!i" class="rainbow"></span
        ><span v-else
          ><i
            v-for="hex in p.colors"
            :key="hex"
            :style="{ background: '#' + hex }"
          ></i
        ></span>
        {{ p.label }}
      </button>
    </div>
    <div v-show="!drawing" class="tools bottom">
      <small>仅在本机处理 · 长边最大 1920 px</small>
      <button class="btn" :disabled="busy || !ready" @click="save()">
        <Download :size="16" />下载 PNG
      </button>
      <button
        class="btn primary"
        :disabled="busy || !ready"
        @click="save(true)"
      >
        <Wallpaper :size="16" />设为壁纸
      </button>
    </div>
  </div>
</template>
<style scoped>
.studio {
  padding: 14px 18px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.modes {
  display: flex;
  padding: 3px;
  background: #e2eaf5;
  border-radius: 10px;
  gap: 3px;
}
.modes button {
  height: 34px;
  flex: 1;
  border: 1px solid transparent;
  border-radius: 8px;
  font-weight: bold;
  font-size: 14px;
}
.modes button[aria-pressed='true'] {
  background: #fff;
  border-color: #9bb6d5;
  box-shadow: 0 2px #b1c6df;
}
.tools,
.range,
.palettes,
.palettes span {
  display: flex;
  align-items: center;
  gap: 9px;
}
.tools {
  flex-wrap: wrap;
}
.btn,
.range {
  font-size: 14px;
}
label.btn {
  cursor: pointer;
}
.stage {
  display: grid;
  place-items: center;
  position: relative;
  background: repeating-conic-gradient(#202e47 0 25%, #263551 0 50%) 0 0/20px
    20px;
  height: clamp(170px, 37cqw, 290px);
  border: 2px solid #1c263b;
  border-radius: 12px;
  overflow: hidden;
}
.stage small {
  position: absolute;
  bottom: 8px;
  right: 9px;
  background: #102135cf;
  color: white;
  padding: 3px 8px;
  border-radius: 5px;
}
canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
}
.range {
  white-space: nowrap;
  gap: 12px;
}
.range input {
  flex: 1;
  min-width: 0;
  padding: 0;
  accent-color: #305799;
}
.palettes {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}
.palettes button {
  flex-direction: column;
  padding: 6px;
  border: 2px solid transparent;
  border-radius: 8px;
  font-size: 12px;
}
.palettes button[aria-pressed='true'] {
  border-color: #314766;
  background: #e1efff;
}
.palettes span {
  width: 100%;
  gap: 0;
  overflow: hidden;
  border-radius: 4px;
  height: 18px;
}
.palettes i {
  flex: 1;
  height: 100%;
}
.rainbow {
  background: linear-gradient(
    100deg,
    #e36c56,
    #ffcd77,
    #82e7b6,
    #65b8ec,
    #9388ed
  );
}
.bottom small {
  margin-right: auto;
}
@container (max-width:500px) {
  .studio {
    padding: 12px;
  }
  .btn {
    font-size: 13px;
    padding: 7px;
  }
  .palettes {
    grid-template-columns: repeat(3, 1fr);
  }
  .bottom small {
    width: 100%;
  }
}
</style>
