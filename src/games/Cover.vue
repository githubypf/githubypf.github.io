<script setup lang="ts">
import MoleArt from './MoleArt.vue'
import Sprout from './Sprout.vue'
import Cottage from './Cottage.vue'
defineProps<{ kind: string }>()
const colors = [
  '#ef675c',
  '#fca551',
  '#ffe374',
  '#4eb99a',
  '#75d5eb',
  '#618cf1',
  '#ab76dd',
  '#e97bc7',
  '#fff8db',
]
</script>
<template>
  <div class="cover" aria-hidden="true">
    <template v-if="kind === 'cards'"
      ><Pixel name="games" /><Pixel name="mac"
    /></template>
    <svg v-else viewBox="0 0 120 64" shape-rendering="crispEdges">
      <g v-if="kind === 'garden' || kind === 'valley'">
        <path
          fill="#6eb153"
          d="M13 54h94v3H13ZM19 54v-5h-3v-5h3v3h3v4h2v-7h4v10Zm72 0v-8h3v4h3v-9h3v7h4v3h-4v3Z"
        />
        <path
          fill="#f3a332"
          d="M20 17h3v-4h3v4h4v3h-4v4h-3v-4h-3ZM90 10h3V6h3v4h3v3h-3v4h-3v-4h-3Z"
        />
        <Cottage v-if="kind === 'valley'" x="25" y="1" width="70" height="56" />
        <template v-else>
          <Sprout crop="番茄" x="48" y="15" width="43" height="43" />
          <Sprout crop="胡萝卜" x="23" y="3" width="54" height="54" />
        </template>
      </g>
      <g v-else-if="kind === 'moles'">
        <path
          fill="#77c461"
          d="M7 47h4v-9h3v7h4v-4h3v10H7ZM94 46h6V36h3v7h3v-4h3v12H94ZM16 54h9v3h-9ZM88 56h9v3h-9Z"
        />
        <path
          fill="#eda742"
          d="M19 18h3v-4h3v4h3v3h-3v4h-3v-4h-3ZM90 10h3V6h3v4h3v3h-3v4h-3v-4h-3Z"
        />
        <MoleArt x="27" y="3" width="66" height="56" />
      </g>
      <g v-else-if="kind === 'tic'">
        <path fill="#25324d" d="M28 0h64v64H28Z" />
        <path
          v-for="n in 9"
          :key="n"
          fill="#fffcf4"
          :transform="
            'translate(' +
            (31 + ((n - 1) % 3) * 20) +
            ' ' +
            (3 + Math.floor((n - 1) / 3) * 20) +
            ')'
          "
          d="M0 0H18V18H0Z"
        />
        <path
          v-for="x in [0, 20, 40]"
          :key="x"
          :transform="'translate(' + (34 + x) + ' ' + (6 + x) + ')'"
          fill="#eb6558"
          d="M0 0h4v2h2v2h1V2h2V0h4v4h-2v2H9v2h2v2h2v3H9v-2H7V9H5v2H4v2H0v-3h2V8h2V6H2V4H0Z"
        />
        <path
          v-for="d in ['74 6', '34 26', '54 46']"
          :key="d"
          :transform="'translate(' + d + ')'"
          fill="#3585ce"
          fill-rule="evenodd"
          d="M2 0H11V2H13V11H11V13H2V11H0V2H2ZM4 4V9H9V4Z"
        />
      </g>
      <g v-else-if="kind === 'colors'">
        <rect x="28" width="64" height="64" rx="4" fill="#202c47" />
        <rect
          v-for="(color, i) in colors"
          :key="color"
          :x="32 + (i % 3) * 19"
          :y="4 + Math.floor(i / 3) * 19"
          width="18"
          height="18"
          :fill="color"
        />
        <path
          fill="#222b45"
          d="M73 33h4v3h4v3h4v3h4v3h4v3h4v4h-9v4h3v6h-8v-4h-3v-4h-3v4h-4Z"
        />
        <path
          fill="white"
          d="M76 39h3v3h4v3h4v3h3v1h-7v4h3v6h-2v-4h-3v-5h-5Z"
        />
      </g>
      <g v-else-if="kind === 'stars'">
        <path
          fill="#7355ab"
          d="M12 16h3v-6h3v6h4v3h-4v5h-3v-5h-3ZM94 40h5v-6h3v6h5v3h-5v6h-3v-6h-5ZM26 51h5v5h-5ZM86 6h4v4h-4Z"
        />
        <path
          stroke="#302544"
          stroke-width="3"
          fill="#ffbd34"
          d="M56 3h8v8h4v9h18v9h-5v5h-6v10h4v14h-9v-4h-7v-4h-6v4h-7v4h-9V44h4V34h-6v-5h-5v-9h18v-9h4Z"
        />
        <path
          fill="#fff280"
          d="M57 13h6v10h18v4h-5v4h-5v10h-6v-4H50v-5h-5v-5h-6v-4h18Z"
        />
        <path fill="#32263e" d="M52 27h4v8h-4ZM64 27h4v8h-4ZM57 36h6v3h-6Z" />
      </g>
      <g v-else>
        <path
          stroke="#203748"
          stroke-width="16"
          fill="none"
          d="M14 47H40V16H62V38H84"
        />
        <path
          stroke="#51c378"
          stroke-width="11"
          fill="none"
          d="M16 47H40V16H62V38H82"
        />
        <path fill="#172c3c" d="M78 34h4v4h-4z" />
        <path fill="#ef5454" d="M97 32h14v14H97z" />
        <path fill="#268350" d="M103 32v-6h7v3h-4v3z" />
      </g>
    </svg>
  </div>
</template>
<style scoped>
.cover {
  width: 100%;
  height: clamp(76px, 14cqw, 112px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6%;
  margin-bottom: 6px;
  transition: transform 0.18s;
}
.cover > svg:not(.pixel) {
  width: 100%;
  height: 91%;
}
.pixel {
  width: 32%;
  background: white;
  border: 2px solid;
  border-radius: 8px;
  padding: 8% 4%;
  transform: rotate(-10deg);
}
.pixel + .pixel {
  transform: rotate(12deg);
}
</style>
