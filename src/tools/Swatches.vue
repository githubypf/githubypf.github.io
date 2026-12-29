<script setup lang="ts">
import { computed, ref } from 'vue'
import { Shuffle, Copy, LockKeyhole, LockKeyholeOpen } from 'lucide-vue-next'
const colors = ref(['#493B6B', '#805BA9', '#F08289', '#FFCE92', '#FFF0C9'])
const pinned = ref(colors.value.map(() => false))
const style = ref(0)
const message = ref('')
const manual = ref('')
const demo = ref('好天气')
const styles = [
  { label: '撞色', hue: [0, 24, 164, 188, 201] },
  { label: '邻近色', hue: [0, 22, 44, 66, 88] },
  { label: '同色系', hue: [0, 0, 0, 0, 0] },
]
// HSL to sRGB, using five lightness levels to keep the scene legible.
function hex(h: number, s: number, l: number) {
  return (
    '#' +
    [0, 8, 4]
      .map((n) => {
        const k = (n + h / 30) % 12
        const v =
          l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
        return Math.round(v * 255)
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
      .toUpperCase()
  )
}
function shuffle() {
  const first = Math.random() * 360
  const shades = [0.25, 0.42, 0.59, 0.76, 0.9]
  colors.value = colors.value.map((color, i) =>
    pinned.value[i]
      ? color
      : hex(
          first + styles[style.value].hue[i],
          0.53 + Math.random() * 0.32,
          shades[i],
        ),
  )
  message.value = manual.value = ''
}
function contrast(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const black = (l + 0.05) / 0.05,
    white = 1.05 / (l + 0.05)
  return {
    ink: black >= white ? '#000' : '#fff',
    ratio: Math.max(black, white).toFixed(2),
  }
}
const cards = computed(() =>
  colors.value.map((color) => ({ color, ...contrast(color) })),
)
async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    message.value = value.includes(' ') ? '整组色值已复制' : '已复制 ' + value
    manual.value = ''
  } catch {
    message.value = '请选中下方色值手动复制'
    manual.value = value
  }
}
</script>
<template>
  <div class="palette">
    <div class="palette-tools">
      <select aria-label="配色风格" v-model="style" @change="shuffle">
        <option v-for="(s, i) in styles" :key="s.label" :value="i">
          {{ s.label }}
        </option>
      </select>
      <button
        class="btn primary"
        :disabled="pinned.every(Boolean)"
        @click="shuffle"
      >
        <Shuffle :size="16" />换一组
      </button>
      <button class="btn" @click="copy(colors.join(' '))">
        <Copy :size="16" />复制整组
      </button>
    </div>
    <svg
      class="scene"
      viewBox="0 0 240 48"
      shape-rendering="crispEdges"
      aria-label="配色风景预览"
    >
      <path :fill="colors[3]" d="M0 0H240V48H0Z" />
      <path
        :fill="colors[4]"
        d="M134 6h12v2h4v4h3v4h1v9h-3v4h-5v3h-10v-2h-6v-4h-3V13h3V9h4Z"
      />
      <path
        :fill="colors[4]"
        v-for="x in ['6 9', '52 3', '91 12', '171 6', '212 13']"
        :key="x"
        :transform="'translate(' + x + ')'"
        d="M0 6h6V4h5V1h8v2h4v3h7v2H0Z"
      />
      <path
        :fill="colors[2]"
        d="M0 25h23v-5h10v-4h5v-2h5v3h6v4h6v3h8v4h21v-3h10v-4h8v-2h6v-2h4v4h7v4h8v4h18v-3h14v-3h11v-4h9v3h12v4h26v-5h23v27H0Z"
      />
      <path
        :fill="colors[1]"
        d="M0 19h8v4h9v4h15v3h21v4h14v-4h9v-3h7v-4h5v3h6v3h7v4h13v2h21v-3h19v-3h11v-3h18v-2h9v-4h6v-4h8v3h9v4h10v4h15v21H0Z"
      />
      <path
        :fill="colors[3]"
        d="M75 36h92v3h-18v2h-18v2h-10v3h-17v2H64v-3h22v-3h25v-2H75Z"
      />
      <path
        :fill="colors[4]"
        d="M124 37h21v1h-21Zm-8 3h16v1h-16Zm-9 4h9v1h-9Z"
      />
      <g :fill="colors[0]">
        <path
          d="M0 33h12v2h17v4h17v2h23v3h11v4H0Zm139 15v-3h18v-3h20v-3h18v-4h14v-4h31v17Z"
        />
        <path
          v-for="p in [
            '0 12',
            '12 19',
            '32 17',
            '44 21',
            '178 20',
            '192 15',
            '216 11',
            '229 6',
          ]"
          :key="p"
          :transform="'translate(' + p + ')'"
          d="M0 20h3v-4H1v-3h3V9H3V7h2V3h2V0h2v3h2v4h2v2h-1v4h3v3h-2v4h3v2H9v5H7v-5H0Z"
        />
        <path
          d="M69 13h3v1h2v1h2v-1h2v-1h3v1h-3v1h-2v1h-2v-1h-2v-1h-3ZM80 10h3v1h2v-1h3v1h-2v1h-4v-1h-2Z"
        />
      </g>
    </svg>
    <div class="swatches">
      <div
        v-for="(card, i) in cards"
        :key="i"
        :style="{ background: card.color, color: card.ink }"
      >
        <button
          class="lock"
          :aria-label="(pinned[i] ? '解锁' : '锁定') + card.color"
          :aria-pressed="pinned[i]"
          @click="pinned[i] = !pinned[i]"
        >
          <LockKeyhole v-if="pinned[i]" :size="17" /><LockKeyholeOpen
            v-else
            :size="17"
          />
        </button>
        <b>{{ demo || 'Aa' }}</b>
        <span>{{ card.ratio }} : 1</span>
        <button class="hex" title="点击复制色值" @click="copy(card.color)">
          {{ card.color }}
        </button>
      </div>
    </div>
    <div class="sample">
      <input
        v-model="demo"
        aria-label="预览文字"
        maxlength="6"
        placeholder="试试文字"
      />
      <small role="status">{{
        message ||
        (pinned.every(Boolean)
          ? '已全部锁定，解锁任一色块即可继续换色。'
          : '可锁定颜色，点色值复制。数字为黑或白字与底色的对比度。')
      }}</small>
    </div>
    <input
      v-if="manual"
      readonly
      aria-label="手动复制色值"
      :value="manual"
      @focus="($event.target as HTMLInputElement).select()"
    />
  </div>
