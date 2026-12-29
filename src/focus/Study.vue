<script setup lang="ts">
import { computed } from 'vue'
import Buddy from '../outing/Buddy.vue'
import { prefs } from '../system'
import { timer, progress, digits, title } from './timer'
defineProps<{ active: boolean }>()
const bloom = computed(() => (timer.phase === 'break' ? 1 : progress.value))
const sunset = computed(() =>
  timer.phase === 'break' ? 1 - progress.value : progress.value,
)
</script>

<template>
  <div
    class="study"
    :class="{ calm: !active || !prefs.animation || timer.status === 'paused' }"
  >
    <svg viewBox="0 0 320 125" shape-rendering="crispEdges" aria-hidden="true">
      <path fill="#f3b27e" d="M0 0H320V125H0Z" />
      <path
        v-for="i in 20"
        :key="i"
        :transform="`translate(${i * 16} 0)`"
        fill="#ffca91"
        d="M0 0H5V95H0Z"
      />
      <path fill="#b66851" d="M0 0H320V5H0ZM0 85H320V98H0Z" />
      <path fill="#76414b" d="M5 8H131V88H5Z" />
      <path fill="#f0905d" d="M8 11H128V85H8Z" />
      <path fill="#ffdc99" d="M10 13H126V83H10Z" />
      <path fill="#84c9e8" d="M13 16H123V80H13Z" />
      <path fill="#ff9278" :opacity="sunset" d="M13 16H123V80H13Z" />
      <path
        fill="#fff49c"
        :transform="`translate(${49 + 39 * sunset} ${40 - 13 * Math.sin(sunset * Math.PI) + sunset * 14})`"
        d="M-5-8H5V-6H8V6H5V8H-5V6H-8V-6H-5Z"
      />
      <path
        fill="#fffbd8"
        class="cloud"
        d="M30 43h6v-3h6v2h5v2h8v3H30Zm48-9h6v-4h5v-2h10v4h6v4H78Z"
      />
      <path
        fill="#75a99e"
        d="M13 59h13v-6h10v-6h9v5h8v4h8v6h12v-8h8v-6h13v-6h12v9h17v29H13Z"
      />
      <path fill="#437b69" d="M13 64h21v5h14v-3h15v-4h19v-7h14v6h27v19H13Z" />
      <path
        fill="#97be64"
        d="M13 66h9v-5h10v6h9v4h7v4h12v5H13ZM70 80v-9h7v-4h13v-5h15v18Z"
      />
      <path fill="#fcd58d" d="M62 15h5v67h-5ZM12 46h115v4H12Z" />
      <path fill="#bf6950" d="M65 15h2v66h-2ZM13 49h111v2H13Z" />
      <path
        fill="#e76457"
        stroke="#903f4a"
        stroke-width="2"
        d="M3 9h38v10h-5v10h-4v7h-5v10h-4v7h4v11h3v16H4Z"
      />
      <path
        fill="#ff9975"
        d="M9 10h7v36h-3v-6H9ZM23 10h7v15h-4v9h-3v6h-3V24h3ZM9 60h6v18H9Z"
      />
      <path fill="#ffe89c" d="M5 50h20v6H5Z" />
      <path
        fill="#8a4148"
        d="M219 39H320V49H219ZM230 48h7v7h-7Zm75 0h7v7h-7Z"
      />
      <path fill="#fcab67" d="M218 39h102v5H218Z" />
      <g
        v-for="(c, i) in [
          '#cb6259',
          '#589b90',
          '#f3be58',
          '#547189',
          '#d87356',
          '#fcdf8a',
        ]"
        :key="i"
        :transform="`translate(${255 + i * 10} ${[16, 11, 14, 9, 13, 16][i]})`"
      >
        <rect
          width="9"
          :height="39 - [16, 11, 14, 9, 13, 16][i]"
          :fill="c"
          stroke="#6b3848"
          stroke-width="1.5"
        />
        <path fill="#fff0b0" d="M2 4h5v2H2ZM2 9h5v1H2Z" />
      </g>
      <path fill="#795054" d="M220 25h27v6h-3v8h-20v-8h-4Z" />
      <path fill="#ffecd0" d="M222 27h23v2h-23ZM226 30h16v7h-16Z" />
      <path
        fill="#33725d"
        d="M224 25v-6h-5v-7h5v2h4v3h4V8h7v7h-3v5h5v-6h10v6h-5v5Z"
      />
      <path fill="#91bd56" d="M220 12h6v4h-6ZM233 8h6v4h-6ZM242 14h9v3h-9Z" />
      <path
        fill="#fff9bd"
        :opacity="0.15 + sunset * 0.27"
        d="M25 51h31l113 61H97ZM73 51h11l117 54h-23Z"
      />
      <path fill="#754045" d="M0 92H320V125H0Z" />
      <path fill="#ef9961" d="M0 94H320V119H0Z" />
      <path fill="#ffca83" d="M0 95H320V98H0ZM0 116H320V119H0Z" />
      <path
        fill="#c56b4b"
        d="M2 106h37v2H2Zm24 6h32v1H26Zm48-10h31v3H74Zm166 9h30v2h-30Zm45-7h35v1h-35Z"
      />
      <path fill="#8b4446" d="M4 88h50v16H4ZM12 80h45v10H12Z" />
      <path fill="#53a6a0" d="M6 95h46v7H6Z" />
      <path fill="#ff8d59" d="M6 89h43v5H6Z" />
      <path fill="#fff2c9" d="M10 97h42v3H10ZM9 90h40v2H9ZM15 82h39v4H15Z" />
      <path fill="#7c4c49" d="M19 66h24v7h-3v7H22v-7h-3Z" />
      <path fill="#ffb965" d="M21 68h20v3H21ZM24 72h14v6H24Z" />
      <g :transform="`translate(31 66) scale(1 ${0.42 + bloom * 0.58})`">
        <path
          fill="#356746"
          d="M-2 0v-5h-6v-3h-4v-7h7v3h4v-10h3v13h4v-5h6v6H9v4H2v4Z"
        />
        <path fill="#86bc49" d="M-11-14h6v4h-6Zm17 2h5v3H6Z" />
        <g
          v-if="bloom > 0.35"
          :transform="`translate(0 -23) scale(${0.55 + bloom * 0.5})`"
        >
          <path
            :fill="bloom === 1 ? '#fff5a8' : '#fa7161'"
            stroke="#9e4a42"
            d="M-3-7h6v4h4v6H3v4h-6V3h-4v-6h4Z"
          />
          <path fill="#faaa22" d="M-3-3h6v6h-6Z" />
        </g>
      </g>
      <path fill="#824843" d="M60 89h8v-5h20v5h4v8h-5v6H68v-5h-8Z" />
      <path fill="#f8a262" d="M62 91h6v5h-6Z" />
      <path fill="#ffedc5" d="M70 86h18v10h-3v5H70Z" />
      <path fill="#a4583a" d="M72 87h14v2H72Z" />
      <path fill="#e76158" d="M75 92h3v1h2v-1h3v4h-2v2h-4v-2h-2Z" />
      <path
        class="steam"
        fill="#fff8d5"
        d="M72 81v-5h3v-5h2v6h-3v4Zm8-2v-6h3v-4h2v5h-3v5Z"
      />
      <path
        fill="#5c3740"
        d="M100 28h4v-4h112v4h4v68h-5v3h-33v4h12v5h-68v-5h12v-4h-33v-3h-5Z"
      />
      <path
        fill="#d79260"
        d="M103 29h114v65h-5v3H107v-3h-4ZM141 99h38v4h-38Z"
      />
      <path fill="#ffe2a8" d="M103 30h4v-3h106v3h3v60H103Z" />
      <path fill="#724c47" d="M109 32h102v53H109Z" />
      <path
        :fill="timer.phase === 'focus' ? '#243f42' : '#4c405b'"
        d="M111 34h98v49h-98Z"
      />
      <path fill="#93b567" d="M114 87h6v2h-6Z" />
      <path
        fill="#824440"
        d="M192 87h4v2h-4Zm6 0h4v2h-4ZM112 105h95v4h3v6H109v-6h3Z"
      />
      <path fill="#ffebbc" d="M114 106h91v3h2v4h-95v-4h2Z" />
      <path
        v-for="i in 15"
        :key="i"
        :transform="`translate(${110 + i * 6} 107)`"
        fill="#a96f54"
        d="M0 0h4v2H0ZM0 3h4v2H0Z"
      />
      <path fill="#ffcd88" d="M143 110h34v2h-34Z" />
      <path
        fill="#964b44"
        d="M221 101h9v-8h-5V65h4V29h5v40h-4v25h7v7h5v4h-21Z"
      />
      <path
        fill="#ffb63e"
        stroke="#84424a"
        stroke-width="2"
        d="M229 60h17v6h5v8h-27v-8h5Z"
      />
      <path fill="#fff6af" d="M227 72h21v3h-21Zm6 3h9v4h-9Z" />
      <path fill="#fff48f" opacity=".32" d="M225 75h25l16 30h-50Z" />
      <path fill="#ac6447" d="M253 104h47v4h-47Z" />
    </svg>
    <Buddy
      class="friend"
      :closed="timer.status === 'running' && timer.phase === 'focus'"
      :dx="-2"
    />
    <div class="display">
      <span
        >{{ timer.trial ? '试用 · ' : '' }}{{ title
        }}{{
          timer.status === 'paused'
            ? '暂停'
            : timer.status === 'finished'
              ? '完成'
              : timer.status === 'running'
                ? '中'
                : '时间'
        }}</span
      >
      <strong role="timer">{{ digits }}</strong>
      <i><b :style="{ width: progress * 100 + '%' }" /></i>
    </div>
  </div>
