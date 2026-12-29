<script setup lang="ts">
withDefaults(defineProps<{ seed: number; stage?: number }>(), { stage: 2 })
</script>
<template>
  <svg viewBox="0 0 36 42" shape-rendering="crispEdges" aria-hidden="true">
    <g :transform="`translate(0 ${stage === 0 ? 19 : stage === 1 ? 8 : 0})`">
      <path
        v-if="stage !== 0"
        fill="#215939"
        d="M16 40V15h4v11h3v-4h5v-2h6v7h-3v4h-5v2h-6v8H16Z"
      />
      <path
        v-if="stage !== 0"
        fill="#66b835"
        d="M18 18v12h4v-3h3v-3h5v-2h2v4h-3v3h-5v2h-6v9h-1V18Z"
      />
      <path
        fill="#215939"
        :transform="`translate(0 ${stage === 0 ? -19 : 0})`"
        d="M16 41v-5H9v-3H5v-4H2v-7h7v2h5v3h3v2h2v-4h4v-3h7v5h-3v3h-5v2h-2v9Z"
      />
      <path
        fill="#9dd844"
        :transform="`translate(0 ${stage === 0 ? -19 : 0})`"
        d="M4 24h4v2h5v3h3v4h-5v-2H8v-3H4ZM21 27h4v-3h3v2h-3v2h-4Z"
      />
      <g v-if="stage === 2 && seed === 0">
        <path
          stroke="#6b453a"
          stroke-width="1.7"
          fill="#fffdf2"
          d="M14 2h8v6h3V5h6v7h-4v3h5v6h-8v-2h-3v5h-7v-5h-3v2H4v-6h5v-3H5V5h6v3h3Z"
        />
        <path
          fill="#ffc638"
          stroke="#dc753d"
          stroke-width="1.5"
          d="M14 9h8v2h2v5h-2v2h-8v-2h-2v-5h2Z"
        />
        <path fill="#fffdbc" d="M15 10h4v2h-4Z" />
      </g>
      <g v-else-if="stage === 2 && seed === 1">
        <path
          fill="#ed4e67"
          stroke="#87323f"
          stroke-width="1.8"
          d="M7 3h4v2h3v2h2V3h4v4h2V5h3V3h4v12h-2v4h-4v3H13v-3H9v-4H7Z"
        />
        <path
          fill="#ff8f91"
          d="M8 5h3v2h3v3h4v3h3v4h-6v-2h-4v-3H8ZM25 6h3v5h-3v3h-4v-4h2V8h2Z"
        />
        <path fill="#fff0b5" d="M9 6h2v4H9Z" />
      </g>
      <g v-else-if="stage === 2">
        <path fill="#215939" d="M15 30v-4h-4v-5H8V11h3v9h3v4h3Z" />
        <g
          v-for="p in ['0 0', '-10 7', '9 5']"
          :key="p"
          :transform="'translate(' + p + ')'"
        >
          <path
            fill="#9764dc"
            stroke="#513571"
            stroke-width="1.6"
            d="M16 1h4v5h2v4h-1v2h2v5h-3v3h-4v-3h-3v-5h2v-2h-1V6h2Z"
          />
          <path fill="#e1c2ff" d="M16 6h2v3h-2ZM15 12h3v3h-3ZM17 2h2v2h-2Z" />
        </g>
      </g>
      <path
        v-else-if="stage === 1"
        :fill="['#fffad7', '#ff7781', '#c28cee'][seed]"
        stroke="#58413e"
        stroke-width="1.6"
        d="M16 8h4v3h3v7h-3v3h-4v-3h-3v-7h3Z"
      />
    </g>
  </svg>
</template>