</template>
<style scoped>
.palette-tools,
.sample {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
select {
  width: auto;
  padding: 7px;
  background: white;
  border: 1.5px solid var(--ink);
  box-shadow: 0 2px var(--ink);
  font-weight: bold;
}
.scene {
  display: block;
  width: 100%;
  margin: 16px 0 12px;
  border: 2px solid var(--ink);
  border-radius: 11px;
}
.swatches {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 7px;
}
.swatches > div {
  border: 2px solid var(--ink);
  border-radius: 10px;
  text-align: center;
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 2px var(--ink);
  min-height: 145px;
}
.swatches b {
  overflow-wrap: anywhere;
  max-width: 95%;
  font-size: clamp(15px, 2.4cqw, 20px);
}
.swatches span {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.lock {
  width: 38px;
  min-height: 36px;
}
.lock[aria-pressed='true'] {
  background: #ffffffa8;
  color: var(--ink);
  border-radius: 0 0 8px 8px;
}
.hex {
  width: 100%;
  min-height: 36px;
  font:
    700 14px Consolas,
    monospace;
}
.hex:hover {
  text-decoration: underline;
}
.sample {
  margin: 15px 0 8px;
}
.sample input {
  width: 9em;
}
.sample small {
  flex: 1;
}
@container (max-width:570px) {
  .palette-tools {
    gap: 6px;
  }
  .btn,
  select {
    font-size: 13px;
    padding: 7px;
    gap: 3px;
  }
  .swatches {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .swatches > div {
    grid-column: span 2;
    min-height: 125px;
  }
  .swatches > div:nth-child(n + 4) {
    grid-column: span 3;
  }
  .sample {
    display: grid;
  }
  .sample input {
    width: 100%;
  }
}
</style>
