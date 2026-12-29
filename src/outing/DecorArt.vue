<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  category: number
  variant: number
  thumbnail?: boolean
}>()
const frames = ['0 0 320 70', '34 84 250 40', '0 0 42 62', '0 0 32 30']
const paper = [
  ['#ffe4ab', '#ffefc2', '#ebb878'],
  ['#c5e9cf', '#e4f6db', '#7bbd9b'],
  ['#ffc9bc', '#ffded0', '#ea8c91'],
  ['#a7d6ef', '#caedf6', '#619bcf'],
  ['#625486', '#726195', '#ffda7c'],
]
const rugs = [
  ['#3c8582', '#9ed7ae', '#73b9a2'],
  ['#bc6348', '#ffb47c', '#ee8867'],
  ['#5b67ad', '#88ceec', '#6899d4'],
  ['#9b4865', '#f9929f', '#de6583'],
  ['#674672', '#c994e8', '#9766bc'],
]
const wall = computed(() => paper[props.variant])
const rug = computed(() => rugs[props.variant])
</script>
<template>
  <svg
    :viewBox="thumbnail && !category ? '0 0 56 24' : frames[category]"
    aria-hidden="true"
    shape-rendering="crispEdges"
  >
    <g v-if="category === 0">
      <path :fill="wall[0]" d="M0 0H320V70H0Z" />
      <g
        v-for="i in thumbnail ? 5 : 20"
        :key="i"
        :transform="'translate(' + (i - 1) * 16 + ' 0)'"
      >
        <path :fill="wall[1]" d="M0 0h8v70H0Z" />
        <g
          v-for="y in thumbnail ? [5, 23] : [5, 23, 41, 59]"
          :key="y"
          :transform="'translate(8 ' + y + ')'"
          :fill="wall[2]"
        >
          <path v-if="variant === 1" d="M0 1h3v2h1V0h4v3H6v2H4v2H3V5H1V4H0Z" />
          <path
            v-else-if="variant === 2"
            d="M0 1h3v1h2V1h3v4H6v2H4v1H3V6H1V5H0Z"
          />
          <path v-else-if="variant === 3" d="M1 0h2v1h2v2h2v1H4v2H2V4H0V3h2Z" />
          <path v-else d="M3 0h2v2h2v2H5v2H3V4H1V2h2Z" />
          <path v-if="variant === 4" fill="#ffffdd" d="M-5 7h2v2h-2Z" />
        </g>
      </g>
    </g>
    <g v-else-if="category === 1">
      <path
        fill="#b66d40"
        d="M63 86h190v4h22v8h8v14h-7v6h-17v4H57v-4H43v-7h-8V99h10v-8h18Z"
      />
      <path
        :fill="rug[0]"
        d="M64 85h189v4h21v8h7v13h-7v6h-16v4H58v-4H44v-7h-7V99h10v-8h17Z"
      />
      <path
        :fill="rug[1]"
        d="M65 87h186v4h20v8h7v9h-7v6h-15v4H60v-4H47v-7h-7v-7h10v-7h15Z"
      />
      <path
        fill="#ffefbe"
        d="M80 89h157v5h28v5h7v8h-7v5h-28v4H79v-4H54v-5h-7v-7h8v-6h25Z"
      />
      <path
        :fill="rug[2]"
        d="M84 91h151v5h27v4h6v6h-6v4h-27v4H81v-4H56v-4h-5v-5h6v-5h27Z"
      />
      <path
        v-for="n in 9"
        :key="n"
        :transform="'translate(' + (53 + n * 20) + ' 92)'"
        :fill="rug[1]"
        d="M0 0h10v2H0ZM0 19h10v2H0Z"
      />
      <g
        v-for="side in [1, -1]"
        :key="side"
        :transform="side === -1 ? 'translate(320) scale(-1 1)' : ''"
      >
        <path :fill="rug[0]" opacity=".58" d="M78 101h67v6H78Z" />
        <path
          fill="#ffedb4"
          d="M63 98h5v2h3v2h3v2h-3v2h-3v2h-5v-2h-3v-2h-3v-2h3v-2h3Z"
        />
        <path :fill="rug[0]" d="M64 101h3v1h2v2h-2v1h-3v-1h-2v-2h2Z" />
      </g>
    </g>
    <g v-else-if="category === 2">
      <path fill="#763c2d" d="M7 39h28v9h-3v10h-2v3H12v-3h-2V48H7Z" />
      <path
        :fill="['#e8834c', '#72bfd4', '#a5c762', '#ad8ccd', '#dd6860'][variant]"
        d="M9 41h24v5H9Zm3 7h18v9h-2v2H14v-2h-2Z"
      />
      <path
        fill="#fff3c8"
        d="M10 42h19v1H10Zm4 8h2v5h-2Zm6 1h3v2h2v2h-2v2h-3v-2h-2v-2h2Z"
      />
      <path
        fill="#377651"
        d="M19 41V31H8v-4H3v-8h10v3h5V10h4V4h7v12h-4v12h4v-5h10v11h-7v4h-7v3Z"
      />
      <path
        fill="#8abc53"
        d="M5 21h7v3h4v5h-6v-4H5Zm15-9h3V6h4v8h-4v4h-3Zm11 13h6v4h-4v3h-6v-3h4Z"
      />
      <g
        v-if="variant === 1 || variant === 2"
        v-for="pos in ['9 16', '23 9', '32 23']"
        :key="pos"
        :transform="'translate(' + pos + ')'"
      >
        <path
          :fill="variant === 1 ? '#e96175' : '#e87c23'"
          d="M-8-3h4v-4h8v4h4v7H4v4h-8V4h-4Z"
        />
        <path
          :fill="variant === 1 ? '#ffb4be' : '#ffce42'"
          d="M-7-2h4v-4h6v4h4v5H3v3h-6V3h-4Z"
        />
        <path fill="#fff7c0" d="M-2-2h5v5h-5Z" />
      </g>
      <g v-if="variant === 3" fill="#8452ac">
        <path
          d="M9 21V10H7V4h4v6h2v10h5V7h5v13h6V10h3V4h4v7h-2v9h-2v5H11v-4Z"
        />
        <path
          fill="#e2b9ff"
          d="M7 7h3v3H7Zm4 6h4v4h-4Zm9-5h4v4h-4Zm-3 6h3v4h-3Zm12 1h4v4h-4Zm3-7h3v4h-3Z"
        />
      </g>
      <g v-if="variant === 4">
        <path
          fill="#954c3c"
          d="M7 17h3v-7h6V6h12v5h5v6h3v8h-9v10h-4v5h-7v-4h-3V25H7Z"
        />
        <path fill="#ffedb5" d="M15 25h10v9h-2v3h-6v-3h-2Z" />
        <path fill="#f35f47" d="M9 17h3v-5h6V8h8v5h5v6h3v4H9Z" />
        <path fill="#fff9cd" d="M12 17h4v4h-4Zm8-6h4v4h-4Zm6 6h4v4h-4Z" />
      </g>
    </g>
    <g v-else>
      <path fill="#8f5036" d="M0 0h32v30H0Z" />
      <path fill="#d88a4e" d="M1 1h30v27H1Z" />
      <path fill="#fff5da" d="M3 3h26v23H3Z" />
      <path
        :fill="['#afe4ff', '#85dcee', '#7ecacd', '#564b89', '#364271'][variant]"
        d="M5 5h22v19H5Z"
      />
      <g v-if="variant === 0">
        <path fill="#458963" d="M5 21h3v-6h3v-4h5v5h3v-2h3v5h5v5H5Z" />
        <path fill="#ffae49" d="M20 7h5v5h-5Z" />
      </g>
      <g v-else-if="variant === 1">
        <path fill="#3275b3" d="M5 18h22v6H5Z" />
        <path fill="#fffbde" d="M14 7h2v9H8v-2h2v-2h2v-2h2Z" />
        <path
          fill="#cb4c38"
          d="M17 10h2v2h2v2h2v2h-6ZM7 17h17v2h-3v2H10v-2H7Z"
        />
      </g>
      <g v-else-if="variant === 2">
        <path
          fill="#fff5d9"
          d="M6 13h2v-2h5V9h5v3h2v2h2v-3h4v9h-4v-3h-3v2H9v-2H6Z"
        />
        <path fill="#ee6046" d="M8 11h5v3H8Zm6 3h4v4h-4Zm9-3h3v9h-3Z" />
        <path fill="#294567" d="M9 14h2v2H9Z" />
      </g>
      <g v-else-if="variant === 3">
        <path fill="#ed6737" d="M10 16h3v-4h2V7h2v5h2v2h3v6H10Z" />
        <path fill="#ffda59" d="M14 17h2v-3h2v3h1v3h-5Z" />
        <path fill="#ac7140" d="M8 20h16v3H8Z" />
      </g>
      <g v-else>
        <path fill="#fff297" d="M10 7h5v4h-3v5h4v2h-6v-2H8V9h2Zm12 0h2v2h-2Z" />
        <path fill="#faf1ff" d="M16 19h2v-5h2v3h2v-5h2v10h-8Z" />
      </g>
    </g>
  </svg>
</template>
