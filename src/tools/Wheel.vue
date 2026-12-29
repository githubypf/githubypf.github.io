<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue'
import { Dices } from 'lucide-vue-next'
const samples = [
  { name: '吃什么', lines: '牛肉面\n小火锅\n寿司\n煲仔饭\n麻辣烫\n烤肉' },
  {
    name: '周末玩什么',
    lines: '看电影\n逛公园\n爬山\n宅家看书\n骑自行车\n拍日落\n逛博物馆\n野餐',
  },
]
const colors = [
  '#ffc491',
  '#ffe58c',
  '#a5e1bb',
  '#a4dbff',
  '#cdbbff',
  '#ffb9cf',
  '#9ee5df',
  '#efc797',
  '#b1c2ff',
  '#f0afab',
  '#c7e88b',
  '#e6bcf7',
]
const raw = ref(samples[0].lines)
const wheel = ref<HTMLElement>()
const chosen = ref('')
const spinning = ref(false)
const options = computed(() =>
  raw.value
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean),
)
const error = computed(() => {
  const list = options.value
  if (list.length < 2 || list.length > 12) return '请填写 2～12 项，每行一项。'
  if (list.some((x) => [...x].length > 24)) return '每项最多 24 个字。'
  if (new Set(list).size !== list.length) return '有重复选项，换一个吧。'
  return ''
})
const labels = computed(() => (error.value ? ['?', '?'] : options.value))
const arc = computed(() => 360 / labels.value.length)
const background = computed(
  () =>
    'conic-gradient(from ' +
    -arc.value / 2 +
    'deg,' +
    labels.value
      .map((_, i) => {
        const a = i * arc.value,
          b = (i + 1) * arc.value
        return (
          '#493445 ' +
          a +
          'deg ' +
          (a + 0.8) +
          'deg,' +
          colors[i] +
          ' ' +
          (a + 0.8) +
          'deg ' +
          b +
          'deg'
        )
      })
      .join(',') +
    ')',
)
function short(label: string) {
  const chars = [...label]
  return chars.length > 5 ? chars.slice(0, 4).join('') + '…' : label
}
const angle = ref(0)
let motion: Animation | undefined
function edit(value: string) {
  if (spinning.value) return
  raw.value = value
  angle.value = 0
  chosen.value = ''
}
async function spin() {
  const node = wheel.value
  if (!node || error.value || spinning.value) return
  chosen.value = ''
  spinning.value = true
  const index = Math.floor(Math.random() * options.value.length)
  // The fixed pointer is at twelve o'clock. Land at the sector centre.
  const end = (360 - index * arc.value) % 360
  if (
    !node.closest('.still') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    node.animate
  ) {
    motion = node.animate(
      [
        { transform: 'rotate(' + angle.value + 'deg)' },
        { transform: 'rotate(' + (end + 1440) + 'deg)' },
      ],
      { duration: 2550, easing: 'cubic-bezier(.15,.64,.16,1)' },
    )
    await motion.finished.catch(() => {})
  }
  angle.value = end
  chosen.value = options.value[index]
  spinning.value = false
}
onUnmounted(() => motion?.cancel())
</script>
<template>
  <div class="picker">
    <div class="stage">
      <div class="frame">
        <div
          ref="wheel"
          class="wheel"
          :style="{ background, transform: 'rotate(' + angle + 'deg)' }"
        >
          <svg viewBox="0 0 300 300" aria-hidden="true">
            <g
              v-for="(label, i) in labels"
              :key="i"
              :transform="'rotate(' + i * arc + ' 150 150)'"
            >
              <circle
                cx="150"
                cy="12"
                r="4"
                fill="#fffcdd"
                stroke="#573a41"
                stroke-width="1.5"
              />
              <text
                :transform="
                  labels.length <= 6 && [...label].length <= 4
                    ? 'translate(150 63)'
                    : 'translate(150 69) rotate(-90)'
                "
                text-anchor="middle"
                dominant-baseline="central"
                fill="#2c253d"
                font-size="16"
                font-weight="bold"
              >
                {{ short(label) }}
              </text>
            </g>
            <circle
              cx="150"
              cy="150"
              r="30"
              fill="#fff5c3"
              stroke="#463440"
              stroke-width="4"
            />
            <path
              fill="#ed7452"
              d="M136 142h4v-4h7v4h6v-4h7v4h4v10h-4v4h-5v5h-10v-5h-5v-4h-4Z"
            />
          </svg>
        </div>
      </div>
      <b class="result" role="status">{{
        spinning
          ? '转呀转…'
          : chosen
            ? '就选「' + chosen + '」！'
            : '今天，听转盘的'
      }}</b>
      <button class="btn primary" :disabled="spinning || !!error" @click="spin">
        <Dices :size="18" />{{ chosen ? '再转一次' : '转一转' }}
      </button>
    </div>
    <div class="options">
      <label for="wheel-options"
        >备选清单 <small>每行一项，2～12 项</small></label
      >
      <textarea
        id="wheel-options"
        :value="raw"
        :disabled="spinning"
        rows="8"
        maxlength="800"
        spellcheck="false"
        @input="edit(($event.target as HTMLTextAreaElement).value)"
      />
      <small v-if="error" role="alert">{{ error }}</small>
      <div class="presets">
        <button
          v-for="sample in samples"
          :key="sample.name"
          class="btn"
          :disabled="spinning"
          @click="edit(sample.lines)"
        >
          {{ sample.name }}
        </button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.picker {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: clamp(16px, 4cqw, 38px);
}
.stage,
.options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.stage {
  align-items: center;
}
.frame {
  width: min(90%, 280px);
  position: relative;
  margin: 12px auto 2px;
}
.wheel {
  aspect-ratio: 1;
  border: 4px solid #493445;
  border-radius: 50%;
  overflow: hidden;
}
.wheel svg {
  display: block;
  width: 100%;
}
.frame:after,
.frame:before {
  content: '';
  position: absolute;
  left: 50%;
  top: -12px;
  transform: translateX(-50%);
  z-index: 1;
  background: #493445;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  width: 28px;
  height: 34px;
}
.frame:after {
  top: -9px;
  width: 19px;
  height: 24px;
  background: #ff6043;
}
.result {
  font-size: 18px;
  text-align: center;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.primary {
  width: 90%;
  min-height: 44px;
}
label {
  display: flex;
  justify-content: space-between;
  font-weight: bold;
}
textarea {
  resize: vertical;
  line-height: 1.75;
  min-height: 95px;
}
.presets {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 14px;
}
[role='alert'] {
  color: #a93537;
}
@container (max-width:570px) {
  .picker {
    grid-template-columns: 1fr;
  }
  .frame {
    width: min(76%, 245px);
  }
  textarea {
    height: 142px;
  }
}
</style>