</template>
<style scoped>
.study {
  position: relative;
  container-type: inline-size;
  border: 2px solid #553743;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 3px #553743;
}
svg {
  display: block;
  width: 100%;
}
.friend {
  position: absolute;
  width: 15%;
  bottom: 15%;
  left: 79.4%;
}
.display {
  position: absolute;
  inset: 27.2% 34.68% 33.6%;
  color: #fff3be;
  display: grid;
  align-content: center;
  justify-items: center;
  line-height: 1.04;
  gap: 1cqw;
}
.display span {
  font-size: clamp(10px, 2.4cqw, 20px);
  color: #bfedc7;
}
.display strong {
  font:
    bold 7cqw/1 Consolas,
    monospace;
  letter-spacing: -0.3cqw;
}
.display i {
  width: 74%;
  height: 1cqw;
  background: #ffffff30;
}
.display b {
  display: block;
  height: 100%;
  background: #ffbf62;
}
.steam {
  animation: steam 3s ease-in-out infinite;
}
.cloud {
  animation: cloud 15s ease-in-out infinite alternate;
}
.calm * {
  animation-play-state: paused;
}
@keyframes steam {
  0% {
    opacity: 0;
  }
  45% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translateY(-8px);
  }
}
@keyframes cloud {
  to {
    transform: translateX(15px);
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
  }
}
</style>
